/** The 3D figures of lecture 16: a robot's LiDAR facing one flat wall that cannot fix its pose, a scan point measured against a plane or an edge, deskewing and the whole run. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { canvas, font } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE, YELLOW } from '../../lib/colors';
import { label } from '../../lib/figure';
import { t as tr } from '../../lib/i18n';
import { arrow } from '../rotations/figure';
import { robot } from '../what-is-slam/figure';
import { MOUNT } from '../what-is-slam/world';

type V3 = [number, number, number];
const { cos, sin, min, max, abs, hypot, atan2, PI } = Math, D = PI / 180;
const noise = (k: number) => { const s = sin(k * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
export const TOP = 34, BOTTOM = 28;
const ease = (x: number) => { const c = min(1, max(0, x)); return c * c * (3 - 2 * c); };

export function view(box: HTMLElement, overlay: string, fov: number) {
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
export const keys = (g: CanvasRenderingContext2D, w: number, h: number, text: string) => { label(g, '↻ drag to turn', [w - 14, h - 12], GREY, 'right'); label(g, text, [14, h - 12], GREY, 'left', w - 48 - g.measureText(tr('↻ drag to turn')).width); };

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

export type DegenStep = 'points' | 'imu';
const SLIDE = 1.1, X_IMU = -0.18, X_FUSED = 0.55, PICK = 5;
/** Mounts the degeneration figure in `box`: lecture 1's robot with a prism LiDAR facing one long wall, loosely coupled on the left and tightly coupled on the right; the points allow any pose along the wall, and `step` adds the IMU; `t` in seconds. */
export function createDegenView(box: HTMLElement, overlay: string) {
  const { renderer, camera, controls, frame, at } = view(box, overlay, 50);
  camera.position.set(-1.05, -2.25, 3.4); controls.target.set(0, 0.45, 0.2);
  /** The scan seen from a robot at `x`: it lands on the wall, the same pattern wherever along the wall the robot is. */
  const scanFrom = (cloud: ReturnType<typeof points>, x: number) => {
    const eye = new THREE.Vector3(x, 0.12, MOUNT); let n = 0;
    for (const d of ROSE) {
      const toWall = (AHEAD - eye.y) / d.y, toFloor = d.z < 0 ? -eye.z / d.z : Infinity, hit = eye.clone().addScaledVector(d, min(toWall, toFloor));
      if (abs(hit.x) < WIDE / 2 && hit.z < TALL) cloud.pos.set([hit.x, min(hit.y, AHEAD - 0.01), max(hit.z, 0.01)], 3 * n++);
    }
    cloud.geo.setDrawRange(0, n); cloud.geo.attributes.position.needsUpdate = true;
  };
  const halves = [false, true].map(tight => {
    const scene = room(); wall(scene, WIDE, TALL, 0, AHEAD);
    const cloud = points(ROSE.length, BLUE, 0.03); scene.add(cloud.p);
    const allowed = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-WIDE / 2, 0, 0.02), new THREE.Vector3(WIDE / 2, 0, 0.02)]), new THREE.LineDashedMaterial({ color: YELLOW, dashSize: 0.14, gapSize: 0.09 }));
    allowed.computeLineDistances(); scene.add(allowed);
    const truth = amr(scene, WHITE, 0.22), imu = amr(scene, GREEN, 0.35), pose = amr(scene, tight ? GREEN : ORANGE, 0.95), maybe = amr(scene, YELLOW, 0.35);
    const toWall = arrow(scene, WHITE), alongWall = arrow(scene, WHITE);
    return { scene, tight, cloud, truth, imu, pose, maybe, toWall, alongWall };
  });
  renderer.setScissorTest(true);
  return (step: DegenStep, t: number) => {
    const f = frame(); if (!f) return;
    const { w, h, vh, g } = f, half = w / 2, u = t % 8, imuIn = step === 'imu';
    camera.aspect = half / vh; camera.updateProjectionMatrix();
    const slide = SLIDE * sin(PI * u / 2), settle = ease((u - 1) / 3), tags: [string, THREE.Vector3, string, number, number][] = [];
    halves.forEach(({ scene, tight, cloud, truth, imu, pose, maybe, toWall, alongWall }, i) => {
      imu.visible = imuIn && !tight;
      maybe.visible = tight && !imuIn; maybe.position.x = slide;
      pose.visible = !tight || imuIn;
      if (!tight) pose.position.x = imuIn ? SLIDE + (X_FUSED - SLIDE) * settle : u < PICK ? slide : SLIDE;
      else pose.position.x = X_IMU;
      imu.position.x = X_IMU; truth.position.x = 0;
      scanFrom(cloud, maybe.visible ? maybe.position.x : pose.position.x);
      toWall.g.visible = alongWall.g.visible = false;
      if (tight) {
        if (imuIn) toWall.set(new THREE.Vector3(X_IMU, 0.35, 0.25), new THREE.Vector3(0, 1, 0), AHEAD - 0.4);
        if (imuIn) tags.push(['points: distance to the wall', new THREE.Vector3(X_IMU, AHEAD - 0.3, 0.25), WHITE, i, -14]);
        else tags.push(['kept open', maybe.position.clone().setZ(0.6), YELLOW, i, -16]);
        if (imuIn) { alongWall.set(new THREE.Vector3(-1.5, -0.5, 0.05), new THREE.Vector3(1, 0, 0), 1.25); tags.push(['IMU: along the wall', new THREE.Vector3(-0.9, -0.5, 0.05), WHITE, i, 18]); }
      } else if (!imuIn) tags.push([u < PICK ? 'fits here too' : 'match stops here', pose.position.clone().setZ(0.6), ORANGE, i, -16]);
      else if (imuIn && settle > 0.99) tags.push(['fused: off', pose.position.clone().setZ(0.6), ORANGE, i, -16]);
      if (imuIn && !tight) tags.push(['IMU’s estimate', imu.position.clone().setZ(0).setY(-0.3), GREEN, i, 14]);
      renderer.setViewport(i * half, BOTTOM, half, vh); renderer.setScissor(i * half, BOTTOM, half, vh);
      renderer.render(scene, camera);
    });
    for (const [text, p, c, i, dy] of tags) { const [x, y] = at(p, i * half, half, vh); label(g, text, [x, y + dy], c, 'center', half - 16); }
    label(g, 'loosely-coupled', [half / 2, 18], ORANGE, 'center', half - 16);
    label(g, 'tightly-coupled', [half * 1.5, 18], GREEN, 'center', half - 16);
    keys(g, w, h, imuIn ? 'grey: the real pose · green: the IMU’s estimate' : 'grey: the real pose · yellow: where the scan fits');
  };
}

/** The corner of section 6: wall A along x at y = 1, wall B along y at x = 4, their vertical edge at (4, 1); kept off the origin, where a plane fitted as a · x = −1 cannot pass. */
const EDGE: [number, number] = [4, 1];
const MAP3: V3[] = [];
for (let x = 1.1; x < 3.95; x += 0.2) for (let z = 0.15; z < 2; z += 0.2) MAP3.push([x, 1 + 0.02 * (noise(MAP3.length) - 0.5), z]);
for (let y = 1.1; y < 3.4; y += 0.2) for (let z = 0.15; z < 2; z += 0.2) MAP3.push([4 + 0.02 * (noise(MAP3.length) - 0.5), y, z]);
for (let z = 0.05; z < 2; z += 0.1) MAP3.push([4, 1, z]);
const nearest = (p: V3, from: V3[]) => from.map(q => ({ q, d: hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) })).sort((a, b) => a.d - b.d).slice(0, 5).map(o => o.q);

/** The plane through the five map points nearest `p`, fitted as FAST-LIO's code does (a · x = −1 by least squares). */
function plane3(p: V3) {
  const near = nearest(p, MAP3), e = Array(9).fill(0), b = new THREE.Vector3();
  for (const q of near) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) e[3 * i + j] += q[i] * q[j]; b.sub(new THREE.Vector3(...q)); }
  const a = b.applyMatrix3(new THREE.Matrix3().set(...(e as Parameters<THREE.Matrix3['set']>)).invert()), n = a.clone().normalize(), d0 = 1 / a.length();
  return { near, n, z: n.dot(new THREE.Vector3(...p)) + d0 };
}
export type ResidualKind = 'plane' | 'edge';
/** Each kind's scan point, placed with the estimate about 30 cm off the map, and the camera that looks along the wall at it. */
const CASE = {
  plane: { p: [2.6, 1.3, 1.1] as V3, eye: [0.7, 2.3, 1.45], look: [2.75, 1.05, 1.0] },
  edge: { p: [3.75, 1.25, 1.1] as V3, eye: [2.75, -0.05, 3.2], look: [3.85, 1.15, 1.05] },
};
const LOOP = 7;

/** Mounts the residual figure in `box`; the returned function draws `kind` `t` seconds into its loop: the point placed, its neighbours found, the plane or edge fitted, the residual measured. */
export function createResidualView(box: HTMLElement, overlay: string) {
  const { renderer, camera, controls, frame, at } = view(box, overlay, 46);
  const scene = room(); wall(scene, 3.2, 2.1, 2.4, 1); wall(scene, 2.6, 2.1, 4, 2.3, true);
  const map = points(MAP3.length, '#8a9096', 0.04); map.pos.set(MAP3.flat()); scene.add(map.p);
  const near = Array.from({ length: 5 }, () => ball(scene, BLUE, 0.04)), point = ball(scene, WHITE, 0.08);
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })); scene.add(patch);
  const edge = rod(scene, GREEN, 0.025), gap = rod(scene, YELLOW, 0.03), u = arrow(scene, GREEN);
  let shown: ResidualKind | null = null;
  return (kind: ResidualKind, time: number) => {
    const c = CASE[kind], s = time % LOOP, P = new THREE.Vector3(...c.p);
    if (shown !== kind) { shown = kind; camera.position.set(...(c.eye as V3)); controls.target.set(...(c.look as V3)); }
    let foot: THREE.Vector3, dir: THREE.Vector3, from: THREE.Vector3, list: V3[];
    if (kind === 'edge') {
      list = nearest(c.p, MAP3.filter(q => q[0] === EDGE[0] && q[1] === EDGE[1]));
      foot = new THREE.Vector3(EDGE[0], EDGE[1], c.p[2]); dir = new THREE.Vector3(0, 0, 1); from = new THREE.Vector3(EDGE[0], EDGE[1], 1.55);
      edge.set(new THREE.Vector3(EDGE[0], EDGE[1], c.p[2] - 0.6 * ease(s - 3)), new THREE.Vector3(EDGE[0], EDGE[1], c.p[2] + 0.6 * ease(s - 3)));
    } else {
      const r = plane3(c.p), n = r.z < 0 ? r.n.clone().negate() : r.n.clone();
      list = r.near; foot = P.clone().addScaledVector(n, -abs(r.z)); dir = n.clone(); from = foot.clone().addScaledVector(new THREE.Vector3(0, 0, 1), 0.3);
      patch.position.copy(foot); patch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); patch.scale.setScalar(max(1e-3, ease(s - 3)));
    }
    point.position.copy(P); point.scale.setScalar(max(1e-3, ease(s * 2)));
    list.forEach((q, i) => { near[i].position.set(...q); near[i].visible = s > 1 + 0.35 * i; });
    patch.visible = kind === 'plane' && s > 3; edge.m.visible = kind === 'edge' && s > 3;
    u.set(from, dir, 0.4); u.g.visible = s > 3.6;
    const grow = ease((s - 4.4) * 1.5); gap.m.visible = grow > 0; gap.set(P, P.clone().lerp(foot, max(grow, 1e-3)));
    const f = frame(); if (!f) return;
    const { w, h, vh, g } = f;
    renderer.setViewport(0, BOTTOM, w, vh); camera.aspect = w / vh; camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    label(g, kind === 'edge' ? 'an edge point: its distance from the edge its 5 nearest map points fit' : 'a planar point: its distance from the plane its 5 nearest map points fit', [w / 2, 18], kind === 'edge' ? GREEN : BLUE, 'center', w - 16);
    if (s > 3.6) { const tip = at(from.clone().addScaledVector(dir, 0.5), 0, w, vh); g.font = 'italic 700 20px KaTeX_Math, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = GREEN; g.fillText('u', ...tip); }
    if (grow >= 1) { const mid = at(P.clone().add(foot).multiplyScalar(0.5), 0, w, vh); label(g, `z = ${(P.distanceTo(foot) * 100).toFixed(0)} cm`, [mid[0], mid[1] - 20], YELLOW); }
    keys(g, w, h, kind === 'edge' ? 'white: the scan point · blue: its 5 nearest map points · green: the edge' : 'white: the scan point · blue: its 5 nearest map points and their plane');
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
    const TITLE = { skew: '1 · Motion distortion: each beam leaves from its own pose, but is placed from the end', forward: '2 · Forward propagation: a pose at each IMU reading', back: '3 · Backward propagation: each point moved by the drive after it' };
    const KEY = { skew: 'white: where each beam hits · orange: placed from the end pose', forward: 'grey: the pose at each IMU reading, the last one the prior', back: 'green: each point back on its wall · lines: how far it moved' };
    label(g, TITLE[step], [w / 2, 18], { skew: ORANGE, forward: YELLOW, back: GREEN }[step], 'center', w - 24);
    keys(g, w, h, KEY[step]);
  };
}

/** Section 8's room: walls and a crate, as segments seen from above. */
const RX = 3, RY0 = -2.2, RY1 = 2.8, CRATE: [number, number, number, number] = [-0.5, -0.1, 0.5, 0.7];
const SEGS: [THREE.Vector2, THREE.Vector2][] = (() => {
  const box = (x0: number, y0: number, x1: number, y1: number) => { const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => new THREE.Vector2(x, y)); return c.map((p, i) => [p, c[(i + 1) % 4]] as [THREE.Vector2, THREE.Vector2]); };
  return [...box(-RX, RY0, RX, RY1), ...box(...CRATE)];
})();
/** How far a ray from `p` along `d` goes before it meets a wall or the crate. */
const cast = (p: THREE.Vector2, d: THREE.Vector2) => min(...SEGS.map(([a, b]) => {
  const e = b.clone().sub(a), den = d.x * e.y - d.y * e.x; if (abs(den) < 1e-9) return Infinity;
  const q = a.clone().sub(p), r = (q.x * e.y - q.y * e.x) / den, s = (q.x * d.y - q.y * d.x) / den;
  return r > 0 && s >= 0 && s <= 1 ? r : Infinity;
}));
const LAP = 10, RAYS = 120, REACH = 2.2, PHASE = [1.6, 1.2, 1.6, 2, 1.2], CYCLE = PHASE.reduce((a, b) => a + b);
/** The robot's pose at the end of scan `k`: round an ellipse about the crate, facing along it. */
const poseAt = (k: number) => { const a = 2 * PI * k / LAP - PI / 2; return { p: new THREE.Vector2(2 * cos(a), 0.3 + 1.6 * sin(a)), h: atan2(1.6 * cos(a), -2 * sin(a)) }; };
const turn = (v: THREE.Vector2, h: number) => new THREE.Vector2(v.x * cos(h) - v.y * sin(h), v.x * sin(h) + v.y * cos(h));
/** Scan `k` as seen from its end pose, in the robot's own frame, with the prior's error. */
const SCANS = Array.from({ length: LAP }, (_, k) => {
  const { p, h } = poseAt(k + 1);
  // a short reach, so each scan sees only the walls near it and the map grows as the robot goes round
  const local = Array.from({ length: RAYS }, (_, i) => { const d = new THREE.Vector2(cos(2 * PI * i / RAYS), sin(2 * PI * i / RAYS)), r = cast(p, d); return r < REACH ? turn(d, -h).multiplyScalar(r) : null; }).filter(l => l !== null);
  const err = k ? { p: new THREE.Vector2(0.4 * cos(k * 1.7), 0.4 * sin(k * 2.3)), h: 0.16 * sin(k * 1.3 + 1) } : { p: new THREE.Vector2(), h: 0 };
  return { p, h, local, prior: { p: p.clone().add(err.p), h: h + err.h } };
});
const placed = (local: THREE.Vector2, pose: { p: THREE.Vector2; h: number }) => turn(local, pose.h).add(pose.p);
export const RUN_BLOCKS = [[0], [1, 2], [3, 6], [4], [5, 6]];
const RUN_STEPS = { 1: ['forward', 'features, backward', 'KD-tree, residual', 'update', 'map, odometry'], 2: ['forward', 'points, backward', 'ikd-Tree, residual', 'update', 'insert, odometry'] };

/** Mounts the closing figure in `box`: the robot goes round a crate scan by scan while the map fills in, named as FAST-LIO (`ver` 1) or FAST-LIO2 (2); the returned function draws `t` seconds in and returns the blocks of the system at work. */
export function createRunView(box: HTMLElement, overlay: string, ver: 1 | 2 = 1) {
  const { renderer, camera, controls, frame } = view(box, overlay, 42);
  camera.position.set(0, -4.2, 9.4); controls.target.set(0, 0.3, 0);
  const scene = room(), Z = MOUNT, v3 = (p: THREE.Vector2, z = Z) => new THREE.Vector3(p.x, p.y, z);
  wall(scene, 2 * RX, 0.8, 0, RY0); wall(scene, 2 * RX, 0.8, 0, RY1); wall(scene, RY1 - RY0, 0.8, -RX, (RY0 + RY1) / 2, true); wall(scene, RY1 - RY0, 0.8, RX, (RY0 + RY1) / 2, true);
  const [cx0, cy0, cx1, cy1] = CRATE, crate = new THREE.Mesh(new THREE.BoxGeometry(cx1 - cx0, cy1 - cy0, 0.8), glass()); crate.position.set((cx0 + cx1) / 2, (cy0 + cy1) / 2, 0.4); scene.add(crate);
  const bot = amr(scene, null, 1), map = points(LAP * RAYS, BLUE, 0.09), scan = points(RAYS, ORANGE, 0.14), mat = scan.p.material as THREE.PointsMaterial;
  scene.add(map.p, scan.p);
  const ticks = Array.from({ length: 5 }, () => ball(scene, GREY, 0.06));
  const gaps = new Float32Array(6 * RAYS), lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(gaps, 3)), new THREE.LineBasicMaterial({ color: YELLOW }));
  lines.frustumCulled = false; scene.add(lines);
  const trail = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * (LAP + 1)), 3)), new THREE.LineBasicMaterial({ color: WHITE }));
  trail.frustumCulled = false; scene.add(trail);
  const C = { o: new THREE.Color(ORANGE), g: new THREE.Color(GREEN) };

  return (t: number) => {
    const k = Math.floor(t / CYCLE) % LAP, u = t % CYCLE;
    let phase = 0, f = u; while (phase < 4 && f > PHASE[phase]) f -= PHASE[phase++];
    const frac = f / PHASE[phase], S = SCANS[k], from = poseAt(k);
    // three iterations, each correcting part of what is left
    const it = min(2, Math.floor(frac * 3)), from3 = [0, 0.55, 0.85][it], to3 = [0.55, 0.85, 1][it];
    const fix = phase < 3 ? 0 : phase > 3 ? 1 : from3 + (to3 - from3) * ease(frac * 3 - it);
    const pose = phase === 0 ? { p: from.p.clone().lerp(S.prior.p, frac), h: from.h + (S.prior.h - from.h) * frac } : { p: S.prior.p.clone().lerp(S.p, fix), h: S.prior.h + (S.h - S.prior.h) * fix };
    bot.position.copy(v3(pose.p, 0)); bot.rotation.z = pose.h;
    ticks.forEach((m, i) => { m.visible = phase === 0 && i / 4 <= frac; m.position.copy(v3(from.p.clone().lerp(S.prior.p, i / 4), 0.05)); });
    let n = 0;
    for (let j = 0; j < k + (phase === 4 && frac > 0.5 ? 1 : 0); j++) for (const l of SCANS[j].local) map.pos.set([...placed(l, SCANS[j]).toArray(), Z - 0.1], 3 * n++);
    map.geo.setDrawRange(0, n); map.geo.attributes.position.needsUpdate = true;
    const shown = phase === 0 ? 0 : phase === 1 ? Math.floor(frac * S.local.length) : phase === 4 && frac > 0.5 ? 0 : S.local.length;
    let m = 0;
    S.local.forEach((l, i) => {
      if (i >= shown) return;
      const p = placed(l, pose), q = placed(l, S); scan.pos.set([p.x, p.y, Z], 3 * i);
      if (k && (phase === 2 || phase === 3) && i % 2 === 0) gaps.set([p.x, p.y, Z, q.x, q.y, Z], 6 * m++);
    });
    scan.geo.setDrawRange(0, shown); scan.geo.attributes.position.needsUpdate = true;
    lines.geometry.setDrawRange(0, 2 * m); lines.geometry.attributes.position.needsUpdate = true;
    mat.color.copy(C.o).lerp(C.g, k ? fix : 1);
    const done = k + (phase === 4 && frac > 0.5 ? 1 : 0), tp = trail.geometry.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j <= done; j++) tp.setXYZ(j, ...v3(j ? SCANS[j - 1].p : poseAt(0).p, 0.03).toArray());
    trail.geometry.setDrawRange(0, done + 1); tp.needsUpdate = true;

    const fr = frame(); if (!fr) return RUN_BLOCKS[phase];
    const { w, h, vh, g } = fr;
    camera.aspect = w / vh; camera.updateProjectionMatrix();
    renderer.setViewport(0, BOTTOM, w, vh); renderer.render(scene, camera);
    label(g, 'Scan after scan, the blocks above one after another', [w / 2, 18], WHITE, 'center', w - 24);
    let x = 14;
    RUN_STEPS[ver].forEach((text, i) => { g.font = font(13, '600'); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = i === phase ? YELLOW : '#666'; g.fillText(tr(text), x, h - 12); x += g.measureText(tr(text)).width + 18; });
    label(g, '↻ drag to turn', [w - 14, h - 12], GREY, 'right');
    return RUN_BLOCKS[phase];
  };
}
