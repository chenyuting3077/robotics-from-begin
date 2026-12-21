/** Real spherical harmonics up to degree 3, with the constants and signs of the 3DGS code, and a colour fitted to them. */

/** The 16 basis functions at the unit direction (x, y, z), in the order of the paper: degree 0, then 1, 2 and 3. */
export function basis(x: number, y: number, z: number) {
  const xx = x * x, yy = y * y, zz = z * z;
  return [
    0.28209479177387814,
    -0.4886025119029199 * y, 0.4886025119029199 * z, -0.4886025119029199 * x,
    1.0925484305920792 * x * y, -1.0925484305920792 * y * z, 0.31539156525252005 * (2 * zz - xx - yy), -1.0925484305920792 * x * z, 0.5462742152960396 * (xx - yy),
    -0.5900435899266435 * y * (3 * xx - yy), 2.890611442640554 * x * y * z, -0.4570457994644658 * y * (4 * zz - xx - yy), 0.3731763325901154 * z * (2 * zz - 3 * xx - 3 * yy),
    -0.4570457994644658 * x * (4 * zz - xx - yy), 1.445305721320277 * z * (xx - yy), -0.5900435899266435 * x * (xx - 3 * yy),
  ];
}

/** How many coefficients each colour channel has up to `degree`. */
export const count = (degree: number) => (degree + 1) ** 2;

const LIGHT = (() => { const v = [0.55, 0.45, 0.7], n = Math.hypot(...v); return v.map(c => c / n); })();

/** The colour we want the Gaussian to show from direction d, y up: dull red, a white highlight towards the light, blue sky from above. */
export function target(x: number, y: number, z: number) {
  const spot = 0.75 * Math.exp(7 * (x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2] - 1)), sky = 0.35 * Math.max(0, y);
  return [0.5 + spot + 0.1 * sky, 0.14 + spot + 0.25 * sky, 0.12 + spot + 0.6 * sky];
}

/** Coefficients of the target for each colour channel, by summing over a grid on the sphere: the best fit at every degree. */
export function project(N = 96) {
  const k = Array.from({ length: 3 }, () => new Float64Array(16));
  for (let i = 0; i < N; i++) for (let j = 0; j < 2 * N; j++) {
    const theta = ((i + 0.5) / N) * Math.PI, phi = ((j + 0.5) / (2 * N)) * 2 * Math.PI, s = Math.sin(theta);
    const x = s * Math.cos(phi), y = Math.cos(theta), z = s * Math.sin(phi), area = s * (Math.PI / N) * (Math.PI / N);
    const b = basis(x, y, z), c = target(x, y, z);
    for (let ch = 0; ch < 3; ch++) for (let n = 0; n < 16; n++) k[ch][n] += c[ch] * b[n] * area;
  }
  return k;
}

/** The colour that the patterns of `k` up to `degree` give from direction d, without those marked in `off`. */
export function evaluate(k: Float64Array[], degree: number, x: number, y: number, z: number, off: boolean[] = []) {
  const b = basis(x, y, z), n = count(degree);
  return k.map(row => { let sum = 0; for (let i = 0; i < n; i++) if (!off[i]) sum += row[i] * b[i]; return sum; });
}

/** Mean difference between the fit and the target over the sphere, as a share of full brightness. */
export function error(k: Float64Array[], degree: number, off: boolean[] = [], N = 48) {
  let sum = 0, all = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < 2 * N; j++) {
    const theta = ((i + 0.5) / N) * Math.PI, phi = ((j + 0.5) / (2 * N)) * 2 * Math.PI, s = Math.sin(theta);
    const x = s * Math.cos(phi), y = Math.cos(theta), z = s * Math.sin(phi), c = target(x, y, z), f = evaluate(k, degree, x, y, z, off);
    for (let ch = 0; ch < 3; ch++) sum += s * Math.abs(Math.min(1, c[ch]) - Math.min(1, Math.max(0, f[ch])));
    all += 3 * s;
  }
  return sum / all;
}
