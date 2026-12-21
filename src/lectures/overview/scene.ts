/** The photo that the 2D Gaussians learn: a small landscape, drawn from shapes so that it needs no file. */
export const SIZE = 64;

export function photoColor(x: number, y: number): number[] {
  const u = x / SIZE, v = y / SIZE;
  if (Math.hypot(u - 0.75, v - 0.22) < 0.1) return [1, 0.82, 0.3];
  const roof = v > 0.42 && v < 0.56 && Math.abs(u - 0.33) < (v - 0.42) * 1.3;
  if (roof) return [0.75, 0.2, 0.15];
  if (u > 0.2 && u < 0.46 && v >= 0.56 && v < 0.78) return u > 0.29 && u < 0.37 && v > 0.64 ? [0.3, 0.18, 0.1] : [0.92, 0.88, 0.78];
  if (v > 0.7 + 0.06 * Math.sin(u * 7)) return [0.25, 0.5 + 0.2 * v, 0.2];
  return [0.35 + 0.3 * v, 0.6 + 0.25 * v, 0.95];
}

export function photo() {
  const out = new Float64Array(3 * SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) out.set(photoColor(x + 0.5, y + 0.5), 3 * (y * SIZE + x));
  return out;
}
