import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { prefersReducedMotion, pythagorasTriangles } from '../math';

const SIZE = 400;

@Component({
  selector: 'app-pythagoras',
  templateUrl: './pythagoras.html',
  styles: `
    polygon {
      fill: var(--yellow);
      stroke: var(--black);
      stroke-width: 2;
    }
    .board {
      fill: var(--black);
      stroke: var(--yellow);
      stroke-width: 3;
    }
    .stage svg {
      max-width: 460px;
      margin: 0 auto;
      overflow: visible;
    }
    .stage text {
      font-size: 22px;
    }
  `,
})
export class Pythagoras {
  protected readonly size = SIZE;
  protected readonly a = signal(3);
  protected readonly b = signal(4);
  protected readonly progress = signal(0);

  protected readonly c = computed(() => Math.hypot(this.a(), this.b()));
  protected readonly scale = computed(() => SIZE / (this.a() + this.b()));
  protected readonly triangles = computed(() =>
    pythagorasTriangles(this.a(), this.b(), this.progress()).map((points) =>
      points.map(([x, y]) => `${x * this.scale()},${y * this.scale()}`).join(' '),
    ),
  );

  private frame = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  protected scrub(value: number): void {
    cancelAnimationFrame(this.frame);
    this.progress.set(value);
  }

  /** Animates to whichever arrangement is further away. */
  protected play(): void {
    cancelAnimationFrame(this.frame);
    const from = this.progress();
    const to = from < 0.5 ? 1 : 0;
    if (prefersReducedMotion()) {
      this.progress.set(to);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const x = Math.min(1, Math.max(0, (now - start) / 1800));
      const eased = x * x * (3 - 2 * x);
      this.progress.set(from + (to - from) * eased);
      if (x < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
}
