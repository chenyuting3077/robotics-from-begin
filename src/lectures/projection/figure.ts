/** The scroll-driven figure of the Projection draft: one 3D Gaussian, a Camera at the origin looking along +z, and its image on the plane z = 1. */
import { canvas, path, segment } from '../../lib/canvas';
import { GREEN, GREY, WHITE } from '../../lib/colors';
import { contour } from '../../lib/contours';
import { label } from '../../lib/figure';
import { lookAt, splats, toScreen, type Gaussian3, type V3 } from '../overview/splat3d';

type Pt = [number, number];
const { sin, cos, exp, sqrt, atan2, min, max, PI } = Math;
const HALF = 1.35, N = 48, DEPTH = 2.6, EDGE = 2.35;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => { const c = min(1, max(0, t)); return c * c * (3 - 2 * c); };
const mix = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => { const n = sqrt(dot(a, a)); return [a[0] / n, a[1] / n, a[2] / n]; };

const AXES = ((a: number, b: number) => {
  const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
  return [[ca * cb, sa * cb, -sb], [-sa, ca, 0], [ca * sb, sa * sb, cb]] as [V3, V3, V3];
})(0.5, 0.1);
const SCALE: V3 = [0.45, 0.18, 0.11];
export const blob = (x: number): Gaussian3 => ({ mu: [x, 0.15, DEPTH], axes: AXES, scale: SCALE, color: [0.46, 0.73, 0], opacity: 1 });

/** How much of the Gaussian the ray through screen point (u, v) passes, summed along the ray. */
export function along(g: Gaussian3, u: number, v: number) {
  const d = unit([u, v, 1]);
  let sum = 0;
  for (let t = 0.5; t < 6; t += 0.04) {
    const p: V3 = [t * d[0] - g.mu[0], t * d[1] - g.mu[1], t * d[2] - g.mu[2]];
    let q = 0;
    for (let i = 0; i < 3; i++) q += (dot(p, g.axes[i]) / g.scale[i]) ** 2;
    sum += exp(-0.5 * q);
  }
  return sum;
}

/** Σ′ = J Σ Jᵀ on the plane z = 1, as the 2D centre and the axes of its ellipse. */
export function splatOf(g: Gaussian3) {
  const [x, y, z] = g.mu, J = [[1 / z, 0, -x / (z * z)], [0, 1 / z, -y / (z * z)]];
  const S = [0, 1, 2].map(i => [0, 1, 2].map(j => [0, 1, 2].reduce((s, k) => s + g.scale[k] ** 2 * g.axes[k][i] * g.axes[k][j], 0)));
  const JS = J.map(r => [0, 1, 2].map(j => r[0] * S[0][j] + r[1] * S[1][j] + r[2] * S[2][j]));
  const [a, b, c] = [JS[0].reduce((s, v, k) => s + v * J[0][k], 0), JS[0].reduce((s, v, k) => s + v * J[1][k], 0), JS[1].reduce((s, v, k) => s + v * J[1][k], 0)];
  const mid = (a + c) / 2, r = sqrt(((a - c) / 2) ** 2 + b * b), turn = 0.5 * atan2(2 * b, a - c);
  return { centre: [x / z, y / z] as Pt, r1: sqrt(mid + r), r2: sqrt(max(0, mid - r)), turn, J, cov: [a, b, c] };
}

const SIDE = { eye: [-2.3, 1.6, -0.8] as V3, aim: [0.15, 0.05, 1.7] as V3 };

export function projectionFigure(id: string) {
  const fig = document.getElementById(id) as HTMLCanvasElement;
  let truth = { key: '', cells: new Float64Array(N * N), peak: 1, line: [] as [Pt, Pt][], c: [0, 0] as Pt, R: 1 }, dragX = 0, shownX = 0, touched = false, dragging = false, beat = 0, since = 0;
  fig.onpointerdown = e => { if (beat >= 4) { dragging = touched = true; dragX = shownX; fig.setPointerCapture(e.pointerId); } };
  fig.onpointermove = e => { if (dragging) dragX = max(-EDGE, min(EDGE, dragX + e.movementX * 0.006)); };
  fig.onpointerup = fig.onpointercancel = () => { dragging = false; };

  const footprint = (g: Gaussian3) => {
    const key = g.mu.join();
    if (truth.key === key) return truth;
    const sp = splatOf(g), c = sp.centre, R = 3 * sp.r1, cells = new Float64Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) cells[j * N + i] = along(g, c[0] - R + ((i + 0.5) / N) * 2 * R, c[1] + R - ((j + 0.5) / N) * 2 * R);
    const peak = max(...cells), line = contour((a, b) => along(g, c[0] + a, c[1] + b), peak * exp(-2), R, 40).map(([a, b]) => [[a[0] + c[0], a[1] + c[1]], [b[0] + c[0], b[1] + c[1]]] as [Pt, Pt]);
    truth = { key, cells, peak, line, c, R };
    return truth;
  };

  return (s: number) => {
    if (Math.floor(s) !== beat) since = performance.now();
    beat = Math.floor(s);
    const p = s - beat, { g, w, h } = canvas(id);
    const auto = beat < 5 ? 0 : beat === 5 ? lerp(0, EDGE, ease(p * 1.4)) : EDGE * cos((performance.now() - since) / 2500);
    const x = (shownX = touched && beat >= 4 ? dragX : auto), gs = blob(x);
    const view = beat === 2 ? ease(p * 2) : beat === 3 ? 1 - ease(p * 3) : beat === 5 ? ease(p * 3) : beat === 6 ? 1 : 0;
    const [cu, cv] = splatOf(gs).centre, behind = { eye: [cu * 0.4, cv * 0.4, -0.4] as V3, aim: [cu, cv, 1] as V3 };
    const cam = lookAt(mix(SIDE.eye, behind.eye, view), mix(SIDE.aim, behind.aim, view), (lerp(50, 30, view) * PI) / 180, w, h);
    const at = (q: V3): Pt => { const r = toScreen(cam, q); return [r[0], r[1]]; };
    const onImage = (u: number, v: number): Pt => at([u, v, 1]);

    const [o] = splats([gs], cam);
    if (o) {
      const det = o.A * o.C - o.B * o.B, a = o.C / det, b = -o.B / det, c = o.A / det, mid = (a + c) / 2, r = sqrt(((a - c) / 2) ** 2 + b * b);
      g.save(); g.translate(o.x, o.y); g.rotate(0.5 * atan2(2 * b, a - c)); g.scale(sqrt(mid + r), sqrt(max(0.01, mid - r)));
      const glow = g.createRadialGradient(0, 0, 0, 0, 0, 2.5);
      [0, 0.4, 0.8, 1.2, 1.6, 2.5].forEach(t => glow.addColorStop(t / 2.5, `rgba(118,185,0,${0.85 * exp(-0.5 * t * t)})`));
      g.globalAlpha = 1 - 0.75 * view; g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 2.5, 0, 2 * PI); g.fill(); g.restore(); g.globalAlpha = 1;
    }

    const corners: Pt[] = [onImage(-HALF, HALF), onImage(HALF, HALF), onImage(HALF, -HALF), onImage(-HALF, -HALF)], eye = at([0, 0, 0]);
    g.fillStyle = 'rgba(20,20,20,.55)'; g.beginPath(); corners.forEach((c, i) => (i ? g.lineTo(...c) : g.moveTo(...c))); g.closePath(); g.fill();

    const shown = beat === 0 ? 0 : beat === 1 ? p : 1;
    if (shown > 0 && beat !== 3 && beat !== 4) {
      const { cells, peak, c, R } = footprint(gs), rows = Math.floor(shown * N);
      g.save(); g.beginPath(); corners.forEach((c, i) => (i ? g.lineTo(...c) : g.moveTo(...c))); g.closePath(); g.clip();
      for (let j = 0; j < min(N, rows + 1); j++) for (let i = 0; i < N; i++) {
        const v = cells[j * N + i] / peak;
        if (v < 0.02) continue;
        const u0 = c[0] - R + (i / N) * 2 * R, v0 = c[1] + R - (j / N) * 2 * R, d = (2 * R) / N, q = [onImage(u0, v0), onImage(u0 + d, v0), onImage(u0 + d, v0 - d), onImage(u0, v0 - d)];
        g.fillStyle = `rgba(255,255,255,${0.7 * v})`; g.beginPath(); q.forEach((c, k) => (k ? g.lineTo(...c) : g.moveTo(...c))); g.closePath(); g.fill();
      }
      g.restore();
      if (beat === 1) {
        const v = c[1] + R - ((rows + 0.5) / N) * 2 * R;
        if (Math.abs(v) < HALF) {
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1;
        for (let i = 0; i <= 8; i++) { const u = -HALF + (i / 8) * 2 * HALF; segment(g, eye, at([u * 5, v * 5, 5])); }
        }
      }
    }

    g.strokeStyle = WHITE; g.lineWidth = 1.5;
    corners.forEach(c => segment(g, eye, c));
    path(g, { color: WHITE }, [...corners, corners[0]], 1.5);
    if (view < 0.3) label(g, 'Camera', [eye[0], eye[1] + 16], WHITE);

    const flat = beat === 3 ? ease(p * 1.5 - 0.3) : 0;
    if (beat === 3) {
      for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) {
        const ring = Array.from({ length: 49 }, (_, n) => {
          const t = (n / 48) * 2 * PI, q = [0, 1, 2].map(k => gs.mu[k] + SCALE[i] * cos(t) * AXES[i][k] + SCALE[j] * sin(t) * AXES[j][k]) as V3;
          return at(mix(q, [q[0] / q[2], q[1] / q[2], 1], flat));
        });
        path(g, { color: GREEN }, ring, 2);
      }
    }

    const sp = splatOf(gs), ellipse = (k: number) => Array.from({ length: 73 }, (_, n) => {
      const t = (n / 72) * 2 * PI, a = k * sp.r1 * cos(t), b = k * sp.r2 * sin(t);
      return onImage(sp.centre[0] + a * cos(sp.turn) - b * sin(sp.turn), sp.centre[1] + a * sin(sp.turn) + b * cos(sp.turn));
    });
    if ((beat === 3 && flat > 0.95) || beat >= 5) path(g, { color: GREEN }, ellipse(beat === 3 ? 1 : 2), 2.5);
    if (beat >= 5) {
      const { line } = footprint(gs);
      g.strokeStyle = WHITE; g.lineWidth = 2.5; g.setLineDash([6, 4]);
      for (const [a, b] of line) segment(g, onImage(...a), onImage(...b));
      g.setLineDash([]);
    }

    if (beat === 4) {
      const centre = unit(gs.mu);
      for (const k of [-1.6, -0.8, 0, 0.8, 1.6]) {
        const q = [0, 1, 2].map(i => gs.mu[i] + k * SCALE[0] * AXES[0][i]) as V3, back = (q[2] - 1) / centre[2];
        g.strokeStyle = 'rgba(163,163,163,.7)'; g.lineWidth = 1; segment(g, eye, at(q));
        g.strokeStyle = GREEN; g.lineWidth = 1.5; segment(g, at([q[0] - back * centre[0], q[1] - back * centre[1], 1]), at(q));
      }
    }

    const titles = ['What does the Camera see?', 'Each pixel adds up the blob along its ray', 'A soft ellipse: a 2D Gaussian', 'The shortcut: squash it flat', 'Pretend the rays are parallel', 'At the edge, the shortcut drifts', 'Σ′ = J W Σ Wᵀ Jᵀ'];
    label(g, titles[min(beat, 6)], [w / 2, 16], beat === 6 ? GREEN : WHITE);
    const keys: [string, string][] = beat >= 5 ? [['- -', 'true footprint, ray by ray'], ['—', 'the shortcut Σ′']] : beat === 4 || beat === 6 ? [['—', 'parallel rays of J'], ['—', 'true rays, from the Camera']] : [];
    keys.forEach(([mark, text], i) => label(g, `${mark} ${text}`, [14, h - 16 - (keys.length - 1 - i) * 20], i === (beat >= 5 ? 1 : 0) ? GREEN : i === 0 ? WHITE : GREY, 'left'));
    if (beat >= 4) label(g, '↔ Drag to move the Gaussian', [w - 14, h - 16], GREY, 'right');
    if (beat < 5) return { beat, sp, sides: [1, 1] };
    const e = [cos(sp.turn), sin(sp.turn)], out = Math.sign(e[0] * sp.centre[0] + e[1] * sp.centre[1]) || 1;
    let inner = 0, outer = 0;
    for (const seg of footprint(gs).line) for (const q of seg) {
      const d = out * ((q[0] - sp.centre[0]) * e[0] + (q[1] - sp.centre[1]) * e[1]);
      outer = max(outer, d); inner = max(inner, -d);
    }
    return { beat, sp, sides: [inner / (2 * sp.r1), outer / (2 * sp.r1)] };
  };
}

/** The beat being read, and how far into it: the integer part counts the `[data-beat]` blocks whose top passed the middle of the window. */
export function position() {
  const line = innerHeight * 0.5;
  let s = 0;
  document.querySelectorAll<HTMLElement>('[data-beat]').forEach((b, i) => {
    const r = b.getBoundingClientRect();
    if (r.top < line) s = i + min(0.999, (line - r.top) / r.height);
  });
  return s;
}
