/** The world of lecture 1, in metres: a ring corridor with pillars and crates, the loop a robot drives through it, a 16-beam LiDAR, and odometry that drifts. The floor is x, y; height is z. */
type Pt = [number, number];
export type P3 = [number, number, number];
export type Pose = [x: number, y: number, heading: number];
const { sin, cos, tan, atan2, hypot, min, PI } = Math;
export const W = 12, H = 8, WALL = 2.2, CRATE = 0.8, MOUNT = 0.6, STEPS = 480, SCANS = 24;
export const LIGHT = 299_792_458;
/** The 16 beams of a Velodyne VLP-16, 2° apart from −15° to +15°. */
export const BEAMS = Array.from({ length: 16 }, (_, j) => ((-15 + 2 * j) * PI) / 180);

export interface Block { x0: number; y0: number; x1: number; y1: number; top: number }
export interface Pillar { x: number; y: number; r: number }
export const ROOM: Block = { x0: 0, y0: 0, x1: W, y1: H, top: WALL };
export const BLOCKS: Block[] = [
  { x0: 3, y0: 2.6, x1: 9, y1: 5.4, top: WALL },
  { x0: 9.5, y0: 0.15, x1: 10.3, y1: 0.75, top: CRATE }, { x0: 1.4, y0: 7.2, x1: 2.4, y1: 7.85, top: CRATE },
  { x0: 11.25, y0: 5.2, x1: 11.85, y1: 6.0, top: CRATE },
];
export const PILLARS: Pillar[] = [[4, 0.5], [7, 0.5], [4.5, 7.5], [7.5, 7.5], [0.5, 4.5], [11.5, 3]].map(([x, y]) => ({ x, y, r: 0.22 }));

const edges = ({ x0, y0, x1, y1 }: Block): [Pt, Pt][] => [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]];
const SIDES = [ROOM, ...BLOCKS].flatMap(b => edges(b).map(e => ({ e, top: b.top })));

function crossings([x, y]: Pt, angle: number) {
  const dx = cos(angle), dy = sin(angle), out: { t: number; top: number }[] = [];
  for (const { e: [[ax, ay], [bx, by]], top } of SIDES) {
    const ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((ax - x) * ey - (ay - y) * ex) / den, u = ((ax - x) * dy - (ay - y) * dx) / den;
    if (t > 1e-6 && u >= 0 && u <= 1) out.push({ t, top });
  }
  for (const { x: cx, y: cy, r } of PILLARS) {
    const fx = x - cx, fy = y - cy, b = fx * dx + fy * dy, c = fx * fx + fy * fy - r * r, disc = b * b - c;
    if (disc >= 0 && -b - Math.sqrt(disc) > 1e-6) out.push({ t: -b - Math.sqrt(disc), top: WALL });
  }
  return out.sort((a, b) => a.t - b.t);
}

/** Where the beam at `azimuth` and `elevation` from a sensor at (x, y, z) first lands, on the floor, a wall, a pillar or a crate; null when it flies out over the walls. */
export function cast3([x, y, z]: P3, azimuth: number, elevation: number): P3 | null {
  const floor = elevation < 0 ? z / -tan(elevation) : Infinity, at = (run: number, h: number): P3 => [x + run * cos(azimuth), y + run * sin(azimuth), h];
  for (const { t, top } of crossings([x, y], azimuth)) {
    if (floor < t) return at(floor, 0);
    const h = z + t * tan(elevation);
    if (h <= top) return at(t, h);
  }
  return floor < Infinity ? at(floor, 0) : null;
}

export function truth(s: number): Pose {
  const x0 = 1.5, y0 = 1.3, x1 = 10.5, y1 = 6.7, r = 1, a = x1 - x0 - 2 * r, b = y1 - y0 - 2 * r, arc = (PI / 2) * r;
  const parts: [number, (d: number) => Pose][] = [
    [a, d => [x0 + r + d, y0, 0]], [arc, d => [x1 - r + r * sin(d / r), y0 + r - r * cos(d / r), d / r]],
    [b, d => [x1, y0 + r + d, PI / 2]], [arc, d => [x1 - r + r * cos(d / r), y1 - r + r * sin(d / r), PI / 2 + d / r]],
    [a, d => [x1 - r - d, y1, PI]], [arc, d => [x0 + r - r * sin(d / r), y1 - r + r * cos(d / r), PI + d / r]],
    [b, d => [x0, y1 - r - d, 1.5 * PI]], [arc, d => [x0 + r - r * cos(d / r), y0 + r - r * sin(d / r), 1.5 * PI + d / r]],
  ];
  let d = (((s % 1) + 1) % 1) * parts.reduce((t, [l]) => t + l, 0);
  for (const [l, at] of parts) { if (d <= l) return at(d); d -= l; }
  return parts[0][1](0);
}

export const place = ([x, y, h]: Pose, [u, v, z]: P3): P3 => [x + u * cos(h) - v * sin(h), y + u * sin(h) + v * cos(h), z];
export function scan(p: Pose, az: number, beams = BEAMS): P3[] {
  const out: P3[] = [];
  for (let k = 0; k < az; k++) for (const e of beams) {
    const q = cast3([p[0], p[1], MOUNT], p[2] + (k / az) * 2 * PI, e);
    if (q) { const dx = q[0] - p[0], dy = q[1] - p[1]; out.push([dx * cos(p[2]) + dy * sin(p[2]), -dx * sin(p[2]) + dy * cos(p[2]), q[2]]); }
  }
  return out;
}

export const TRUE = Array.from({ length: STEPS + 1 }, (_, i) => truth(i / STEPS));
/** Odometry that turns `error` too much at every step, as small errors in scan matching would, and the same path after loop closure spreads the error at the end back along it. */
export function odometry(error: number) {
  const odom = TRUE.reduce<Pose[]>((est, p, i) => {
    if (!i) return [p];
    const [px, py, ph] = TRUE[i - 1], [ex, ey, eh] = est[i - 1], dx = p[0] - px, dy = p[1] - py;
    const fwd = dx * cos(ph) + dy * sin(ph), side = -dx * sin(ph) + dy * cos(ph), turn = atan2(sin(p[2] - ph), cos(p[2] - ph)) * (1 + error);
    est.push([ex + fwd * cos(eh) - side * sin(eh), ey + fwd * sin(eh) + side * cos(eh), eh + turn]);
    return est;
  }, []);
  // ponytail: a straight-line share of the end error per step, as a sketch of what pose graph optimization (lecture 11) gives; not solved here.
  const closed = odom.map((e, i): Pose => { const f = i / STEPS, t = TRUE[i]; return [e[0] + f * (t[0] - e[0]), e[1] + f * (t[1] - e[1]), e[2] + f * (t[2] - e[2])]; });
  return { odom, closed };
}
export const SEEN = Array.from({ length: SCANS }, (_, k) => scan(TRUE[(k * STEPS) / SCANS], 120));
export const drift = (path: Pose[], i: number) => hypot(path[i][0] - TRUE[i][0], path[i][1] - TRUE[i][1]);
export const START: Pose = TRUE[0];
export const AIM = PI / 2 + 0.35, HIT = cast3([START[0], START[1], MOUNT], AIM, BEAMS[7])!;
export const REACH = hypot(HIT[0] - START[0], HIT[1] - START[1], HIT[2] - MOUNT);
