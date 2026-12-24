/** The figures of lecture 1: a robot with a 16-beam LiDAR in a ring corridor, drawn in 3D, in metres. The floor is x, y; height is z. */
import { canvas } from '../../lib/canvas';
import { GREEN, GREY, ORANGE, WHITE } from '../../lib/colors';
import { label } from '../../lib/figure';
import { orbit, toScreen, type V3 } from '../overview/splat3d';

type Pt = [number, number];
type P3 = [number, number, number];
export type Pose = [x: number, y: number, heading: number];
const { sin, cos, tan, atan2, hypot, min, max, PI } = Math;
const W = 12, H = 8, KEYS = 74, STEPS = 480, SCANS = 24, WALL = 2.2, MOUNT = 0.6;
export const LIGHT = 299_792_458;
/** The 16 beams of a Velodyne VLP-16, 2° apart from −15° to +15°. */
const BEAMS = Array.from({ length: 16 }, (_, j) => ((-15 + 2 * j) * PI) / 180);

const box = (x0: number, y0: number, x1: number, y1: number): [Pt, Pt][] => [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]];
/** An outer room, a block in the middle that makes it a ring, and a few things in the corridor so that scans differ along the way. */
const WALLS: [Pt, Pt][] = [
  ...box(0, 0, W, H), ...box(3, 2.6, 9, 5.4),
  ...box(5.6, 0, 6.4, 0.5), ...box(11.4, 3.4, 12, 4.4), ...box(2, 7.3, 2.8, 8), ...box(0, 3.2, 0.4, 3.8),
  ...box(9.6, 0.6, 10.1, 1.1), ...box(1.2, 5.6, 1.6, 6.0),
];

/** Distance from `from` along `angle` to the nearest wall. */
export function cast([x, y]: Pt, angle: number) {
  const dx = cos(angle), dy = sin(angle);
  let best = Infinity;
  for (const [[ax, ay], [bx, by]] of WALLS) {
    const ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((ax - x) * ey - (ay - y) * ex) / den, u = ((ax - x) * dy - (ay - y) * dx) / den;
    if (t > 1e-6 && u >= 0 && u <= 1) best = min(best, t);
  }
  return best;
}

/** The loop the robot drives, a rounded rectangle down the middle of the corridor, at fraction `s` of the way round. */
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


/** Where the beam at `azimuth` and `elevation` from a sensor at (x, y, z) first lands, on the floor or a wall; null when it passes over the walls. */
export function cast3([x, y, z]: P3, azimuth: number, elevation: number): P3 | null {
  const d = cast([x, y], azimuth), floor = elevation < 0 ? z / -tan(elevation) : Infinity, run = min(d, floor), up = z + run * tan(elevation);
  if (run === d && up > WALL) return null;
  return [x + run * cos(azimuth), y + run * sin(azimuth), run === floor ? 0 : up];
}
/** Where `local`, a point seen from `pose`, lies in the world. */
const place = ([x, y, h]: Pose, [u, v, z]: P3): P3 => [x + u * cos(h) - v * sin(h), y + u * sin(h) + v * cos(h), z];
/** One turn of all beams from a standing robot, `az` azimuths, as points in the robot's own frame. */
export function scan(p: Pose, az: number, beams = BEAMS): P3[] {
  const out: P3[] = [];
  for (let k = 0; k < az; k++) for (const e of beams) {
    const a = (k / az) * 2 * PI, q = cast3([p[0], p[1], MOUNT], p[2] + a, e);
    if (q) { const dx = q[0] - p[0], dy = q[1] - p[1]; out.push([dx * cos(p[2]) + dy * sin(p[2]), -dx * sin(p[2]) + dy * cos(p[2]), q[2]]); }
  }
  return out;
}

export const TRUE = Array.from({ length: STEPS + 1 }, (_, i) => truth(i / STEPS));
/** Odometry that turns `error` too much at every step, as small errors in scan matching would, and the same path after loop closure spreads the error at the end back along it. */
function odometry(error: number) {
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
const SEEN = Array.from({ length: SCANS }, (_, k) => scan(TRUE[(k * STEPS) / SCANS], 90, BEAMS.filter((_, j) => j % 2 === 0)));
export const drift = (path: Pose[], i: number) => hypot(path[i][0] - TRUE[i][0], path[i][1] - TRUE[i][1]);

const START: Pose = TRUE[0], AIM = PI / 2 + 0.35, HIT = cast3([START[0], START[1], MOUNT], AIM, BEAMS[7])!;
const REACH = hypot(HIT[0] - START[0], HIT[1] - START[1], HIT[2] - MOUNT);
/** The scan of step 3 takes `SWEEP` ms to turn once, slowed down to be seen. */
const SWEEP = 3000;
/** Where each step looks from, as yaw and pitch: low to see the beams, high to see the path. */
const VIEWS: [number, number][] = [[0.35, 0.55], [0.35, 0.5], [0.35, 0.6], [0.2, 0.75], [0.15, 1.1], [0.15, 1.1], [0.15, 1.1]];

/** Draws step `s` of the lecture: its integer part picks the figure, its fraction how far it has played. Dragging turns the view. */
export function whatIsSlamFigure(id: string) {
  let beat = -1, since = 0, made = { error: NaN, odom: [] as Pose[], closed: [] as Pose[] }, view: [number, number] | null = null, drag = false;
  const el = document.getElementById(id) as HTMLCanvasElement;
  el.style.cursor = 'grab'; el.style.touchAction = 'none';
  el.onpointerdown = e => { drag = true; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; };
  el.onpointermove = e => { if (drag && view) view = [view[0] - e.movementX * 0.008, min(1.45, max(0.15, view[1] + e.movementY * 0.006))]; };
  el.onpointerup = el.onpointercancel = () => { drag = false; el.style.cursor = 'grab'; };
  return (s: number, { skew = 1.4, error = 0.05 } = {}) => {
    if (made.error !== error) made = { error, ...odometry(error) };
    if (Math.floor(s) !== beat) { since = performance.now(); beat = Math.floor(s); view ??= VIEWS[min(beat, 6)]; }
    const { odom: ODOM, closed: CLOSED } = made, part = (q: number) => min(1, max(0, q)), p = part(s - beat), { g, w, h } = canvas(id);
    const cam = orbit(view![0], view![1], 16.5, [W / 2, 0.4, -H / 2], (38 * PI) / 180, w, h - KEYS + 20);
    const at = ([x, y, z]: P3): Pt | null => { const r = toScreen(cam, [x, z, -y] as V3); return r[2] > 0.1 ? [r[0], r[1] + 20] : null; };
    const line = (a: P3, b: P3, color: string, width = 1.5, dash: number[] = []) => {
      const A = at(a), B = at(b); if (!A || !B) return;
      g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); g.setLineDash([]);
    };
    const walls = (alpha: number) => {
      const c = `rgba(163,163,163,${alpha})`;
      for (const [a, b] of WALLS) { line([...a, 0], [...b, 0], c, 1); line([...a, WALL], [...b, WALL], c, 1); line([...a, 0], [...a, WALL], c, 1); }
    };
    const points = (pts: P3[], color: string, r = 1.6) => { g.fillStyle = color; for (const q of pts) { const c = at(q); if (c) g.fillRect(c[0] - r / 2, c[1] - r / 2, r, r); } };
    const trail = (poses: Pose[], color: string, dash: number[] = []) => {
      g.strokeStyle = color; g.lineWidth = 2.5; g.setLineDash(dash); g.beginPath();
      poses.forEach((q, i) => { const c = at([q[0], q[1], 0.02]); if (c) (i ? g.lineTo(...c) : g.moveTo(...c)); });
      g.stroke(); g.setLineDash([]);
    };
    const robot = ([x, y, hd]: Pose, color = WHITE) => {
      const ring = Array.from({ length: 25 }, (_, i) => at([x + 0.3 * cos((i / 24) * 2 * PI), y + 0.3 * sin((i / 24) * 2 * PI), 0.02]));
      g.strokeStyle = color; g.lineWidth = 2.5; g.fillStyle = 'rgba(17,17,17,.8)'; g.beginPath();
      ring.forEach((c, i) => c && (i ? g.lineTo(...c) : g.moveTo(...c))); g.fill(); g.stroke();
      line([x, y, 0.02], [x + 0.45 * cos(hd), y + 0.45 * sin(hd), 0.02], color, 2.5); line([x, y, 0], [x, y, MOUNT], color, 2.5);
      const top = at([x, y, MOUNT]); if (top) { g.fillStyle = color; g.beginPath(); g.arc(top[0], top[1], 4, 0, 7); g.fill(); }
    };
    const keys: [string, string, string][] = [];
    let title = '', math: Record<string, number> = {};

    if (beat === 0) {
      title = 'A robot in a building it has never seen';
      walls(0.45); robot(START);
      const q = at([START[0] + 0.6, START[1], 1.3]); if (q) label(g, '?', q, WHITE);
      keys.push(['—', 'walls: there, but unknown to the robot', GREY]);
    } else if (beat === 1) {
      title = 'One pulse out and back: time gives distance';
      walls(0.45); robot(START);
      const there = p < 0.5 ? p * 2 : 2 - p * 2, from: P3 = [START[0], START[1], MOUNT], tip: P3 = [0, 1, 2].map(i => from[i] + (HIT[i] - from[i]) * there) as P3;
      line(from, HIT, 'rgba(118,185,0,.35)', 2);
      const c = at(tip); if (c) { g.fillStyle = GREEN; g.beginPath(); g.arc(c[0], c[1], 5, 0, 7); g.fill(); }
      if (p >= 0.5) points([HIT], GREEN, 7);
      math = { t: (2 * REACH * p) / LIGHT, d: REACH, back: +(p >= 0.999) };
      keys.push(['●', 'the laser pulse', GREEN], ['—', 'walls, unknown to the robot', GREY]);
    } else if (beat === 2) {
      title = 'Spin 16 beams: one scan';
      const az = Math.floor(p * 180), pts = scan(START, 180).slice(0, az * 16).map(q => place(START, q)), a = START[2] + p * 2 * PI;
      walls(0.3);
      if (p < 1) for (const e of BEAMS) { const q = cast3([START[0], START[1], MOUNT], a, e); if (q) line([START[0], START[1], MOUNT], q, 'rgba(118,185,0,.4)', 1); }
      points(pts, GREEN); robot(START);
      math = { points: pts.length };
      keys.push(['●', 'points of the scan, all the robot gets', GREEN], ['—', 'walls, unknown to the robot', GREY]);
    } else if (beat === 3) {
      title = 'The robot moves while the beams turn';
      const turn = ((performance.now() - since) % (SWEEP * 1.4)) / SWEEP, now = min(1, turn), pose = (f: number): Pose => [START[0] + skew * f, START[1], 0], end = pose(1);
      const seen: P3[] = [];
      for (let k = 0; k < Math.floor(now * 180); k++) {
        const f = k / 180, q = pose(f);
        for (const e of BEAMS) { const r = cast3([q[0], q[1], MOUNT], f * 2 * PI, e); if (r) seen.push([r[0] - end[0], r[1] - end[1], r[2]]); }
      }
      walls(0.6);
      points(seen.map(q => place(now < 1 ? pose(now) : end, q)), GREEN);
      const q = pose(now);
      if (now < 1) for (const e of BEAMS) { const r = cast3([q[0], q[1], MOUNT], now * 2 * PI, e); if (r) line([q[0], q[1], MOUNT], r, 'rgba(118,185,0,.4)', 1); }
      trail([START, q], GREY, [6, 4]); robot(q);
      keys.push(['●', 'points, each drawn from where the turn ends', GREEN], ['—', 'true walls', GREY]);
      math = { skew };
    } else if (beat === 4 || beat === 5) {
      const fix = beat === 5 ? p : 0, upto = beat === 4 ? Math.round(p * STEPS) : STEPS;
      const est = ODOM.map((e, i): Pose => [e[0] + fix * (CLOSED[i][0] - e[0]), e[1] + fix * (CLOSED[i][1] - e[1]), e[2] + fix * (CLOSED[i][2] - e[2])]);
      title = beat === 4 ? 'Odometry: chain scan to scan, and errors pile up' : 'Loop closure: back at the start, pull the path into place';
      walls(0.2);
      for (let n = 0; n < SCANS && (n * STEPS) / SCANS <= upto; n++) points(SEEN[n].map(q => place(est[(n * STEPS) / SCANS], q)), 'rgba(118,185,0,.5)', 1.4);
      trail(TRUE.slice(0, upto + 1), WHITE, [6, 4]); trail(est.slice(0, upto + 1), ORANGE); robot(est[upto], ORANGE);
      if (beat === 5) line([ODOM[STEPS][0], ODOM[STEPS][1], 0.02], [START[0], START[1], 0.02], WHITE, 1.5, [3, 4]);
      keys.push(['—', 'the path the robot believes', ORANGE], ['- -', 'the path it really took', WHITE], ['●', 'its scans, placed where it believes it was', GREEN]);
      math = { drift: drift(est, upto), steps: upto };
    } else {
      title = 'SLAM: the path and the map, together';
      walls(0.2);
      for (let n = 0; n < SCANS; n++) points(SEEN[n].map(q => place(CLOSED[(n * STEPS) / SCANS], q)), 'rgba(118,185,0,.5)', 1.4);
      trail(CLOSED, ORANGE); robot(CLOSED[0], ORANGE);
      keys.push(['—', 'the path', ORANGE], ['●', 'the map', GREEN]);
    }

    label(g, title, [w / 2, 16], WHITE);
    keys.forEach(([mark, text, color], i) => label(g, `${mark} ${text}`, [14, h - 14 - (keys.length - 1 - i) * 20], color, 'left'));
    label(g, '↻ Drag to turn the view', [w - 14, h - 14], GREY, 'right');
    return { beat, math };
  };
}
