/** The figures of lecture 4, seen from above: the crate's place as a sum of two arrows, two scans through wrong extrinsics, a path of chained moves, and a scan taken while driving. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { canvas } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE, YELLOW } from '../../lib/colors';
import { label } from '../../lib/figure';
import { robot } from '../what-is-slam/figure';
import { arrow } from '../rotations/figure';

const { cos, sin, min, PI } = Math, D = PI / 180;

/** A pose on the floor: x, y and the heading in degrees. */
export type Pose = [number, number, number];
/** The crate, in map: with the robot at (2, 1) facing 45° the LiDAR reads it as in lecture 2, 2.83 ahead and 1.41 left. */
export const CRATE: [number, number] = [3, 4];

/** The map's numbers of a point given in the frame of `pose`. */
export const place = ([x, y, h]: Pose, [u, v]: [number, number]): [number, number] => [x + u * cos(h * D) - v * sin(h * D), y + u * sin(h * D) + v * cos(h * D)];
/** The numbers in the frame of `pose` of a point given in map's: the inverse of place. */
export const read = ([x, y, h]: Pose, [px, py]: [number, number]): [number, number] => [(px - x) * cos(h * D) + (py - y) * sin(h * D), -(px - x) * sin(h * D) + (py - y) * cos(h * D)];
/** A pose followed by a move given in its own frame: T₁ ¹T₂. */
export const then = (p: Pose, [u, v, h]: Pose): Pose => [...place(p, [u, v]), p[2] + h];
/** The pose a fraction `s` of the way from `a` to `b`; on a floor the blend of lecture 3 is a blend of the headings. */
const blend = (a: Pose, b: Pose, s: number): Pose => [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1]), a[2] + s * (b[2] - a[2])];

type Room = { x0: number; x1: number; y0: number; y1: number };
/** How far a beam from (x, y) along angle `a` (radians) runs before it meets a wall of `room`. */
const range = (r: Room, x: number, y: number, a: number) => {
  const dx = cos(a), dy = sin(a);
  return min(dx > 1e-9 ? (r.x1 - x) / dx : Infinity, dx < -1e-9 ? (r.x0 - x) / dx : Infinity, dy > 1e-9 ? (r.y1 - y) / dy : Infinity, dy < -1e-9 ? (r.y0 - y) / dy : Infinity);
};

/** Step extrinsics: one room scanned from two poses by a LiDAR 0.3 m ahead of base_link. */
const HALL: Room = { x0: -3, x1: 4.2, y0: -2, y1: 2.8 }, SEEN: Pose[] = [[-1.4, -0.7, 0], [1.6, 0.9, 75]], LIDAR: [number, number] = [0.3, 0];
/** Where the far corner of the hall lands from each pose when the mount angle is `err` degrees off. */
export const corners = (err: number) => SEEN.map(p => { const real = then(p, [...LIDAR, 0]), used = then(p, [...LIDAR, err]); return place(used, read(real, [HALL.x1, HALL.y1])); });

/** Step drift: ten moves, each ahead and then a turn, in the frame of the pose before it. */
const MOVES: Pose[] = [[0.75, 0, 0], [0.75, 0, 20], [0.75, 0, 20], [0.75, 0, 10], [0.75, 0, -25], [0.75, 0, -25], [0.75, 0, 0], [0.75, 0, 20], [0.75, 0, 20], [0.75, 0, 0]];
const START: Pose = [-3.2, -1.2, 15];
/** The path from chaining the moves; move 3 (index 2) turns `err` degrees more than it should. */
export const chain = (err: number) => MOVES.reduce<Pose[]>((path, m, i) => [...path, then(path[path.length - 1], i === 2 ? [m[0], m[1], m[2] + err] : m)], [START]);

/** Step sweep: a room scanned once while the robot drives from BEGIN by DRIVE times the speed. */
const ROOM: Room = { x0: -3, x1: 3.6, y0: -2.4, y1: 2.6 }, BEGIN: Pose = [-1.2, -0.6, 0], N = 240;
export const DRIVE: Pose = [1.8, 0.7, 45];
const sweepEnd = (speed: number): Pose => [BEGIN[0] + speed * DRIVE[0], BEGIN[1] + speed * DRIVE[1], BEGIN[2] + speed * DRIVE[2]];

type Step = 'sum' | 'extrinsics' | 'drift' | 'sweep';
/** Each step looks from almost straight above at this point, from this far. */
const VIEWS: Record<Step, [number, number, number]> = { sum: [1.5, 1.9, 10.5], extrinsics: [0.6, 0.4, 11], drift: [0.2, 0.4, 10.5], sweep: [0.3, 0.1, 11] };

export function createPoseView() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none';
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.3, 60);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = controls.enablePan = false; controls.enableDamping = true;
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(3, -4, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow, { bias: -0.0005, normalBias: 0.02 });
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  scene.add(sun, new THREE.HemisphereLight(0xdfe7ee, 0x1a1c1e, 1.4));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x1d2023, roughness: 1, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
  floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(40, 40, 0x30353a, 0x272b2f); grid.rotation.x = PI / 2; grid.position.z = 0.002; scene.add(grid);

  const bodies = [0, 1].map(() => robot(scene).g);
  const big = [WHITE, ORANGE, GREEN].map(c => arrow(scene, c)), axes = [0, 1].map(() => arrow(scene, GREY, true));
  const marks = (color: string) => Array.from({ length: MOVES.length + 1 }, () => arrow(scene, color, true));
  const real = marks(GREY), est = marks(ORANGE);
  const line = (color: string, width: number, dashed = false) => { const l = new Line2(new LineGeometry(), new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, dashed, dashSize: 0.2, gapSize: 0.14 })); scene.add(l); return l; };
  const beam = line(WHITE, 2, true), walls = line(GREY, 3), path = line(GREY, 2, true), track = line(ORANGE, 3), bad = line(YELLOW, 5);
  const lines = [beam, walls, path, track, bad];
  const setLine = (l: Line2, pts: THREE.Vector3[]) => { l.visible = true; l.geometry.dispose(); l.geometry = new LineGeometry(); l.geometry.setPositions(pts.flatMap(p => [p.x, p.y, p.z])); l.computeLineDistances(); };
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), new THREE.MeshStandardMaterial({ color: 0xc09060, roughness: 0.8, transparent: true, opacity: 0.7, depthWrite: false }));
  crate.castShadow = true; scene.add(crate);
  const cloud = (color: string) => { const p = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * (N + 1)), 3)), new THREE.PointsMaterial({ color, size: 5, sizeAttenuation: false })); scene.add(p); return p; };
  const clouds = [cloud(ORANGE), cloud(GREEN), cloud(BLUE)];
  const fill = (k: number, n: number, at: (i: number) => [number, number]) => {
    const c = clouds[k], a = c.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < n; i++) a.setXYZ(i, ...at(i), 0.05 + 0.01 * k);
    a.needsUpdate = true; c.geometry.setDrawRange(0, n); c.visible = true;
  };
  const box = (r: Room) => setLine(walls, [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1], [r.x0, r.y0]].map(([a, b]) => new THREE.Vector3(a, b, 0.02)));

  let shownIn: HTMLElement | null = null, step: Step | '' = '';
  /** Shows step `s` in `holder`, with its labels on the canvas `overlay`. */
  return (holder: HTMLElement, overlay: string, s: Step, { x = 2, y = 1, theta = 45, err = 0, t = 1, speed = 1 } = {}) => {
    const w = holder.clientWidth, h = holder.clientHeight;
    if (shownIn !== holder || s !== step) {
      if (shownIn !== holder) { holder.prepend(renderer.domElement); shownIn = holder; }
      step = s;
      const [ax, ay, dist] = VIEWS[s];
      controls.target.set(ax, ay, 0);
      camera.position.set(ax, ay - dist * cos(78 * D), dist * sin(78 * D));
    }
    // panels differ in height, so a new width alone would miss a new height and stretch the picture
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    for (const a of [...big, ...axes, ...real, ...est]) a.g.visible = false;
    for (const o of [...lines, ...clouds, crate, ...bodies]) o.visible = false;
    const keys: [string, string, string][] = [], tags: [string, THREE.Vector3, string][] = [];
    const v3 = (p: [number, number] | Pose, z = 0.05) => new THREE.Vector3(p[0], p[1], z), dirOf = (deg: number) => new THREE.Vector3(cos(deg * D), sin(deg * D), 0);
    const f1 = (n: number) => n.toFixed(1).replace('-', '−');
    const putRobot = (k: number, p: Pose, scale: number) => { const b = bodies[k]; b.visible = true; b.position.set(p[0], p[1], 0); b.rotation.set(0, 0, p[2] * D); b.scale.setScalar(scale); };
    const pointTo = (a: { set: (at: THREE.Vector3, dir: THREE.Vector3, len: number) => void }, from: THREE.Vector3, to: THREE.Vector3) => { const d = to.clone().sub(from); if (d.length() > 0.3) a.set(from, d, d.length()); };
    /** A label beside the middle of the segment from `a` to `b`, on its left. */
    const beside = (text: string, a: THREE.Vector3, b: THREE.Vector3, c: string, off = 0.45) => { const d = b.clone().sub(a).normalize(); tags.push([text, a.clone().lerp(b, 0.5).add(new THREE.Vector3(-d.y, d.x, 0).multiplyScalar(off)), c]); };
    let title = '';

    if (s === 'sum') {
      // t carries the origin to the robot, the turned reading carries the robot to the crate; their sum, the crate's map numbers, does not depend on the pose
      const pose: Pose = [x, y, theta], O = new THREE.Vector3(0, 0, 0.06), B = v3(pose, 0.07), C = v3(CRATE, 0.08);
      putRobot(0, pose, 0.9);
      crate.visible = true; crate.position.set(...CRATE, 0.225);
      axes[0].set(new THREE.Vector3(0, 0, 0.03), new THREE.Vector3(1, 0, 0), 5.2); axes[1].set(new THREE.Vector3(0, 0, 0.03), new THREE.Vector3(0, 1, 0), 4.7);
      pointTo(big[0], O, B); pointTo(big[1], B, C); pointTo(big[2], O, C);
      beside(`t = (${f1(x)}, ${f1(y)})`, O, B, WHITE, -0.4); beside(`R ᵇp = (${f1(CRATE[0] - x)}, ${f1(CRATE[1] - y)})`, B, C, ORANGE, -0.5); beside('ᵐp = (3.0, 4.0)', O, C, GREEN, 0.55);
      tags.push(['map x', new THREE.Vector3(5.6, 0, 0), GREY], ['map y', new THREE.Vector3(-0.55, 4.6, 0), GREY]);
      keys.push(['→', 't: from the map’s origin to the robot', WHITE], ['→', 'R ᵇp: the LiDAR’s reading, turned into map’s directions', ORANGE], ['→', 'ᵐp = R ᵇp + t: the crate on the map', GREEN]);
      title = 'Where the crate is: first t, then the turned reading';
    } else if (s === 'extrinsics') {
      // each scan is the true one, placed through a mount angle that is `err` off; turned about two different poses, the same walls land in two places
      box(HALL);
      SEEN.forEach((p, k) => {
        const realL = then(p, [...LIDAR, 0]), usedL = then(p, [...LIDAR, err]);
        putRobot(k, p, 0.9);
        fill(k === 0 ? 0 : 2, N, i => { const a = realL[2] * D + (i / N) * 2 * PI, r = range(HALL, realL[0], realL[1], a); return place(usedL, [r * cos((i / N) * 2 * PI), r * sin((i / N) * 2 * PI)]); });
        tags.push([`pose ${k + 1}`, v3(p).add(dirOf(p[2] - 110).multiplyScalar(0.75)), k === 0 ? ORANGE : BLUE]);
      });
      keys.push(['●', 'the scan from pose 1', ORANGE], ['●', 'the scan from pose 2', BLUE], ['—', 'the real walls', GREY]);
      title = 'Two scans of one room, put on the map through the extrinsics';
    } else if (s === 'drift') {
      // every pose is the one before it times a move, so a wrong turn in move 3 swings all the poses after it round pose 3
      const truth = chain(0), guess = chain(err);
      setLine(path, truth.map(p => v3(p, 0.03))); setLine(track, guess.map(p => v3(p, 0.04))); setLine(bad, [v3(guess[2], 0.06), v3(guess[3], 0.06)]);
      truth.forEach((p, i) => real[i].set(v3(p, 0.05), dirOf(p[2]), 0.5));
      guess.forEach((p, i) => est[i].set(v3(p, 0.07), dirOf(p[2]), 0.5));
      putRobot(0, START, 0.6);
      tags.push(['start', v3(START).add(new THREE.Vector3(-0.1, -0.65, 0)), GREY], ['move 3', v3(guess[2]).lerp(v3(guess[3]), 0.5).add(new THREE.Vector3(0.1, -0.5, 0)), YELLOW]);
      tags.push(['pose 10', v3(truth[10]).add(new THREE.Vector3(0.3, 0.45, 0)), GREY]);
      if (Math.abs(err) > 1) tags.push(['pose 10, chained', v3(guess[10]).add(new THREE.Vector3(0.3, -0.45, 0)), ORANGE]);
      keys.push(['→', 'the poses chained from the moves', ORANGE], ['→', 'where the robot really was', GREY], ['—', 'move 3, with its turn off', YELLOW]);
      title = 'Ten moves chained: one wrong turn swings every pose after it';
    } else {
      // each point is measured from the pose at its own moment; placed from the pose at the start, the room bends
      const end = sweepEnd(speed), now = blend(BEGIN, end, t), k1 = Math.round(t * N) + 1;
      const at = (i: number) => { const p = blend(BEGIN, end, i / N), a = p[2] * D + (i / N) * 2 * PI, r = range(ROOM, p[0], p[1], a); return { p, local: [r * cos((i / N) * 2 * PI), r * sin((i / N) * 2 * PI)] as [number, number] }; };
      fill(0, k1, i => { const { local } = at(i); return place(BEGIN, local); });
      fill(1, k1, i => { const { p, local } = at(i); return place(p, local); });
      box(ROOM);
      if (speed > 0.02) setLine(path, [v3(BEGIN, 0.03), v3(end, 0.03)]);
      putRobot(0, now, 0.75);
      const a = now[2] * D + t * 2 * PI, r = range(ROOM, now[0], now[1], a);
      if (t < 1) setLine(beam, [v3(now, 0.3), new THREE.Vector3(now[0] + r * cos(a), now[1] + r * sin(a), 0.06)]);
      tags.push(['start', v3(BEGIN).add(new THREE.Vector3(-0.2, -0.75, 0)), GREY]);
      if (speed > 0.15) tags.push(['end', v3(end).add(new THREE.Vector3(0.2, 0.8, 0)), GREY]);
      keys.push(['●', 'each point placed from the pose at the start of the scan', ORANGE], ['●', 'each point placed from the pose at its own moment', GREEN]);
      title = 'One scan, taken while the robot drives';
    }

    const top = 36, bottom = keys.length * 20 + 22, vh = h - top - bottom;
    renderer.setViewport(0, bottom, w, vh); camera.aspect = w / vh; camera.updateProjectionMatrix();
    for (const l of lines) l.material.resolution.set(w, vh);
    controls.update(); renderer.render(scene, camera);
    const { g } = canvas(overlay);
    label(g, title, [w / 2, 18], WHITE);
    for (const [text, at, c] of tags) { const q = at.clone().project(camera); label(g, text, [(q.x + 1) * w / 2, top + (1 - q.y) * vh / 2], c); }
    keys.forEach(([mark, text, c], i) => label(g, `${mark} ${text}`, [14, h - 14 - (keys.length - 1 - i) * 20], c, 'left'));
    label(g, '↻ drag to turn', [w - 14, h - 14], GREY, 'right');
  };
}
