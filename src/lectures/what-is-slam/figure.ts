/** The scroll-driven figure of lecture 1: a robot with a 2D LiDAR in a ring corridor, seen from above, in metres. */
import { canvas, disc, path, segment } from '../../lib/canvas';
import { GREEN, GREY, ORANGE, WHITE } from '../../lib/colors';
import { label } from '../../lib/figure';

type Pt = [number, number];
export type Pose = [x: number, y: number, heading: number];
const { sin, cos, atan2, hypot, min, max, PI } = Math;
/** `M` metres of room around the walls, where a drifted map spills, so the keys below do not cover it. */
const W = 12, H = 8, M = 0.9, KEYS = 74, RAYS = 240, STEPS = 480, SCANS = 24;
export const LIGHT = 299_792_458;
const ease = (t: number) => { const c = min(1, max(0, t)); return c * c * (3 - 2 * c); };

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

/** Where `local`, a point seen from `pose`, lies in the world. */
const place = ([x, y, h]: Pose, [u, v]: Pt): Pt => [x + u * cos(h) - v * sin(h), y + u * sin(h) + v * cos(h)];
/** One full turn of the beam from a standing robot, as points in the robot's own frame. */
export function scan(p: Pose): Pt[] {
  return Array.from({ length: RAYS }, (_, k) => {
    const a = (k / RAYS) * 2 * PI, d = cast([p[0], p[1]], p[2] + a);
    return [d * cos(a), d * sin(a)] as Pt;
  });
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
const SEEN = Array.from({ length: SCANS }, (_, k) => scan(TRUE[(k * STEPS) / SCANS]));
export const drift = (path: Pose[], i: number) => hypot(path[i][0] - TRUE[i][0], path[i][1] - TRUE[i][1]);

const START: Pose = TRUE[0], WALL_AHEAD = cast([START[0], START[1]], PI / 2 + 0.35);
/** The scan of beat 3: the robot crosses `skew` metres while the beam turns once, and every point is drawn as if seen from where the turn ended. */
const SWEEP = 3000;

/** Draws beat `s` of the story. `knobs` are for a page that sets the figure by hand: `direct` takes the part of a beat as it is, without the easing that paces it to the scroll. */
export function whatIsSlamFigure(id: string) {
  let beat = 0, since = 0, made = { error: NaN, odom: [] as Pose[], closed: [] as Pose[] };
  return (s: number, { direct = false, skew = 1.4, error = 0.05 } = {}) => {
    if (made.error !== error) made = { error, ...odometry(error) };
    const { odom: ODOM, closed: CLOSED } = made, pace = (q: number, k: number) => (direct ? min(1, max(0, q)) : ease(q * k));
    if (Math.floor(s) !== beat) since = performance.now();
    beat = Math.floor(s);
    const p = s - beat, { g, w, h } = canvas(id), pad = 26, k = min((w - 2 * pad) / (W + 2 * M), (h - 40 - KEYS) / (H + 2 * M));
    const ox = (w - k * W) / 2, oy = 40 + (h - 40 - KEYS - k * H) / 2, at = ([x, y]: Pt): Pt => [ox + k * x, oy + k * (H - y)];
    const robot = ([x, y, hd]: Pose, color = WHITE) => {
      const c = at([x, y]); g.fillStyle = '#111'; g.strokeStyle = color; g.lineWidth = 2.5;
      disc(g, c, 0.28 * k, true); segment(g, c, at([x + 0.38 * cos(hd), y + 0.38 * sin(hd)]));
    };
    const walls = (alpha: number) => { g.strokeStyle = `rgba(163,163,163,${alpha})`; g.lineWidth = 2; for (const [a, b] of WALLS) segment(g, at(a), at(b)); };
    const points = (pts: Pt[], color: string, r = 1.6) => { g.fillStyle = color; for (const q of pts) disc(g, at(q), r); };
    const trail = (poses: Pose[], color: string, dash = false) => path(g, { color, implicit: dash }, poses.map(q => at([q[0], q[1]])), 2.5);
    const keys: [string, string, string][] = [];
    let title = '', math: Record<string, number> = {};

    if (beat === 0) {
      title = 'A robot in a building it has never seen';
      walls(0.35); robot(START);
      label(g, '?', at([START[0] + 0.7, START[1] + 0.7]), WHITE);
      keys.push(['—', 'walls: there, but unknown to the robot', GREY]);
    } else if (beat === 1) {
      title = 'One pulse out and back: time gives distance';
      walls(0.35); robot(START);
      const a = START[2] + PI / 2 + 0.35, go = pace(p, 1.2), there = go < 0.5 ? go * 2 : 2 - go * 2, tip: Pt = [START[0] + WALL_AHEAD * there * cos(a), START[1] + WALL_AHEAD * there * sin(a)];
      g.strokeStyle = 'rgba(118,185,0,.35)'; g.lineWidth = 2; segment(g, at([START[0], START[1]]), at([START[0] + WALL_AHEAD * cos(a), START[1] + WALL_AHEAD * sin(a)]));
      g.fillStyle = GREEN; disc(g, at(tip), 5);
      if (go >= 0.5) points([[START[0] + WALL_AHEAD * cos(a), START[1] + WALL_AHEAD * sin(a)]], GREEN, 4);
      math = { t: (2 * WALL_AHEAD * go) / LIGHT, d: WALL_AHEAD, back: +(go >= 0.999) };
      keys.push(['●', 'the laser pulse', GREEN], ['—', 'walls, unknown to the robot', GREY]);
    } else if (beat === 2) {
      title = 'Spin the beam: one scan';
      const turn = pace(p, 1.3), shown = Math.floor(turn * RAYS), pts = scan(START).slice(0, shown).map(q => place(START, q));
      walls(0.35 * (1 - (direct ? 0 : ease(p * 2 - 1))));
      const a = START[2] + turn * 2 * PI, d = cast([START[0], START[1]], a);
      if (turn < 1) { g.strokeStyle = GREEN; g.lineWidth = 2; segment(g, at([START[0], START[1]]), at([START[0] + d * cos(a), START[1] + d * sin(a)])); }
      points(pts, GREEN); robot(START);
      keys.push(['●', 'points of the scan, all the robot gets', GREEN]);
    } else if (beat === 3) {
      title = 'The robot moves while the beam turns';
      const turn = ((performance.now() - since) % (SWEEP * 1.4)) / SWEEP, now = min(1, turn), end: Pose = [START[0] + skew, START[1], 0];
      const pose = (f: number): Pose => [START[0] + skew * f, START[1], 0];
      const shown = Math.floor(now * 2 * RAYS), seen = Array.from({ length: shown }, (_, j) => {
        const f = j / (2 * RAYS), q = pose(f), a = f * 2 * PI, d = cast([q[0], q[1]], a);
        return [q[0] + d * cos(a) - end[0], q[1] + d * sin(a) - end[1]] as Pt;
      });
      walls(0.55);
      points(seen.map(q => place(now < 1 ? pose(now) : end, q)), GREEN);
      if (now < 1) { const q = pose(now), a = now * 2 * PI, d = cast([q[0], q[1]], a); g.strokeStyle = GREEN; g.lineWidth = 2; segment(g, at([q[0], q[1]]), at([q[0] + d * cos(a), q[1] + d * sin(a)])); }
      trail([START, pose(now)], GREY, true); robot(pose(now));
      keys.push(['●', 'points, each drawn from where the turn ends', GREEN], ['—', 'true walls', GREY]);
      math = { skew };
    } else if (beat === 4 || beat === 5) {
      const fix = beat === 5 ? pace(p, 1.6) : 0, upto = beat === 4 ? Math.round(pace(p, 1.25) * STEPS) : STEPS;
      const est = ODOM.map((e, i): Pose => [e[0] + fix * (CLOSED[i][0] - e[0]), e[1] + fix * (CLOSED[i][1] - e[1]), e[2] + fix * (CLOSED[i][2] - e[2])]);
      title = beat === 4 ? 'Odometry: chain scan to scan, and errors pile up' : 'Loop closure: back at the start, pull the path into place';
      walls(0.18);
      for (let n = 0; n < SCANS && (n * STEPS) / SCANS <= upto; n++) points(SEEN[n].filter((_, j) => j % 2 === 0).map(q => place(est[(n * STEPS) / SCANS], q)), 'rgba(118,185,0,.55)', 1.3);
      trail(TRUE.slice(0, upto + 1), WHITE, true); trail(est.slice(0, upto + 1), ORANGE); robot(est[upto], ORANGE);
      if (beat === 5) { g.strokeStyle = WHITE; g.lineWidth = 1.5; g.setLineDash([3, 4]); segment(g, at([ODOM[STEPS][0], ODOM[STEPS][1]]), at([START[0], START[1]])); g.setLineDash([]); }
      keys.push(['—', 'the path the robot believes', ORANGE], ['- -', 'the path it really took', WHITE], ['●', 'its scans, placed where it believes it was', GREEN]);
      math = { drift: drift(est, upto), steps: upto };
    } else {
      title = 'SLAM: the path and the map, together';
      walls(0.18);
      for (let n = 0; n < SCANS; n++) points(SEEN[n].filter((_, j) => j % 2 === 0).map(q => place(CLOSED[(n * STEPS) / SCANS], q)), 'rgba(118,185,0,.55)', 1.3);
      trail(CLOSED, ORANGE); robot(CLOSED[0], ORANGE);
      keys.push(['—', 'the path', ORANGE], ['●', 'the map', GREEN]);
    }

    label(g, title, [w / 2, 16], WHITE);
    keys.forEach(([mark, text, color], i) => label(g, `${mark} ${text}`, [14, h - 14 - (keys.length - 1 - i) * 20], color, 'left'));
    return { beat, math };
  };
}
