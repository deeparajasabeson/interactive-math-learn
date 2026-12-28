export type Point = readonly [number, number];

/** Probability of exactly k rights in n independent left/right bounces. */
export function binomial(n: number, k: number, p: number): number {
  let coefficient = 1;
  for (let i = 1; i <= k; i++) coefficient = (coefficient * (n - k + i)) / i;
  return coefficient * p ** k * (1 - p) ** (n - k);
}

/**
 * The four right triangles (legs a, b) inside a square of side a + b.
 * t = 0 leaves a tilted c² hole; t = 1 leaves an a² hole and a b² hole.
 * Triangles only slide, they never rotate or resize.
 */
export function pythagorasTriangles(a: number, b: number, t: number): Point[][] {
  const s = a + b;
  const pieces: { points: Point[]; slide: Point }[] = [
    {
      points: [
        [0, 0],
        [a, 0],
        [0, b],
      ],
      slide: [0, a],
    },
    {
      points: [
        [a, 0],
        [s, 0],
        [s, a],
      ],
      slide: [0, 0],
    },
    {
      points: [
        [s, a],
        [s, s],
        [b, s],
      ],
      slide: [-b, 0],
    },
    {
      points: [
        [b, s],
        [0, s],
        [0, b],
      ],
      slide: [a, -b],
    },
  ];
  return pieces.map(({ points, slide }) =>
    points.map(([x, y]): Point => [x + slide[0] * t, y + slide[1] * t]),
  );
}

export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
