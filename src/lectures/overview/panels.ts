/** The figures of the 3DGS overview, one per section. */
import { canvas, disc, font, path, segment } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE } from '../../lib/colors';
import { $, input } from '../../lib/dom';
import { label, press } from '../../lib/figure';
import { START, PHOTO, startFit } from './fits';
import { SIZE, photoColor } from './scene';
import { basis, count, error as shError, evaluate, project, target } from './sh';
import { Fit, initialize, render, seeded, shape, type Gaussian } from './splat2d';
import { house, orbit, render3, toScreen, type V3 } from './splat3d';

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

const HOUSE = house(), CENTRE: V3 = [0, 0.8, 0], SKY: V3 = [0.55, 0.75, 0.95], DARK: V3 = [0.09, 0.09, 0.09], VIEW = 200;

/** Section 1: a small scene of 3D Gaussians, seen from above with its Camera, and the image the Camera sees: every Gaussian projected to a 2D splat and blended. */
export function goalFigure() {
  const fig = $<HTMLCanvasElement>('goalFig'), turn = input('turn');
  let pitch = 12 * DEGREE, from: [number, number] | null = null, key = '', above = new Float64Array(0), seen = new Float64Array(0);
  fig.onpointerdown = e => { from = [e.clientX, e.clientY]; fig.setPointerCapture(e.pointerId); };
  fig.onpointermove = e => {
    if (!from) return;
    turn.value = String(max(-180, min(180, +turn.value - (e.clientX - from[0]) * 0.5)));
    pitch = max(3 * DEGREE, min(60 * DEGREE, pitch + (e.clientY - from[1]) * 0.005));
    from = [e.clientX, e.clientY];
  };
  fig.onpointerup = fig.onpointercancel = () => { from = null; };
  const top = orbit(0.6, 55 * DEGREE, 13, CENTRE, 52 * DEGREE, VIEW, VIEW);
  return () => {
    const shrink = +input('shrink').value / 100, yaw = +turn.value * DEGREE, cam = orbit(yaw, pitch, 6, CENTRE, 50 * DEGREE, VIEW, VIEW);
    if (key !== `${shrink} ${yaw} ${pitch}`) {
      if (!key.startsWith(`${shrink} `)) above = render3(HOUSE, top, shrink, DARK);
      key = `${shrink} ${yaw} ${pitch}`; seen = render3(HOUSE, cam, shrink, SKY);
    }
    const { g, w, h } = canvas('goalFig'), side = min((w - 36) / 2, h - 34), x = (w - 2 * side - 16) / 2, k = side / VIEW;
    paint(g, above, x, 30, side, VIEW, false); paint(g, seen, x + side + 16, 30, side, VIEW, false);
    label(g, 'The 3D Gaussians, and the Camera', [x + side / 2, 14], GREY); label(g, 'What the Camera sees', [x + side * 1.5 + 16, 14], WHITE);
    const at = (p: V3): [number, number] => { const q = toScreen(top, p); return [x + q[0] * k, 30 + q[1] * k]; };
    const s = 0.9 * Math.tan(25 * DEGREE), corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at([0, 1, 2].map(i => cam.eye[i] + 0.9 * cam.fwd[i] + s * (a * cam.right[i] + b * cam.up[i])) as V3));
    g.save(); g.beginPath(); g.rect(x, 30, side, side); g.clip();
    g.strokeStyle = WHITE; g.lineWidth = 1.5;
    for (const c of corners) segment(g, at(cam.eye), c);
    path(g, { color: WHITE }, [...corners, corners[0]], 1.5);
    g.fillStyle = WHITE; disc(g, at(cam.eye), 3.5);
    g.restore();
    $('turnv').textContent = `${Math.round(+turn.value)}°`;
    $('shrinkv').textContent = `${Math.round(shrink * 100)}%`;
    $('goalNow').textContent = shrink < 1
      ? `Shrunk to ${Math.round(shrink * 100)}%: the walls and the ground are thin flat Gaussians, the tree round ones, and gaps open between them.`
      : `${HOUSE.length} 3D Gaussians, each projected to a 2D splat for this Camera, sorted by depth and blended nearest first.`;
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
  return () => {};
}

/** Section 3: two cameras see the same points; crossing their rays gives the points back. */
export function sfmFigure() {
  const r = seeded(7), object = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 2 * PI, d = 0.8 + 0.35 * r(); return [d * cos(a), 1.2 + d * sin(a)] as [number, number]; });
  const normal = () => sqrt(-2 * Math.log(1 - r())) * cos(2 * PI * r()), noise = object.map(() => [normal(), normal()]);
  const F = 1, HALF = 0.6, PIXEL = (2 * HALF) / 100;
  return () => {
    const sigma = +input('noise').value, base = +input('baseline').value, { g, w, h } = canvas('sfmFig');
    const s = min(w / 6, (h - 70) / 4.9), X = (x: number) => w / 2 + x * s, Y = (y: number) => h - 46 - (y + 2.4) * s;
    const cams = [[-base / 2, -2.4], [base / 2, -2.4]] as [number, number][];
    let error = 0;
    object.forEach(([px, py], i) => {
      const rays = cams.map(([cx, cy], k) => { const u = (F * (px - cx)) / (py - cy) + noise[i][k] * sigma * PIXEL; const d = hypot(u, F); return [cx, cy, u / d, F / d]; });
      // The point closest to both rays, by least squares on the two distances along them.
      const [a, b] = rays, dx = b[0] - a[0], dy = b[1] - a[1], c = a[2] * b[2] + a[3] * b[3], den = 1 - c * c;
      const t1 = (dx * a[2] + dy * a[3] - c * (dx * b[2] + dy * b[3])) / den, t2 = (c * (dx * a[2] + dy * a[3]) - (dx * b[2] + dy * b[3])) / den;
      const ex = (a[0] + t1 * a[2] + b[0] + t2 * b[2]) / 2, ey = (a[1] + t1 * a[3] + b[1] + t2 * b[3]) / 2;
      error += hypot(ex - px, ey - py) / object.length;
      g.strokeStyle = 'rgba(163,163,163,.35)'; g.lineWidth = 1;
      rays.forEach(([cx, cy, ux, uy]) => segment(g, [X(cx), Y(cy)], [X(cx + ux * 5), Y(cy + uy * 5)]));
      g.strokeStyle = GREEN; g.lineWidth = 2; g.fillStyle = '#111'; disc(g, [X(px), Y(py)], 6, true);
      g.fillStyle = WHITE; disc(g, [X(ex), Y(ey)], 3.5);
    });
    cams.forEach(([cx, cy], k) => {
      g.fillStyle = '#1c1c1c'; g.strokeStyle = WHITE; g.lineWidth = 2;
      g.beginPath(); g.moveTo(X(cx), Y(cy)); g.lineTo(X(cx - HALF * 0.5), Y(cy + F * 0.5)); g.lineTo(X(cx + HALF * 0.5), Y(cy + F * 0.5)); g.closePath(); g.fill(); g.stroke();
      label(g, `Camera ${k + 1}`, [X(cx), Y(cy) + 18], WHITE);
    });
    $('noisev').textContent = `${sigma.toFixed(1)} px`; $('baselinev').textContent = base.toFixed(1);
    $('sfmNow').textContent = `Green rings: the true points. White dots: where the rays cross. Mean error: ${(error * 100).toFixed(1)}% of the radius of the object.`;
  };
}

/** Section 4: one Gaussian, from its scale s and rotation, through Σ = R S Sᵀ Rᵀ. */
export function gaussFigure() {
  return () => {
    const s1 = +input('scale1').value, s2 = +input('scale2').value, theta = +input('turn').value * DEGREE, { g, w, h } = canvas('gaussFig');
    const p = new Float64Array([0, 0, Math.log(s1), Math.log(s2), theta, 0, 0, 0, 0]), f = shape(p), unit = min(w, h) / 6, cx = w / 2, cy = h / 2;
    const cell = 4, img = g.createImageData(Math.ceil(w / cell), Math.ceil(h / cell));
    for (let j = 0; j < img.height; j++) for (let i = 0; i < img.width; i++) {
      const dx = (i * cell - cx) / unit, dy = -(j * cell - cy) / unit, G = exp(-0.5 * (f.A * dx * dx + 2 * f.B * dx * dy + f.C * dy * dy)), k = 4 * (j * img.width + i);
      img.data[k] = 0x76 * G; img.data[k + 1] = 0xb9 * G; img.data[k + 2] = 0; img.data[k + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = img.width; tmp.height = img.height; tmp.getContext('2d')!.putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, 0, img.width * cell, img.height * cell);
    const axis = (len: number, a: number, color: string, name: string) => {
      const end: [number, number] = [cx + len * unit * cos(a), cy - len * unit * sin(a)];
      g.strokeStyle = color; g.lineWidth = 3; segment(g, [cx, cy], end); label(g, name, [end[0] + 14 * cos(a), end[1] - 14 * sin(a)], color);
    };
    axis(s1, theta, WHITE, 's₁'); axis(s2, theta + PI / 2, ORANGE, 's₂');
    const cov = [s1 * s1 * cos(theta) ** 2 + s2 * s2 * sin(theta) ** 2, (s1 * s1 - s2 * s2) * cos(theta) * sin(theta), s1 * s1 * sin(theta) ** 2 + s2 * s2 * cos(theta) ** 2];
    $('scale1v').textContent = s1.toFixed(2); $('scale2v').textContent = s2.toFixed(2); $('turnv').textContent = `${Math.round(theta / DEGREE)}°`;
    $('gaussNow').textContent = `Σ = [[${cov[0].toFixed(2)}, ${cov[1].toFixed(2)}], [${cov[1].toFixed(2)}, ${cov[2].toFixed(2)}]]`;
  };
}

/** Section 4: one Gaussian on every SfM Point, as wide as the mean distance to its three closest points, and the Image they give before any training. */
export function initFigure() {
  const r = seeded(1), all = Array.from({ length: 400 }, () => [r() * SIZE, r() * SIZE] as [number, number]);
  let shown = -1, gs: Gaussian[] = [], img = PHOTO;
  return () => {
    const n = +input('seeds').value, { g, w, h } = canvas('initFig');
    if (n !== shown) { shown = n; gs = initialize(all.slice(0, n), photoColor); img = render(gs, SIZE, SIZE); }
    const side = min((w - 36) / 2, h - 34), x = (w - 2 * side - 16) / 2, k = side / SIZE;
    paint(g, PHOTO, x, 30, side); paint(g, img, x + side + 16, 30, side);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, 30, side, side);
    g.save(); g.beginPath(); g.rect(x, 30, side, side); g.clip();
    g.strokeStyle = GREEN; g.lineWidth = 1.2; g.fillStyle = WHITE;
    gs.forEach(({ p }) => { g.beginPath(); g.arc(x + p[0] * k, 30 + p[1] * k, exp(p[2]) * k, 0, 7); g.stroke(); disc(g, [x + p[0] * k, 30 + p[1] * k], 1.8); });
    g.restore();
    label(g, 'SfM Points and their Gaussians', [x + side / 2, 14], GREY); label(g, 'The Image, before any training', [x + side * 1.5 + 16, 14], WHITE);
    const radius = gs.reduce((sum, { p }) => sum + exp(p[2]), 0) / gs.length;
    $('seedsv').textContent = String(n);
    $('initNow').textContent = `${n} Gaussians, ${radius.toFixed(1)} pixels wide on average. Each starts at opacity 0.1, so the Image is dark and blurred: the loop has to do the rest.`;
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
  return () => {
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
    const box = { l: cx + R + 70, r: w - 24, t: 34, b: h - 30 }, X = (t: number) => box.l + (t / (2 * PI)) * (box.r - box.l), Y = (v: number) => box.b - ((v + 0.25) / 1.5) * (box.b - box.t);
    g.strokeStyle = '#262626'; g.lineWidth = 1; g.fillStyle = GREY; g.textAlign = 'right'; g.textBaseline = 'middle';
    [0, 0.5, 1].forEach(v => { segment(g, [box.l, Y(v)], [box.r, Y(v)]); g.fillText(String(v), box.l - 6, Y(v)); });
    g.textAlign = 'center'; g.textBaseline = 'top';
    [0, 90, 180, 270, 360].forEach(d => g.fillText(`${d}°`, X(d * DEGREE), box.b + 6));
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('brightness, by direction', box.l, box.t - 16);
    const curve = (f: (t: number) => number) => ts.filter((_, i) => i % 3 === 0).map(t => [X(t), Y(f(t))] as [number, number]);
    k.forEach((c, i) => { if (i && c) path(g, { color: 'rgba(163,163,163,.45)' }, curve(t => c * wave(i, t)), 1); });
    path(g, { color: WHITE, implicit: true }, curve(want), 2);
    path(g, { color: GREEN }, curve(at), 3);
    g.strokeStyle = 'rgba(255,255,255,.35)'; segment(g, [X(cam), box.t], [X(cam), box.b]);
    const err = ts.reduce((sum, t) => sum + Math.abs(min(1, max(0, at(t))) - want(t)), 0) / N;
    IDS.forEach((id, i) => ($(`${id}v`).textContent = k[i].toFixed(2)));
    $('camAnglev').textContent = `${Math.round(cam / DEGREE)}°`;
    $('circNow').textContent = `Seen from ${Math.round(cam / DEGREE)}°, the Gaussian has brightness ${min(1, max(0, at(cam))).toFixed(2)}. Mean difference from the dashed highlight: ${(err * 100).toFixed(1)}%.`;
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
    const degree = +input('degree').value, yaw = +input('yaw').value * DEGREE, { g, w, h } = canvas('shFig');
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
      label(p, 'The colour we want', [w / 4 + 6, top - 12], GREY); label(p, 'The sum of the bright patterns', [(3 * w) / 4 - 6, top - 12], WHITE);
      const used = Array.from({ length: count(degree) }, (_, i) => i).filter(i => !off[i]).length;
      $('shNow').textContent = `${used} of 16 patterns in the sum, so ${used} weights per colour channel, ${3 * used} per Gaussian. Mean difference from the colour we want: ${(shError(k, degree, off) * 100).toFixed(1)}% of full brightness.`;
    }
    g.drawImage(page, 0, 0, w, h);
    $('degreev').textContent = String(degree); $('yawv').textContent = `${Math.round(yaw / DEGREE)}°`;
  };
}

/** Section 5: a Gaussian in front of a camera, and its footprint on the screen next to the splat that Σ′ = J W Σ Wᵀ Jᵀ gives. */
export function projectionFigure() {
  const F = 1, HALF = 0.75, DEPTH = 3.5, S1 = 0.9, S2 = 0.22;
  return () => {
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
    path(g, { color: GREEN }, us.map((u, i) => [U(u), V(truth[i] / peak)]), 3);
    path(g, { color: WHITE, implicit: true }, us.map(u => [U(u), V(exp(-0.5 * ((u - u0) / sigma) ** 2))]), 2);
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
  return () => {
    // Steps for at most 12 ms of every frame, so that the page stays smooth.
    const until = performance.now() + 12;
    while (running && fit.done < LAST && performance.now() < until) { fit.step(); losses.push(fit.loss); }
    if (fit.done >= LAST && running) { running = false; $(`${id}Run`).textContent = 'Again'; }
    const { g, w, h } = canvas(`${id}Fig`), top = h * 0.62;
    pair(g, w, top, PHOTO, fit.img, ['The photo', `The Image, iteration ${fit.done}`]);
    const box = { l: 46, r: w - 12, t: top + 22, b: h - 22 }, Y = (v: number) => box.t + ((log10(0.1) - log10(v)) / (log10(0.1) - log10(0.004))) * (box.b - box.t);
    g.strokeStyle = '#262626'; g.lineWidth = 1; g.fillStyle = GREY; g.textAlign = 'right'; g.textBaseline = 'middle';
    [0.1, 0.03, 0.01, 0.004].forEach(v => { segment(g, [box.l, Y(v)], [box.r, Y(v)]); g.fillText(String(v), box.l - 6, Y(v)); });
    g.textAlign = 'left'; g.fillText('L1 loss, by iteration', box.l, box.t - 12);
    if (losses.length > 1) path(g, { color: density ? GREEN : BLUE }, losses.map((v, i) => [box.l + (i / LAST) * (box.r - box.l), Y(max(0.004, min(0.1, v)))]), 2);
    $(`${id}Now`).textContent = `${fit.gs.length} Gaussians. L1 = ${fit.loss.toFixed(4)}.` + (density ? ` So far ${fit.cloned} cloned, ${fit.split} split, ${fit.removed} removed.` : '');
  };
}
