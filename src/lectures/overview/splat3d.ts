/** The forward half of 3DGS: 3D Gaussians projected to 2D splats by Σ′ = J W Σ Wᵀ Jᵀ, sorted by depth and α-blended front to back. */

export type V3 = [number, number, number];
/** Σ = R S Sᵀ Rᵀ, with the columns of R in `axes` and the diagonal of S in `scale`. */
export interface Gaussian3 { mu: V3; axes: [V3, V3, V3]; scale: V3; color: V3; opacity: number }
export interface Camera { eye: V3; right: V3; up: V3; fwd: V3; f: number; W: number; H: number }
export interface Splat { x: number; y: number; z: number; A: number; B: number; C: number; rx: number; ry: number; color: V3; opacity: number }

const { sqrt, sin, cos, tan, exp, min, max, floor, ceil } = Math;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const n = sqrt(dot(a, a)); return [a[0] / n, a[1] / n, a[2] / n]; };
const MIN_ALPHA = 1 / 255, MAX_ALPHA = 0.99, DONE = 1e-4;

export function lookAt(eye: V3, target: V3, fov: number, W: number, H: number): Camera {
  const fwd = unit(sub(target, eye)), right = unit(cross(fwd, [0, 1, 0])), up = cross(right, fwd);
  return { eye, right, up, fwd, f: H / 2 / tan(fov / 2), W, H };
}

export function orbit(yaw: number, pitch: number, dist: number, target: V3, fov: number, W: number, H: number) {
  return lookAt([target[0] + dist * sin(yaw) * cos(pitch), target[1] + dist * sin(pitch), target[2] + dist * cos(yaw) * cos(pitch)], target, fov, W, H);
}

export function toScreen(c: Camera, p: V3): V3 {
  const d = sub(p, c.eye), z = dot(d, c.fwd);
  return [c.W / 2 + (c.f * dot(d, c.right)) / z, c.H / 2 - (c.f * dot(d, c.up)) / z, z];
}

/** Every Gaussian in front of the Camera as a 2D splat, nearest first. As in the paper's code, J is taken no further than 1.3 times the edge of the view, so that a Gaussian beside the Camera does not blow up over the whole screen, and 0.3 px² is added so that no splat is thinner than a pixel. */
export function splats(gs: Gaussian3[], c: Camera, shrink = 1): Splat[] {
  const out: Splat[] = [], F = c.f;
  for (const g of gs) {
    const d = sub(g.mu, c.eye), z = dot(d, c.fwd);
    if (z < 0.2) continue;
    const lx = (1.3 * c.W) / 2 / F, ly = (1.3 * c.H) / 2 / F, x = max(-lx, min(lx, dot(d, c.right) / z)) * z, y = max(-ly, min(ly, dot(d, c.up) / z)) * z;
    let a = 0.3, b = 0, e = 0.3;
    for (let i = 0; i < 3; i++) {
      const ax = g.axes[i], s = g.scale[i] * shrink, ex = dot(ax, c.right), ey = dot(ax, c.up), ez = dot(ax, c.fwd);
      const u = F * (ex / z - (x * ez) / (z * z)) * s, v = F * (-ey / z + (y * ez) / (z * z)) * s;
      a += u * u; b += u * v; e += v * v;
    }
    const det = a * e - b * b;
    out.push({ x: c.W / 2 + (F * dot(d, c.right)) / z, y: c.H / 2 - (F * dot(d, c.up)) / z, z, A: e / det, B: -b / det, C: a / det, rx: 3 * sqrt(a), ry: 3 * sqrt(e), color: g.color, opacity: g.opacity });
  }
  return out.sort((p, q) => p.z - q.z);
}

/** Every Gaussian drawn as a solid, shaded ellipsoid at one sigma, as 3DGS viewers show them, the nearest in front. */
export function solid3(gs: Gaussian3[], c: Camera, shrink: number, background: V3) {
  const { W, H } = c, out = new Float64Array(3 * W * H), done = new Uint8Array(W * H);
  for (const s of splats(gs, c, shrink)) {
    const x0 = max(0, floor(s.x - s.rx / 3)), x1 = min(W - 1, ceil(s.x + s.rx / 3)), y0 = max(0, floor(s.y - s.ry / 3)), y1 = min(H - 1, ceil(s.y + s.ry / 3));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * W + x, dx = x + 0.5 - s.x, dy = y + 0.5 - s.y, q = s.A * dx * dx + 2 * s.B * dx * dy + s.C * dy * dy;
      if (done[k] || q > 1) continue;
      const light = 0.55 + 0.45 * sqrt(1 - q);
      done[k] = 1; out[3 * k] = s.color[0] * light; out[3 * k + 1] = s.color[1] * light; out[3 * k + 2] = s.color[2] * light;
    }
  }
  for (let k = 0; k < W * H; k++) if (!done[k]) for (let i = 0; i < 3; i++) out[3 * k + i] = background[i];
  return out;
}

export function render3(gs: Gaussian3[], c: Camera, shrink: number, background: V3) {
  const { W, H } = c, out = new Float64Array(3 * W * H), T = new Float64Array(W * H).fill(1);
  for (const s of splats(gs, c, shrink)) {
    const x0 = max(0, floor(s.x - s.rx)), x1 = min(W - 1, ceil(s.x + s.rx)), y0 = max(0, floor(s.y - s.ry)), y1 = min(H - 1, ceil(s.y + s.ry));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * W + x, t = T[k];
      if (t < DONE) continue;
      const dx = x + 0.5 - s.x, dy = y + 0.5 - s.y, a = min(MAX_ALPHA, s.opacity * exp(-0.5 * (s.A * dx * dx + 2 * s.B * dx * dy + s.C * dy * dy)));
      if (a < MIN_ALPHA) continue;
      const w = t * a;
      out[3 * k] += w * s.color[0]; out[3 * k + 1] += w * s.color[1]; out[3 * k + 2] += w * s.color[2];
      T[k] = t - w;
    }
  }
  for (let k = 0; k < W * H; k++) for (let i = 0; i < 3; i++) out[3 * k + i] += T[k] * background[i];
  return out;
}

/** A small scene placed by hand: ground, a house with a gable roof, a tree and the sun; light is painted into the colours. */
export function house(trained = false): Gaussian3[] {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const LIGHT = unit([1, 2, 1.5]), out: Gaussian3[] = [];
  const shade = (c: V3, n: V3, jitter = 0.06): V3 => { const k = 0.6 + 0.4 * max(0, dot(n, LIGHT)) + jitter * (rand() - 0.5); return [c[0] * k, c[1] * k, c[2] * k]; };
  const patch = (o: V3, u: V3, v: V3, nu: number, nv: number, paint: (s: number, t: number) => V3) => {
    const n = unit(cross(u, v)), lu = sqrt(dot(u, u)) / nu, lv = sqrt(dot(v, v)) / nv;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const s = (i + 0.5 + 0.4 * (rand() - 0.5)) / nu, t = (j + 0.5 + 0.4 * (rand() - 0.5)) / nv;
      out.push({ mu: [o[0] + s * u[0] + t * v[0], o[1] + s * u[1] + t * v[1], o[2] + s * u[2] + t * v[2]], axes: [unit(u), unit(v), n], scale: [lu * 0.55, lv * 0.55, min(0.04, lu * 0.4)], color: shade(paint(s, t), n), opacity: 0.95 });
    }
  };
  const ball = (mu: V3, r: number, color: V3, opacity = 0.95) => out.push({ mu, axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], scale: [r, r, r], color, opacity });

  patch([-3.5, 0, 3.5], [7, 0, 0], [0, 0, -7], 44, 44, () => [0.25, 0.55 + 0.1 * rand(), 0.2]);
  const WALL: V3 = [0.92, 0.88, 0.78], DOOR: V3 = [0.35, 0.2, 0.12], GLASS: V3 = [0.35, 0.55, 0.75];
  patch([-1, 0, 0.8], [2, 0, 0], [0, 1.2, 0], 40, 24, (s, t) => (s > 0.4 && s < 0.6 && t < 0.6 ? DOOR : (s < 0.25 || s > 0.75) && t > 0.4 && t < 0.75 ? GLASS : WALL));
  patch([1, 0, -0.8], [-2, 0, 0], [0, 1.2, 0], 40, 24, () => WALL);
  patch([1, 0, 0.8], [0, 0, -1.6], [0, 1.2, 0], 32, 24, (s, t) => (s > 0.35 && s < 0.65 && t > 0.4 && t < 0.75 ? GLASS : WALL));
  patch([-1, 0, -0.8], [0, 0, 1.6], [0, 1.2, 0], 32, 24, () => WALL);
  for (const side of [1, -1]) patch([1.15 * side, 1.15, 0.95 * side], [-2.3 * side, 0, 0], [0, 0.75, -0.95 * side], 48, 24, () => [0.75, 0.2, 0.15]);
  for (const side of [1, -1]) for (let y = 1.225; y < 1.85; y += 0.05) for (let z = -0.775; z <= 0.775; z += 0.05) {
    if (Math.abs(z) > (1.85 - y) * 1.2) continue;
    out.push({ mu: [side, y, z], axes: [[0, 0, 1], [0, 1, 0], [side, 0, 0]], scale: [0.03, 0.03, 0.02], color: shade(WALL, [side, 0, 0]), opacity: 0.95 });
  }
  for (let k = 0; k < 4; k++) out.push({ mu: [2.2, 0.15 + 0.3 * k, -0.6], axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], scale: [0.08, 0.15, 0.08], color: [0.35, 0.22, 0.12], opacity: 0.95 });
  for (let k = 0; k < 220; k++) {
    const a = rand() * 2 * Math.PI, h = rand() * 2 - 1, r = 0.5 * sqrt(rand());
    ball([2.2 + r * cos(a) * sqrt(1 - h * h), 1.6 + 0.6 * r * h, -0.6 + r * sin(a) * sqrt(1 - h * h)], 0.09, shade([0.18, 0.42, 0.16], unit([cos(a), h + 0.3, sin(a)]), 0.15));
  }
  return trained ? wild(out, rand) : out;
}

/** Where the photos of the scene were taken from, around the house, as yaws at 12° up and 6 away. */
export const PHOTO_YAWS = [-0.55, 1, 2.55, 4.1];

/** Makes hand-placed Gaussians look trained: uneven sizes, tilts, opacities and colours, and grass blades. */
function wild(gs: Gaussian3[], rand: () => number): Gaussian3[] {
  const normal = () => sqrt(-2 * Math.log(rand() + 1e-9)) * cos(2 * Math.PI * rand());
  const turn = (v: V3, k: V3, a: number): V3 => { const c = cos(a), s = sin(a), kv = cross(k, v), d = dot(k, v); return [0, 1, 2].map(i => v[i] * c + kv[i] * s + k[i] * d * (1 - c)) as V3; };
  const out = gs.map(g => {
    const k = unit([normal(), normal(), normal()]), a = 0.3 * normal(), inPlane = Math.exp(0.35 * normal()), wide = Math.exp(0.3 * normal());
    const scale: V3 = [g.scale[0] * inPlane * wide, g.scale[1] * inPlane / wide, min(g.scale[0] * inPlane, g.scale[2] * Math.exp(0.5 * normal()))];
    const color = g.color.map(c => max(0, min(1, c + 0.05 * normal()))) as V3;
    return { mu: g.mu.map(v => v + 0.012 * normal()) as V3, axes: g.axes.map(x => turn(x, k, a)) as [V3, V3, V3], scale, color, opacity: max(0.5, min(1, g.opacity - 0.2 * rand())) };
  });
  for (let k = 0; k < 400; k++) {
    const x = 6.6 * (rand() - 0.5), z = 6.6 * (rand() - 0.5), lean = unit([0.4 * normal(), 1, 0.4 * normal()]), side = unit(cross(lean, [0, 0, 1]));
    out.push({ mu: [x, 0.06, z], axes: [side, lean, cross(side, lean)], scale: [0.015, 0.06 + 0.04 * rand(), 0.015], color: [0.2 + 0.1 * rand(), 0.45 + 0.2 * rand(), 0.15], opacity: 0.9 });
  }
  return out;
}

const SPHERE: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/** Stand-in for what SfM finds: some centres of the scene, more on the textured house and tree than on the plain ground, moved a little. */
export function sparse(gs: Gaussian3[], seed = 3) {
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), noise = () => 0.03 * (rand() + rand() + rand() - 1.5);
  return gs.filter(g => g.mu[2] > -5 && rand() < (g.mu[1] < 0.05 ? 0.04 : 0.028)).map(g => ({ mu: g.mu.map(v => v + noise()) as V3, color: g.color }));
}

export function initialize3(points: { mu: V3; color: V3 }[]): Gaussian3[] {
  return points.map(({ mu, color }) => {
    const near = points.map(p => sqrt(dot(sub(p.mu, mu), sub(p.mu, mu)))).sort((a, b) => a - b).slice(1, 4), r = near.reduce((s, d) => s + d, 0) / near.length;
    return { mu, axes: SPHERE, scale: [r, r, r], color, opacity: 0.1 };
  });
}

export const dots = (points: { mu: V3; color: V3 }[], r = 0.05): Gaussian3[] => points.map(({ mu, color }) => ({ mu, axes: SPHERE, scale: [r, r, r], color, opacity: 1 }));

/** NeRF's way on the same Gaussians: every pixel asks the scene at `samples` points along its ray; each Gaussian's density is set so that one crossing gives its opacity. */
export function march(gs: Gaussian3[], c: Camera, samples: number, background: V3) {
  const grid = cells(gs), { W, H } = c, out = new Float64Array(3 * W * H);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const a = (px + 0.5 - W / 2) / c.f, b = -(py + 0.5 - H / 2) / c.f;
    const d = unit([c.fwd[0] + a * c.right[0] + b * c.up[0], c.fwd[1] + a * c.right[1] + b * c.up[1], c.fwd[2] + a * c.right[2] + b * c.up[2]]);
    let t0 = 0, t1 = 1e9;
    for (let i = 0; i < 3; i++) {
      const u = (grid.lo[i] - c.eye[i]) / d[i], v = (grid.hi[i] - c.eye[i]) / d[i];
      t0 = max(t0, min(u, v)); t1 = min(t1, max(u, v));
    }
    let T = 1; const k = 3 * (py * W + px);
    if (t1 > t0) {
      const step = (t1 - t0) / samples;
      for (let j = 0; j < samples && T > 1e-3; j++) {
        const t = t0 + (j + 0.5) * step, x: V3 = [c.eye[0] + t * d[0], c.eye[1] + t * d[1], c.eye[2] + t * d[2]];
        const list = grid.at(x);
        if (!list) continue;
        let sigma = 0, r = 0, g = 0, bl = 0;
        for (const n of list) {
          const q = gs[n], e = sub(x, q.mu);
          let m = 0;
          for (let i = 0; i < 3; i++) { const p = dot(e, q.axes[i]) / q.scale[i]; m += p * p; }
          if (m > 18) continue;
          const s = grid.density[n] * exp(-0.5 * m);
          sigma += s; r += s * q.color[0]; g += s * q.color[1]; bl += s * q.color[2];
        }
        if (sigma < 1e-6) continue;
        const alpha = 1 - exp(-sigma * step), w = (T * alpha) / sigma;
        out[k] += w * r; out[k + 1] += w * g; out[k + 2] += w * bl;
        T *= 1 - alpha;
      }
    }
    for (let i = 0; i < 3; i++) out[k + i] += T * background[i];
  }
  return out;
}

const CELL = 0.15, built = new WeakMap<Gaussian3[], ReturnType<typeof bin>>();
const cells = (gs: Gaussian3[]) => built.get(gs) ?? (built.set(gs, bin(gs)), built.get(gs)!);
/** The Gaussians that reach each cell of a grid, so that a sample asks only its neighbours. */
function bin(gs: Gaussian3[]) {
  const lo: V3 = [Infinity, Infinity, Infinity], hi: V3 = [-Infinity, -Infinity, -Infinity];
  const reach = gs.map(g => 3 * max(...g.scale));
  gs.forEach((g, n) => { for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], g.mu[i] - reach[n]); hi[i] = max(hi[i], g.mu[i] + reach[n]); } });
  const size = [0, 1, 2].map(i => ceil((hi[i] - lo[i]) / CELL)), lists: (number[] | undefined)[] = [];
  const id = (i: number, j: number, k: number) => (i * size[1] + j) * size[2] + k;
  gs.forEach((g, n) => {
    const [a, b] = [0, 1].map(e => [0, 1, 2].map(i => floor((g.mu[i] + (e ? reach[n] : -reach[n]) - lo[i]) / CELL)));
    for (let i = a[0]; i <= b[0]; i++) for (let j = a[1]; j <= b[1]; j++) for (let k = a[2]; k <= b[2]; k++) (lists[id(i, j, k)] ??= []).push(n);
  });
  const density = gs.map(g => -Math.log(1 - min(g.opacity, 0.99)) / (sqrt(2 * Math.PI) * min(...g.scale)));
  const at = (x: V3) => {
    const i = floor((x[0] - lo[0]) / CELL), j = floor((x[1] - lo[1]) / CELL), k = floor((x[2] - lo[2]) / CELL);
    return i < 0 || j < 0 || k < 0 || i >= size[0] || j >= size[1] || k >= size[2] ? undefined : lists[id(i, j, k)];
  };
  return { lo, hi, at, density };
}
