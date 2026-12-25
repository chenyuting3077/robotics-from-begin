/** The 3D figures of lecture 16: a robot's LiDAR facing one flat wall that cannot fix its pose, and a scan point compared with a plane or with a corner's edge. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { canvas } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE, YELLOW } from '../../lib/colors';
import { label } from '../../lib/figure';
import { arrow } from '../rotations/figure';
import { robot } from '../what-is-slam/figure';
import { MOUNT } from '../what-is-slam/world';

type V3 = [number, number, number];
const { cos, sin, min, max, abs, hypot, PI } = Math, D = PI / 180;
const noise = (k: number) => { const s = sin(k * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
const TOP = 34, BOTTOM = 28;

function view(box: HTMLElement, overlay: string, fov: number) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(min(devicePixelRatio, 2));
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none';
  box.prepend(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60); camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = controls.enablePan = false; controls.enableDamping = true; controls.maxPolarAngle = 1.5;
  /** Sizes the renderer to the box and gives the overlay to label on, or nothing while the box is hidden. */
  const frame = () => {
    const w = box.clientWidth, h = box.clientHeight, r = renderer.getPixelRatio();
    if (!w || !h) return null;
    if (renderer.domElement.width !== Math.round(w * r) || renderer.domElement.height !== Math.round(h * r)) renderer.setSize(w, h, false);
    controls.update();
    return { w, h, vh: h - TOP - BOTTOM, g: canvas(overlay).g };
  };
  const at = (v: THREE.Vector3, x0: number, vw: number, vh: number): [number, number] => { const q = v.clone().project(camera); return [x0 + (q.x + 1) * vw / 2, TOP + (1 - q.y) * vh / 2]; };
  return { renderer, camera, controls, frame, at };
}

function room() {
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(3, -2, 10); scene.add(sun, new THREE.HemisphereLight(0xdfe7ee, 0x1a1c1e, 1.4));
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x1d2023, roughness: 1, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 })));
  const grid = new THREE.GridHelper(30, 30, 0x30353a, 0x272b2f); grid.rotation.x = PI / 2; grid.position.z = 0.002; scene.add(grid);
  return scene;
}
const glass = () => new THREE.MeshStandardMaterial({ color: 0x9aa1a8, roughness: 0.9, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
/** A wall `w` wide and `h` high, its foot centred on `x`, `y`, facing along y, or along x if `alongX`. */
function wall(scene: THREE.Scene, w: number, h: number, x: number, y: number, alongX = false) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass());
  m.rotation.set(PI / 2, alongX ? PI / 2 : 0, 0, 'ZXY'); m.position.set(x, y, h / 2); scene.add(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x8a9096, transparent: true, opacity: 0.5 }));
  e.rotation.copy(m.rotation); e.position.copy(m.position); scene.add(e);
}
const ball = (scene: THREE.Scene, color: string, r: number) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5 })); scene.add(m); return m; };
/** A thick segment from `a` to `b`. */
function rod(scene: THREE.Scene, color: string, r: number) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4 })); scene.add(m);
  return { m, set: (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = max(d.length(), 1e-3); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } };
}
const points = (n: number, color: string, size: number) => {
  const pos = new Float32Array(3 * n), geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color, size })); p.frustumCulled = false;
  return { p, pos, geo };
};
const keys = (g: CanvasRenderingContext2D, w: number, h: number, text: string) => { label(g, text, [14, h - 12], GREY, 'left'); label(g, '↻ drag to turn', [w - 14, h - 12], GREY, 'right'); };

/** The prism LiDAR's rosette, as in section 1, as directions in its own frame: x right, y ahead, z up. */
const ROSE = Array.from({ length: 1600 }, (_, i) => {
  const t = i / 4000, w1 = 2 * PI * 17, w2 = -w1 * 0.618034, az = 17.5 * (cos(w1 * t) + cos(w2 * t)) * D, el = 17.5 * (sin(w1 * t) + sin(w2 * t)) * D;
  return new THREE.Vector3(sin(az) * cos(el), cos(az) * cos(el), sin(el));
});
const AHEAD = 1.5, WIDE = 6, TALL = 2.4;

/** Lecture 1's robot facing the wall along +y, tinted `color` at `opacity`. */
function amr(scene: THREE.Scene, color: string | null, opacity: number) {
  const { g } = robot(scene);
  g.rotation.z = PI / 2;
  g.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = (o.material as THREE.MeshStandardMaterial).clone(); o.material = m;
    if (color) { m.color.set(color); m.emissive.set(0); }
    if (opacity < 1) Object.assign(m, { transparent: true, opacity, depthWrite: false });
  });
  return g;
}

/** Mounts the degeneration figure in `box`: lecture 1's robot with a prism LiDAR facing one long wall, alone on the left, with the IMU on the right; `t` in seconds slides the pose the LiDAR alone cannot fix along the wall. */
export function createDegenView(box: HTMLElement, overlay: string) {
  const { renderer, camera, controls, frame } = view(box, overlay, 50);
  camera.position.set(-0.5, -2.4, 2.1); controls.target.set(0, 0.85, 0.6);
  const halves = [false, true].map(held => {
    const scene = room(); wall(scene, WIDE, TALL, 0, AHEAD);
    const real = amr(scene, null, held ? 1 : 0.3), seen = held ? real : amr(scene, ORANGE, 0.95), cloud = points(ROSE.length, BLUE, 0.03);
    scene.add(cloud.p);
    return { scene, held, seen, cloud, real };
  });
  renderer.setScissorTest(true);
  return (t: number) => {
    const f = frame(); if (!f) return;
    const { w, h, vh, g } = f, half = w / 2;
    camera.aspect = half / vh; camera.updateProjectionMatrix();
    halves.forEach(({ scene, held, seen, cloud }, i) => {
      const dx = held ? 0 : 0.8 * sin(1.1 * t);
      seen.position.x = dx;
      const eye = new THREE.Vector3(dx, 0.12, MOUNT);
      let n = 0;
      for (const d of ROSE) {
        const toWall = (AHEAD - eye.y) / d.y, toFloor = d.z < 0 ? -eye.z / d.z : Infinity, hit = eye.clone().addScaledVector(d, min(toWall, toFloor));
        if (abs(hit.x) < WIDE / 2 && hit.z < TALL) cloud.pos.set([hit.x, min(hit.y, AHEAD - 0.01), max(hit.z, 0.01)], 3 * n++);
      }
      cloud.geo.setDrawRange(0, n); cloud.geo.attributes.position.needsUpdate = true;
      renderer.setViewport(i * half, BOTTOM, half, vh); renderer.setScissor(i * half, BOTTOM, half, vh);
      renderer.render(scene, camera);
    });
    label(g, 'the LiDAR alone', [half / 2, 18], ORANGE);
    label(g, 'with the IMU', [half * 1.5, 18], GREEN);
    keys(g, w, h, 'white: where it really is · orange: where the LiDAR alone could put it');
  };
}

/** The corner of section 6: wall A along x at y = 1, wall B along y at x = 4, their vertical edge at (4, 1); kept off the origin, where a plane fitted as a · x = −1 cannot pass. */
export const EDGE: [number, number] = [4, 1];
const RUN_A = 2.2, RUN_B = 1.8, PZ = 1.1;
const MAP3: V3[] = [];
for (let x = 1.1; x < 3.95; x += 0.2) for (let z = 0.15; z < 2; z += 0.2) MAP3.push([x, 1 + 0.02 * (noise(MAP3.length) - 0.5), z]);
for (let y = 1.1; y < 3.4; y += 0.2) for (let z = 0.15; z < 2; z += 0.2) MAP3.push([4 + 0.02 * (noise(MAP3.length) - 0.5), y, z]);
for (let z = 0.05; z < 2; z += 0.1) MAP3.push([4, 1, z]);

/** Where the scan point is at `u` in [0, 1]: along wall A, round the corner, then along wall B, about 30 cm off them. */
export function probe3(u: number): V3 {
  const o = 0.33 + 0.08 * sin(u * 9), d = u * (RUN_A + RUN_B);
  return d < RUN_A ? [EDGE[0] - o - (RUN_A - d), EDGE[1] + o, PZ] : [EDGE[0] - o, EDGE[1] + o + (d - RUN_A), PZ];
}
/** The plane through the five map points nearest `p`, fitted as FAST-LIO's code does (a · x = −1 by least squares), and how far the worst of them is off it. */
export function plane3(p: V3) {
  const near = MAP3.map(q => ({ q, d: hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) })).sort((a, b) => a.d - b.d).slice(0, 5).map(o => o.q);
  const e = Array(9).fill(0), b = new THREE.Vector3();
  for (const q of near) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) e[3 * i + j] += q[i] * q[j]; b.sub(new THREE.Vector3(...q)); }
  const a = b.applyMatrix3(new THREE.Matrix3().set(...(e as Parameters<THREE.Matrix3['set']>)).invert()), n = a.clone().normalize(), d0 = 1 / a.length();
  const worst = max(...near.map(q => abs(n.dot(new THREE.Vector3(...q)) + d0))), z = n.dot(new THREE.Vector3(...p)) + d0;
  return { near, n, z, ok: worst <= 0.1 };
}
/** An edge point near the corner, where the scan is sharp, or where no plane fits its neighbours; a planar point elsewhere. */
export const isEdge3 = (u: number) => { const p = probe3(u); return hypot(p[0] - EDGE[0], p[1] - EDGE[1]) < 0.65 || !plane3(p).ok; };

/** Mounts the residual figure in `box`; the returned function draws the scan point at `u` with what it is compared with, and returns its residual in metres. */
export function createResidualView(box: HTMLElement, overlay: string) {
  const { renderer, camera, controls, frame, at } = view(box, overlay, 40);
  camera.position.set(2.65, 4.4, 4.2); controls.target.set(3.1, 1.85, 0.9);
  const scene = room(); wall(scene, 3.2, 2.1, 2.4, 1); wall(scene, 2.6, 2.1, 4, 2.3, true);
  const map = points(MAP3.length, '#8a9096', 0.04); map.pos.set(MAP3.flat()); scene.add(map.p);
  const near = Array.from({ length: 5 }, () => ball(scene, BLUE, 0.045)), point = ball(scene, WHITE, 0.07);
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })); scene.add(patch);
  const edge = rod(scene, GREEN, 0.025), gap = rod(scene, YELLOW, 0.028), u = arrow(scene, GREEN);
  edge.set(new THREE.Vector3(EDGE[0], EDGE[1], 0), new THREE.Vector3(EDGE[0], EDGE[1], 2.1));
  return (s: number) => {
    const p = probe3(s), P = new THREE.Vector3(...p), edgy = isEdge3(s), r = plane3(p);
    point.position.copy(P);
    let foot: THREE.Vector3, dir: THREE.Vector3, from: THREE.Vector3, z: number;
    if (edgy) {
      foot = new THREE.Vector3(EDGE[0], EDGE[1], p[2]); dir = new THREE.Vector3(0, 0, 1); from = new THREE.Vector3(EDGE[0], EDGE[1], 0.2); z = hypot(p[0] - EDGE[0], p[1] - EDGE[1]);
    } else {
      const n = r.z < 0 ? r.n.clone().negate() : r.n.clone();
      foot = P.clone().addScaledVector(n, -abs(r.z)); dir = n; from = foot.clone().addScaledVector(r.n.clone().cross(new THREE.Vector3(0, 0, 1)).normalize(), 0.3); z = abs(r.z);
      patch.position.copy(foot); patch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      r.near.forEach((q, i) => near[i].position.set(...q));
    }
    patch.visible = !edgy; near.forEach(b => (b.visible = !edgy)); edge.m.visible = edgy;
    gap.set(P, foot); u.set(from, dir, 0.55);
    const f = frame(); if (!f) return z;
    const { w, h, vh, g } = f;
    renderer.setViewport(0, BOTTOM, w, vh); camera.aspect = w / vh; camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    label(g, edgy ? 'an edge point: its distance from the corner’s edge, a line' : 'a planar point: its distance from the plane of its 5 nearest map points', [w / 2, 18], edgy ? GREEN : BLUE);
    const tip = at(from.clone().addScaledVector(dir, 0.72), 0, w, vh), mid = at(P.clone().add(foot).multiplyScalar(0.5), 0, w, vh);
    g.font = 'italic 700 20px KaTeX_Math, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = GREEN; g.fillText('u', ...tip);
    label(g, `z = ${(z * 100).toFixed(0)} cm`, [mid[0], mid[1] - 18], YELLOW);
    keys(g, w, h, edgy ? 'white: the scan point · green: the edge, u along it' : 'white: the scan point · blue: its 5 nearest map points and their plane');
    return z;
  };
}

/** Section 5's room, seen from above: the robot drives straight ahead from START to END during one turn of a one-ring LiDAR. */
const DROOM = { x0: -2.4, x1: 2.4, y0: -2.2, y1: 2.8 }, START = new THREE.Vector2(0, -1), END = new THREE.Vector2(0, 0.6), SCAN = 240, IMU = 6;
/** The robot's place a fraction `s` of the way through the scan. */
const along = (s: number) => START.clone().lerp(END, s);
/** Each beam of the scan: when it fires, where it really hits, and where it lands when placed from the pose at the scan's end. */
const SWEEP = Array.from({ length: SCAN }, (_, i) => {
  const s = i / SCAN, a = PI / 2 + 2 * PI * s, d = new THREE.Vector2(cos(a), sin(a)), p = along(s);
  const r = min(...[d.x > 0 ? (DROOM.x1 - p.x) / d.x : d.x < 0 ? (DROOM.x0 - p.x) / d.x : Infinity, d.y > 0 ? (DROOM.y1 - p.y) / d.y : d.y < 0 ? (DROOM.y0 - p.y) / d.y : Infinity]);
  const hit = p.clone().addScaledVector(d, r);
  return { s, hit, wrong: hit.clone().sub(p).add(END) };
});
export type DeskewStep = 'skew' | 'forward' | 'back';
const ease = (x: number) => { const c = min(1, max(0, x)); return c * c * (3 - 2 * c); };

/** Mounts the deskew figure in `box`; the returned function draws `step` `t` seconds into its loop. */
export function createDeskewView(box: HTMLElement, overlay: string) {
  const { renderer, camera, controls, frame, at } = view(box, overlay, 42);
  camera.position.set(0, -3.6, 8.6); controls.target.set(0, 0.45, 0);
  const scene = room(), Z = MOUNT, v3 = (p: THREE.Vector2, z = Z) => new THREE.Vector3(p.x, p.y, z);
  const { x0, x1, y0, y1 } = DROOM;
  wall(scene, x1 - x0, 0.8, 0, y0); wall(scene, x1 - x0, 0.8, 0, y1); wall(scene, y1 - y0, 0.8, x0, (y0 + y1) / 2, true); wall(scene, y1 - y0, 0.8, x1, (y0 + y1) / 2, true);
  const bot = amr(scene, null, 1);
  const cloud = points(SCAN, WHITE, 0.09), mat = cloud.p.material as THREE.PointsMaterial; scene.add(cloud.p);
  const fixed = points(SCAN, GREEN, 0.09); scene.add(fixed.p);
  const beam = rod(scene, WHITE, 0.015), cursor = ball(scene, YELLOW, 0.09);
  const path = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v3(START, 0.02), v3(END, 0.02)]), new THREE.LineDashedMaterial({ color: 0x9a9a9a, dashSize: 0.12, gapSize: 0.08 }));
  path.computeLineDistances(); scene.add(path);
  const ticks = Array.from({ length: IMU + 1 }, (_, k) => { const m = ball(scene, GREY, 0.07); m.position.copy(v3(along(k / IMU), 0.05)); return m; });
  const moves = new Float32Array(6 * SCAN), moved = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(moves, 3)), new THREE.LineBasicMaterial({ color: GREEN, transparent: true, opacity: 0.8 }));
  moved.frustumCulled = false; scene.add(moved);
  const C = { white: new THREE.Color(WHITE), orange: new THREE.Color(ORANGE) };

  return (step: DeskewStep, t: number) => {
    const f = frame(); if (!f) return;
    const { w, h, vh, g } = f;
    camera.aspect = w / vh; camera.updateProjectionMatrix();
    let s = 1, slide = 0, back = 1, shown = SCAN, poses = 0;
    if (step === 'skew') { const u = t % 12; s = min(1, u / 6); shown = Math.floor(s * SCAN); slide = ease((u - 6.8) / 2.5); }
    let ahead = -1;
    if (step === 'forward') { slide = 1; ahead = min(1, (t % 7) / 5); poses = Math.floor(ahead * IMU + 1e-6) + 1; }
    if (step === 'back') { slide = 1; poses = IMU + 1; back = 1 - ease(((t % 8) - 0.8) / 5); }
    bot.position.copy(v3(along(s), 0));
    beam.m.visible = step === 'skew' && s < 1;
    if (beam.m.visible) beam.set(v3(along(s)), v3(SWEEP[min(SCAN - 1, shown)].hit));
    let n = 0, m = 0;
    SWEEP.forEach(({ s: si, hit, wrong }, i) => {
      if (i >= shown) return;
      const done = step === 'back' && si >= back, p = hit.clone().lerp(wrong, slide);
      if (done) { if (m % 8 === 0) moves.set([wrong.x, wrong.y, Z, hit.x, hit.y, Z], 6 * (m / 8)); fixed.pos.set([hit.x, hit.y, Z], 3 * m++); }
      else cloud.pos.set([p.x, p.y, Z], 3 * n++);
    });
    cloud.geo.setDrawRange(0, n); cloud.geo.attributes.position.needsUpdate = true;
    fixed.geo.setDrawRange(0, m); fixed.geo.attributes.position.needsUpdate = true;
    moved.geometry.setDrawRange(0, 2 * Math.ceil(m / 8)); moved.geometry.attributes.position.needsUpdate = true;
    mat.color.copy(C.white).lerp(C.orange, slide);
    ticks.forEach((k, i) => { k.visible = i < poses; });
    cursor.visible = (step === 'back' && back < 1 && back > 0) || (step === 'forward' && ahead < 1); cursor.position.copy(v3(along(step === 'forward' ? ahead : back), 0.1));
    renderer.setViewport(0, BOTTOM, w, vh); renderer.render(scene, camera);

    const tag = (text: string, p: THREE.Vector3, c: string, dx = 0, dy = 0) => { const [x, y] = at(p, 0, w, vh); label(g, text, [x + dx, y + dy], c); };
    tag('start', v3(START, 0), GREY, -42); tag('end', v3(END, 0), GREY, -36);
    if (poses > 3) tag('an IMU reading', ticks[3].position, GREY, -66);
    if (cursor.visible) tag(step === 'forward' ? 'stepping forward' : 'walking back', cursor.position, YELLOW, 72);
    const TITLE = { skew: '1 · Skew: each beam leaves from its own pose, but is placed from the end', forward: '2 · Forward propagation: a pose at each IMU reading', back: '3 · Backward propagation: each point moved by the drive after it' };
    const KEY = { skew: 'white: where each beam hits · orange: placed from the end pose', forward: 'grey: the pose at each IMU reading, the last one the prior', back: 'green: each point back on its wall · lines: how far it moved' };
    label(g, TITLE[step], [w / 2, 18], { skew: ORANGE, forward: YELLOW, back: GREEN }[step]);
    keys(g, w, h, KEY[step]);
  };
}
