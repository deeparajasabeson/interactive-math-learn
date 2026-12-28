import { Component, DestroyRef, InjectionToken, computed, inject, signal } from '@angular/core';
import { binomial, prefersReducedMotion } from '../math';

export const RANDOM = new InjectionToken<() => number>('random', {
  providedIn: 'root',
  factory: () => Math.random,
});

const WIDTH = 520;
const TOP = 30;
const PEG_AREA = 240;
const BIN_TOP = 290;
const BIN_HEIGHT = 140;
const STEP_MS = 110;

interface Ball {
  path: boolean[];
  start: number;
}

@Component({
  selector: 'app-galton',
  templateUrl: './galton.html',
  styles: `
    .stage svg {
      max-width: 560px;
      margin: 0 auto;
    }
    .peg {
      fill: var(--muted);
    }
    .ball {
      fill: var(--yellow-soft);
    }
    .bar {
      fill: var(--yellow);
    }
    .expected {
      stroke: var(--text);
      stroke-width: 3;
    }
    .base {
      stroke: var(--line);
      stroke-width: 2;
    }
    .stage text {
      font-size: 12px;
    }
  `,
})
export class Galton {
  private readonly random = inject(RANDOM);

  protected readonly width = WIDTH;
  protected readonly binBase = BIN_TOP + BIN_HEIGHT;

  protected readonly rows = signal(8);
  protected readonly chance = signal(0.5);
  protected readonly counts = signal<number[]>(new Array(9).fill(0));
  protected readonly balls = signal<{ x: number; y: number }[]>([]);
  protected readonly total = computed(() => this.counts().reduce((sum, n) => sum + n, 0));
  protected readonly average = computed(() =>
    this.total() ? this.counts().reduce((sum, n, k) => sum + n * k, 0) / this.total() : 0,
  );

  private readonly gap = computed(() => WIDTH / (this.rows() + 1));

  protected readonly pegs = computed(() => {
    const rows = this.rows();
    return Array.from({ length: rows }, (_, row) =>
      Array.from({ length: row + 1 }, (_, i) => ({
        x: WIDTH / 2 + (i - row / 2) * this.gap(),
        y: TOP + (row * PEG_AREA) / rows,
      })),
    ).flat();
  });

  protected readonly bins = computed(() => {
    const rows = this.rows();
    const counts = this.counts();
    const expected = counts.map((_, k) => binomial(rows, k, this.chance()) * this.total());
    const tallest = Math.max(1, ...counts, ...expected);
    return counts.map((count, k) => ({
      count,
      x: WIDTH / 2 + (k - rows / 2) * this.gap(),
      width: this.gap() * 0.8,
      height: (count / tallest) * BIN_HEIGHT,
      expectedY: BIN_TOP + BIN_HEIGHT - (expected[k] / tallest) * BIN_HEIGHT,
    }));
  });

  private pending: Ball[] = [];
  private frame = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  protected drop(amount: number): void {
    const now = performance.now();
    const balls = Array.from({ length: amount }, (_, i) => ({
      path: Array.from({ length: this.rows() }, () => this.random() < this.chance()),
      start: now + i * 25,
    }));
    if (prefersReducedMotion()) {
      this.land(balls);
      return;
    }
    const idle = this.pending.length === 0;
    this.pending.push(...balls);
    if (idle) this.frame = requestAnimationFrame(this.tick);
  }

  protected setRows(rows: number): void {
    this.rows.set(rows);
    this.reset();
  }

  protected setChance(chance: number): void {
    this.chance.set(chance);
    this.reset();
  }

  /** Old results don't belong to a new board, so changing a setting clears them. */
  protected reset(): void {
    cancelAnimationFrame(this.frame);
    this.pending = [];
    this.balls.set([]);
    this.counts.set(new Array(this.rows() + 1).fill(0));
  }

  private land(balls: Ball[]): void {
    this.counts.update((counts) => {
      const next = [...counts];
      for (const ball of balls) next[ball.path.filter(Boolean).length]++;
      return next;
    });
  }

  private readonly tick = (now: number): void => {
    const rows = this.rows();
    const landed: Ball[] = [];
    const flying: { x: number; y: number }[] = [];
    this.pending = this.pending.filter((ball) => {
      const t = (now - ball.start) / STEP_MS;
      if (t >= rows) {
        landed.push(ball);
        return false;
      }
      if (t >= 0) flying.push(this.position(ball, t));
      return true;
    });
    if (landed.length) this.land(landed);
    this.balls.set(flying);
    if (this.pending.length) this.frame = requestAnimationFrame(this.tick);
  };

  private position(ball: Ball, t: number): { x: number; y: number } {
    const row = Math.floor(t);
    const part = t - row;
    const rights = ball.path.slice(0, row).filter(Boolean).length;
    const offset = rights - row / 2 + (ball.path[row] ? 0.5 : -0.5) * part;
    const hop = Math.sin(part * Math.PI) * 9;
    return {
      x: WIDTH / 2 + offset * this.gap(),
      y: TOP - 8 + (t * PEG_AREA) / this.rows() - hop,
    };
  }
}
