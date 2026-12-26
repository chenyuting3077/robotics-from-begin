/** The 2D figures of lecture 22 on FAST-LIVO2: where each sensor alone fails, the raycast, the loop, the time line, the sequential update, the LiDAR update, the voxel map and the image patches. */
import { canvas } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE, YELLOW } from '../../lib/colors';
import { arrow, block, blockPx, dot, line, small, type Pt } from '../../lib/draw';
import { label } from '../../lib/figure';

type Ctx = CanvasRenderingContext2D;
const { cos, sin, sqrt, abs, min, max, PI, hypot } = Math, D = PI / 180;
const clamp = (x: number, lo = 0, hi = 1) => min(hi, max(lo, x));


/** The blocks of one camera frame, in the order they run; `at` is the centre, as a fraction of the figure. */
export const BLOCKS: { name: string; sub: string; c: string; at: Pt; off?: string }[] = [
  { name: 'Forward propagation', sub: 'the IMU predicts the state', c: ORANGE, at: [0.16, 0.15] },
  { name: 'Backward propagation', sub: 'each point to the scan’s end', c: BLUE, at: [0.16, 0.45] },
  { name: 'LiDAR update', sub: 'points to the map’s planes', c: BLUE, at: [0.44, 0.45] },
  { name: 'Map geometry', sub: 'the scan into the voxels', c: BLUE, at: [0.72, 0.45] },
  { name: 'Visual submap', sub: 'the map’s points in view', c: GREEN, at: [0.16, 0.75], off: 'raycast: off by default' },
  { name: 'Visual update', sub: 'patches, coarse to fine', c: GREEN, at: [0.44, 0.75], off: 'inverse compositional: off by default' },
  { name: 'Visual map', sub: 'new points and patches', c: GREEN, at: [0.72, 0.75], off: 'normal refine: not in the code' },
];

/** The loop of one camera frame with block `active` lit; with `code`, what the public code does not run by default. */
export function drawLoop(id: string, active: number, code = false) {
  const { g, w, h } = canvas(id), bw = w * 0.245, bh = h * 0.15, at = (i: number): Pt => [BLOCKS[i].at[0] * w, BLOCKS[i].at[1] * h];
  const mx = w * 0.925, my0 = h * 0.33, my1 = h * 0.86, mw = w * 0.11;
  const edge = (i: number, side: 'l' | 'r' | 't' | 'b'): Pt => { const [x, y] = at(i); return side === 'l' ? [x - bw / 2, y] : side === 'r' ? [x + bw / 2, y] : side === 't' ? [x, y - bh / 2] : [x, y + bh / 2]; };
  const grey = '#555';
  arrow(g, [edge(0, 'b'), edge(1, 't')], grey); arrow(g, [edge(1, 'r'), edge(2, 'l')], grey); arrow(g, [edge(2, 'r'), edge(3, 'l')], grey);
  arrow(g, [edge(3, 'r'), [mx - mw / 2, at(3)[1]]], grey);
  arrow(g, [edge(2, 'b'), [at(2)[0], h * 0.6], [at(4)[0], h * 0.6], edge(4, 't')], grey);
  arrow(g, [edge(4, 'r'), edge(5, 'l')], grey); arrow(g, [edge(5, 'r'), edge(6, 'l')], grey);
  arrow(g, [edge(6, 'r'), [mx - mw / 2, at(6)[1]]], grey);
  arrow(g, [edge(5, 'b'), [at(5)[0], h * 0.95], [w * 0.015, h * 0.95], [w * 0.015, at(0)[1]], edge(0, 'l')], grey, 2, [6, 5]);
  small(g, 'the state, to the next frame', [w * 0.3, h * 0.95 + 11], GREY);
  g.fillStyle = '#161616'; g.strokeStyle = active === 7 ? WHITE : '#666'; g.lineWidth = active === 7 ? 2.5 : 1.5;
  g.beginPath(); g.roundRect(mx - mw / 2, my0, mw, my1 - my0, 10); g.fill(); g.stroke();
  label(g, 'Voxel', [mx, (my0 + my1) / 2 - 10], WHITE); label(g, 'map', [mx, (my0 + my1) / 2 + 10], WHITE);
  if (code) small(g, 'sliding: off', [mx, my1 + 14], YELLOW);
  const px = blockPx(g, bw, BLOCKS);
  BLOCKS.forEach((b, i) => {
    const [x, y] = at(i);
    block(g, [x, y], bw, bh, b.name, b.sub, b.c, i === active, px);
    if (code && b.off) b.off.split(': ').forEach((part, k) => small(g, k ? part : `${part}:`, [x, y + bh / 2 + 12 + 14 * k], YELLOW));
  });
}


/** One camera period of LiDAR points and IMU readings; `s` runs through gathering the scan, forward propagation, then moving each point to the scan's end. */
export function drawTimeline(id: string, s: number) {
  const { g, w, h } = canvas(id), l = 96, r = w - 24, t0 = 0.55, t1 = 2.25, x = (t: number) => l + (r - l) * (t - t0) / (t1 - t0);
  const gather = clamp(s / 0.55), fwd = clamp((s - 0.6) / 0.15), back = clamp((s - 0.8) / 0.2), now = 1 + gather;
  const yCam = h * 0.14, yImu = h * 0.34, yL0 = h * 0.5, yL1 = h * 0.86;
  small(g, 'Camera', [l - 14, yCam], GREEN, 'right'); small(g, 'IMU', [l - 14, yImu], ORANGE, 'right'); small(g, 'LiDAR', [l - 14, (yL0 + yL1) / 2], BLUE, 'right');
  for (const [t, name] of [[1, 't_{k−1}'], [2, 't_k']] as const) {
    line(g, [[x(t), yCam - 16], [x(t), yL1 + 8]], '#444', 1.5, [5, 5]);
    small(g, name.replace('_{k−1}', 'ₖ₋₁').replace('_k', 'ₖ'), [x(t), yL1 + 22], GREY);
    if (t <= now + 1e-9) { g.fillStyle = GREEN; g.beginPath(); g.roundRect(x(t) - 13, yCam - 10, 26, 20, 4); g.fill(); dot(g, [x(t), yCam], 5, '#111'); }
  }
  for (let t = 0.6; t <= now + 1e-9; t += 0.05) line(g, [[x(t), yImu - 8], [x(t), yImu + 8]], ORANGE, 2);
  // points arrive in order, about once a millisecond; each one's height stands for its range
  for (let j = 0; ; j++) {
    const t = 0.6 + j * 0.012; if (t > now) break;
    const y = yL0 + (yL1 - yL0) * (0.5 + 0.42 * sin(j * 1.7) * cos(j * 0.31));
    const mine = t >= 1, px = mine && back > 0 ? x(t) + (x(2) - x(t)) * back : x(t);
    dot(g, [px, y], 2.6, mine ? BLUE : `${BLUE}55`);
  }
  if (gather > 0 && gather < 1) line(g, [[x(now), yCam - 16], [x(now), yL1 + 8]], WHITE, 1.5);
  if (gather === 1) label(g, 'scan k: the points between two images', [(x(1) + x(2)) / 2, yL0 - 12], BLUE);
  if (fwd > 0) { arrow(g, [[x(1), yImu - 20], [x(1) + (x(2) - x(1)) * fwd, yImu - 20]], ORANGE, 3); label(g, 'forward propagation', [(x(1) + x(2)) / 2, yImu - 38], ORANGE); }
  if (back > 0) label(g, 'backward propagation: each point as if measured at tₖ', [(x(1) + x(2)) / 2, yL1 + 40], BLUE);
}


type M2 = [number, number, number, number];
const inv2 = ([a, b, c, d]: M2): M2 => { const k = a * d - b * c; return [d / k, -b / k, -c / k, a / k]; };
/** A Kalman update of the mean `m` and covariance `P` by one number, `z` = h·x with noise variance `R`. */
function update(m: Pt, P: M2, hv: Pt, z: number, R: number): [Pt, M2] {
  const Ph: Pt = [P[0] * hv[0] + P[1] * hv[1], P[2] * hv[0] + P[3] * hv[1]], S = hv[0] * Ph[0] + hv[1] * Ph[1] + R, K: Pt = [Ph[0] / S, Ph[1] / S], e = z - (hv[0] * m[0] + hv[1] * m[1]);
  return [[m[0] + K[0] * e, m[1] + K[1] * e], [P[0] - K[0] * Ph[0], P[1] - K[0] * Ph[1], P[2] - K[1] * Ph[0], P[3] - K[1] * Ph[1]]];
}
/** In a corridor, the LiDAR fixes where the robot is across it, and the camera, from the texture on the walls, where it is along it. */
export const PRIOR: [Pt, M2] = [[0, 0], [0.9 ** 2, 0.25, 0.25, 0.75 ** 2]];
export const LIDAR = { h: [0, 1] as Pt, z: -0.45, R: 0.12 ** 2 }, CAMERA = { h: [1, 0] as Pt, z: 0.55, R: 0.22 ** 2 };
export function sequential() {
  const one = update(...PRIOR, LIDAR.h, LIDAR.z, LIDAR.R), two = update(...one, CAMERA.h, CAMERA.z, CAMERA.R);
  // all at once: the information form with both rows
  const Pi = inv2(PRIOR[1]), I: M2 = [Pi[0] + 1 / CAMERA.R, Pi[1], Pi[2], Pi[3] + 1 / LIDAR.R], P = inv2(I);
  const b: Pt = [Pi[0] * PRIOR[0][0] + Pi[1] * PRIOR[0][1] + CAMERA.z / CAMERA.R, Pi[2] * PRIOR[0][0] + Pi[3] * PRIOR[0][1] + LIDAR.z / LIDAR.R];
  const both: [Pt, M2] = [[P[0] * b[0] + P[1] * b[1], P[2] * b[0] + P[3] * b[1]], P];
  return { prior: PRIOR, one, two, both };
}
function ellipse(m: Pt, [a, b, , d]: M2, to: (p: Pt) => Pt): Pt[] {
  const tr = (a + d) / 2, q = sqrt(((a - d) / 2) ** 2 + b * b), l1 = tr + q, l2 = tr - q, th = 0.5 * Math.atan2(2 * b, a - d);
  return Array.from({ length: 73 }, (_, k) => { const t = (k / 72) * 2 * PI, u = 2 * sqrt(l1) * cos(t), v = 2 * sqrt(l2) * sin(t); return to([m[0] + u * cos(th) - v * sin(th), m[1] + u * sin(th) + v * cos(th)]); });
}
export function drawSequential(id: string, stage: number) {
  const { g, w, h } = canvas(id), s = min(w, h) * 0.2, cx = w / 2, cy = h / 2 + 6, to = ([x, y]: Pt): Pt => [cx + x * s, cy - y * s], { prior, one, two, both } = sequential();
  line(g, [[cx - 2.4 * s, cy], [cx + 2.4 * s, cy]], '#3a3a3a', 1.5); line(g, [[cx, cy - 2.1 * s], [cx, cy + 2.1 * s]], '#3a3a3a', 1.5);
  small(g, 'along the corridor', [cx - 2.4 * s, cy - 12], GREY, 'left'); small(g, 'across', [cx + 8, cy - 2.1 * s + 6], GREY, 'left');
  const band = (c: string, horiz: boolean, z: number, R: number) => {
    const k = 2 * sqrt(R) * s; g.fillStyle = `${c}22`;
    if (horiz) g.fillRect(cx - 2.4 * s, to([0, z])[1] - k, 4.8 * s, 2 * k); else g.fillRect(to([z, 0])[0] - k, cy - 2.1 * s, 2 * k, 4.2 * s);
  };
  if (stage >= 1) band(BLUE, true, LIDAR.z, LIDAR.R);
  if (stage >= 2) band(GREEN, false, CAMERA.z, CAMERA.R);
  line(g, ellipse(...prior, to), stage === 0 ? ORANGE : `${ORANGE}66`, stage === 0 ? 3 : 1.5);
  if (stage >= 1) line(g, ellipse(...one, to), stage === 1 ? BLUE : `${BLUE}88`, stage === 1 ? 3 : 1.5);
  if (stage >= 2) { line(g, ellipse(...two, to), GREEN, 3); line(g, ellipse(...both, to), WHITE, 1.5, [5, 4]); }
  const tagAt = (m: Pt, P: M2, dx: number, dy: number): Pt => { const p = to(m); return [p[0] + dx * s * sqrt(P[0]), p[1] - dy * s * sqrt(P[3])]; };
  label(g, 'IMU prior', tagAt(...prior, -1.5, 2.15), ORANGE);
  if (stage >= 1) label(g, 'after the LiDAR', tagAt(...one, -2.6, -2.6), BLUE);
  if (stage >= 2) label(g, 'after the camera', tagAt(...two, 0, -4.2), GREEN);
}


type Wall = [Pt, Pt];
/** A room seen from above, with a short wall inside so no direction is left free. */
export const WALLS: Wall[] = [[[-3, -2], [3, -2]], [[3, -2], [3, 2]], [[3, 2], [-3, 2]], [[-3, 2], [-3, -2]], [[0.8, -2], [0.8, -0.7]]];
export const TRUE_POSE: [number, number, number] = [-0.6, 0.3, 10 * D], START: [number, number, number] = [-0.95, 0.6, 1 * D];
const P0 = [0.4 ** 2, 0.4 ** 2, (8 * D) ** 2], SIGMA = 0.03;
const place = ([x, y, th]: number[], [px, py]: Pt): Pt => [x + cos(th) * px - sin(th) * py, y + sin(th) * px + cos(th) * py];
/** What the LiDAR sees from the true pose, every 3°, in its own frame. */
export const SCAN: Pt[] = (() => {
  const [x, y, th] = TRUE_POSE, out: Pt[] = [];
  for (let k = 0; k < 120; k++) {
    const a = th + k * 3 * D, dx = cos(a), dy = sin(a); let best = Infinity;
    for (const [[ax, ay], [bx, by]] of WALLS) {
      const ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex; if (abs(den) < 1e-9) continue;
      const tt = ((ax - x) * ey - (ay - y) * ex) / den, u = ((ax - x) * dy - (ay - y) * dx) / den;
      if (tt > 0 && u >= 0 && u <= 1) best = min(best, tt);
    }
    // a small, fixed wobble stands in for the ranging noise
    const rr = best + 0.02 * sin(k * 2.3);
    out.push([cos(k * 3 * D) * rr, sin(k * 3 * D) * rr]);
  }
  return out;
})();
/** The plane a map point falls on, if it is close to one: the voxel it lands in has a plane only near a wall. */
function nearest(p: Pt): { q: Pt; n: Pt; d: number } | null {
  let out: { q: Pt; n: Pt; d: number } | null = null;
  for (const [[ax, ay], [bx, by]] of WALLS) {
    const ex = bx - ax, ey = by - ay, L = hypot(ex, ey), u = ((p[0] - ax) * ex + (p[1] - ay) * ey) / (L * L);
    if (u < -0.02 || u > 1.02) continue;
    const n: Pt = [-ey / L, ex / L], d = (p[0] - ax) * n[0] + (p[1] - ay) * n[1];
    if (abs(d) < 0.35 && (!out || abs(d) < abs(out.d))) out = { q: [ax, ay], n, d };
  }
  return out;
}
/** Each iterate of the update: x̂ᵏ⁺¹ = x̂ᵏ ⊞ (−K zᵏ − (I − K Hᵏ)(x̂ᵏ ⊟ x̂)), in its information form, on (x, y, θ). */
export const ITERATES: number[][] = (() => {
  const xs = [START.slice()];
  for (let k = 0; k < 6; k++) {
    const x = xs[k], A = [[1 / P0[0], 0, 0], [0, 1 / P0[1], 0], [0, 0, 1 / P0[2]]], bvec = [0, 0, 0].map((_, i) => -(x[i] - START[i]) / P0[i]);
    for (const pb of SCAN) {
      const pg = place(x, pb), m = nearest(pg); if (!m) continue;
      const dth: Pt = [-sin(x[2]) * pb[0] - cos(x[2]) * pb[1], cos(x[2]) * pb[0] - sin(x[2]) * pb[1]], H = [m.n[0], m.n[1], m.n[0] * dth[0] + m.n[1] * dth[1]];
      for (let i = 0; i < 3; i++) { bvec[i] -= H[i] * m.d / SIGMA ** 2; for (let j = 0; j < 3; j++) A[i][j] += H[i] * H[j] / SIGMA ** 2; }
    }
    xs.push(x.map((v, i) => v + solve3(A, bvec)[i]));
  }
  return xs;
})();
function solve3(A: number[][], b: number[]) {
  const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const d = det(A);
  return [0, 1, 2].map(c => det(A.map((row, r) => row.map((v, k) => (k === c ? b[r] : v)))) / d);
}
/** How the iterate `k` fits: residual of the points on planes, and how far it is from the true pose. */
export function lidarFit(k: number) {
  const x = ITERATES[k], ds = SCAN.map(pb => nearest(place(x, pb))).filter(Boolean).map(m => m!.d);
  return { used: ds.length, rms: sqrt(ds.reduce((a, d) => a + d * d, 0) / max(1, ds.length)), off: hypot(x[0] - TRUE_POSE[0], x[1] - TRUE_POSE[1]), turn: abs(x[2] - TRUE_POSE[2]) / D };
}
export function drawLidar(id: string, k: number) {
  const { g, w, h } = canvas(id), s = min((w - 40) / 6.4, (h - 30) / 4.4), to = ([x, y]: Pt): Pt => [w / 2 + x * s, h / 2 - y * s + 4], x = ITERATES[k];
  for (let gx = -3; gx <= 3; gx += 0.5) line(g, [to([gx, -2]), to([gx, 2])], '#222', 1);
  for (let gy = -2; gy <= 2; gy += 0.5) line(g, [to([-3, gy]), to([3, gy])], '#222', 1);
  for (const [a, b] of WALLS) line(g, [to(a), to(b)], BLUE, 4);
  const robot = (p: number[], c: string, fill: boolean) => {
    const pts = ([[0.28, 0], [-0.18, 0.16], [-0.18, -0.16]] as Pt[]).map(q => to(place(p, q)));
    g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath();
    if (fill) { g.fillStyle = c; g.fill(); } else { g.strokeStyle = c; g.lineWidth = 2; g.stroke(); }
  };
  robot(TRUE_POSE, GREY, false);
  for (const pb of SCAN) {
    const pg = place(x, pb), m = nearest(pg);
    if (m) { line(g, [to(pg), to([pg[0] - m.d * m.n[0], pg[1] - m.d * m.n[1]])], YELLOW, 2); dot(g, to(pg), 2.6, WHITE); } else dot(g, to(pg), 2.6, '#666');
  }
  robot(x, ORANGE, true);
}


type Seg = { a: Pt; b: Pt };
/** Walls and a round pillar seen from above, sampled as a LiDAR would leave them in the map. */
const SCENE: Seg[] = [{ a: [0.2, 0.25], b: [5.8, 0.25] }, { a: [0.25, 0.2], b: [0.25, 3.8] }, { a: [2.1, 3.75], b: [5.8, 2.2] }];
export const CLOUD: Pt[] = (() => {
  const pts: Pt[] = [];
  let k = 0;
  const wob = () => 0.012 * sin(++k * 12.9898) * cos(k * 78.233);
  for (const { a, b } of SCENE) { const L = hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.07); for (let i = 0; i <= n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t + wob(), a[1] + (b[1] - a[1]) * t + wob()]); } }
  for (let i = 0; i < 60; i++) { const t = (i / 60) * 2 * PI; pts.push([3.4 + 0.45 * cos(t) + wob(), 1.6 + 0.45 * sin(t) + wob()]); }
  for (let i = 0; i < 26; i++) { const t = i / 26; pts.push([1.3 + 0.8 * t + wob(), 2.3 + 0.25 * sin(t * 9) + wob()]); }
  return pts;
})();
type Cell = { x: number; y: number; size: number; layer: number; kind: 'plane' | 'split' | 'none' | 'few'; pts: Pt[]; c?: Pt; dir?: Pt; n?: Pt; kids?: Cell[] };
/** Fits a plane, here a line, to the points of a voxel, and splits the voxel into four while it is not one, down to `layers` below the root. */
function build(x: number, y: number, size: number, layer: number, pts: Pt[], layers: number): Cell {
  if (pts.length < 5) return { x, y, size, layer, kind: 'few', pts };
  const c: Pt = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
  let sxx = 0, sxy = 0, syy = 0;
  for (const [px, py] of pts) { sxx += (px - c[0]) ** 2; sxy += (px - c[0]) * (py - c[1]); syy += (py - c[1]) ** 2; }
  sxx /= pts.length; sxy /= pts.length; syy /= pts.length;
  const tr = (sxx + syy) / 2, q = sqrt(((sxx - syy) / 2) ** 2 + sxy ** 2), small2 = tr - q, th = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  // the smallest eigenvalue is the plane's thickness squared; the threshold is set for this figure's scale
  if (small2 < 0.0005) return { x, y, size, layer, kind: 'plane', pts, c, dir: [cos(th), sin(th)], n: [-sin(th), cos(th)] };
  if (layer >= layers) return { x, y, size, layer, kind: 'none', pts };
  const half = size / 2, kids = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const kx = x + i * half, ky = y + j * half; return build(kx, ky, half, layer + 1, pts.filter(p => p[0] >= kx && p[0] < kx + half && p[1] >= ky && p[1] < ky + half), layers); });
  return { x, y, size, layer, kind: 'split', pts, kids };
}
export function voxelMap(layers: number) {
  const roots: Cell[] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) roots.push(build(i, j, 1, 0, CLOUD.filter(p => p[0] >= i && p[0] < i + 1 && p[1] >= j && p[1] < j + 1), layers));
  const leaves: Cell[] = [], walk = (c: Cell) => (c.kids ? c.kids.forEach(walk) : leaves.push(c));
  roots.forEach(walk);
  return { roots, leaves };
}
export function drawVoxels(id: string, layers: number) {
  const { g, w, h } = canvas(id), s = min((w - 30) / 6, (h - 30) / 4), ox = (w - 6 * s) / 2, oy = (h + 4 * s) / 2, to = ([x, y]: Pt): Pt => [ox + x * s, oy - y * s];
  const { leaves } = voxelMap(layers);
  for (const c of leaves) { g.strokeStyle = c.layer ? '#2c2c2c' : '#3a3a3a'; g.lineWidth = 1; const [x0, y0] = to([c.x, c.y + c.size]); g.strokeRect(x0, y0, c.size * s, c.size * s); }
  for (let i = 0; i <= 6; i++) line(g, [to([i, 0]), to([i, 4])], '#444', 1);
  for (let j = 0; j <= 4; j++) line(g, [to([0, j]), to([6, j])], '#444', 1);
  let k = 0;
  for (const c of leaves) {
    if (c.kind === 'plane') {
      const along = c.pts.map(p => (p[0] - c.c![0]) * c.dir![0] + (p[1] - c.c![1]) * c.dir![1]), lo = min(...along), hi = max(...along);
      line(g, [to([c.c![0] + c.dir![0] * lo, c.c![1] + c.dir![1] * lo]), to([c.c![0] + c.dir![0] * hi, c.c![1] + c.dir![1] * hi])], BLUE, 4);
      line(g, [to(c.c!), to([c.c![0] + c.n![0] * 0.16 * c.size * 2, c.c![1] + c.n![1] * 0.16 * c.size * 2])], WHITE, 1.5);
      for (const p of c.pts) { dot(g, to(p), 1.8, '#9cc3f5'); if (++k % 9 === 0) { g.strokeStyle = GREEN; g.lineWidth = 1.5; const [px, py] = to(p); g.strokeRect(px - 5, py - 5, 10, 10); } }
    } else for (const p of c.pts) dot(g, to(p), 1.8, c.kind === 'none' ? '#777' : '#555');
  }
}


type V3 = [number, number, number];
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const ry = (b: number, [x, y, z]: V3): V3 => [x * cos(b) + z * sin(b), y, -x * sin(b) + z * cos(b)];
/** The map point, 3 m in front of the reference camera, and the new camera, 35° round it. */
const P: V3 = [0, 0, 3], BETA = 35 * D, C2 = sub3(P, ry(BETA, [0, 0, 3])), STEP = 0.022, N = 8;
/** Brightness of the wall at a point on it, from its two coordinates along the wall. */
const texture = (s: number, t: number) => clamp(0.5 + 0.22 * sin(11 * s + 1) * cos(9 * t) + 0.2 * sin(17 * s - 13 * t + 2) + 0.1 * cos(29 * s + 3 * t));
function wall(alpha: number) {
  const n: V3 = [sin(alpha), 0, -cos(alpha)], e1: V3 = [cos(alpha), 0, sin(alpha)], e2: V3 = [0, 1, 0];
  const hit = (o: V3, d: V3) => { const k = dot3(sub3(P, o), n) / dot3(d, n), X: V3 = [o[0] + d[0] * k, o[1] + d[1] * k, o[2] + d[2] * k], r = sub3(X, P); return { X, I: texture(dot3(r, e1), dot3(r, e2)) }; };
  const seen = (X: V3) => { const c = ry(-BETA, sub3(X, C2)), u = c[0] / c[2], v = c[1] / c[2]; return hit(C2, ry(BETA, [u, v, 1])).I; };
  return { n, hit, seen };
}
/** The reference patch, and the new image sampled where the plane warp and the same-depth warp say each of its pixels went. */
export function patches(alphaDeg: number) {
  const { hit, seen } = wall(alphaDeg * D), ref: number[] = [], plane: number[] = [], depth: number[] = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i - (N - 1) / 2) * STEP, v = (j - (N - 1) / 2) * STEP, { X, I } = hit([0, 0, 0], [u, v, 1]);
    ref.push(I); plane.push(seen(X)); depth.push(seen([u * P[2], v * P[2], P[2]]));
  }
  return { ref, plane, depth };
}
export const rms = (a: number[], b: number[]) => sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);
export const bestTau = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0) / a.reduce((s, v) => s + v * v, 0);
function tile(g: Ctx, vals: number[], x: number, y: number, size: number, name: string, c: string, note: string) {
  const cell = size / N;
  vals.forEach((v, k) => { const q = Math.round(clamp(v) * 255); g.fillStyle = `rgb(${q},${q},${q})`; g.fillRect(x + (k % N) * cell, y + Math.floor(k / N) * cell, cell + 0.5, cell + 0.5); });
  g.strokeStyle = c; g.lineWidth = 2; g.strokeRect(x, y, size, size);
  label(g, name, [x + size / 2, y - 14], c); small(g, note, [x + size / 2, y + size + 16], GREY);
}
/** Seen from above: the reference camera, the new one, the wall at angle α, and the plane of the same depth; under it the three patches. */
export function drawWarp(id: string, alphaDeg: number) {
  const { g, w, h } = canvas(id), a = alphaDeg * D, top = h * 0.58, s = min(w / 6.5, (top - 30) / 4.4), to = ([x, , z]: V3): Pt => [w / 2 + x * s, top - 34 - z * s], { hit } = wall(a);
  const cam = (o: V3, b: number, c: string, name: string) => {
    const f = ry(b, [0, 0, 0.35]), l = ry(b, [-0.2, 0, 0.35]), r = ry(b, [0.2, 0, 0.35]);
    g.fillStyle = `${c === WHITE ? '#ffffff' : c}44`; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(...to(o)); g.lineTo(...to([o[0] + l[0], 0, o[2] + l[2]])); g.lineTo(...to([o[0] + r[0], 0, o[2] + r[2]])); g.closePath(); g.fill(); g.stroke();
    label(g, name, [to(o)[0], to(o)[1] + 16], c); void f;
  };
  const along: V3 = [cos(a), 0, sin(a)];
  line(g, [to([P[0] - along[0] * 1.1, 0, P[2] - along[2] * 1.1]), to([P[0] + along[0] * 1.1, 0, P[2] + along[2] * 1.1])], BLUE, 4);
  line(g, [to([-1.4, 0, 3]), to([1.4, 0, 3])], YELLOW, 2, [6, 5]);
  const half = ((N - 1) / 2) * STEP * 2.2;
  for (const u of [-half, half]) { const { X } = hit([0, 0, 0], [u, 0, 1]); line(g, [to([0, 0, 0]), to(X)], '#777', 1); line(g, [to(C2), to(X)], `${GREEN}88`, 1); dot(g, to(X), 3, BLUE); dot(g, to([u * 3, 0, 3]), 3, YELLOW); }
  cam([0, 0, 0], 0, WHITE, 'reference camera'); cam(C2, BETA, GREEN, 'new camera');
  label(g, 'the wall', to([P[0] + along[0] * 1.1 + 0.45, 0, P[2] + along[2] * 1.1]), BLUE); label(g, 'same depth', [to([-1.4, 0, 3])[0] - 4, to([0, 0, 3])[1] - 14], YELLOW);
  const { ref, plane, depth } = patches(alphaDeg), size = min(w / 5, h * 0.27), gap = (w - 3 * size) / 4, y = top + 40;
  tile(g, ref, gap, y, size, 'reference patch', WHITE, '');
  tile(g, plane, gap * 2 + size, y, size, 'warped by the plane', BLUE, `error ${rms(plane, ref).toFixed(3)}`);
  tile(g, depth, gap * 3 + size * 2, y, size, 'warped by same depth', YELLOW, `error ${rms(depth, ref).toFixed(3)}`);
}
/** The same patch in a new image taken with another exposure: as it is, and scaled by the best τ. */
export function drawExposure(id: string, expo: number) {
  const { g, w, h } = canvas(id), { ref, plane } = patches(30), dim = plane.map(v => v * expo), tau = bestTau(dim, ref), fixed = dim.map(v => v * tau);
  const size = min(w / 5, h * 0.62), gap = (w - 3 * size) / 4, y = (h - size) / 2 + 4;
  tile(g, ref, gap, y, size, 'reference patch', WHITE, '');
  tile(g, dim, gap * 2 + size, y, size, `new image, exposure ×${expo.toFixed(2)}`, GREY, `error ${rms(dim, ref).toFixed(3)}`);
  tile(g, fixed, gap * 3 + size * 2, y, size, `times τ = ${tau.toFixed(2)}`, GREEN, `error ${rms(fixed, ref).toFixed(3)}`);
}

const robot = (g: Ctx, [x, y]: Pt, s: number, c: string, fill = true) => {
  const p: Pt[] = [[x, y - 0.34 * s], [x - 0.2 * s, y + 0.22 * s], [x + 0.2 * s, y + 0.22 * s]];
  g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath();
  if (fill) { g.fillStyle = c; g.fill(); } else { g.strokeStyle = c; g.lineWidth = 2; g.stroke(); }
};
const TEXTURE = ['#c0504d', '#e8c547', '#4f81bd', '#9bbb59', '#8064a2', '#f79646'];

function sensorsIn(g: Ctx, [cx, cy]: Pt, s: number, step: number, t: number) {
  const to = ([a, b]: Pt): Pt => [cx + a * s, cy - (b - 0.2) * s];
  const me: Pt = [0, -1.4], wall = step <= 2, fixed = step % 2 === 0;
  const dx = fixed ? 0 : wall ? 1.2 * sin(t * 1.7) : 1.1 * sin(t * 1.3), dy = fixed || wall ? 0 : 0.35 + 0.35 * sin(t * 1.9 + 1);
  const at: Pt = [me[0] + dx, me[1] + dy], half = 3 * Math.tan(35 * D);
  if (wall) {
    line(g, [to([-2.6, 1.6]), to([2.6, 1.6])], '#444', 6);
    if (step === 2) for (let k = 0; k < 10; k++) line(g, [to([-2.5 + k * 0.5, 1.6]), to([-2 + k * 0.5, 1.6])], TEXTURE[(k * 7) % 6], 6);
    g.fillStyle = '#ffffff0d'; g.beginPath(); g.moveTo(...to(at)); g.lineTo(...to([at[0] - half, 1.6])); g.lineTo(...to([at[0] + half, 1.6])); g.closePath(); g.fill();
    if (step === 1) { for (let a = -half + 0.1; a < half; a += 0.18) if (abs(a + dx) < 2.6) dot(g, to([a + dx, 1.6]), 2.6, BLUE); }
    else for (const a of [-1.75, -0.75, 0.25, 1.25]) line(g, [to(me), to([a, 1.6])], YELLOW, 1.5, [4, 4]);
  } else {
    line(g, [to([-2.6, 1.6]), to([1.4, 1.6]), to([1.4, -2.2])], step === 3 ? '#ddd' : '#444', 6);
    if (step === 4) { for (let a = -1.9; a < 1.4; a += 0.18) dot(g, to([a, 1.6]), 2.6, BLUE); for (let b = 1.5; b > -0.2; b -= 0.18) dot(g, to([1.4, b]), 2.6, BLUE); }
  }
  robot(g, to(me), s, fixed ? WHITE : '#ffffff66');
  if (!fixed) robot(g, to(at), s, ORANGE, false);
}
/** Where each sensor alone fails, side by side with the one that does not: by a long wall with a pattern on it (`scene` 0), the LiDAR slides and the camera holds; facing two blank walls (1), the camera wanders and the LiDAR holds. `t` in seconds moves the pose that cannot be fixed. */
export function drawSensorPair(id: string, scene: number, t: number) {
  const { g, w, h } = canvas(id), sc = min(w / 2 / 5.8, (h - 70) / 4.6);
  const halves: [number, string, string][] = scene === 0 ? [[1, 'the LiDAR: anywhere along the wall', ORANGE], [2, 'the camera: the pattern places it', GREEN]] : [[3, 'the camera: nothing to match', ORANGE], [4, 'the LiDAR: the corner places it', GREEN]];
  halves.forEach(([step, say, c], i) => {
    label(g, say, [w * (0.25 + 0.5 * i), 22], c);
    sensorsIn(g, [w * (0.25 + 0.5 * i), h / 2 + 10], sc, step, t);
  });
  small(g, 'white: where the robot really is · orange: where that sensor alone could put it', [w / 2, h - 12], GREY);
}

/** Lecture 22's close-range scene: the camera, a box too near for the LiDAR, and a far wall, with the map points both already have. */
const CAM: Pt = [0, -1.6], BLIND = 1, VOX = 0.5, HALF = 35 * D;
const BOX: [Pt, Pt] = [[0.05, -0.95], [0.75, -0.95]], FAR: [Pt, Pt] = [[-2.6, 1.2], [2.6, 1.2]];
const MAP_PTS: Pt[] = [...Array.from({ length: 21 }, (_, i): Pt => [-2.5 + 0.25 * i, 1.2]), ...Array.from({ length: 7 }, (_, i): Pt => [0.1 + 0.1 * i, -0.95])];
const bearing = ([x, y]: Pt) => Math.atan2(x - CAM[0], y - CAM[1]);
const voxel = ([x, y]: Pt) => `${Math.floor(x / VOX)},${Math.floor(y / VOX)}`;
const CELLS = 7, cellOf = (p: Pt) => Math.floor((bearing(p) + HALF) / (2 * HALF) * CELLS);
/** The voxel query, then, with `cast`, a ray through each image cell it left empty: which map points the visual update gets, and the samples each ray took. */
export function raycast(cast: boolean) {
  const hits: Pt[] = [];
  for (let a = -HALF; a <= HALF; a += 2 * D) {
    const dx = sin(a), dy = cos(a), tBox = (BOX[0][1] - CAM[1]) / dy, xb = CAM[0] + dx * tBox;
    if (xb >= BOX[0][0] && xb <= BOX[1][0]) continue;
    const tFar = (FAR[0][1] - CAM[1]) / dy;
    if (tFar > BLIND) hits.push([CAM[0] + dx * tFar, FAR[0][1]]);
  }
  const hitVox = new Set(hits.map(voxel)), inView = MAP_PTS.filter(p => abs(bearing(p)) <= HALF);
  const recalled = new Set(inView.filter(p => hitVox.has(voxel(p))));
  const filled = new Set([...recalled].map(cellOf)), rays: { cell: number; samples: Pt[]; found: boolean }[] = [];
  if (cast) for (let c = 0; c < CELLS; c++) {
    if (filled.has(c)) continue;
    const a = -HALF + (c + 0.5) * 2 * HALF / CELLS, samples: Pt[] = [];
    let found = false;
    for (let d = 0.3; d <= 4 && !found; d += 0.15) {
      const p: Pt = [CAM[0] + sin(a) * d, CAM[1] + cos(a) * d], here = inView.filter(q => voxel(q) === voxel(p) && cellOf(q) === c);
      samples.push(p);
      if (here.length) { here.forEach(q => recalled.add(q)); found = true; }
    }
    rays.push({ cell: c, samples, found });
  }
  return { hits, recalled, rays, empty: CELLS - filled.size };
}
function raycastIn(g: Ctx, [cx0, cy0]: Pt, s: number, cast: boolean) {
  const to = ([a, b]: Pt): Pt => [cx0 + a * s, cy0 - (b + 0.65) * s];
  const { hits, recalled, rays } = raycast(cast), [cx, cy] = to(CAM);
  g.strokeStyle = '#ffffff10'; g.lineWidth = 1;
  for (let x = -3; x <= 3; x += VOX) { g.beginPath(); g.moveTo(...to([x, -2.5])); g.lineTo(...to([x, 1.5])); g.stroke(); }
  for (let y = -2.5; y <= 1.5; y += VOX) { g.beginPath(); g.moveTo(...to([-3, y])); g.lineTo(...to([3, y])); g.stroke(); }
  line(g, [to(FAR[0]), to(FAR[1])], '#444', 6); line(g, [to(BOX[0]), to(BOX[1])], '#444', 8);
  g.strokeStyle = '#666'; g.setLineDash([4, 4]); g.beginPath(); g.arc(cx, cy, BLIND * s, 0, 7); g.stroke(); g.setLineDash([]);
  small(g, 'too near for the LiDAR', [cx, cy + BLIND * s + 12], GREY);
  for (const sgn of [-1, 1]) line(g, [[cx, cy], to([CAM[0] + sgn * 3.4 * sin(HALF), CAM[1] + 3.4 * cos(HALF)])], '#ffffff22', 1);
  hits.forEach(p => dot(g, to(p), 2.5, BLUE));
  rays.forEach(r => {
    const n = r.samples.length;
    line(g, [[cx, cy], to(r.samples[r.samples.length - 1])], `${YELLOW}88`, 1, [3, 4]);
    r.samples.slice(0, n).forEach(p => dot(g, to(p), 2, YELLOW));
  });
  MAP_PTS.forEach(p => dot(g, to(p), 4, recalled.has(p) ? GREEN : '#777'));
  robot(g, [cx, cy], s, WHITE);
}
/** The close-range scene side by side: the visual map points found by the voxel query alone, and with a ray cast through each part of the image it left empty. */
export function drawRaycastPair(id: string) {
  const { g, w, h } = canvas(id), s = min(w / 2 / 5.4, (h - 50) / 4.2);
  [[false, 'voxel query: the box is left out', ORANGE], [true, 'raycast: the box is found', GREEN]].forEach(([cast, say, c], i) => {
    label(g, say as string, [w * (0.25 + 0.5 * i), 22], c as string);
    g.save(); g.beginPath(); g.rect(w * 0.5 * i, 36, w / 2, h - 36); g.clip();
    raycastIn(g, [w * (0.25 + 0.5 * i), h / 2 + 8], s, cast as boolean);
    g.restore();
  });
}
