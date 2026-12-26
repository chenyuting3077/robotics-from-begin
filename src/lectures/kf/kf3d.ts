/** The 3D figures of lecture 9: lecture 1's robot in its bottom corridor, its beliefs drawn as curves standing on the floor and as charts on the corridor's inner wall. */
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { BLUE, GREEN, GREY, ORANGE, WHITE, YELLOW } from '../../lib/colors';
import { label } from '../../lib/figure';
import { t as tr } from '../../lib/i18n';
import { arrow } from '../rotations/figure';
import { robot, world } from '../what-is-slam/figure';
import { MOUNT } from '../what-is-slam/world';
import { BOTTOM, keys, view } from '../lio/walls3d';
import * as K from './kf';

const { min, max, abs, sqrt, floor } = Math;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ease = (x: number) => { const c = min(1, max(0, x)); return c * c * (3 - 2 * c); };
/** Curves of a belief stand on the floor at BELL_Y, between the lane and the inner wall; charts hang on the inner wall at CHART_Y. */
const BELL_Y = 1.95, CHART_Y = 2.57, CX0 = 3.1, CX1 = 8.9, CZ1 = 2.1;

function corridor() {
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(2, -4, 12); scene.add(sun, new THREE.HemisphereLight(0xdfe7ee, 0x1a1c1e, 1.4));
  world(scene);
  // the pillars and crates by the outer wall stand between the camera and the robot, so they are drawn see-through
  scene.traverse(o => { if (o instanceof THREE.Mesh && (o.geometry instanceof THREE.CylinderGeometry || (o.geometry instanceof THREE.BoxGeometry && o.position.z < 0.5))) Object.assign(o.material, { transparent: true, opacity: 0.28, depthWrite: false }); });
  return scene;
}

/** Lecture 1's robot facing +x, tinted `color` at `opacity`; null keeps its own colours. */
function bot(scene: THREE.Scene, color: string | null, opacity = 1) {
  const { g } = robot(scene);
  g.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = (o.material as THREE.MeshStandardMaterial).clone(); o.material = m;
    if (color) { m.color.set(color); m.emissive.set(color); m.emissiveIntensity = 0.25; }
    if (opacity < 1) Object.assign(m, { transparent: true, opacity, depthWrite: false });
  });
  return g;
}
const at = (g: THREE.Object3D, p: number) => g.position.set(p, K.LANE, 0);

/** Wide lines, whose materials need the size of the view each frame. */
function lines() {
  const mats: LineMaterial[] = [];
  const curve = (scene: THREE.Scene, color: string, width = 3, dashed = false) => {
    const mat = new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, dashed, dashSize: 0.1, gapSize: 0.07 });
    mats.push(mat);
    const l = new Line2(new LineGeometry(), mat); l.frustumCulled = false; l.visible = false; scene.add(l);
    return {
      l, set(pts: THREE.Vector3[]) {
        l.visible = pts.length > 1; if (!l.visible) return;
        l.geometry.dispose(); l.geometry = new LineGeometry(); l.geometry.setPositions(pts.flatMap(p => [p.x, p.y, p.z]));
        if (dashed) l.computeLineDistances();
      },
    };
  };
  return { curve, size: (w: number, h: number) => mats.forEach(m => m.resolution.set(w, h)) };
}

/** A filled band under a curve, in a vertical plane. */
function fill(scene: THREE.Scene, color: string, opacity: number, n = 160) {
  const pos = new Float32Array(6 * n), geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), idx: number[] = [];
  for (let i = 0; i < n - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m);
  return { m, set(top: THREE.Vector3[], base: (p: THREE.Vector3) => THREE.Vector3) {
    for (let i = 0; i < n; i++) { const p = top[min(top.length - 1, floor((i * top.length) / n))]; pos.set([p.x, p.y, p.z], 6 * i); const b = base(p); pos.set([b.x, b.y, b.z], 6 * i + 3); }
    geo.attributes.position.needsUpdate = true;
  } };
}

/** A Gaussian standing on the floor along the corridor: height `scale` × density, a line and a fill. */
function bell(scene: THREE.Scene, L: ReturnType<typeof lines>, color: string, dashed = false) {
  const line = L.curve(scene, color, 3, dashed), body = fill(scene, color, dashed ? 0 : 0.22);
  const set = (pts: [number, number][], scale: number, show = true) => {
    line.l.visible = body.m.visible = show; if (!show) return;
    const top = pts.map(([x, d]) => V(x, BELL_Y, min(2.15, scale * d)));
    line.set(top); body.set(top, p => V(p.x, BELL_Y, 0.01));
  };
  return {
    gauss(mean: number, sd: number, scale: number, show = true) {
      const pts = Array.from({ length: 121 }, (_, i): [number, number] => { const x = mean + (i / 60 - 1) * 4 * sd; return [x, K.normal(x, mean, sd)]; }).filter(([x]) => x > 0.05 && x < 11.95);
      set(pts, scale, show);
      return V(mean, BELL_Y, min(2.15, scale * K.normal(mean, mean, sd)));
    },
    points: set,
  };
}

/** A beam of the LiDAR from the robot at `p` to `to`. */
function beam(scene: THREE.Scene, color: string) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 10), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })); scene.add(m);
  return { m, set(p: number, to: THREE.Vector3) {
    const a = V(p + 0.12, K.LANE, MOUNT), d = to.clone().sub(a);
    m.visible = true; m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  } };
}
const WALL_AT = V(0.02, K.LANE, MOUNT), PILLAR_AT = (i: number) => V(K.PILLARS[i].x, K.PILLARS[i].y + 0.22, MOUNT);

/** A chart on the inner wall: x is the position along the corridor, the same as on the floor; z is `lo` to `hi` of another number. */
function chart(scene: THREE.Scene, L: ReturnType<typeof lines>, lo: number, hi: number, CZ0 = 0.12) {
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(CX1 - CX0, CZ1 - CZ0 + 0.16), new THREE.MeshBasicMaterial({ color: 0x0e0f10, transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
  bg.rotation.x = Math.PI / 2; bg.position.set((CX0 + CX1) / 2, CHART_Y + 0.01, (CZ0 + CZ1) / 2); scene.add(bg);
  const to = (p: number, y: number) => V(p, CHART_Y, CZ0 + ((y - lo) / (hi - lo)) * (CZ1 - CZ0));
  L.curve(scene, GREY, 1.5).set([V(CX0 + 0.1, CHART_Y, CZ0), V(CX1 - 0.1, CHART_Y, CZ0)]);
  const inside = (p: THREE.Vector3) => p.x >= CX0 && p.x <= CX1 && p.z >= CZ0 - 0.01 && p.z <= CZ1 + 0.01;
  return { to, inside, clip: (pts: THREE.Vector3[]) => pts.filter(inside) };
}

type Ctx = CanvasRenderingContext2D;
/** The frame every figure draws in; `draw` puts the scene on screen and returns how to place labels. */
function figure(box: HTMLElement, overlay: string, fov: number, eye: [number, number, number], look: [number, number, number]) {
  const v = view(box, overlay, fov), L = lines();
  v.camera.position.set(...eye); v.controls.target.set(...look);
  /** Draws `scene` in the rows of the view, one scene per row, top first. */
  const draw = (scenes: THREE.Scene[]) => {
    const f = v.frame(); if (!f) return null;
    const { w, h, vh, g } = f, rh = vh / scenes.length;
    v.camera.aspect = w / rh; v.camera.updateProjectionMatrix(); L.size(w, rh);
    v.renderer.setScissorTest(scenes.length > 1);
    scenes.forEach((s, i) => { const y = BOTTOM + (scenes.length - 1 - i) * rh; v.renderer.setViewport(0, y, w, rh); v.renderer.setScissor(0, y, w, rh); v.renderer.render(s, v.camera); });
    const place = (p: THREE.Vector3, row = 0): [number, number] => { const [x, y] = v.at(p, 0, w, rh); return [x, y + row * rh]; };
    const tag = (text: string, p: THREE.Vector3, color: string, dx = 0, dy = 0, row = 0) => {
      const [x, y] = place(p, row); g.font = '700 14px Archivo'; const half = min(w / 2 - 8, g.measureText(tr(text)).width / 2 + 6);
      label(g, text, [min(w - half, max(half, x + dx)), y + dy], color, 'center', w - 16);
    };
    return { g, w, h, rh, place, tag };
  };
  /** Slides the camera along the corridor to keep `x` in view, keeping however the reader has turned it. */
  const follow = (x: number) => { const dx = x - v.controls.target.x; v.camera.position.x += dx; v.controls.target.x += dx; };
  return { ...v, L, draw, follow };
}
const title = (g: Ctx, w: number, text: string, color: string, y = 18) => label(g, text, [w / 2, y], color, 'center', w - 24);
const fmt = (x: number, d = 2) => (abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);

/** Section 1: the robot drives along the corridor; its accelerometer reads an acceleration and its LiDAR a range to the wall behind it. */
export function createSensorsView(box: HTMLElement, overlay: string) {
  const f = figure(box, overlay, 40, [K.START, -4.4, 3.0], [K.START, 1.5, 0.5]), scene = corridor();
  const me = bot(scene, null), acc = arrow(scene, GREEN), ray = beam(scene, BLUE);
  return (t: number) => {
    const s = t % (K.T + 2), k = min(K.STEPS, floor(s / K.DT)), tr = K.truth(s), a = K.accel(k), since = s % K.SCAN;
    at(me, tr.p); f.follow(tr.p);
    acc.set(V(tr.p, K.LANE, 0.95), V(a >= 0 ? 1 : -1, 0, 0), max(0.25, abs(a) * 5));
    ray.m.visible = since < 0.45 && s < K.T; if (ray.m.visible) ray.set(tr.p, WALL_AT);
    const d = f.draw([scene]); if (!d) return;
    d.tag(`IMU: a = ${fmt(a)} m/s²`, V(tr.p, K.LANE, 1.25), GREEN, 0, -10);
    d.tag(`LiDAR: z = ${fmt(K.range(floor(s / K.SCAN) * 10))} m`, V(tr.p - 1.6, K.LANE, MOUNT), BLUE, 0, -16);
    title(d.g, d.w, 'What the robot reads: an acceleration and a range', WHITE);
    keys(d.g, d.w, d.h, 'green: acceleration · blue: range, once a second');
  };
}

/** Section 2: each sensor alone, one above the other: the IMU's readings added up drive the robot through the end wall; the LiDAR's ranges jump, and give no steady speed. */
export function createAloneView(box: HTMLElement, overlay: string) {
  const f = figure(box, overlay, 30, [7, -8.6, 5], [7, 1.6, 0.2]);
  const rows = [ORANGE, BLUE].map(c => { const scene = corridor(); return { scene, real: bot(scene, WHITE, 0.3), est: bot(scene, c, 0.95), speed: arrow(scene, c) }; });
  return (t: number) => {
    const s = t % (K.T + 3), k = min(K.STEPS, floor(s / K.DT)), tr = K.truth(min(s, K.T)), dead = K.DEAD[k], lidar = K.LIDAR_ONLY[k];
    rows.forEach((r, i) => { at(r.real, tr.p); const e = i ? lidar : dead; at(r.est, e.p); r.speed.set(V(e.p, K.LANE, 1.0), V(e.v >= 0 ? 1 : -1, 0, 0), max(0.25, abs(e.v) * 1.6)); });
    const d = f.draw(rows.map(r => r.scene)); if (!d) return;
    d.tag(`v = ${fmt(dead.v)} m/s`, V(dead.p, K.LANE, 1.35), ORANGE, 0, -8, 0);
    d.tag(`v = ${fmt(lidar.v)} m/s`, V(lidar.p, K.LANE, 1.35), BLUE, 0, -8, 1);
    if (dead.p > 11.6) d.tag('past the end wall', V(dead.p, K.LANE, 0), ORANGE, 0, 18, 0);
    title(d.g, d.w, `IMU only: off by ${fmt(dead.p - tr.p, 1)} m`, ORANGE);
    title(d.g, d.w, 'LiDAR only: the range jumps, and so does the speed', BLUE, 18 + d.rh);
    keys(d.g, d.w, d.h, 'grey: where the robot really is');
  };
}

/** Sections 3 and 9: the filter over the whole drive: the belief about the position stands on the floor, orange while the IMU predicts and widens it, green once a scan has narrowed it. `mode` picks the run: section 3's, with no bias and a scan every 2 s, or section 9's, with the bias in the state, with or without updates. */
export type DriveMode = 'cycle' | 'kf' | 'none';
export function createDriveView(box: HTMLElement, overlay: string) {
  const f = figure(box, overlay, 40, [K.START, -4.6, 3.2], [K.START, 1.6, 0.6]), scene = corridor();
  const real = bot(scene, WHITE, 0.3), est = bot(scene, GREEN, 0.95), wide = bell(scene, f.L, ORANGE), narrow = bell(scene, f.L, GREEN), meas = bell(scene, f.L, BLUE), rays = [beam(scene, BLUE), beam(scene, BLUE), beam(scene, BLUE)];
  const runs: Partial<Record<DriveMode, { x: number[]; pp: number; scan: boolean }[]>> = {};
  const flat = (r: { x: number[]; P: number[] | number[][]; scan: boolean }[]) => r.map(b => ({ x: b.x, pp: Array.isArray(b.P[0]) ? (b.P as number[][])[0][0] : (b.P as number[])[0], scan: b.scan }));
  return (mode: DriveMode, t: number) => {
    runs[mode] ??= flat(mode === 'cycle' ? K.run(2, false, false) : K.run3(mode === 'kf' ? 1 : 0));
    const r = runs[mode]!, slow = mode === 'cycle', every = mode === 'cycle' ? 2 : mode === 'kf' ? 1 : 0;
    const s = t % (K.T + 3), k = min(K.STEPS, floor(s / K.DT)), tr = K.truth(min(s, K.T)), b = r[k];
    const each = every ? Math.round(every / K.DT) : Infinity, last = every ? floor(k / each) * each : -1, since = (k - last) * K.DT;
    const flash = every > 0 && last > 0 && since < (slow ? 1.2 : 0.45), before = flash && slow && since < 0.6;
    at(real, tr.p); at(est, b.x[0]); f.follow(tr.p);
    // just after a scan, section 3 shows the prior with the measurement for a moment before the narrower belief replaces it
    const shown = before ? r[last - 1] : b, scale = slow ? 0.5 : 0.22, green = flash && !before;
    const peak = (green ? narrow : wide).gauss(shown.x[0], sqrt(shown.pp), scale);
    (green ? wide : narrow).gauss(0, 1, scale, false);
    meas.gauss(K.range(last), K.SIGMA_Z, scale, flash && slow);
    rays.forEach((ray, i) => { ray.m.visible = flash && (i === 0 || !slow); if (ray.m.visible) ray.set(tr.p, i ? PILLAR_AT(i - 1) : WALL_AT); });
    const d = f.draw([scene]); if (!d) return;
    if (slow) d.tag(flash ? (before ? 'a scan arrives' : 'update: narrower') : 'prediction: wider', peak, flash ? (before ? BLUE : GREEN) : ORANGE, 0, -14);
    d.tag(`σ = ${fmt(sqrt(b.pp))} m`, V(b.x[0], BELL_Y, 0), green || !slow ? GREEN : ORANGE, 0, 16);
    const err = `error ${fmt(abs(b.x[0] - tr.p))} m`;
    title(d.g, d.w, mode === 'cycle' ? `${err} · speed ${fmt(b.x[1])} m/s, really ${fmt(tr.v)}` : mode === 'kf' ? `${err} · bias ${fmt(b.x[2], 3)} m/s², really ${K.BIAS}` : `prediction only: ${err}`, mode === 'none' ? ORANGE : GREEN);
    keys(d.g, d.w, d.h, mode === 'none' ? 'grey: the real robot · green: the estimate' : 'grey: the real robot · blue: a scan');
  };
}

/** Section 4: one prior and one measurement of the position, multiplied; `step` 0 shows the prior, 1 adds the measurement, 2 the product. */
export function createCombineView(box: HTMLElement, overlay: string) {
  const f = figure(box, overlay, 40, [5.3, -2.6, 3.4], [5.3, 1.9, 0.55]), scene = corridor();
  const X = 5.0, P = 0.4, Z = 5.6, real = bot(scene, WHITE, 0.3), est = bot(scene, GREEN, 0.95), ray = beam(scene, BLUE);
  const prior = bell(scene, f.L, ORANGE), meas = bell(scene, f.L, BLUE), post = bell(scene, f.L, GREEN);
  at(real, 5.45);
  return (step: number, sigmaR: number) => {
    const c = K.combine1(X, P * P, Z, sigmaR * sigmaR);
    const a = prior.gauss(X, P, 0.5), b = meas.gauss(Z, sigmaR, 0.5, step >= 1), m = post.gauss(c.x, sqrt(c.P), 0.5, step >= 2);
    est.visible = step >= 2; at(est, c.x);
    if (step === 1) ray.set(5.45, WALL_AT); ray.m.visible = step === 1;
    const d = f.draw([scene]); if (!d) return;
    d.tag('prior p̂, P̂', V(X - 2 * P, BELL_Y, a.z * 0.15), ORANGE, -30, 0);
    if (step >= 1) d.tag('measurement z, R', V(Z + 2 * sigmaR, BELL_Y, b.z * 0.15), BLUE, 40, 0);
    if (step >= 2) d.tag(`K = ${fmt(c.K)}`, m, GREEN, 0, -16);
    title(d.g, d.w, ['The prior: where the IMU says the robot is', 'The measurement: where the range says it is', `The product: ${fmt(c.K * 100, 0)}% of the way to z`][step], [ORANGE, BLUE, GREEN][step]);
    keys(d.g, d.w, d.h, 'grey: the real robot');
  };
}

/** Sections 5 and 6: a belief about position and speed, as samples and their 2σ ellipse on a chart on the inner wall, the robot below it. */
export function createChartView(box: HTMLElement, overlay: string) {
  const f = figure(box, overlay, 40, [5.6, -3.6, 2.6], [5.6, 2.0, 1.1]), scene = corridor(), ch = chart(scene, f.L, -0.1, 1.3);
  const me = bot(scene, GREEN, 0.95), ring = f.L.curve(scene, ORANGE, 3), after = f.L.curve(scene, GREEN, 3), drop = f.L.curve(scene, GREY, 1.5, true), ray = beam(scene, BLUE);
  const band = new THREE.Mesh(new THREE.PlaneGeometry(1, CZ1 - 0.12), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }));
  band.rotation.x = Math.PI / 2; scene.add(band);
  const pos = new Float32Array(3 * K.SAMPLES), col = new Float32Array(3 * K.SAMPLES), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.06, vertexColors: true })); dots.frustumCulled = false; scene.add(dots);
  const noise = arrow(scene, YELLOW, true), shift = arrow(scene, YELLOW);
  const toV = (x: K.Vec) => ch.to(x[0], x[1]), loop = (pts: K.Vec[]) => pts.map(toV);
  const bright = new THREE.Color(WHITE), dim = new THREE.Color(0x3a3d40), c = new THREE.Color();
  const put = (xs: K.Vec[], weight: (x: K.Vec) => number) => {
    xs.forEach((x, i) => { const p = toV(x); pos.set([p.x, p.y - 0.02, p.z], 3 * i); c.copy(dim).lerp(bright, weight(x)); col.set([c.r, c.g, c.b], 3 * i); });
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  };
  const tick = (d: NonNullable<ReturnType<typeof f.draw>>) => {
    for (const p of [4, 5, 6, 7, 8]) d.tag(`${p} m`, ch.to(p, -0.1), GREY, 0, 12);
    for (const v of [0, 0.5, 1]) d.tag(`${v} m/s`, ch.to(CX0, v), GREY, -26);
    d.tag('position p', ch.to(CX1 - 0.4, -0.1), GREY, 0, 28); d.tag('speed v', ch.to(CX0, 1.25), GREY, 0, -12);
  };

  /** Section 5: `step` 0 is the belief now, 1 moves every sample by its own speed for LONG seconds, 2 adds the acceleration noise; `t` seconds into the step. */
  const predict = (step: number, t: number) => {
    const u = ease((t % 5) / 2.5);
    const P = step === 0 ? K.PRIOR2 : step === 1 ? K.predict(K.PRIOR2, 0, u * K.LONG, 0) : { x: K.AFTER_F.x, P: K.AFTER_F.P.map((a, i) => a + u * (K.AFTER_Q.P[i] - a)) as K.Mat };
    put(K.DRAWS.map(s => step === 0 ? s.start : step === 1 ? [s.start[0] + (s.f[0] - s.start[0]) * u, s.start[1]] : [s.f[0] + (s.q[0] - s.f[0]) * u, s.f[1] + (s.q[1] - s.f[1]) * u]), () => 1);
    ring.set(loop(K.ellipse(P.x, P.P))); after.set([]); band.visible = false; ray.m.visible = false; shift.g.visible = false;
    at(me, P.x[0]); drop.set([toV(P.x), V(P.x[0], CHART_Y - 0.02, 0.02)]);
    noise.g.visible = step === 2; if (step === 2) { const a = toV(P.x), b = ch.to(P.x[0] + 0.7 * K.LONG * K.LONG / 2, P.x[1] + 0.7 * K.LONG); noise.set(a.clone().setY(CHART_Y - 0.05), b.clone().sub(a), b.distanceTo(a)); }
    const d = f.draw([scene]); if (!d) return; tick(d);
    if (step === 2) d.tag('one acceleration error: Δt²/2 in p, Δt in v', ch.to(P.x[0] + 1.3, P.x[1] + 0.6), YELLOW);
    title(d.g, d.w, ['Now: p and v not correlated', `F P Fᵀ: each sample drives on ${K.LONG} s`, 'F_w Q F_wᵀ: the noise widens it on a slant'][step], [ORANGE, ORANGE, YELLOW][step]);
    keys(d.g, d.w, d.h, 'dots: possible (p, v) · orange: 2σ ellipse');
  };

  /** Section 6: `step` 0 is the prior of section 5, 1 adds a range to the wall behind, `z`, 2 the updated belief. */
  const update = (step: number, z: number) => {
    const prior = K.AFTER_Q, post = K.update(prior, z, prior.x[0], [1, 0], K.SIGMA_Z ** 2);
    put(K.DRAWS.map(s => s.q), x => step === 2 ? Math.exp(-0.5 * ((x[0] - z) / K.SIGMA_Z) ** 2) : 1);
    ring.set(loop(K.ellipse(prior.x, prior.P))); after.set(step === 2 ? loop(K.ellipse(post.x, post.P)) : []);
    band.visible = step >= 1; band.scale.x = 4 * K.SIGMA_Z; band.position.set(z, CHART_Y - 0.03, (0.12 + CZ1) / 2);
    const m = step === 2 ? post : prior; at(me, m.x[0]); me.visible = true; drop.set([toV(m.x), V(m.x[0], CHART_Y - 0.02, 0.02)]);
    if (step === 1) ray.set(m.x[0], WALL_AT); ray.m.visible = step === 1; noise.g.visible = false;
    shift.g.visible = step === 2; if (step === 2) { const a = toV(prior.x), b = toV(post.x); shift.set(a.clone().setY(CHART_Y - 0.06), b.clone().sub(a), max(0.2, b.distanceTo(a))); }
    const d = f.draw([scene]); if (!d) return; tick(d);
    if (step >= 1) d.tag(`z = ${fmt(z)} m`, ch.to(z, 1.22), BLUE, 0, -8);
    if (step === 2) d.tag(`speed ${fmt(prior.x[1])} → ${fmt(post.x[1])} m/s`, toV(post.x), GREEN, 110, -6);
    title(d.g, d.w, ['The prior of section 5: p and v correlated', 'A range to the wall: nothing about v', 'The update: p is pinned, and v moves too'][step], [ORANGE, BLUE, GREEN][step]);
    keys(d.g, d.w, d.h, step === 2 ? 'bright: the samples the range agrees with' : step === 1 ? 'blue: the range, ±2σ' : 'dots: possible (p, v) · orange: 2σ ellipse');
  };
  return { predict, update };
}

/** Section 7: the range to the pillar as a curve over the position, and its tangent at the estimate, which the EKF uses instead. */
export function createLinearizeView(box: HTMLElement, overlay: string) {
  const f = figure(box, overlay, 40, [6.0, -3.7, 2.6], [6.0, 2.0, 1.1]), scene = corridor(), ch = chart(scene, f.L, 0, 4);
  const real = bot(scene, WHITE, 0.3), est = bot(scene, ORANGE, 0.95), ray = beam(scene, BLUE);
  const hCurve = f.L.curve(scene, WHITE, 3), tangent = f.L.curve(scene, GREEN, 3), zLine = f.L.curve(scene, BLUE, 2, true), xLine = f.L.curve(scene, ORANGE, 2, true);
  const step = arrow(scene, YELLOW);
  const gaps = Array.from({ length: 9 }, () => f.L.curve(scene, YELLOW, 3));
  hCurve.set(ch.clip(Array.from({ length: 200 }, (_, i) => ch.to(CX0 + ((CX1 - CX0) * i) / 199, K.pillarRange(CX0 + ((CX1 - CX0) * i) / 199)))));
  return (which: K.NearCase) => {
    const c = K.NEAR_CASES[which], { h, H } = K.pillarModel([c.estimate, 0], 1), z = K.pillarRange(c.truth), P = 0.3 ** 2, R = K.SIGMA_Z ** 2;
    const line = (p: number) => h + H[0] * (p - c.estimate);
    tangent.set(ch.clip(Array.from({ length: 40 }, (_, i) => { const p = c.estimate + (i / 39 - 0.5) * 3; return ch.to(p, line(p)); })));
    zLine.set([ch.to(CX0 + 0.1, z), ch.to(CX1 - 0.1, z)]); xLine.set([ch.to(c.estimate, 0), ch.to(c.estimate, 4)]);
    gaps.forEach((gp, i) => { const p = c.estimate + (i / 8 - 0.5) * 1.6; gp.set(which === 'far' ? [] : [ch.to(p, K.pillarRange(p)), ch.to(p, line(p))].map(v => v.setY(CHART_Y - 0.03))); });
    at(real, c.truth); at(est, c.estimate); real.visible = which === 'flat'; ray.set(c.truth, PILLAR_AT(1));
    const move = ((P * H[0]) / (H[0] * H[0] * P + R)) * (z - h);
    step.g.visible = which === 'flat'; if (step.g.visible) step.set(V(c.estimate, K.LANE - 0.55, 0.1), V(move > 0 ? 1 : -1, 0, 0), max(0.3, abs(move)));
    const d = f.draw([scene]); if (!d) return;
    for (const p of [4, 5, 6, 7, 8]) d.tag(`${p} m`, ch.to(p, 0), GREY, 0, 12);
    for (const r of [1, 2, 3]) d.tag(`${r} m`, ch.to(CX0, r), GREY, -18);
    d.tag('range h(p)', ch.to(4.0, K.pillarRange(3.8)), WHITE, 0, -6);
    d.tag('tangent: H', ch.to(c.estimate - 1.2, line(c.estimate - 1.2)), GREEN, -10, -14);
    d.tag(`z = ${fmt(z)} m`, ch.to(CX1 - 0.5, z), BLUE, 0, -12);
    d.tag('the pillar', PILLAR_AT(1).setZ(2.3), WHITE, 0, -8);
    if (which === 'flat') d.tag(`the EKF’s step: ${fmt(abs(move))} m of ${fmt(abs(c.estimate - c.truth))}`, V(c.estimate, K.LANE - 0.55, 0.1), YELLOW, 0, 22);
    title(d.g, d.w, { far: 'Far from the pillar: nearly straight', near: 'Next to the pillar: the curve bends', flat: 'At the bottom: the tangent is nearly flat' }[which], { far: GREEN, near: YELLOW, flat: ORANGE }[which]);
    keys(d.g, d.w, d.h, which === 'flat' ? 'grey: the real robot · yellow: the EKF’s step' : 'orange: the estimate · yellow: the tangent’s error');
  };
}

/** Section 8: the cost of one update over the position, on the inner wall; the prior, the true posterior and the filter's belief on the floor. `step` 0 is the cost, 1 one Gauss-Newton step, the EKF, 2 steps repeated, the iterated filter. */
export function createIterateView(box: HTMLElement, overlay: string) {
  const f = figure(box, overlay, 40, [6.0, -3.9, 2.8], [6.0, 2.0, 1.05]), scene = corridor(), TOP = 60, ch = chart(scene, f.L, 0, TOP, 1.2);
  const real = bot(scene, WHITE, 0.3), est = bot(scene, GREEN, 0.95), ray = beam(scene, BLUE);
  const J = f.L.curve(scene, WHITE, 3), para = f.L.curve(scene, GREEN, 3), mark = f.L.curve(scene, GREEN, 2, true);
  const prior = bell(scene, f.L, ORANGE), truthBell = bell(scene, f.L, WHITE, true), mine = bell(scene, f.L, GREEN);
  const plot = (fn: (p: number) => number) => ch.clip(Array.from({ length: 240 }, (_, i) => { const p = CX0 + ((CX1 - CX0) * i) / 239; return ch.to(p, fn(p)); }));
  J.set(plot(K.cost1)); at(real, K.MAP1.truth);
  const SCALE = 0.16, low = K.POSTERIOR.reduce((a, b) => (b[1] > a[1] ? b : a))[0], dip = f.L.curve(scene, WHITE, 2, true);
  dip.set([ch.to(low, 0), ch.to(low, K.cost1(low))]);
  return (step: number, t: number) => {
    const n = step === 0 ? -1 : step === 1 ? 0 : min(3, floor((t % 7) / 1.5)), from = K.ITERATES[max(0, n)], lin = K.linearized(from), to = lin.next;
    para.set(n < 0 ? [] : plot(lin.cost)); mark.set(n < 0 ? [] : [ch.to(to, 0), ch.to(to, lin.cost(to))]);
    prior.gauss(K.MAP1.prior, K.MAP1.sigma, SCALE); truthBell.points(K.POSTERIOR.filter(([, d]) => d > 1e-3), SCALE);
    const top = mine.gauss(to, sqrt(lin.variance), SCALE, n >= 0); est.visible = n >= 0; at(est, to);
    ray.set(K.MAP1.truth, PILLAR_AT(1));
    const d = f.draw([scene]); if (!d) return;
    for (const p of [4, 5, 6, 7, 8]) d.tag(`${p} m`, ch.to(p, 0), GREY, 0, 12);
    d.tag('cost', ch.to(4.6, min(TOP, K.cost1(4.6))), WHITE, 26, 0);
    d.tag('lowest', ch.to(low, 0), WHITE, 0, 12);
    d.tag('prior', V(K.MAP1.prior - 1.1, BELL_Y, 0.1), ORANGE);
    if (n >= 0) { d.tag(n === 0 ? 'linearized at the prior' : `linearized at step ${n}`, ch.to(from, min(TOP, lin.cost(from))), GREEN, -80, -4); d.tag(`${fmt(to)} m`, top, GREEN, 34, -10); }
    title(d.g, d.w, ['The cost: its lowest point is the MAP', 'EKF: one parabola, one step', `iEKF: linearize again · step ${n + 1}`][step], [WHITE, GREEN, GREEN][step]);
    keys(d.g, d.w, d.h, 'dashed: the true posterior · blue: the range');
  };
}
