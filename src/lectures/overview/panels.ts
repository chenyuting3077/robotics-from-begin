/** The figures of the 3DGS overview, one per section. */
import { canvas, disc, font, path, segment } from '../../lib/canvas';
import { GREEN, GREY, SAND, WHITE } from '../../lib/colors';
import { $, input } from '../../lib/dom';
import { label, press } from '../../lib/figure';
import { START, PHOTO, startFit, startFrom } from './fits';
import { SIZE } from './scene';
import { basis, count, error as shError, evaluate, project, target } from './sh';
import { Fit, seeded, shape } from './splat2d';
import { dots, house, initialize3, lookAt, orbit, PHOTO_YAWS, render3, solid3, sparse, splats, toScreen, type Camera, type V3 } from './splat3d';

type Ctx = CanvasRenderingContext2D;
const { exp, sqrt, cos, sin, hypot, PI, max, min, log10 } = Math;
const DEGREE = PI / 180;

const pixels = document.createElement('canvas');
pixels.width = pixels.height = SIZE;
/** Draws an RGB image of n × n pixels into a square: sharp, to show the pixels of the 2D figures, or smooth. */
function paint(g: Ctx, rgb: Float64Array, x: number, y: number, side: number, n = SIZE, sharp = true) {
  if (pixels.width !== n) pixels.width = pixels.height = n;
  const data = new ImageData(n, n);
  for (let k = 0; k < n * n; k++) for (let c = 0; c < 3; c++) data.data[4 * k + c] = min(255, max(0, rgb[3 * k + c] * 255));
  for (let k = 0; k < n * n; k++) data.data[4 * k + 3] = 255;
  pixels.getContext('2d')!.putImageData(data, 0, 0);
  g.imageSmoothingEnabled = !sharp;
  g.drawImage(pixels, x, y, side, side);
  g.strokeStyle = '#333'; g.lineWidth = 1; g.strokeRect(x - 0.5, y - 0.5, side + 1, side + 1);
}

/** Two images side by side, with a caption above each, as large as the canvas allows. */
function pair(g: Ctx, w: number, h: number, left: Float64Array, right: Float64Array, names: [string, string]) {
  const side = min((w - 36) / 2, h - 34), x = (w - 2 * side - 16) / 2;
  paint(g, left, x, 30, side); paint(g, right, x + side + 16, 30, side);
  label(g, names[0], [x + side / 2, 14], GREY); label(g, names[1], [x + side * 1.5 + 16, 14], WHITE);
}

const HOUSE = house(), TRAINED = house(true), CENTRE: V3 = [0, 0.8, 0], SKY: V3 = [0.55, 0.75, 0.95], DARK: V3 = [0.09, 0.09, 0.09], BLACK: V3 = [0, 0, 0], VIEW = 200;

function onDrag(c: HTMLCanvasElement, move: (dx: number, dy: number) => void) {
  let from: [number, number] | null = null;
  c.onpointerdown = e => { from = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (!from) return; move(e.clientX - from[0], e.clientY - from[1]); from = [e.clientX, e.clientY]; };
  c.onpointerup = c.onpointercancel = () => { from = null; };
}

/** The wire pyramid of Camera `cam`, as `view` sees it, in the square image at (x, y). */
function drawCamera(g: Ctx, view: Camera, cam: Camera, x: number, y: number, side: number, depth = 0.9, color = WHITE) {
  const k = side / view.W, at = (p: V3): [number, number] => { const q = toScreen(view, p); return [x + q[0] * k, y + q[1] * k]; };
  const s = (depth * cam.H) / 2 / cam.f, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at([0, 1, 2].map(i => cam.eye[i] + depth * cam.fwd[i] + s * (a * cam.right[i] + b * cam.up[i])) as V3));
  g.save(); g.beginPath(); g.rect(x, y, side, side); g.clip();
  g.strokeStyle = color; g.lineWidth = 1.5;
  for (const c of corners) segment(g, at(cam.eye), c);
  path(g, { color }, [...corners, corners[0]], 1.5);
  g.fillStyle = color; disc(g, at(cam.eye), 3);
  g.restore();
}

/** A key in the bottom-left corner of an image, so that the figure reads without its caption: each row a mark (dot, ring, line, dash or none) and its meaning. */
function legend(g: Ctx, rows: [string, string, string][], x: number, bottom: number) {
  g.font = font(12); g.textAlign = 'left'; g.textBaseline = 'middle';
  const lh = 18, width = max(...rows.map(r => g.measureText(r[2]).width)) + (rows.some(r => r[0]) ? 34 : 14);
  g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(x + 6, bottom - 12 - rows.length * lh, width, rows.length * lh + 6);
  rows.forEach(([mark, color, text], i) => {
    const y = bottom - 9 - (rows.length - i - 0.5) * lh, tx = mark ? x + 34 : x + 13;
    g.strokeStyle = g.fillStyle = color; g.lineWidth = 2;
    if (mark === 'dot') disc(g, [x + 22, y], 3);
    if (mark === 'ring') { g.beginPath(); g.arc(x + 22, y, 5.5, 0, 7); g.stroke(); }
    if (mark === 'line' || mark === 'dash') { g.setLineDash(mark === 'dash' ? [4, 3] : []); segment(g, [x + 14, y], [x + 30, y]); g.setLineDash([]); }
    g.fillStyle = '#e5e5e5'; g.fillText(text, tx, y);
  });
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touched: Record<string, number> = {};
/** True once the reader has left panel `id` alone for 8 s: its figure then plays by itself, and stops as soon as the reader takes over. */
function idle(id: string) {
  if (!(id in touched)) {
    touched[id] = -1e9;
    for (const type of ['pointerdown', 'wheel', 'input', 'keydown']) $(id).addEventListener(type, () => (touched[id] = performance.now()), { capture: true, passive: true });
  }
  return !still && performance.now() - touched[id] > 8000;
}

const hint = (g: Ctx, text: string, right: number, top: number) => {
  g.font = font(12); g.textAlign = 'right'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 14;
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(right - 6 - w, top + 6, w, 20); g.fillStyle = '#cfcfcf'; g.fillText(text, right - 13, top + 16);
};

/** As many pixels as the image has on screen, up to 600, so that it is not blurred by scaling up. */
const pixelsFor = (side: number) => min(600, Math.round(side * (devicePixelRatio || 1)));
/** The same Camera with n × n pixels: what it sees does not change, so overlays drawn in its own pixels still fit. */
const sharp = (c: Camera, n: number): Camera => ({ ...c, W: n, H: n, f: (c.f * n) / c.W });

const squares = (w: number, h: number, below = 0) => { const side = min((w - 36) / 2, h - 34 - below); return { side, x: (w - 2 * side - 16) / 2 }; };

/** Section 1, the task: photos from a few Cameras in, the view from a new Camera out; the new Camera can be dragged anywhere on the ground. */
export function taskFigure() {
  const N = 100, top = orbit(0.6, 62 * DEGREE, 12, CENTRE, 55 * DEGREE, N, N), yaws = PHOTO_YAWS;
  const shots = yaws.map(yaw => orbit(yaw, 12 * DEGREE, 6, CENTRE, 50 * DEGREE, N, N));
  let map = new Float64Array(0), photos: Float64Array[] = [], sizes = '', spot: [number, number] = [4.2 * sin(0.95), 4.2 * cos(0.95)], key = '', wanted = new Float64Array(0), fresh = shots[0], box = { x: 0, side: 1 }, held = false;
  const fig = $<HTMLCanvasElement>('taskFig');
  const move = (e: PointerEvent) => {
    const r = fig.getBoundingClientRect(), u = ((e.clientX - r.left - box.x) / box.side) * N, v = ((e.clientY - r.top - 30) / box.side) * N;
    const d = [0, 1, 2].map(i => top.fwd[i] + ((u - N / 2) / top.f) * top.right[i] - ((v - N / 2) / top.f) * top.up[i]), t = -top.eye[1] / d[1];
    const x = top.eye[0] + t * d[0], z = top.eye[2] + t * d[2], dist = hypot(x, z), k = max(2.5, min(7, dist)) / (dist || 1);
    if (t > 0) spot = [x * k, z * k];
  };
  fig.onpointerdown = e => { const r = fig.getBoundingClientRect(), x = e.clientX - r.left; if (x < box.x || x > box.x + box.side) return; held = true; fig.setPointerCapture(e.pointerId); move(e); };
  fig.onpointermove = e => { if (held) move(e); };
  fig.onpointerup = fig.onpointercancel = () => { held = false; key = ''; };
  let clock = 0, auto = false;
  return (dt: number) => {
    const was = auto;
    auto = !held && idle('taskPanel');
    if (auto) { clock += dt; const a = Math.atan2(...spot) + dt * 0.25, d = 4.6 + 1.4 * sin(clock * 0.5); spot = [d * sin(a), d * cos(a)]; }
    else if (was) key = '';
    const { g, w, h } = canvas('taskFig'), side = min((w - 40) / 3, h - 40), x0 = (w - 3 * side - 32) / 2, xs = [0, 1, 2].map(i => x0 + i * (side + 16));
    const n = pixelsFor(side), m = pixelsFor((side - 8) / 2), quick = held || auto ? min(n, 160) : n;
    if (sizes !== `${n} ${m}`) { sizes = `${n} ${m}`; map = render3(TRAINED, sharp(top, n), 1, DARK); photos = shots.map(c => render3(TRAINED, sharp(c, m), 1, SKY)); key = ''; }
    if (key !== `${spot} ${quick}`) { key = `${spot} ${quick}`; fresh = lookAt([spot[0], 1.8, spot[1]], CENTRE, 50 * DEGREE, N, N); wanted = render3(TRAINED, sharp(fresh, quick), 1, SKY); }
    box = { x: xs[0], side };
    paint(g, map, xs[0], 30, side, n, false);
    shots.forEach((c, i) => {
      drawCamera(g, top, c, xs[0], 30, side, 0.8);
      const q = toScreen(top, c.eye); label(g, String(i + 1), [xs[0] + (q[0] * side) / N, 30 + (q[1] * side) / N - 14], WHITE);
    });
    drawCamera(g, top, fresh, xs[0], 30, side, 0.8, GREEN);
    const q = toScreen(top, fresh.eye); label(g, 'new', [xs[0] + (q[0] * side) / N, 30 + (q[1] * side) / N - 14], GREEN);
    const half = (side - 8) / 2, yaw = Math.atan2(spot[0], spot[1]), dist = hypot(...spot);
    const near = yaws.findIndex(a => Math.abs(Math.atan2(sin(yaw - a), cos(yaw - a))) < 15 * DEGREE && Math.abs(dist - 6 * cos(12 * DEGREE)) < 1.5);
    photos.forEach((img, i) => {
      const x = xs[1] + (i % 2) * (half + 8), y = 30 + Math.floor(i / 2) * (half + 8);
      paint(g, img, x, y, half, m, false); label(g, String(i + 1), [x + 14, y + 14], WHITE);
      if (i === near) { g.strokeStyle = GREEN; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, half + 2, half + 2); }
    });
    paint(g, wanted, xs[2], 30, side, quick, false);
    g.strokeStyle = GREEN; g.lineWidth = 2; g.strokeRect(xs[2] - 1, 29, side + 2, side + 2);
    label(g, 'Drag the new Camera', [xs[0] + side / 2, 14], GREEN); label(g, 'In: the photos 1 to 4', [xs[1] + side / 2, 14], WHITE); label(g, 'Out: the view of the new Camera', [xs[2] + side / 2, 14], GREEN);
    label(g, near >= 0 ? `Photo ${near + 1} was taken near here: this view is almost known.` : 'No photo was taken from here: this view must be made from the others.', [w / 2, h - 12], near >= 0 ? GREEN : WHITE);
  };
}

/** Section 1: the same Gaussians drawn as points, by asking along every ray as NeRF does, and by splatting, with the time each takes on this page. */
export function goalFigure() {
  const STILL = 200, MOVING = 120, fig = $<HTMLCanvasElement>('goalFig');
  const camera = (yaw: number, n: number) => orbit(yaw, 14 * DEGREE, 6, CENTRE, 50 * DEGREE, n, n);
  const dotted = (cam: Camera) => {
    const n = cam.W, img = new Float64Array(3 * n * n);
    for (let k = 0; k < n * n; k++) img.set(SKY, 3 * k);
    HOUSE.map(g => ({ at: toScreen(cam, g.mu), c: g.color })).filter(p => p.at[2] > 0.2).sort((p, q) => q.at[2] - p.at[2]).forEach(({ at, c }) => {
      const x = Math.floor(at[0]), y = Math.floor(at[1]);
      if (x >= 0 && y >= 0 && x < n && y < n) img.set(c, 3 * (y * n + x));
    });
    return img;
  };
  type Shot = { img: Float64Array; n: number; ms: number; key: string };
  const blank = (): Shot => ({ img: new Float64Array(3 * STILL * STILL).fill(0.09), n: STILL, ms: NaN, key: '' });
  let yaw = -0.55, held = false, movedAt = -1e9, from = 0, shots = [blank(), blank(), blank()], busy = false;
  const worker = new Worker(new URL('./march.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e: MessageEvent<Shot>) => { const n = Math.round(Math.sqrt(e.data.img.length / 3)); shots[1] = { ...e.data, n }; busy = false; };
  fig.onpointerdown = e => { held = true; from = e.clientX; fig.setPointerCapture(e.pointerId); };
  fig.onpointermove = e => { if (!held) return; yaw -= (e.clientX - from) * 0.01; from = e.clientX; movedAt = performance.now(); };
  fig.onpointerup = fig.onpointercancel = () => { held = false; };
  return (dt: number) => {
    if (!held && idle('goalPanel')) { yaw += dt * 0.35; movedAt = performance.now(); }
    const samples = +input('samples').value, now = performance.now(), moving = held || now - movedAt < 150, n = moving ? MOVING : STILL, key = `${yaw} ${n}`;
    for (const i of [0, 2]) if (shots[i].key !== key) { const cam = camera(yaw, n), t = performance.now(), img = i ? render3(HOUSE, cam, 1, SKY) : dotted(cam); shots[i] = { img, n, ms: performance.now() - t, key }; }
    if (!busy && shots[1].key !== `${key} ${samples}`) { busy = true; worker.postMessage({ cam: camera(yaw, n), samples, sky: SKY, key: `${key} ${samples}` }); }
    const wanted = samples;
    const { g, w, h } = canvas('goalFig'), side = min((w - 32) / 3, h - 190), x0 = (w - 3 * side - 32) / 2;
    const rows = [['Points', 'fast, but holes', GREY], ['NeRF: asking along every ray', 'whole only if slow', GREY], ['3DGS: splats', 'whole and fast', GREEN]] as const;
    rows.forEach(([name, verdict, color], i) => {
      const x = x0 + i * (side + 16), cx = x + side / 2, { img, n: m, ms } = shots[i];
      paint(g, img, x, 30, side, m, i === 0);
      hint(g, '↔ Drag to turn', x + side, 30);
      label(g, name, [cx, 14], i === 2 ? WHITE : GREY);
      label(g, verdict, [cx, 30 + side + 16], color);
      g.font = font(12); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = GREY;
      g.fillText(Number.isNaN(ms) ? 'drawing…' : `${ms > 1000 / 60 ? Math.round(1000 / ms) : 'over 60'} images a second here`, cx, 30 + side + 34);
    });
    // One ray seen from the side; the wall is 1/56 of the ray, so from 56 points on a point always lands in it, about where the house above becomes whole.
    const rx = x0 + 20, ry = 30 + side + 112, len = 3 * side - 40, wall = rx + 30 + len * 0.5, thick = len / 56;
    g.fillStyle = '#1c1c1c'; g.strokeStyle = WHITE; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(rx + 14, ry); g.lineTo(rx, ry - 9); g.lineTo(rx, ry + 9); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e8dcc0'; g.fillRect(wall - thick / 2, ry - 16, thick, 32);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; segment(g, [rx + 14, ry], [rx + 30 + len, ry]);
    let hit = false;
    for (let j = 0; j < wanted; j++) {
      const px = rx + 30 + ((j + 0.5) / wanted) * len, on = Math.abs(px - wall) <= thick / 2;
      hit ||= on; g.fillStyle = on ? GREEN : '#a3a3a3'; disc(g, [px, ry], on ? 4 : 2.5);
    }
    g.font = font(12); g.textBaseline = 'middle'; g.fillStyle = GREY; g.textAlign = 'center';
    g.fillText('Camera', rx + 7, ry + 22); g.fillText('thin wall', wall, ry - 26);
    g.textAlign = 'left'; g.fillText('How NeRF draws one pixel: a dot is a point asked along its ray', rx, ry - 46);
    label(g, hit ? 'a dot lands in the wall: the pixel shows it' : 'every dot misses the wall: the pixel sees through it', [wall, ry + 34], hit ? GREEN : WHITE);
    $('samplesv').textContent = String(samples);
  };
}

/** One Gaussian drawn large: at s = 0 a shaded 3D ellipsoid with its centre, sizes and turn; at s = 1 the soft, flat 2D splat it becomes. */
function drawOne(g: Ctx, x: number, y: number, w: number, s: number, rgb: V3) {
  const c = (k: number, a = 1) => `rgba(${rgb.map(v => Math.round(255 * min(1, v * k))).join(',')},${a})`, cx = x + w / 2, cy = y + 70, rx = min(90, w / 2 - 20), ry = rx * 0.45;
  g.save(); g.translate(cx, cy); g.rotate(-0.35);
  if (s < 1) {
    g.globalAlpha = 1 - s;
    const shade = g.createRadialGradient(-rx * 0.3, -ry * 0.4, 2, 0, 0, rx); shade.addColorStop(0, c(1.5)); shade.addColorStop(0.6, c(1)); shade.addColorStop(1, c(0.55));
    g.fillStyle = shade; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 2 * Math.PI); g.fill();
    g.strokeStyle = WHITE; g.lineWidth = 1.5; segment(g, [0, 0], [rx, 0]); segment(g, [0, 0], [0, -ry]); g.setLineDash([3, 3]); segment(g, [0, 0], [-rx * 0.35, ry * 0.55]); g.setLineDash([]);
    g.fillStyle = WHITE; disc(g, [0, 0], 3.5);
    g.font = font(13, '600'); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('s₁', rx + 6, 0); g.fillText('s₂', 4, -ry - 10); g.fillText('s₃', -rx * 0.35 - 18, ry * 0.55 + 6); g.fillText('μ', 6, 10);
  }
  if (s > 0) {
    g.globalAlpha = s; g.scale(1, ry / rx);
    const soft = g.createRadialGradient(0, 0, 0, 0, 0, rx * 1.2); soft.addColorStop(0, c(1, 0.95)); soft.addColorStop(0.5, c(1, 0.5)); soft.addColorStop(1, c(1, 0));
    g.fillStyle = soft; g.beginPath(); g.arc(0, 0, rx * 1.2, 0, 2 * Math.PI); g.fill();
  }
  g.restore(); g.globalAlpha = 1;
  const rows: [string, string][] = s < 0.5
    ? [['μ: position', 'where its centre is'], ['s₁, s₂, s₃ and R: shape', 'its size along 3 axes, and its rotation'], ['c: colour', 'changes with the viewing direction'], ['α: opacity', 'how much it hides what is behind']]
    : [['On the image: a splat', 'μ, s and R projected: a flat, soft ellipse'], ['Its colour and opacity', 'blended with the splats in front and behind']];
  g.textAlign = 'left'; g.textBaseline = 'middle';
  rows.forEach(([name, what], i) => { const ty = y + 160 + i * 42; g.font = font(13, '600'); g.fillStyle = WHITE; g.fillText(name, x, ty); g.font = font(12); g.fillStyle = GREY; g.fillText(what, x, ty + 17, w); });
}

/** Section 1, the result: a 3DGS scene, drawn as its ellipsoids, with a Camera that can be dragged anywhere; rasterizing moves into the Camera, where the ellipsoids become the soft 2D splats of its image. */
export function lookFigure() {
  const N = 100, ease = (t: number) => t * t * (3 - 2 * t), lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const one = TRAINED.filter(g => g.color[0] > 0.5 && g.color[1] < 0.35).reduce((a, b) => (max(...b.scale) > max(...a.scale) ? b : a));
  const outside = { yaw: 0, pitch: 60 * DEGREE, dist: 12, fov: 66 * DEGREE };
  let eye: V3 = [6 * sin(-0.55), 1.8, 6 * cos(-0.55)], aim: V3 = [...CENTRE], t = 0, goal = 0, last = performance.now(), shown = '', key = '', img = new Float64Array(0), n = 0, still = 0, box = { x: 0, side: 1 }, zoom = 1;
  let drag: 'eye' | 'aim' | 'turn' | null = null, from: [number, number] = [0, 0], seen = orbit(outside.yaw, outside.pitch, outside.dist, CENTRE, outside.fov, N, N);
  const fig = $<HTMLCanvasElement>('lookFig');
  const photo = () => lookAt(eye, aim, 50 * DEGREE, N, N);
  const local = (e: PointerEvent): [number, number] => { const r = fig.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const onScreen = (p: V3): [number, number] => { const q = toScreen(seen, p); return [box.x + (q[0] / N) * box.side, 30 + (q[1] / N) * box.side]; };
  const toPlane = ([px, py]: [number, number], height: number): V3 | null => {
    const u = ((px - box.x) / box.side) * N, v = ((py - 30) / box.side) * N;
    const d = [0, 1, 2].map(i => seen.fwd[i] + ((u - N / 2) / seen.f) * seen.right[i] - ((v - N / 2) / seen.f) * seen.up[i]), k = (height - seen.eye[1]) / d[1];
    return k > 0 ? [seen.eye[0] + k * d[0], height, seen.eye[2] + k * d[2]] : null;
  };
  const within = (p: V3, r: number): V3 => { const d = hypot(p[0], p[2]), m = min(1, r / (d || 1)); return [p[0] * m, p[1], p[2] * m]; };
  const grab = (p: [number, number]) => (hypot(p[0] - onScreen(eye)[0], p[1] - onScreen(eye)[1]) < 18 ? 'eye' : hypot(p[0] - onScreen(aim)[0], p[1] - onScreen(aim)[1]) < 16 ? 'aim' : 'turn');
  fig.onpointerdown = e => { const p = local(e); if (t > 0 || p[0] > box.x + box.side) return; drag = grab(p); from = p; fig.setPointerCapture(e.pointerId); };
  fig.onpointermove = e => {
    const p = local(e);
    if (!drag) { fig.style.cursor = t === 0 && p[0] < box.x + box.side && grab(p) !== 'turn' ? 'move' : 'grab'; return; }
    if (drag === 'turn') { outside.yaw -= (p[0] - from[0]) * 0.01; outside.pitch = max(15 * DEGREE, min(85 * DEGREE, outside.pitch + (p[1] - from[1]) * 0.01)); }
    else { const q = toPlane(p, drag === 'eye' ? eye[1] : aim[1]); if (q) { if (drag === 'eye') eye = within(q, 7.5); else aim = within(q, 3.5); } }
    from = p;
  };
  fig.onpointerup = fig.onpointercancel = () => { drag = null; key = ''; };
  const least = () => (goal ? 0.5 : 0.15);
  fig.addEventListener('wheel', e => { e.preventDefault(); zoom = max(least(), min(1.6, zoom * Math.exp(e.deltaY * 0.002))); }, { passive: false });
  $('look3d').onclick = () => { goal = 0; press('look3d', 'look2d'); };
  $('look2d').onclick = () => { goal = 1; zoom = max(zoom, least()); press('look2d', 'look3d'); };
  let clock = 0;
  return (dt: number) => {
    const now = performance.now();
    if (!drag && idle('lookPanel')) {
      clock = (clock + dt) % 16;
      if (t === 0) outside.yaw += dt * 0.3;
      if ((clock > 9 ? 1 : 0) !== goal) (clock > 9 ? $('look2d') : $('look3d')).click();
    }
    t = goal > t ? min(goal, t + (now - last) / 3000) : max(goal, t - (now - last) / 1500); last = now;
    const e = ease(t), soft = ease(min(1, max(0, (t - 0.5) / 0.5))), { g, w, h } = canvas('lookFig'), side = min(h - 56, w * 0.62), x = 0, cam = photo();
    box = { x, side };
    const sph = (p: V3) => { const d = [p[0] - CENTRE[0], p[1] - CENTRE[1], p[2] - CENTRE[2]], flat = hypot(d[0], d[2]); return { yaw: Math.atan2(d[0], d[2]), pitch: Math.atan2(d[1], flat), dist: hypot(flat, d[1]) }; };
    const to = sph(eye), yaw = lerp(outside.yaw, to.yaw + 2 * Math.PI * Math.round((outside.yaw - to.yaw) / (2 * Math.PI)), e), pitch = lerp(outside.pitch, to.pitch, e), dist = lerp(outside.dist, to.dist, e);
    const at: V3 = [CENTRE[0] + dist * sin(yaw) * cos(pitch), CENTRE[1] + dist * sin(pitch), CENTRE[2] + dist * cos(yaw) * cos(pitch)];
    const view = lookAt(at, [0, 1, 2].map(i => lerp(CENTRE[i], aim[i], e)) as V3, 2 * Math.atan(Math.tan(lerp(outside.fov, 50 * DEGREE, e) / 2) * zoom), N, N);
    seen = view;
    const state = `${t} ${zoom} ${eye} ${aim} ${outside.yaw} ${outside.pitch}`, held = drag !== null;
    if (state !== shown) { shown = state; still = now; }
    const full = now - still > 250 && !held, want = full ? min(480, pixelsFor(side)) : min(160, pixelsFor(side)), id = `${state} ${want}`;
    if (key !== id) {
      key = id; n = want;
      const c = sharp(view, n), a = soft < 1 ? solid3(TRAINED, c, 1, SKY) : null, b = soft > 0 ? render3(TRAINED, c, 1, SKY) : null;
      img = a && b ? a.map((v, i) => v * (1 - soft) + b[i] * soft) : (a ?? b)!;
    }
    paint(g, img, x, 30, side, n, false);
    if (t < 0.9) {
      drawCamera(g, view, cam, x, 30, side, 1, WHITE);
      const [ex, ey] = onScreen(eye), [ax, ay] = onScreen(aim);
      g.save(); g.beginPath(); g.rect(x, 30, side, side); g.clip();
      g.strokeStyle = GREEN; g.lineWidth = 1.5; g.setLineDash([5, 4]); segment(g, [ex, ey], [ax, ay]); g.setLineDash([]);
      g.fillStyle = WHITE; disc(g, [ex, ey], 6); g.fillStyle = GREEN; disc(g, [ax, ay], 6);
      g.font = font(12, '600'); g.textBaseline = 'middle'; const tag = (text: string, px: number, py: number) => { const right = px > x + side - 80; g.textAlign = right ? 'right' : 'left'; g.fillText(text, px + (right ? -10 : 10), py - 12); };
      g.fillStyle = WHITE; tag('Camera', ex, ey); g.fillStyle = GREEN; tag('looks here', ax, ay);
      g.restore();
    }
    const [o] = splats([one], view), k = side / N;
    if (o && o.x > 0 && o.x < N && o.y > 0 && o.y < N) {
      const det = o.A * o.C - o.B * o.B, a = o.C / det, b = -o.B / det, c = o.A / det, mid = (a + c) / 2, half = Math.sqrt(((a - c) / 2) ** 2 + b * b);
      const ox = x + o.x * k, oy = 30 + o.y * k, r1 = Math.sqrt(mid + half) * k + 3;
      g.save(); g.beginPath(); g.rect(x, 30, side, side); g.clip();
      g.strokeStyle = WHITE; g.lineWidth = 2; g.beginPath(); g.ellipse(ox, oy, r1, Math.sqrt(max(1e-6, mid - half)) * k + 3, 0.5 * Math.atan2(2 * b, a - c), 0, 2 * Math.PI); g.stroke(); g.restore();
      if (ox + r1 < side) { g.strokeStyle = WHITE; g.lineWidth = 1; segment(g, [ox + r1, oy], [side + 22, 100]); }
    }
    label(g, t === 0 ? `3DGS: ${TRAINED.length.toLocaleString('en')} Gaussians, drawn as ellipsoids` : t < 1 ? 'Rasterizing into the Camera…' : 'The Camera\'s image: soft 2D splats', [side / 2, 14], t < 1 ? WHITE : GREEN);
    label(g, soft < 0.5 ? 'One Gaussian, outlined' : 'The same Gaussian, rasterized', [side + 24, 14], WHITE, 'left');
    drawOne(g, side + 24, 30, w - side - 24, soft, one.color);
    g.font = font(12); g.fillStyle = GREY; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(t === 0 ? 'Drag the Camera or where it looks; drag elsewhere to turn; scroll to zoom' : 'Scroll to zoom', side / 2, h - 8, side);
  };
}

/** Section 2: Fig. 2 of the paper, walked through step by step; a click on a block says what it is. */
export function loopFigure() {
  const STEPS = [
    { on: 'sfm init gaussians', text: '1. Initialization puts one 3D Gaussian on every SfM Point: the first guess.' },
    { on: 'gaussians camera projection rasterizer image operation', text: '2. White arrows: the Gaussians are projected into the Camera of one photo, and the rasterizer blends them into an Image.' },
    { on: 'image', text: '3. The Image is compared with the real photo from the same Camera. The photo is not in the figure: only the Image that must look like it.' },
    { on: 'image rasterizer projection gaussians gradient', text: '4. Blue arrows: the gradient of the difference flows back through the rasterizer and the Projection, and changes every Gaussian a little.' },
    { on: 'rasterizer adc gaussians', text: '5. Every 100 iterations, Adaptive Density Control adds Gaussians where the gradients push hard, and removes the transparent ones. Then the loop starts again from step 2.' },
  ];
  const BLOCKS: Record<string, string> = {
    sfm: 'SfM Points: the sparse point cloud that Structure-from-Motion finds in the photos. Part 3.',
    camera: 'Camera: where each photo was taken from, and its focal length. SfM finds it too, and it never changes. Part 3.',
    init: 'Initialization: one 3D Gaussian on every SfM Point, before any training. Part 4.',
    gaussians: 'The 3D Gaussians: the scene itself, and the only thing that is learned: position, shape, opacity and colour. Part 4.',
    projection: 'Projection: brings each 3D Gaussian onto the screen of one Camera, as a 2D splat. Part 5.',
    rasterizer: 'Differentiable Tile Rasterizer: blends the splats into an Image, front to back, and can send gradients back. Part 6.',
    image: 'Image: the Gaussians as the Camera sees them. It is compared with the real photo. Part 7.',
    adc: 'Adaptive Density Control: changes how many Gaussians there are, every 100 iterations. Part 8.',
    operation: 'White arrows, the Operation Flow: forward, from the points to an Image.',
    gradient: 'Blue arrows, the Gradient Flow: backward, from the difference with the photo to every Gaussian. Part 7.',
  };
  const svg = $('loopPanel').querySelector('svg')!, nodes = [...svg.querySelectorAll<SVGElement>('[data-node]')];
  const light = (names: string[], text: string) => {
    svg.classList.toggle('lit', names.length > 0);
    nodes.forEach(n => n.classList.toggle('on', names.includes(n.dataset.node!)));
    $('loopNow').textContent = text;
  };
  let step = -1;
  const show = () => (step < 0 ? light([], 'Press Next step to follow the loop, or click a block to see what it is.') : light(STEPS[step].on.split(' '), STEPS[step].text));
  $('loopNext').onclick = () => { step = (step + 1) % STEPS.length; show(); };
  $('loopBack').onclick = () => { step = step <= 0 ? STEPS.length - 1 : step - 1; show(); };
  nodes.forEach(n => (n.onclick = () => { step = -1; light([n.dataset.node!], BLOCKS[n.dataset.node!]); }));
  show();
  let wait = 0;
  return (dt: number) => {
    if (!idle('loopPanel')) return;
    wait += dt;
    if (wait > 3.5) { wait = 0; step = (step + 1) % STEPS.length; show(); }
  };
}

const SFM = (() => { const r = seeded(5), p = sparse(HOUSE); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; })();
const PHOTOS = Array.from({ length: 8 }, (_, i) => orbit((i * PI) / 4 + 0.2, 15 * DEGREE, 6, CENTRE, 50 * DEGREE, VIEW, VIEW));

/** Section 3: the Cameras of the photos and the sparse point cloud, in 3D; then, from above, how two cameras find one point by crossing their rays. */
export function sfmFigure() {
  const LAST = 1000, points = dots(SFM), yaw = 0.6, pitch = 55 * DEGREE;
  let key = '', img = new Float64Array(0), runs: Fit[], running = false;
  const reset = () => { runs = [startFrom(true), startFrom(false)]; running = false; $('sfmRun').textContent = 'Start'; };
  $('sfmRun').onclick = () => { if (runs[0].done >= LAST) reset(); running = !running; $('sfmRun').textContent = running ? 'Pause' : 'Start'; };
  $('sfmReset').onclick = reset;
  reset();
  let started = false;
  return () => {
    if (!started && idle('sfmPanel')) { started = true; $('sfmRun').click(); }
    const until = performance.now() + 12;
    while (running && runs[1].done < LAST && performance.now() < until) runs[runs[0].done > runs[1].done ? 1 : 0].step();
    if (running && runs[1].done >= LAST) { running = false; $('sfmRun').textContent = 'Again'; }
    const { g, w: W, h: H } = canvas('sfmFig'), { side, x: left } = squares(W, H, 62);
    const view = orbit(yaw, pitch, 13, CENTRE, 52 * DEGREE, VIEW, VIEW), n = pixelsFor(side);
    if (key !== String(n)) { key = String(n); img = render3(points, sharp(view, n), 1, DARK); }
    paint(g, img, left, 30, side, n, false);
    PHOTOS.forEach(c => drawCamera(g, view, c, left, 30, side, 0.6));
    legend(g, [['line', WHITE, 'Camera of one photo'], ['dot', SAND, `SfM Point, in its colour: ${SFM.length} in all`]], left - 6, 30 + side + 60);
    label(g, 'What SfM gives: the Cameras and sparse points', [left + side / 2, 14], GREY);
    const x0 = left + side + 16, half = (side - 12) / 2, y = 30 + (side - half) / 2;
    label(g, 'In 2D: 150 Gaussians trained from two starts', [x0 + side / 2, 14], WHITE);
    runs.forEach((fit, i) => {
      const x = x0 + i * (half + 12), cx = x + half / 2;
      paint(g, fit.img, x, y, half);
      label(g, i ? 'Random points' : 'SfM Points', [cx, y - 14], i ? GREY : SAND);
      label(g, `L1 = ${fit.loss < 1 ? fit.loss.toFixed(4) : '–'}`, [cx, y + half + 16], i ? GREY : SAND);
    });
    label(g, `Iteration ${runs[1].done} of ${LAST}`, [x0 + side / 2, y + half + 40], GREY);
    $('sfmNow').textContent = runs[1].done ? `L1, lower is closer to the photo: ${runs[0].loss.toFixed(4)} from the SfM Points, ${runs[1].loss.toFixed(4)} from random points.` : 'Both train when you arrive, or press Start.';
  };
}

type M3 = number[];
const mul = (a: M3, b: M3): M3 => [0, 1, 2].flatMap(i => [0, 1, 2].map(j => a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]));
function rot([x, y, z]: V3, t: number): M3 {
  const c = cos(t), s = sin(t), v = 1 - c;
  return [c + x * x * v, x * y * v - z * s, x * z * v + y * s, y * x * v + z * s, c + y * y * v, y * z * v - x * s, z * x * v - y * s, z * y * v + x * s, c + z * z * v];
}
const column = (m: M3, i: number): V3 => [m[i], m[3 + i], m[6 + i]];
/** Gram–Schmidt, so that many small drags do not let R drift away from a rotation. */
function orthonormal(m: M3): M3 {
  const n = (v: V3): V3 => { const l = hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
  const a = n(column(m, 0)), b0 = column(m, 1), d = a[0] * b0[0] + a[1] * b0[1] + a[2] * b0[2], b = n([b0[0] - d * a[0], b0[1] - d * a[1], b0[2] - d * a[2]]);
  const c: V3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]];
}
const quaternion = (m: M3) => [sqrt(max(0, 1 + m[0] + m[4] + m[8])) / 2, Math.sign(m[7] - m[5]) * sqrt(max(0, 1 + m[0] - m[4] - m[8])) / 2, Math.sign(m[2] - m[6]) * sqrt(max(0, 1 - m[0] + m[4] - m[8])) / 2, Math.sign(m[3] - m[1]) * sqrt(max(0, 1 - m[0] - m[4] + m[8])) / 2];

/** Section 4: one 3D Gaussian, from its scales s and rotation R, through Σ = R S Sᵀ Rᵀ. */
export function gaussFigure() {
  const view = orbit(0.5, 0.35, 9, [0, 0, 0], 40 * DEGREE, VIEW, VIEW);
  let R = mul(rot([1, 0, 0], 0.3), rot([0, 0, 1], 0.5)), key = '', img = new Float64Array(0);
  onDrag($<HTMLCanvasElement>('gaussFig'), (dx, dy) => { R = orthonormal(mul(rot(view.up, dx * 0.01), mul(rot(view.right, dy * 0.01), R))); key = ''; });
  return (dt: number) => {
    if (idle('gaussPanel')) input('turn').value = String((+input('turn').value + dt * 30) % 360);
    const s = [1, 2, 3].map(i => +input(`scale${i}`).value), turn = +input('turn').value * DEGREE, Rt = mul(rot([0, 1, 0], turn), R), axes = [0, 1, 2].map(i => column(Rt, i)) as [V3, V3, V3];
    const { g, w, h } = canvas('gaussFig'), side = min(w, h), x = (w - side) / 2, k = side / VIEW, centre = toScreen(view, [0, 0, 0]), n = pixelsFor(side);
    if (key !== `${s} ${turn} ${n}`) { key = `${s} ${turn} ${n}`; img = render3([{ mu: [0, 0, 0], axes, scale: s as V3, color: [0.46, 0.73, 0], opacity: 0.99 }], sharp(view, n), 1, DARK); }
    paint(g, img, x, 0, side, n, false);
    g.save(); g.beginPath(); g.rect(x, 0, side, side); g.clip();
    for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) {
      const ring = Array.from({ length: 49 }, (_, n) => { const t = (n / 48) * 2 * PI, q = toScreen(view, [0, 1, 2].map(c => s[i] * cos(t) * axes[i][c] + s[j] * sin(t) * axes[j][c]) as V3); return [x + q[0] * k, q[1] * k] as [number, number]; });
      path(g, { color: 'rgba(255,255,255,.45)' }, ring, 1.2);
    }
    g.restore();
    ([[WHITE, 's₁'], [WHITE, 's₂'], [WHITE, 's₃']] as const).forEach(([color, name], i) => {
      const end = toScreen(view, axes[i].map(v => v * s[i]) as V3), a: [number, number] = [x + centre[0] * k, centre[1] * k], b: [number, number] = [x + end[0] * k, end[1] * k];
      const d = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      g.strokeStyle = color; g.lineWidth = 3; segment(g, a, b); label(g, name, [b[0] + ((b[0] - a[0]) / d) * 14, b[1] + ((b[1] - a[1]) / d) * 14], color);
    });
    legend(g, [['line', 'rgba(255,255,255,.6)', 'One σ from the centre'], ['', '', 's₁, s₂, s₃: the scales, the diagonal of S'], ['', '', 'Their directions: the columns of R']], x, side);
    hint(g, 'Drag to turn it', x + side, 0);
    const S = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => [0, 1, 2].reduce((sum, m) => sum + Rt[3 * i + m] * s[m] * s[m] * Rt[3 * j + m], 0))), q = quaternion(Rt);
    [1, 2, 3].forEach(i => { $(`scale${i}v`).textContent = s[i - 1].toFixed(2); });
    $('turnv').textContent = `${Math.round(turn / DEGREE)}°`;
    const f = (v: number) => v.toFixed(2);
    $('gaussNow').textContent = `q = (${q.map(f).join(', ')}).  Σ = [[${S.slice(0, 3).map(f).join(', ')}], [${S.slice(3, 6).map(f).join(', ')}], [${S.slice(6).map(f).join(', ')}]]`;
  };
}

/** Section 4: one 3D Gaussian on every SfM Point, as wide as the mean distance to its three closest points, and the image they give before any training. */
export function initFigure() {
  const yaw = 0.5, pitch = 15 * DEGREE;
  let key = '', n = 0, gs = initialize3([]), scene = new Float64Array(0), img = new Float64Array(0);
  return () => {
    const count = +input('seeds').value, cam = orbit(yaw, pitch, 6, CENTRE, 50 * DEGREE, VIEW, VIEW);
    if (count !== n) { n = count; gs = initialize3(SFM.slice(0, n)); key = ''; }
    const { g, w, h } = canvas('initFig'), { side, x } = squares(w, h), k = side / VIEW, p = pixelsFor(side);
    if (key !== String(p)) { key = String(p); scene = render3(HOUSE, sharp(cam, p), 1, SKY); img = render3(gs, sharp(cam, p), 1, BLACK); }
    paint(g, scene, x, 30, side, p, false); paint(g, img, x + side + 16, 30, side, p, false);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, 30, side, side);
    g.save(); g.beginPath(); g.rect(x, 30, side, side); g.clip();
    g.strokeStyle = GREEN; g.lineWidth = 1; g.fillStyle = SAND;
    gs.forEach(({ mu, scale }) => {
      const [u, v, z] = toScreen(cam, mu);
      if (z < 0.2) return;
      g.beginPath(); g.arc(x + u * k, 30 + v * k, ((cam.f * scale[0]) / z) * k, 0, 7); g.stroke(); disc(g, [x + u * k, 30 + v * k], 1.6);
    });
    g.restore();
    label(g, 'The scene and its SfM Points', [x + side / 2, 14], GREY); label(g, 'The Gaussians before training', [x + side * 1.5 + 16, 14], WHITE);
    legend(g, [['dot', SAND, 'SfM Point'], ['ring', GREEN, 'Its Gaussian: a sphere, 1σ']], x, 30 + side);
    legend(g, [['', '', 'Each at opacity 0.1, on black']], x + side + 16, 30 + side);
    const radius = gs.reduce((sum, { scale }) => sum + scale[0], 0) / gs.length;
    $('seedsv').textContent = String(n);
    $('initNow').textContent = `${n} Gaussians, ${(2 * radius).toFixed(2)} wide on average; the house is 2 wide.`;
  };
}

/** Section 4, colour in 2D: brightness around a circle as a constant and the waves of degree 1 and 2, with a highlight to match. */
export function circleFigure() {
  const IDS = ['k0', 'k1c', 'k1s', 'k2c', 'k2s'], N = 360, LIGHT = 60 * DEGREE;
  const want = (t: number) => 0.25 + 0.65 * exp(4 * (cos(t - LIGHT) - 1));
  const wave = (i: number, t: number) => [1, cos(t), sin(t), cos(2 * t), sin(2 * t)][i];
  const ts = Array.from({ length: N }, (_, i) => ((i + 0.5) / N) * 2 * PI);
  // The best weights: the mean of the target times each wave, twice for the waves, as in a Fourier series.
  const best = IDS.map((_, i) => ts.reduce((sum, t) => sum + want(t) * wave(i, t), 0) / N * (i ? 2 : 1));
  const set = (k: number[]) => IDS.forEach((id, i) => { input(id).value = k[i].toFixed(2); });
  $('circFit').onclick = () => set(best);
  $('circFlat').onclick = () => set([0.5, 0, 0, 0, 0]);
  return (dt: number) => {
    if (idle('circPanel')) input('camAngle').value = String((+input('camAngle').value + dt * 45) % 360);
    const k = IDS.map(id => +input(id).value), cam = +input('camAngle').value * DEGREE, { g, w, h } = canvas('circFig');
    const at = (t: number) => k.reduce((sum, c, i) => sum + c * wave(i, t), 0), grey = (v: number) => { const c = Math.round(255 * min(1, max(0, v))); return `rgb(${c},${c},${c})`; };
    // Left: the Gaussian, a ring of the brightness seen from every direction, and the Camera on it.
    const R = min(w * 0.22, (h - 40) / 2 - 24), cx = R + 40, cy = h / 2 + 8;
    for (let i = 0; i < 180; i++) {
      const t0 = (i / 180) * 2 * PI, t1 = ((i + 1.2) / 180) * 2 * PI;
      g.strokeStyle = grey(at((t0 + t1) / 2)); g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, R, -t1, -t0); g.stroke();
    }
    g.save(); g.translate(cx, cy); g.rotate(-0.4); g.fillStyle = grey(at(cam)); g.beginPath(); g.ellipse(0, 0, R * 0.42, R * 0.22, 0, 0, 7); g.fill(); g.restore();
    const camX = cx + (R + 22) * cos(cam), camY = cy - (R + 22) * sin(cam);
    g.save(); g.translate(camX, camY); g.rotate(-cam + PI / 2); g.fillStyle = '#1c1c1c'; g.strokeStyle = WHITE; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-9, -14); g.lineTo(9, -14); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.setLineDash([4, 4]); segment(g, [camX, camY], [cx, cy]); g.setLineDash([]);
    label(g, 'Camera', [cx + (R - 36) * cos(cam), cy - (R - 36) * sin(cam)], WHITE);
    // Right: brightness against the direction, the target dashed.
    const box = { l: cx + R + 70, r: w - 24, t: 106, b: h - 30 }, X = (t: number) => box.l + (t / (2 * PI)) * (box.r - box.l), Y = (v: number) => box.b - ((v + 0.25) / 1.5) * (box.b - box.t);
    g.strokeStyle = '#262626'; g.lineWidth = 1; g.fillStyle = GREY; g.textAlign = 'right'; g.textBaseline = 'middle';
    [0, 0.5, 1].forEach(v => { segment(g, [box.l, Y(v)], [box.r, Y(v)]); g.fillText(String(v), box.l - 6, Y(v)); });
    g.textAlign = 'center'; g.textBaseline = 'top';
    [0, 90, 180, 270, 360].forEach(d => g.fillText(`${d}°`, X(d * DEGREE), box.b + 6));
    label(g, 'Brightness, by direction', [box.l - 30, 14], GREY, 'left');
    const curve = (f: (t: number) => number) => ts.filter((_, i) => i % 3 === 0).map(t => [X(t), Y(f(t))] as [number, number]);
    k.forEach((c, i) => { if (i && c) path(g, { color: 'rgba(163,163,163,.45)' }, curve(t => c * wave(i, t)), 1); });
    path(g, { color: WHITE, implicit: true }, curve(want), 2);
    path(g, { color: GREEN }, curve(at), 3);
    g.strokeStyle = 'rgba(255,255,255,.35)'; segment(g, [X(cam), box.t], [X(cam), box.b]);
    legend(g, [['dash', WHITE, 'Wanted: a highlight at 60°'], ['line', GREEN, 'The sum of the waves'], ['line', 'rgba(163,163,163,.7)', 'Each wave alone, and the Camera']], box.l - 36, box.t - 12);
    label(g, 'Brightness seen from each direction', [cx, 14], GREY);
    const err = ts.reduce((sum, t) => sum + Math.abs(min(1, max(0, at(t))) - want(t)), 0) / N;
    IDS.forEach((id, i) => ($(`${id}v`).textContent = k[i].toFixed(2)));
    $('camAnglev').textContent = `${Math.round(cam / DEGREE)}°`;
    $('circNow').textContent = `Seen from ${Math.round(cam / DEGREE)}°, the Gaussian has brightness ${min(1, max(0, at(cam))).toFixed(2)}. Mean difference from the wanted highlight: ${(err * 100).toFixed(1)}%.`;
  };
}

/** Section 4, colour in 3D: the 16 spherical harmonics, and the colour wanted next to their sum. A click on a pattern leaves it out. */
export function shFigure() {
  const k = project(), TILT = 20 * DEGREE, off = new Array(16).fill(false), hits: [number, number, number][] = [];
  // Largest size of each pattern on the sphere, to paint them all at the same strength.
  const peak = new Array(16).fill(0);
  for (let i = 0; i < 40; i++) for (let j = 0; j < 80; j++) {
    const th = ((i + 0.5) / 40) * PI, ph = ((j + 0.5) / 80) * 2 * PI, b = basis(sin(th) * cos(ph), cos(th), sin(th) * sin(ph));
    b.forEach((v, n) => (peak[n] = max(peak[n], Math.abs(v))));
  }
  const ball = (g: Ctx, cx: number, cy: number, r: number, yaw: number, color: (x: number, y: number, z: number) => number[]) => {
    const cell = r > 50 ? 2 : 1.5, n = Math.ceil((2 * r) / cell), img = g.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const vx = ((i + 0.5) * cell - r) / r, vy = (r - (j + 0.5) * cell) / r, q = 1 - vx * vx - vy * vy, at = 4 * (j * n + i);
      if (q < 0) continue;
      // From the view to the world: tilt the ball towards the reader, then turn it about its vertical axis.
      const vz = sqrt(q), ty = vy * cos(TILT) - vz * sin(TILT), tz = vy * sin(TILT) + vz * cos(TILT);
      const c = color(vx * cos(yaw) + tz * sin(yaw), ty, -vx * sin(yaw) + tz * cos(yaw));
      for (let ch = 0; ch < 3; ch++) img.data[at + ch] = 255 * min(1, max(0, c[ch]));
      img.data[at + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = tmp.height = n; tmp.getContext('2d')!.putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true; g.drawImage(tmp, cx - r, cy - r, n * cell, n * cell);
    g.strokeStyle = '#333'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  };
  const fig = $<HTMLCanvasElement>('shFig'), page = document.createElement('canvas');
  let drawn = '';
  fig.style.cursor = 'pointer';
  fig.onclick = e => {
    const hit = hits.find(([x, y, r]) => Math.hypot(e.offsetX - x, e.offsetY - y) < r);
    if (hit) { off[hits.indexOf(hit)] = !off[hits.indexOf(hit)]; drawn = ''; }
  };
  return () => {
    const degree = +input('degree').value, yaw = 0, { g, w, h } = canvas('shFig');
    const key = [w, h, degree, yaw, off.join()].join();
    if (key !== drawn) {
      drawn = key;
      const s = devicePixelRatio || 1; page.width = w * s; page.height = h * s;
      const p = page.getContext('2d')!; p.setTransform(s, 0, 0, s, 0, 0);
      const row = min((h * 0.5) / 4, (w - 40) / 8), rs = row * 0.42;
      hits.length = 0;
      for (let l = 0; l < 4; l++) for (let m = 0; m <= 2 * l; m++) {
        const n = l * l + m, x = w / 2 + (m - l) * row, y = 8 + row * (l + 0.5);
        hits.push([x, y, rs]);
        p.globalAlpha = n < count(degree) && !off[n] ? 1 : 0.4;
        ball(p, x, y, rs, yaw, (a, b, c) => { const v = basis(a, b, c)[n] / peak[n]; return v > 0 ? [0.88 * v, 0.4 * v, 0.18 * v] : [-0.29 * v, -0.56 * v, -0.9 * v]; });
        p.globalAlpha = 1;
      }
      p.font = font(13); p.fillStyle = GREY; p.textAlign = 'left'; p.textBaseline = 'middle';
      for (let l = 0; l < 4; l++) p.fillText(`degree ${l}`, 8, 8 + row * (l + 0.5));
      const top = 8 + 4 * row + 28, rb = min((w - 60) / 4, (h - top - 8) / 2), cy = top + rb;
      ball(p, w / 4 + 6, cy, rb, yaw, target);
      ball(p, (3 * w) / 4 - 6, cy, rb, yaw, (a, b, c) => evaluate(k, degree, a, b, c, off));
      hint(p, 'Click a pattern to leave it out', w, 0);
      label(p, 'The colour we want', [w / 4 + 6, top - 12], GREY); label(p, 'The sum of the bright patterns', [(3 * w) / 4 - 6, top - 12], WHITE);
      const used = Array.from({ length: count(degree) }, (_, i) => i).filter(i => !off[i]).length;
      $('shNow').textContent = `${used} of 16 patterns in the sum, so ${used} weights per colour channel, ${3 * used} per Gaussian. Mean difference from the colour we want: ${(shError(k, degree, off) * 100).toFixed(1)}% of full brightness.`;
    }
    g.drawImage(page, 0, 0, w, h);
    $('degreev').textContent = String(degree);
  };
}

/** Section 5: a Gaussian in front of a camera, and its footprint on the screen next to the splat that Σ′ = J W Σ Wᵀ Jᵀ gives. */
export function projectionFigure() {
  const F = 1, HALF = 0.75, DEPTH = 3.5, S1 = 0.9, S2 = 0.22;
  let clock = 0;
  return (dt: number) => {
    if (idle('projPanel')) { clock += dt; input('side').value = (2.1 * sin(clock * 0.6)).toFixed(1); }
    const x0 = +input('side').value, theta = +input('lean').value * DEGREE, { g, w, h } = canvas('projFig');
    const p = new Float64Array([x0, DEPTH, Math.log(S1), Math.log(S2), theta, 0, 0, 0, 0]), f = shape(p);
    const density = (x: number, z: number) => { const dx = x - x0, dz = z - DEPTH; return exp(-0.5 * (f.A * dx * dx + 2 * f.B * dx * dz + f.C * dz * dz)); };
    // The world, seen from above: the camera at the bottom looks up.
    const top = h * 0.6, s = min(w / 7, (top - 20) / 5.6), X = (x: number) => w / 2 + x * s, Z = (z: number) => top - 10 - z * s;
    for (let j = 0; j < 60; j++) for (let i = 0; i < 80; i++) {
      const x = -3.5 + (i + 0.5) * (7 / 80), z = 0.3 + (j + 0.5) * (5.4 / 60), G = density(x, z);
      if (G < 0.02) continue;
      g.fillStyle = `rgba(118,185,0,${G})`; g.fillRect(X(x - 7 / 160), Z(z + 5.4 / 120), (7 / 80) * s + 1, (5.4 / 60) * s + 1);
    }
    g.strokeStyle = 'rgba(163,163,163,.5)'; g.lineWidth = 1;
    [-HALF, HALF].forEach(u => segment(g, [X(0), Z(0)], [X(u * 5.5), Z(5.5)]));
    g.strokeStyle = WHITE; g.lineWidth = 3; segment(g, [X(-HALF), Z(F)], [X(HALF), Z(F)]);
    label(g, 'screen', [X(HALF) + 34, Z(F)], WHITE); g.fillStyle = WHITE; disc(g, [X(0), Z(0)], 5); label(g, 'Camera', [X(0), Z(0) + 16], WHITE);
    // The screen, enlarged: the true footprint along every ray, and the splat of Σ′.
    const u0 = (F * x0) / DEPTH, J = [F / DEPTH, (-F * x0) / DEPTH ** 2], cov = [S1 * S1 * cos(theta) ** 2 + S2 * S2 * sin(theta) ** 2, (S1 * S1 - S2 * S2) * cos(theta) * sin(theta), S1 * S1 * sin(theta) ** 2 + S2 * S2 * cos(theta) ** 2];
    const sigma = sqrt(J[0] * J[0] * cov[0] + 2 * J[0] * J[1] * cov[1] + J[1] * J[1] * cov[2]);
    const us = Array.from({ length: 241 }, (_, i) => -HALF + (i / 240) * 2 * HALF);
    const truth = us.map(u => { let sum = 0; const d = hypot(u, F); for (let t = 0.5; t < 8; t += 0.02) sum += density((t * u) / d, (t * F) / d); return sum; });
    const peak = max(...truth), U = (u: number) => w / 2 + (u / HALF) * (w / 2 - 30), B = h - 26, V = (v: number) => B - v * (h - top - 50);
    g.strokeStyle = '#262626'; g.lineWidth = 1; segment(g, [U(-HALF), B], [U(HALF), B]);
    path(g, { color: WHITE, implicit: true }, us.map((u, i) => [U(u), V(truth[i] / peak)]), 2);
    path(g, { color: GREEN }, us.map(u => [U(u), V(exp(-0.5 * ((u - u0) / sigma) ** 2))]), 3);
    legend(g, [['dash', WHITE, 'True footprint, along every ray'], ['line', GREEN, 'Splat of Σ′']], 0, top + 50);
    $('sidev').textContent = x0.toFixed(1); $('leanv').textContent = `${Math.round(theta / DEGREE)}°`;
    $('projNow').textContent = `On the screen: σ′ = ${sigma.toFixed(3)}. The splat is centred at u = ${u0.toFixed(2)}, where the true footprint peaks at u = ${us[truth.indexOf(peak)].toFixed(2)}.`;
  };
}

/** Section 6: three splats on top of each other, α-blended front to back. */
export function blendFigure() {
  const SPLATS = [{ name: 'red', c: [0.9, 0.25, 0.2], at: [-0.35, 0.2] }, { name: 'green', c: [0.46, 0.73, 0], at: [0.35, 0.2] }, { name: 'blue', c: [0.29, 0.56, 0.9], at: [0, -0.3] }];
  let redFront = true;
  const order = () => (redFront ? [0, 1, 2] : [2, 1, 0]);
  $('redFront').onclick = () => { redFront = true; press('redFront', 'blueFront'); };
  $('blueFront').onclick = () => { redFront = false; press('blueFront', 'redFront'); };
  press('redFront', 'blueFront');
  return () => {
    const o = ['alphaRed', 'alphaGreen', 'alphaBlue'].map(id => +input(id).value), { g, w, h } = canvas('blendFig');
    const unit = min(w, h) / 3, cell = 3, img = g.createImageData(Math.ceil(w / cell), Math.ceil(h / cell));
    const at = (x: number, y: number) => {
      let T = 1; const c = [0, 0, 0], rows: number[][] = [];
      for (const i of order()) {
        const s = SPLATS[i], d2 = (x - s.at[0]) ** 2 + (y - s.at[1]) ** 2, a = min(0.99, o[i] * exp(-0.5 * d2 / 0.3 ** 2));
        rows.push([i, a, T]);
        for (let k = 0; k < 3; k++) c[k] += T * a * s.c[k];
        T *= 1 - a;
      }
      return { c, rows };
    };
    for (let j = 0; j < img.height; j++) for (let i = 0; i < img.width; i++) {
      const { c } = at((i * cell - w / 2) / unit, -(j * cell - h / 2) / unit), k = 4 * (j * img.width + i);
      img.data[k] = c[0] * 255; img.data[k + 1] = c[1] * 255; img.data[k + 2] = c[2] * 255; img.data[k + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = img.width; tmp.height = img.height; tmp.getContext('2d')!.putImageData(img, 0, 0);
    g.drawImage(tmp, 0, 0, img.width * cell, img.height * cell);
    g.strokeStyle = WHITE; g.lineWidth = 2; g.fillStyle = 'rgba(0,0,0,0)'; disc(g, [w / 2, h / 2 - 0.03 * unit], 7, true);
    const { c, rows } = at(0, 0.03);
    legend(g, [['ring', WHITE, 'The pixel added up below'], ['', '', `Front to back: ${order().map(i => SPLATS[i].name).join(', ')}`]], 0, h);
    ['alphaRed', 'alphaGreen', 'alphaBlue'].forEach((id, i) => ($(`${id}v`).textContent = o[i].toFixed(2)));
    $('blendNow').textContent = `At the ringed pixel, front to back: ${rows.map(([i, a, T]) => `${SPLATS[i].name} α = ${a.toFixed(2)}, T = ${T.toFixed(2)}, weight ${(T * a).toFixed(2)}`).join('; ')}. Light left behind them: ${rows.reduce((t, [, a]) => t * (1 - a), 1).toFixed(2)}. C = (${c.map(v => v.toFixed(2)).join(', ')}).`;
  };
}

/** Sections 7 to 9: the fit in real time, with or without Adaptive Density Control. */
export function liveFigure(id: string, withChoice: boolean) {
  const LAST = 2000;
  let density = withChoice, fit: Fit, losses: number[], running = false;
  const reset = () => { fit = startFit(density ? START.adc : START.fixed, density); losses = []; running = false; $(`${id}Run`).textContent = 'Start'; };
  $(`${id}Run`).onclick = () => { if (fit.done >= LAST) reset(); running = !running; $(`${id}Run`).textContent = running ? 'Pause' : 'Start'; };
  $(`${id}Reset`).onclick = reset;
  if (withChoice) {
    const set = (on: boolean) => { density = on; reset(); if (on) press('adcOn', 'adcOff'); else press('adcOff', 'adcOn'); };
    $('adcOn').onclick = () => set(true); $('adcOff').onclick = () => set(false);
    press('adcOn', 'adcOff');
  }
  reset();
  let started = false;
  return () => {
    if (!started && idle(`${id}Panel`)) { started = true; $(`${id}Run`).click(); }
    // Steps for at most 12 ms of every frame, so that the page stays smooth.
    const until = performance.now() + 12;
    while (running && fit.done < LAST && performance.now() < until) { fit.step(); losses.push(fit.loss); }
    if (fit.done >= LAST && running) { running = false; $(`${id}Run`).textContent = 'Again'; }
    const { g, w, h } = canvas(`${id}Fig`), top = h * 0.62;
    pair(g, w, top, PHOTO, fit.img, ['The photo', `Rendered from the Gaussians, iteration ${fit.done}`]);
    const box = { l: 46, r: w - 12, t: top + 22, b: h - 22 }, Y = (v: number) => box.t + ((log10(0.1) - log10(v)) / (log10(0.1) - log10(0.004))) * (box.b - box.t);
    g.strokeStyle = '#262626'; g.lineWidth = 1; g.fillStyle = GREY; g.textAlign = 'right'; g.textBaseline = 'middle';
    [0.1, 0.03, 0.01, 0.004].forEach(v => { segment(g, [box.l, Y(v)], [box.r, Y(v)]); g.fillText(String(v), box.l - 6, Y(v)); });
    g.textAlign = 'left'; g.fillText('L1 loss, by iteration: lower is closer to the photo', box.l, box.t - 12);
    if (!fit.done) { g.textAlign = 'center'; g.fillStyle = '#cfcfcf'; g.fillText('The Gaussians learn, and the loss falls', (box.l + box.r) / 2, (box.t + box.b) / 2); }
    if (losses.length > 1) path(g, { color: density ? GREEN : GREY }, losses.map((v, i) => [box.l + (i / LAST) * (box.r - box.l), Y(max(0.004, min(0.1, v)))]), 2);
    $(`${id}Now`).textContent = `${fit.gs.length} Gaussians. L1 = ${fit.loss.toFixed(4)}.` + (density ? ` So far ${fit.cloned} cloned, ${fit.split} split, ${fit.removed} removed.` : '');
  };
}
