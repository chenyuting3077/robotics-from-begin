/** The 2D figures of lectures 16 and 17 on FAST-LIO and FAST-LIO2: the system, feature points, deskew, the residual, the size of the gain, the ikd-Tree and the moving map. */
import { canvas } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE, YELLOW } from '../../lib/colors';
import { arrow, block, dot, line, small, type Pt } from '../../lib/draw';
import { label } from '../../lib/figure';

const { cos, sin, sqrt, abs, min, max, round, PI, hypot, atan2 } = Math, D = PI / 180;
const clamp = (x: number, lo = 0, hi = 1) => min(hi, max(lo, x));
/** A repeatable stand-in for random numbers in [0, 1), so every reader sees the same figure. */
const noise = (k: number) => { const s = sin(k * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };


type Version = 1 | 2;
interface Part { name: string; sub: string; c: string; at: Pt; v1?: { name?: string; sub: string }; code?: string }
/** The blocks of one scan, in the order they run; `v1` is what FAST-LIO had there, `code` what the public code adds or changes. */
export const PARTS: Part[] = [
  { name: 'Forward propagation', sub: 'one step per IMU reading', c: ORANGE, at: [0.15, 0.14], code: 'the mean of|two readings' },
  { name: 'Points accumulation', sub: 'raw points, 10 to 100 ms', c: BLUE, at: [0.15, 0.44], v1: { name: 'Feature extraction', sub: 'planar and edge points' }, code: 'plus a 0.5 m|voxel filter' },
  { name: 'Backward propagation', sub: 'each point to the scan’s end', c: BLUE, at: [0.42, 0.44] },
  { name: 'Residual computation', sub: 'each point to its plane', c: BLUE, at: [0.69, 0.44], v1: { sub: 'to a plane or an edge' }, code: 'kNN again only|after convergence' },
  { name: 'State update', sub: 'the iterated Kalman update', c: BLUE, at: [0.69, 0.76], code: 'noise 0.001|for every point' },
  { name: 'Odometry', sub: '10 to 100 Hz', c: WHITE, at: [0.42, 0.76], v1: { sub: '10 to 50 Hz' } },
];
export const MAP_NAME = { 1: 'k-d tree', 2: 'ikd-Tree' } as const;

/** The system with part `active` lit (the map is part 6); `ver` 1 is FAST-LIO, 2 FAST-LIO2; with `code`, notes on the public code. */
export function drawSystem(id: string, active: number, ver: Version, code = false) {
  const { g, w, h } = canvas(id), bw = w * 0.24, bh = h * 0.15, at = (i: number): Pt => [PARTS[i].at[0] * w, PARTS[i].at[1] * h];
  const mx = w * 0.935, mw = w * 0.1, my0 = h * 0.3, my1 = h * 0.9, grey = '#555';
  const edge = (i: number, side: 'l' | 'r' | 't' | 'b', dx = 0): Pt => { const [x, y] = at(i); return side === 'l' ? [x - bw / 2, y] : side === 'r' ? [x + bw / 2, y] : side === 't' ? [x + dx, y - bh / 2] : [x + dx, y + bh / 2]; };
  arrow(g, [edge(0, 'r'), [at(2)[0], at(0)[1]], edge(2, 't')], grey);
  small(g, 'prior, IMU poses', [at(2)[0] + 8, (at(0)[1] + at(2)[1]) / 2 - 6], GREY, 'left');
  arrow(g, [edge(1, 'r'), edge(2, 'l')], grey); arrow(g, [edge(2, 'r'), edge(3, 'l')], grey);
  const side = w * 0.1;
  arrow(g, [edge(3, 'b', -side), edge(4, 't', -side)], grey);
  arrow(g, [edge(4, 't', side), edge(3, 'b', side)], grey);
  if (!code) { small(g, 'not converged:', [at(3)[0], (at(3)[1] + at(4)[1]) / 2 - 8], GREY); small(g, 'again', [at(3)[0], (at(3)[1] + at(4)[1]) / 2 + 8], GREY); }
  arrow(g, [edge(4, 'l'), edge(5, 'r')], grey);
  arrow(g, [[mx - mw / 2, at(3)[1]], edge(3, 'r')], grey); small(g, 'kNN', [(at(3)[0] + bw / 2 + mx - mw / 2) / 2, at(3)[1] - 12], GREY);
  arrow(g, [edge(4, 'r'), [mx - mw / 2, at(4)[1]]], grey); small(g, 'insert', [(at(4)[0] + bw / 2 + mx - mw / 2) / 2, at(4)[1] - 12], GREY);
  arrow(g, [edge(5, 'b'), [at(5)[0], h * 0.96], [w * 0.015, h * 0.96], [w * 0.015, at(0)[1]], edge(0, 'l')], grey, 2, [6, 5]);
  small(g, 'the state, to the next scan', [w * 0.24, h * 0.96 - 11], GREY);
  g.fillStyle = active === 6 ? '#ffffff22' : '#161616'; g.strokeStyle = active === 6 ? WHITE : '#666'; g.lineWidth = active === 6 ? 2.5 : 1.5;
  g.beginPath(); g.roundRect(mx - mw / 2, my0, mw, my1 - my0, 10); g.fill(); g.stroke();
  label(g, MAP_NAME[ver], [mx, (my0 + my1) / 2], WHITE);
  if (ver === 2 && !code) small(g, 'changed', [mx, my0 - 12], YELLOW);
  if (code) ['moved before', 'the update'].forEach((t, k) => small(g, t, [mx, my1 + 12 + 14 * k], YELLOW));
  if (ver === 1) ['rebuilt', 'every scan'].forEach((t, k) => small(g, t, [mx, my1 + 12 + 14 * k], GREY));
  PARTS.forEach((p, i) => {
    const old = ver === 1 && p.v1, name = old ? p.v1!.name ?? p.name : p.name, sub = old ? p.v1!.sub : p.sub;
    block(g, at(i), bw, bh, name, sub, p.c, i === active);
    if (ver === 2 && p.v1 && !code && i !== 5) small(g, 'changed', [at(i)[0], at(i)[1] - bh / 2 - 10], YELLOW);
    if (code && p.code) {
      p.code.split('|').forEach((t, k) => small(g, t, [at(i)[0], at(i)[1] + bh / 2 + 12 + 14 * k], YELLOW));
    }
  });
}


type Pose = [number, number, number];
const ROOM: [Pt, Pt][] = [[[-4, -2.5], [4, -2.5]], [[4, -2.5], [4, 2.5]], [[4, 2.5], [-4, 2.5]], [[-4, 2.5], [-4, -2.5]], [[1.2, -2.5], [1.2, -0.6]]];
const apply = ([x, y, t]: Pose, [px, py]: Pt): Pt => [x + cos(t) * px - sin(t) * py, y + sin(t) * px + cos(t) * py];
const unapply = ([x, y, t]: Pose, [px, py]: Pt): Pt => { const dx = px - x, dy = py - y; return [cos(t) * dx + sin(t) * dy, -sin(t) * dx + cos(t) * dy]; };
function cast(walls: [Pt, Pt][], o: Pt, a: number): Pt {
  const dx = cos(a), dy = sin(a); let best = Infinity;
  for (const [[ax, ay], [bx, by]] of walls) {
    const ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex; if (abs(den) < 1e-12) continue;
    const t = ((ax - o[0]) * ey - (ay - o[1]) * ex) / den, u = ((ax - o[0]) * dy - (ay - o[1]) * dx) / den;
    if (t > 1e-6 && u >= 0 && u <= 1) best = min(best, t);
  }
  return [o[0] + dx * best, o[1] + dy * best];
}
/** The robot's pose during one turn of the LiDAR, `s` from 0 to 1; the motion is exaggerated so the bend is easy to see. */
const poseAt = (s: number): Pose => [-1.6 + 1.3 * s, -0.4 + 0.35 * s * s, (5 + 28 * s) * D];
/** One turn of the LiDAR: each point in the LiDAR's frame at its own moment, and that moment. */
export const TURN = Array.from({ length: 180 }, (_, k) => {
  const s = k / 180, pose = poseAt(s), hit = cast(ROOM, [pose[0], pose[1]], pose[2] + 2 * k * D);
  return { s, local: unapply(pose, hit), hit };
});
/** Each point drawn in the frame of the scan's end, moved by a fraction `fix` of the way to where it was really measured. */
export function deskew(fix: number) {
  const end = poseAt(1);
  return TURN.map(({ local, hit }) => { const raw = apply(end, local); return { raw, hit, at: [raw[0] + (hit[0] - raw[0]) * fix, raw[1] + (hit[1] - raw[1]) * fix] as Pt }; });
}
function deskewIn(g: CanvasRenderingContext2D, [cx, cy]: Pt, s: number, fix: number, notes = true) {
  const to = ([x, y]: Pt): Pt => [cx + x * s, cy - y * s];
  for (const [a, b] of ROOM) line(g, [to(a), to(b)], '#333', notes ? 6 : 4);
  const path = Array.from({ length: 21 }, (_, k) => to(poseAt(k / 20) as unknown as Pt));
  line(g, path, `${ORANGE}88`, 2, [4, 4]);
  const tri = (p: Pose, c: string) => { const pts = ([[0.32, 0], [-0.2, 0.17], [-0.2, -0.17]] as Pt[]).map(q => to(apply(p, q))); g.fillStyle = c; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.fill(); };
  tri(poseAt(0), `${ORANGE}66`); tri(poseAt(1), ORANGE);
  deskew(fix).forEach(({ at }, k) => dot(g, to(at), notes ? 2.6 : 2, k < 4 ? WHITE : BLUE));
  if (!notes) return;
  label(g, 'start of the turn', [to(poseAt(0) as unknown as Pt)[0] - 10, to(poseAt(0) as unknown as Pt)[1] + 26], GREY);
  label(g, 'end', [to(poseAt(1) as unknown as Pt)[0] + 8, to(poseAt(1) as unknown as Pt)[1] - 24], ORANGE);
  label(g, 'first point', [to(deskew(fix)[0].at)[0] - 36, to(deskew(fix)[0].at)[1]], WHITE, 'right');
}
export function drawDeskew(id: string, fix: number) {
  const { g, w, h } = canvas(id);
  deskewIn(g, [w / 2, h / 2], min(w / 9.6, h / 6.6), fix);
}
/** The same scan side by side: drawn as if taken at once, and after backward propagation. */
export function drawDeskewPair(id: string) {
  const { g, w, h } = canvas(id), s = min(w / 2 / 9, (h - 40) / 6.2);
  [[0, 'drawn as if taken at once', ORANGE], [1, 'each point moved with the IMU', GREEN]].forEach(([fix, say, c], i) => {
    label(g, say as string, [w * (0.25 + 0.5 * i), 22], c as string);
    deskewIn(g, [w * (0.25 + 0.5 * i), h / 2 + 14], s, fix as number, false);
  });
}


/** Map points along two walls meeting in a corner, seen from above; in 2D a plane is a line. */
export const MAP: Pt[] = [
  ...Array.from({ length: 15 }, (_, k) => [0.4 + k * 0.2, 0.6 + (noise(k) - 0.5) * 0.016] as Pt),
  ...Array.from({ length: 11 }, (_, k) => [3.2 + (noise(k + 40) - 0.5) * 0.016, 0.8 + k * 0.2] as Pt),
];
/** The scan point, 15 cm off the walls, sliding along the first wall, round the corner and up the second, `u` from 0 to 1. */
export function probe(u: number): Pt {
  const a = 2.0, b = 1.6, d = u * (a + b);
  return d < a ? [1.0 + d, 0.75] : [3.0 + 0.05, 0.75 + (d - a)];
}
export const CORNER: Pt = [3.2, 0.6];
/** FAST-LIO's kind of feature for the scan point at `u`: an edge point near the corner, where the scan is sharp, a planar point elsewhere. */
export const isEdge = (u: number) => { const p = probe(u); return hypot(p[0] - CORNER[0], p[1] - CORNER[1]) < 0.6 || !residual(p).ok; };
/** Five nearest map points, the line fitted as FAST-LIO's code fits a plane (a·x = −1 by least squares), and whether the point is used. */
export function residual(p: Pt) {
  const near = MAP.map(q => ({ q, d: hypot(q[0] - p[0], q[1] - p[1]) })).sort((a, b) => a.d - b.d).slice(0, 5).map(o => o.q);
  let sxx = 0, sxy = 0, syy = 0, sx = 0, sy = 0;
  for (const [x, y] of near) { sxx += x * x; sxy += x * y; syy += y * y; sx -= x; sy -= y; }
  const det = sxx * syy - sxy * sxy, a = (syy * sx - sxy * sy) / det, b = (sxx * sy - sxy * sx) / det, nn = hypot(a, b);
  const n: Pt = [a / nn, b / nn], d0 = 1 / nn, off = near.map(([x, y]) => abs(n[0] * x + n[1] * y + d0)), worst = max(...off);
  return { near, n, d0, worst, ok: worst <= 0.1, z: n[0] * p[0] + n[1] * p[1] + d0 };
}
/** The scan point at `u` against its plane; with `edges`, as FAST-LIO does, an edge point near the corner against the corner's vertical line. */
export function drawResidual(id: string, u: number, edges = false) {
  const { g, w, h } = canvas(id), s = min(w / 3.9, h / 2.95), to = ([x, y]: Pt): Pt => [w / 2 + (x - 1.95) * s, h / 2 - (y - 1.55) * s];
  const p = probe(u), r = residual(p), c = r.ok ? BLUE : ORANGE;
  MAP.forEach(q => dot(g, to(q), 3.5, '#666'));
  if (edges && isEdge(u)) {
    g.strokeStyle = GREEN; g.lineWidth = 2.5; g.beginPath(); g.arc(...to(CORNER), 9, 0, 7); g.stroke();
    label(g, 'the edge', [to(CORNER)[0], to(CORNER)[1] + 28], GREEN, 'center');
    line(g, [to(p), to(CORNER)], YELLOW, 2.5);
    label(g, `z = ${(hypot(p[0] - CORNER[0], p[1] - CORNER[1]) * 100).toFixed(0)} cm`, [to(p)[0] - 14, to(p)[1] - 16], YELLOW, 'right');
    dot(g, to(p), 6, WHITE);
    return;
  }
  const reach = hypot(r.near[4][0] - p[0], r.near[4][1] - p[1]);
  g.strokeStyle = '#555'; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.beginPath(); g.arc(...to(p), reach * s, 0, 7); g.stroke(); g.setLineDash([]);
  const t: Pt = [-r.n[1], r.n[0]], foot: Pt = [p[0] - r.n[0] * r.z, p[1] - r.n[1] * r.z];
  line(g, [to([foot[0] - t[0] * 0.9, foot[1] - t[1] * 0.9]), to([foot[0] + t[0] * 0.9, foot[1] + t[1] * 0.9])], c, 3);
  r.near.forEach(q => dot(g, to(q), 5, c));
  if (r.ok) { line(g, [to(p), to(foot)], YELLOW, 2.5); label(g, `z = ${(abs(r.z) * 100).toFixed(0)} cm`, [to(p)[0] + (r.n[0] > 0.7 ? 14 : -14), to(p)[1] - 16], YELLOW, r.n[0] > 0.7 ? 'left' : 'right'); }
  else label(g, 'not used', [to(p)[0] - 16, to(p)[1] - 16], ORANGE, 'right');
  dot(g, to(p), 6, WHITE);
}


/** Each side of the usual gain's inverse and of FAST-LIO's, to scale, for `m` points and `n` numbers in the state. */
export function drawGain(id: string, m: number, n: number) {
  const { g, w, h } = canvas(id), gap = 46, u = min((w - 4 * gap) / (n + 400 + n), (h - 92) / 400), top = 46;
  const box = (x: number, rows: number, cols: number, c: string, name: string, size: string, lit: boolean) => {
    g.fillStyle = `${c}${lit ? '44' : '1a'}`; g.strokeStyle = c; g.lineWidth = lit ? 2.5 : 1.5;
    g.fillRect(x, top, cols * u, rows * u); g.strokeRect(x, top, cols * u, rows * u);
    label(g, name, [x + cols * u / 2, top - 22], c); small(g, size, [x + cols * u / 2, top + rows * u + 14], c);
    return x + cols * u;
  };
  let x = gap;
  x = box(x, m, n, GREY, 'H', `${m} × ${n}`, false) + gap;
  x = box(x, m, m, ORANGE, 'H P Hᵀ + R', `${m} × ${m}`, false) + gap;
  box(x, n, n, GREEN, 'Hᵀ R⁻¹ H + P⁻¹', `${n} × ${n}`, true);
  small(g, 'the matrix each gain inverts, to the same scale', [w / 2, h - 12], GREY);
}


/** A room with a corner, a round pillar and a bush, for a LiDAR with a 70° field of view, like a Livox Avia's. */
const SCENE: [Pt, Pt][] = [
  ...ROOM.slice(0, 4),
  ...Array.from({ length: 24 }, (_, k) => [[2.2 + 0.5 * cos(k * 15 * D), 1.1 + 0.5 * sin(k * 15 * D)], [2.2 + 0.5 * cos((k + 1) * 15 * D), 1.1 + 0.5 * sin((k + 1) * 15 * D)]] as [Pt, Pt]),
];
export const FOV = 70;
const EYE: Pt = [-1.2, -0.3];
/** The scan for heading `yaw` (degrees): every beam's point, its smoothness as LOAM defines it, and the points kept as features. */
export function features(yaw: number) {
  const beams = 140, pts: Pt[] = [];
  for (let k = 0; k < beams; k++) {
    const a = (yaw - FOV / 2 + (FOV * k) / (beams - 1)) * D;
    let p = cast(SCENE, EYE, a);
    // a bush in the top-left corner: leaves at random depths
    if (p[0] < -2.4 && p[1] > 1.0) { const r = hypot(p[0] - EYE[0], p[1] - EYE[1]) * (1 - 0.25 * noise(k + yaw)); p = [EYE[0] + cos(a) * r, EYE[1] + sin(a) * r]; }
    pts.push(p);
  }
  const S = 5, c = pts.map((p, i) => {
    if (i < S || i >= pts.length - S) return NaN;
    let sx = 0, sy = 0;
    for (let j = i - S; j <= i + S; j++) if (j !== i) { sx += pts[j][0] - p[0]; sy += pts[j][1] - p[1]; }
    return hypot(sx, sy) / (2 * S * hypot(p[0] - EYE[0], p[1] - EYE[1]));
  });
  // as LOAM does: in each of 6 sectors, at most 2 edge points (largest smoothness) and 4 planar points (smallest)
  const edge = new Set<number>(), planar = new Set<number>(), per = pts.length / 6;
  for (let s = 0; s < 6; s++) {
    const idx = Array.from({ length: Math.round(per) }, (_, k) => Math.round(s * per) + k).filter(i => i < pts.length && !isNaN(c[i]));
    idx.slice().sort((a, b) => c[b] - c[a]).filter(i => c[i] > 0.05).slice(0, 2).forEach(i => edge.add(i));
    idx.slice().sort((a, b) => c[a] - c[b]).filter(i => c[i] < 0.005).slice(0, 4).forEach(i => planar.add(i));
  }
  return { pts, edge, planar };
}
function featuresIn(g: CanvasRenderingContext2D, [cx, cy]: Pt, s: number, yaw: number, raw: boolean, notes = true) {
  const to = ([x, y]: Pt): Pt => [cx + x * s, cy - y * s], { pts, edge, planar } = features(yaw);
  for (const [a, b] of SCENE) line(g, [to(a), to(b)], '#333', notes ? 5 : 3);
  for (let k = 0; k < 40; k++) dot(g, to([-3.9 + 1.4 * noise(k), 1.1 + 1.3 * noise(k + 99)]), notes ? 7 : 4.5, '#2e4a22');
  if (notes) small(g, 'bush', to([-3.25, 0.85]), GREEN);
  const a0 = (yaw - FOV / 2) * D, a1 = (yaw + FOV / 2) * D, [rx0, ry0] = to([-4, 2.5]), [rx1, ry1] = to([4, -2.5]);
  g.save(); g.beginPath(); g.rect(rx0, ry0, rx1 - rx0, ry1 - ry0); g.clip();
  g.fillStyle = '#ffffff0d'; g.beginPath(); g.moveTo(...to(EYE)); g.arc(...to(EYE), 9 * s, -a1, -a0); g.closePath(); g.fill(); g.restore();
  const k = notes ? 1 : 0.75;
  pts.forEach((p, i) => {
    if (raw) dot(g, to(p), 2.6 * k, BLUE);
    else if (edge.has(i)) dot(g, to(p), 5.5 * k, ORANGE);
    else if (planar.has(i)) dot(g, to(p), 4.5 * k, GREEN);
    else dot(g, to(p), 1.8 * k, '#555');
  });
  dot(g, to(EYE), 7 * k, WHITE);
}
export function drawFeatures(id: string, yaw: number, raw: boolean) {
  const { g, w, h } = canvas(id);
  featuresIn(g, [w / 2, h / 2], min(w / 8.8, h / 5.8), yaw, raw);
}
/** The same scan side by side, toward the bush: the feature points FAST-LIO keeps, and every raw point. */
export function drawFeaturesPair(id: string) {
  const { g, w, h } = canvas(id), s = min(w / 2 / 8.6, (h - 50) / 5.4);
  [[false, 'FAST-LIO: a few feature points', ORANGE], [true, 'FAST-LIO2: every raw point', GREEN]].forEach(([raw, say, c], i) => {
    label(g, say as string, [w * (0.25 + 0.5 * i), 22], c as string);
    featuresIn(g, [w * (0.25 + 0.5 * i), h / 2 + 12], s, 140, raw as boolean, false);
  });
  small(g, 'orange: edge points · green: planar points · blue: raw points', [w / 2, h - 12], GREY);
}


interface Node { p: Pt; axis: number; l: Node | null; r: Node | null; size: number }
export const ALPHA_BAL = 0.6, MIN_CHECK = 10, IKD_N = 40;
/** Points in the order a robot driving to the right would add them: roughly sorted by x, the worst case for a k-d tree. */
export const STREAM: Pt[] = Array.from({ length: IKD_N }, (_, k) => [0.03 + 0.94 * (k + noise(k) * 0.9) / IKD_N, 0.05 + 0.9 * noise(k + 7)]);
const size = (n: Node | null) => (n ? n.size : 0);
const flatten = (n: Node | null, out: Pt[] = []): Pt[] => { if (n) { flatten(n.l, out); out.push(n.p); flatten(n.r, out); } return out; };
function build(pts: Pt[]): Node | null {
  if (!pts.length) return null;
  const ext = [0, 1].map(a => max(...pts.map(p => p[a])) - min(...pts.map(p => p[a]))), axis = ext[0] >= ext[1] ? 0 : 1;
  const s = pts.slice().sort((a, b) => a[axis] - b[axis]), m = s.length >> 1;
  const node: Node = { p: s[m], axis, l: build(s.slice(0, m)), r: build(s.slice(m + 1)), size: s.length };
  return node;
}
/** Inserts `p`; on the way back up, a subtree with a side heavier than α_bal is rebuilt, as the ikd-Tree's code does. */
function insert(n: Node | null, p: Pt, parentAxis: number, rebuild: boolean, rebuilt: Pt[][]): Node {
  if (!n) return { p, axis: (parentAxis + 1) % 2, l: null, r: null, size: 1 };
  if (p[n.axis] < n.p[n.axis]) n.l = insert(n.l, p, n.axis, rebuild, rebuilt); else n.r = insert(n.r, p, n.axis, rebuild, rebuilt);
  n.size = 1 + size(n.l) + size(n.r);
  if (rebuild && n.size > MIN_CHECK) {
    const f = size(n.l) / (n.size - 1);
    if (f > ALPHA_BAL || f < 1 - ALPHA_BAL) { const pts = flatten(n); rebuilt.push(pts); return build(pts)!; }
  }
  return n;
}
const depth = (n: Node | null): number => (n ? 1 + max(depth(n.l), depth(n.r)) : 0);
/** The tree after the first `k` points, with and without rebuilding, and the points of the largest subtree rebuilt by the last one. */
export function ikd(k: number) {
  let tree: Node | null = null, plain: Node | null = null, rebuilds = 0, last: Pt[] = [];
  for (let i = 0; i < k; i++) {
    const rebuilt: Pt[][] = [];
    tree = insert(tree, STREAM[i], 1, true, rebuilt); plain = insert(plain, STREAM[i], 1, false, []);
    rebuilds += rebuilt.length;
    if (i === k - 1) last = rebuilt.length ? rebuilt[rebuilt.length - 1] : [];
  }
  return { tree, depth: depth(tree), plainDepth: depth(plain), rebuilds, last };
}
export function drawIkd(id: string, k: number) {
  const { g, w, h } = canvas(id), { tree, last } = ikd(k), lit = new Set(last.map(p => p.join())), sq = min(w * 0.42, h - 70);
  const ox = 16, oy = (h - sq) / 2 + 8, to = ([x, y]: Pt): Pt => [ox + x * sq, oy + (1 - y) * sq];
  g.strokeStyle = '#444'; g.lineWidth = 1.5; g.strokeRect(ox, oy, sq, sq);
  const splits = (n: Node | null, lo: Pt, hi: Pt) => {
    if (!n) return;
    const a = n.axis, v = n.p[a];
    line(g, a === 0 ? [to([v, lo[1]]), to([v, hi[1]])] : [to([lo[0], v]), to([hi[0], v])], lit.has(n.p.join()) ? `${YELLOW}aa` : '#3a3a3a', 1.5);
    splits(n.l, lo, a === 0 ? [v, hi[1]] : [hi[0], v]); splits(n.r, a === 0 ? [v, lo[1]] : [lo[0], v], hi);
  };
  splits(tree, [0, 0], [1, 1]);
  STREAM.slice(0, k).forEach((p, i) => dot(g, to(p), i === k - 1 ? 5.5 : 4, lit.has(p.join()) ? YELLOW : i === k - 1 ? WHITE : BLUE));
  label(g, 'the map, from above', [ox + sq / 2, oy - 18], GREY);
  const tx0 = ox + sq + 34, tx1 = w - 14, order = flatten(tree), d = max(1, depth(tree)), ty0 = oy + 8, dy = min(34, (sq - 16) / max(1, d - 1));
  const pos = new Map(order.map((p, i) => [p.join(), i]));
  const at = (n: Node, lev: number): Pt => [tx0 + (tx1 - tx0) * (pos.get(n.p.join())! + 0.5) / order.length, ty0 + lev * dy];
  const edges = (n: Node | null, lev: number) => {
    if (!n) return;
    for (const c of [n.l, n.r]) if (c) { line(g, [at(n, lev), at(c, lev + 1)], '#555', 1.2); edges(c, lev + 1); }
  };
  const nodes = (n: Node | null, lev: number) => {
    if (!n) return;
    dot(g, at(n, lev), 4, lit.has(n.p.join()) ? YELLOW : n.p === STREAM[k - 1] ? WHITE : BLUE);
    nodes(n.l, lev + 1); nodes(n.r, lev + 1);
  };
  edges(tree, 0); nodes(tree, 0);
  label(g, 'the tree', [(tx0 + tx1) / 2, oy - 18], GREY);
}


export const CUBE_L = 10, RANGE = 2, GAMMA = 1.5;
const route = (u: number): Pt => [u * 15, 1.6 * sin(u * 5)];
/** The map's square as the robot drives, `u` from 0 to 1: it moves by (γ − 1)R whenever the detection circle of radius γR touches its side, and what it leaves is deleted. */
export function moveMap(u: number) {
  let lo: Pt = [-CUBE_L / 2, -CUBE_L / 2], moves = 0, cut: [Pt, Pt] | null = null;
  const r = GAMMA * RANGE, d = (GAMMA - 1) * RANGE;
  for (let k = 0; k <= 400 * u; k++) {
    const p = route(k / 400);
    for (let a = 0; a < 2; a++) {
      while (p[a] + r > lo[a] + CUBE_L) { const old = lo.slice() as Pt; lo = lo.slice() as Pt; lo[a] += d; moves++; cut = a === 0 ? [old, [old[0] + d, old[1] + CUBE_L]] : [old, [old[0] + CUBE_L, old[1] + d]]; }
      while (p[a] - r < lo[a]) { const old = lo.slice() as Pt; lo = lo.slice() as Pt; lo[a] -= d; moves++; cut = a === 0 ? [[old[0] + CUBE_L - d, old[1]], [old[0] + CUBE_L, old[1] + CUBE_L]] : [[old[0], old[1] + CUBE_L - d], [old[0] + CUBE_L, old[1] + CUBE_L]]; }
    }
  }
  return { lo, moves, cut, robot: route(u) };
}
export function drawMove(id: string, u: number) {
  const { g, w, h } = canvas(id), s = min((w - 30) / 27, (h - 40) / 12), to = ([x, y]: Pt): Pt => [15 + (x + 6) * s, h / 2 + 6 - y * s], { lo, cut, robot } = moveMap(u);
  line(g, Array.from({ length: 101 }, (_, k) => to(route(k / 100))), '#3a3a3a', 2, [4, 4]);
  if (cut) { const [a, b] = [to(cut[0]), to(cut[1])]; g.fillStyle = `${ORANGE}55`; g.fillRect(min(a[0], b[0]), min(a[1], b[1]), abs(b[0] - a[0]), abs(b[1] - a[1])); }
  const [a, b] = [to(lo), to([lo[0] + CUBE_L, lo[1] + CUBE_L])];
  g.strokeStyle = GREEN; g.lineWidth = 2.5; g.strokeRect(min(a[0], b[0]), min(a[1], b[1]), abs(b[0] - a[0]), abs(b[1] - a[1]));
  label(g, 'the map, L on a side', [(a[0] + b[0]) / 2, min(a[1], b[1]) - 14], GREEN);
  g.strokeStyle = WHITE; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.arc(...to(robot), GAMMA * RANGE * s, 0, 7); g.stroke(); g.setLineDash([]);
  g.strokeStyle = BLUE; g.beginPath(); g.arc(...to(robot), RANGE * s, 0, 7); g.stroke();
  dot(g, to(robot), 6, WHITE);
  if (cut) small(g, 'deleted', to([(cut[0][0] + cut[1][0]) / 2, min(cut[0][1], cut[1][1]) - 0.5]), ORANGE);
}

const robot = (g: CanvasRenderingContext2D, [x, y]: Pt, yaw: number, s: number, c: string, fill = true) => {
  const p = ([[0.34, 0], [-0.22, 0.2], [-0.22, -0.2]] as Pt[]).map(([a, b]): Pt => [x + (a * cos(yaw) - b * sin(yaw)) * s, y - (a * sin(yaw) + b * cos(yaw)) * s]);
  g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath();
  if (fill) { g.fillStyle = c; g.fill(); } else { g.strokeStyle = c; g.lineWidth = 2; g.stroke(); }
};

/** One wall in a narrow view: the pose can slide along the wall and every point stays on it, unless the IMU holds it; `t` in seconds drives the slide. */
function degenIn(g: CanvasRenderingContext2D, [cx, cy]: Pt, s: number, held: boolean, t: number) {
  const to = ([a, b]: Pt): Pt => [cx + a * s, cy - (b - 0.2) * s];
  const me: Pt = [0, -1.4], half = 3 * Math.tan(35 * D), dx = held ? 0 : 1.4 * sin(t * 1.7);
  line(g, [to([-2.6, 1.6]), to([2.6, 1.6])], '#444', 6);
  g.fillStyle = '#ffffff0d'; g.beginPath(); g.moveTo(...to([me[0] + dx, me[1]])); g.lineTo(...to([dx - half, 1.6])); g.lineTo(...to([dx + half, 1.6])); g.closePath(); g.fill();
  for (let a = -half + 0.1; a < half; a += 0.18) if (abs(a + dx) < 2.6) dot(g, to([a + dx, 1.6]), 2.6, BLUE);
  robot(g, to(me), PI / 2, s, held ? WHITE : '#ffffff66');
  if (!held) { robot(g, to([dx, me[1]]), PI / 2, s, ORANGE, false); arrow(g, [to([-1.5, -2.2]), to([1.5, -2.2])], ORANGE); arrow(g, [to([1.5, -2.2]), to([-1.5, -2.2])], ORANGE); }
}
/** One long flat wall seen in a narrow view, side by side: the LiDAR alone, whose pose slides along the wall with every point still on it, and with the IMU, which holds it; `t` in seconds drives the slide. */
export function drawDegenPair(id: string, t: number) {
  const { g, w, h } = canvas(id), s = min(w / 2 / 5.8, (h - 70) / 4.6);
  [[false, 'the LiDAR alone: anywhere along the wall', ORANGE], [true, 'with the IMU: it has not moved sideways', GREEN]].forEach(([held, say, c], i) => {
    label(g, say as string, [w * (0.25 + 0.5 * i), 22], c as string);
    degenIn(g, [w * (0.25 + 0.5 * i), h / 2 + 10], s, held as boolean, t);
  });
  small(g, 'white: where the robot really is', [w / 2, h - 12], GREY);
}

/** The matrix each gain inverts for `m` points, to the same scale: the usual one grows with `m`, FAST-LIO's stays 18 × 18. */
export function drawCost(id: string, m: number) {
  const { g, w, h } = canvas(id), top = 54, u = (h - top - 46) / 2000, x0 = w * 0.1, side = m * u;
  g.fillStyle = `${ORANGE}33`; g.strokeStyle = ORANGE; g.lineWidth = 2;
  g.fillRect(x0, top, side, side); g.strokeRect(x0, top, side, side);
  label(g, `the usual gain inverts ${m} × ${m}`, [x0, top - 22], ORANGE, 'left');
  const gx = w * 0.8, gs = 18 * u;
  g.fillStyle = GREEN; g.fillRect(gx, top, max(gs, 2), max(gs, 2));
  g.strokeStyle = GREEN; g.lineWidth = 2; g.beginPath(); g.arc(gx + gs / 2, top + gs / 2, 16, 0, 7); g.stroke();
  label(g, "FAST-LIO's: 18 × 18", [gx + gs / 2, top - 22], GREEN);
  small(g, 'both drawn to the same scale', [w / 2, h - 14], GREY);
}

/** A robot driving down a corridor, at scan `k`: what goes into the tree for that scan, the points in view copied into a new tree, or only the new scan's points inserted. */
export function rebuildScene(k: number) {
  const scans = Array.from({ length: k }, (_, j) => {
    const rx = -4 + 0.28 * j;
    return { rx, pts: Array.from({ length: 20 }, (_, i): Pt => [rx + 0.3 + 2.3 * noise(j * 41 + i), (i % 2 ? 1 : -1) * (1.3 - 0.45 * noise(j * 41 + i + 500))]) };
  });
  const rx = scans[k - 1].rx, map = scans.flatMap(s => s.pts), inView = map.filter(([x]) => x > rx + 0.25 && x < rx + 2.65);
  return { rx, map, inView, fresh: scans[k - 1].pts };
}
function rebuildIn(g: CanvasRenderingContext2D, [cx, cy]: Pt, s: number, k: number, answer: boolean) {
  const to = ([a, b]: Pt): Pt => [cx + a * s, cy - b * s], { rx, map, inView, fresh } = rebuildScene(k);
  line(g, [to([-4.8, 1.35]), to([4.8, 1.35])], '#333', 4); line(g, [to([-4.8, -1.35]), to([4.8, -1.35])], '#333', 4);
  const hot = new Set(answer ? fresh : inView);
  map.forEach(p => { if (!hot.has(p)) dot(g, to(p), 1.8, '#555'); });
  hot.forEach(p => dot(g, to(p), 2.8, answer ? GREEN : ORANGE));
  g.fillStyle = '#ffffff0d'; g.fillRect(to([rx + 0.25, 0])[0], to([0, 1.35])[1], 2.4 * s, 2.7 * s);
  robot(g, to([rx, 0]), 0, s, WHITE);
}
/** The same drive, scan `k`, one above the other: FAST-LIO copying every map point in view into a new k-d tree, and FAST-LIO2 inserting only the scan's new points. */
export function drawRebuildPair(id: string, k: number) {
  const { g, w, h } = canvas(id), s = min(w / 10, (h - 90) / 2 / 3.1), { inView, fresh } = rebuildScene(k);
  [[false, `FAST-LIO: all ${inView.length} map points in view, copied into a new tree`, ORANGE], [true, `FAST-LIO2: only the scan's ${fresh.length} new points, inserted`, GREEN]].forEach(([answer, say, c], i) => {
    const cy = h * (0.27 + 0.5 * i) + 8;
    label(g, say as string, [w / 2, cy - 1.75 * s - 10], c as string);
    rebuildIn(g, [w / 2, cy], s, k, answer as boolean);
  });
}
