import { binomial, pythagorasTriangles } from './math';

describe('binomial', () => {
  it('matches Pascal’s triangle for a fair coin', () => {
    expect([0, 1, 2, 3, 4].map((k) => binomial(4, k, 0.5) * 16)).toEqual([1, 4, 6, 4, 1]);
  });

  it('sums to 1 for a biased coin', () => {
    let total = 0;
    for (let k = 0; k <= 12; k++) total += binomial(12, k, 0.3);
    expect(total).toBeCloseTo(1);
  });
});

describe('pythagorasTriangles', () => {
  const sorted = (points: readonly (readonly number[])[]) => points.map(String).sort();

  it('slides the triangles into two rectangles, leaving a² and b²', () => {
    const [t1, t2, t3, t4] = pythagorasTriangles(3, 5, 1);
    expect(sorted(t1)).toEqual(
      sorted([
        [0, 3],
        [3, 3],
        [0, 8],
      ]),
    );
    expect(sorted(t3)).toEqual(
      sorted([
        [3, 3],
        [3, 8],
        [0, 8],
      ]),
    );
    expect(sorted(t2)).toEqual(
      sorted([
        [3, 0],
        [8, 0],
        [8, 3],
      ]),
    );
    expect(sorted(t4)).toEqual(
      sorted([
        [8, 3],
        [3, 3],
        [3, 0],
      ]),
    );
  });
});
