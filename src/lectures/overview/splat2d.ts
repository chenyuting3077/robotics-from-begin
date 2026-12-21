/** 3DGS cut down to one image: 2D Gaussians, α-blended in a fixed depth order, fitted by Adam with Adaptive Density Control. */

/** Parameters of a Gaussian, at these indices of `p`. Scales are logs, opacity a logit, as in the paper. */
export const MX = 0, MY = 1, LS1 = 2, LS2 = 3, ROT = 4, OPACITY = 5, RED = 6;
const SIZE = 9;
export interface Gaussian { p: Float64Array; m: Float64Array; v: Float64Array; grad: Float64Array; push: number }

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const logit = (y: number) => Math.log(y / (1 - y));
/** The paper skips α below 1/255 and clamps it at 0.99; a pixel stops once little light is left. */
const MIN_ALPHA = 1 / 255, MAX_ALPHA = 0.99, DONE = 1e-4;
const LR = [0.2, 0.2, 0.02, 0.02, 0.02, 0.05, 0.02, 0.02, 0.02];

export function gaussian(x: number, y: number, scale: number, color: number[], opacity = 0.1): Gaussian {
  const p = new Float64Array(SIZE);
  p.set([x, y, Math.log(scale), Math.log(scale), 0, logit(opacity), ...color]);
  return { p, m: new Float64Array(SIZE), v: new Float64Array(SIZE), grad: new Float64Array(SIZE), push: 0 };
}

/** The inverse covariance A, B, C of Σ⁻¹ = [[A, B], [B, C]], from Σ = R S Sᵀ Rᵀ, and its reach of 3σ along x and y. */
export function shape(p: Float64Array, shrink = 1) {
  const s1 = Math.exp(p[LS1]) * shrink, s2 = Math.exp(p[LS2]) * shrink, c = Math.cos(p[ROT]), s = Math.sin(p[ROT]);
  const u = 1 / (s1 * s1), v = 1 / (s2 * s2);
  const a = s1 * s1, b = s2 * s2;
  return { u, v, c, s, A: u * c * c + v * s * s, B: (u - v) * c * s, C: u * s * s + v * c * c, rx: 3 * Math.sqrt(a * c * c + b * s * s), ry: 3 * Math.sqrt(a * s * s + b * c * c) };
}

function box(p: Float64Array, f: ReturnType<typeof shape>, W: number, H: number) {
  return [Math.max(0, Math.floor(p[MX] - f.rx)), Math.min(W - 1, Math.ceil(p[MX] + f.rx)), Math.max(0, Math.floor(p[MY] - f.ry)), Math.min(H - 1, Math.ceil(p[MY] + f.ry))];
}

export function render(gs: Gaussian[], W: number, H: number, shrink = 1) {
  const out = new Float64Array(3 * W * H), T = new Float64Array(W * H).fill(1);
  for (const g of gs) {
    const p = g.p, f = shape(p, shrink), o = sigmoid(p[OPACITY]), [x0, x1, y0, y1] = box(p, f, W, H);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * W + x, t = T[k];
      if (t < DONE) continue;
      const dx = x + 0.5 - p[MX], dy = y + 0.5 - p[MY], a = Math.min(MAX_ALPHA, o * Math.exp(-0.5 * (f.A * dx * dx + 2 * f.B * dx * dy + f.C * dy * dy)));
      if (a < MIN_ALPHA) continue;
      const w = t * a;
      out[3 * k] += w * p[RED]; out[3 * k + 1] += w * p[RED + 1]; out[3 * k + 2] += w * p[RED + 2];
      T[k] = t - w;
    }
  }
  return out;
}

/** The L1 loss against `target`, and its gradient in `grad` of every Gaussian: the chain rule back through the blending. */
export function backward(gs: Gaussian[], target: Float64Array, W: number, H: number) {
  const img = render(gs, W, H), n = img.length, dC = new Float64Array(n), before = new Float64Array(n), T = new Float64Array(W * H).fill(1);
  let loss = 0;
  for (let k = 0; k < n; k++) { const d = img[k] - target[k]; loss += Math.abs(d); dC[k] = Math.sign(d) / n; }
  for (const g of gs) {
    const p = g.p, d = g.grad, f = shape(p), o = sigmoid(p[OPACITY]), [x0, x1, y0, y1] = box(p, f, W, H);
    let dA = 0, dB = 0, dCc = 0, dx0 = 0, dy0 = 0, dOpacity = 0, dR = 0, dG = 0, dBlue = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * W + x, t = T[k];
      if (t < DONE) continue;
      const dx = x + 0.5 - p[MX], dy = y + 0.5 - p[MY], G = Math.exp(-0.5 * (f.A * dx * dx + 2 * f.B * dx * dy + f.C * dy * dy)), a = Math.min(MAX_ALPHA, o * G);
      if (a < MIN_ALPHA) continue;
      const w = t * a, j = 3 * k;
      before[j] += w * p[RED]; before[j + 1] += w * p[RED + 1]; before[j + 2] += w * p[RED + 2];
      dR += dC[j] * w; dG += dC[j + 1] * w; dBlue += dC[j + 2] * w;
      T[k] = t - w;
      if (o * G > MAX_ALPHA) continue;
      const dAlpha = dC[j] * (p[RED] * t - (img[j] - before[j]) / (1 - a)) + dC[j + 1] * (p[RED + 1] * t - (img[j + 1] - before[j + 1]) / (1 - a)) + dC[j + 2] * (p[RED + 2] * t - (img[j + 2] - before[j + 2]) / (1 - a));
      dOpacity += dAlpha * G * o * (1 - o);
      const dPower = dAlpha * a;
      dx0 += dPower * (f.A * dx + f.B * dy); dy0 += dPower * (f.B * dx + f.C * dy);
      dA -= dPower * 0.5 * dx * dx; dB -= dPower * dx * dy; dCc -= dPower * 0.5 * dy * dy;
    }
    // Σ⁻¹ = R diag(u, v) Rᵀ with u = 1/s1², v = 1/s2²: the chain rule from A, B, C to the log scales and the angle.
    const du = dA * f.c * f.c + dB * f.c * f.s + dCc * f.s * f.s, dv = dA * f.s * f.s - dB * f.c * f.s + dCc * f.c * f.c;
    d[MX] = dx0; d[MY] = dy0; d[LS1] = du * -2 * f.u; d[LS2] = dv * -2 * f.v;
    d[ROT] = dA * 2 * (f.v - f.u) * f.c * f.s + dB * (f.u - f.v) * (f.c * f.c - f.s * f.s) + dCc * 2 * (f.u - f.v) * f.c * f.s;
    d[OPACITY] = dOpacity; d[RED] = dR; d[RED + 1] = dG; d[RED + 2] = dBlue;
  }
  return { loss: loss / n, img };
}

export interface Settings { tau: number; big: number; every: number; until: number; reset: number }
/** Thresholds in pixels of a 64-pixel image, chosen by trying; the paper's values are for its own units. */
export const DENSITY: Settings = { tau: 3e-5, big: 2.5, every: 100, until: 1500, reset: 3000 };
const PHI = 1.6, MIN_OPACITY = 0.005, MAX_COUNT = 400;

export class Fit {
  gs: Gaussian[];
  done = 0; loss = 1; img: Float64Array; cloned = 0; split = 0; removed = 0;
  constructor(public target: Float64Array, public W: number, public H: number, start: Gaussian[], public density: Settings | null, private random = Math.random) {
    this.gs = start; this.img = render(start, W, H);
  }
  step() {
    const { gs, W, H } = this, t = ++this.done;
    const { loss, img } = backward(gs, this.target, W, H);
    this.loss = loss; this.img = img;
    const fix = 1 - 0.9 ** t, fix2 = 1 - 0.999 ** t;
    for (const g of gs) {
      g.push += Math.hypot(g.grad[MX], g.grad[MY]);
      for (let j = 0; j < SIZE; j++) {
        g.m[j] = 0.9 * g.m[j] + 0.1 * g.grad[j]; g.v[j] = 0.999 * g.v[j] + 0.001 * g.grad[j] ** 2;
        g.p[j] -= (LR[j] * g.m[j]) / fix / (Math.sqrt(g.v[j] / fix2) + 1e-15);
      }
      for (let c = 0; c < 3; c++) g.p[RED + c] = Math.min(1, Math.max(0, g.p[RED + c]));
    }
    const d = this.density;
    if (d && t % d.every === 0 && t <= d.until) this.control(d);
    if (d && t % d.reset === 0) for (const g of gs) g.p[OPACITY] = Math.min(g.p[OPACITY], logit(0.01));
  }
  private control(d: Settings) {
    const out: Gaussian[] = [];
    for (const g of this.gs) {
      const pushed = g.push / d.every > d.tau && this.gs.length + out.length < MAX_COUNT;
      g.push = 0;
      if (sigmoid(g.p[OPACITY]) < MIN_OPACITY) { this.removed++; continue; }
      if (!pushed) { out.push(g); continue; }
      if (Math.exp(Math.max(g.p[LS1], g.p[LS2])) <= d.big) { this.cloned++; out.push(g, copy(g)); continue; }
      this.split++;
      for (let n = 0; n < 2; n++) {
        const c = copy(g), f = shape(g.p), a = this.normal(), b = this.normal(), s1 = Math.exp(g.p[LS1]), s2 = Math.exp(g.p[LS2]);
        c.p[MX] += f.c * s1 * a - f.s * s2 * b; c.p[MY] += f.s * s1 * a + f.c * s2 * b;
        c.p[LS1] -= Math.log(PHI); c.p[LS2] -= Math.log(PHI);
        out.push(c);
      }
    }
    this.gs = out;
  }
  private normal() { return Math.sqrt(-2 * Math.log(1 - this.random())) * Math.cos(2 * Math.PI * this.random()); }
}

const copy = (g: Gaussian): Gaussian => ({ p: g.p.slice(), m: g.m.slice(), v: g.v.slice(), grad: new Float64Array(SIZE), push: 0 });

/** One Gaussian per point, a sphere whose radius is the mean distance to the three closest points, as in the paper. */
export function initialize(points: [number, number][], colorAt: (x: number, y: number) => number[]) {
  return points.map(([x, y]) => {
    const near = points.map(([a, b]) => Math.hypot(a - x, b - y)).sort((a, b) => a - b).slice(1, 4);
    return gaussian(x, y, near.reduce((s, d) => s + d, 0) / near.length, colorAt(x, y));
  });
}

export function seeded(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
