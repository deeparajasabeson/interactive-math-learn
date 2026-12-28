import { Component, DestroyRef, computed, inject, signal } from '@angular/core';

const TAU = Math.PI * 2;
const CX = 130;
const CY = 140;
const R = 100;
const WAVE_X = 280;
const WAVE_W = 420;

@Component({
  selector: 'app-unit-circle',
  templateUrl: './unit-circle.html',
  styles: `
    .axis {
      stroke: var(--line);
      stroke-width: 2;
    }
    .circle {
      fill: none;
      stroke: var(--text);
      stroke-width: 2;
    }
    .radius {
      stroke: var(--text);
      stroke-width: 3;
    }
    .sin {
      stroke: var(--yellow);
      stroke-width: 4;
      fill: none;
    }
    .cos {
      stroke: var(--yellow-soft);
      stroke-width: 3;
      stroke-dasharray: 7 6;
      fill: none;
    }
    .guide {
      stroke: var(--muted);
      stroke-dasharray: 3 5;
    }
    .dot {
      fill: var(--yellow);
      stroke: var(--black);
      stroke-width: 3;
    }
    .stage text {
      font-size: 15px;
    }
    .drag {
      fill: transparent;
      cursor: grab;
      touch-action: none;
    }
    .check {
      display: flex;
      grid-auto-flow: column;
      gap: 0.5rem;
      align-items: center;
    }
  `,
})
export class UnitCircle {
  protected readonly cx = CX;
  protected readonly cy = CY;
  protected readonly r = R;
  protected readonly waveX = WAVE_X;
  protected readonly waveEnd = WAVE_X + WAVE_W;

  protected readonly degrees = signal(45);
  protected readonly speed = signal(45);
  protected readonly playing = signal(false);
  protected readonly showCos = signal(false);

  protected readonly radians = computed(() => (this.degrees() / 360) * TAU);
  protected readonly sin = computed(() => Math.sin(this.radians()));
  protected readonly cos = computed(() => Math.cos(this.radians()));
  protected readonly px = computed(() => CX + R * this.cos());
  protected readonly py = computed(() => CY - R * this.sin());
  protected readonly markerX = computed(() => WAVE_X + (this.degrees() / 360) * WAVE_W);

  protected readonly sinPath = wavePath(Math.sin);
  protected readonly cosPath = wavePath(Math.cos);

  private frame = 0;
  private dragging = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  protected toggle(): void {
    if (this.playing()) {
      this.stop();
      return;
    }
    this.playing.set(true);
    let last = performance.now();
    const step = (now: number) => {
      const seconds = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      this.degrees.update((d) => (d + this.speed() * seconds) % 360);
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  protected setAngle(degrees: number): void {
    this.stop();
    this.degrees.set(degrees);
  }

  protected startDrag(event: PointerEvent): void {
    this.dragging = true;
    (event.target as Element).setPointerCapture(event.pointerId);
    this.drag(event);
  }

  protected drag(event: PointerEvent): void {
    if (!this.dragging) return;
    const box = (event.target as Element).getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = box.top + box.height / 2 - event.clientY;
    this.setAngle(Math.round((Math.atan2(y, x) * 360) / TAU + 360) % 360);
  }

  protected endDrag(): void {
    this.dragging = false;
  }

  private stop(): void {
    cancelAnimationFrame(this.frame);
    this.playing.set(false);
  }
}

function wavePath(fn: (x: number) => number): string {
  return Array.from({ length: 121 }, (_, i) => {
    const x = WAVE_X + (i / 120) * WAVE_W;
    const y = CY - R * fn((i / 120) * TAU);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}
