/** The 3D figures of lectures 2 and 3: the robot and its axes, turned on the floor and in the air. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { canvas } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE } from '../../lib/colors';
import { label } from '../../lib/figure';
import { robot } from '../what-is-slam/figure';

const { cos, sin, acos, min, max, PI } = Math, D = PI / 180, H = 2.2, LONG = 1.9, SIZE = 1.8, FLOOR = 0.2 * SIZE;
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), AXES = [X, Y, Z], COLORS = [ORANGE, GREEN, BLUE];

/** Yaw about z, then pitch about the new y, then roll about the newest x: R = Rz(yaw) Ry(pitch) Rx(roll). */
export const euler = (yaw: number, pitch: number, roll: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(roll * D, pitch * D, yaw * D, 'ZYX'));
export const exp = (axis: THREE.Vector3, angle: number) => new THREE.Matrix4().makeRotationAxis(axis.clone().normalize(), angle);
/** The axis tilted from straight up towards +x by `tilt` degrees, then a little towards +y so it is not in a plane of the grid. */
export const tilted = (tilt: number) => new THREE.Vector3(sin(tilt * D) * 0.9, sin(tilt * D) * 0.44, cos(tilt * D)).normalize();
export const END = exp(new THREE.Vector3(0.3, -0.5, 1), 150 * D);
/** On the floor steps, where the crate is from the robot, in the map's directions: 3 along map x, 2 along map y. */
export const CRATE: [number, number] = [3, 2];
/** The two robots of step `order`: one turns about x and then z, the other about z and then x. */
export const ordered = (first: number, second: number, zFirst: boolean) => zFirst ? new THREE.Matrix4().makeRotationX(second * D).multiply(new THREE.Matrix4().makeRotationZ(first * D)) : new THREE.Matrix4().makeRotationZ(second * D).multiply(new THREE.Matrix4().makeRotationX(first * D));
export const average = (t: number) => { const m = new THREE.Matrix4(), I = new THREE.Matrix4(); m.elements.forEach((_, i) => { m.elements[i] = (1 - t) * I.elements[i] + t * END.elements[i]; }); return m; };

/** An arrow along `dir` from `at`, `len` long; made of a shaft and a cone so it can be thick. */
function arrow(scene: THREE.Scene, color: string, thin = false) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: color, emissiveIntensity: 0.35, transparent: thin, opacity: thin ? 0.55 : 1 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(thin ? 0.02 : 0.035, thin ? 0.02 : 0.035, 1, 12), m), head = new THREE.Mesh(new THREE.ConeGeometry(thin ? 0.06 : 0.09, 0.22, 20), m);
  g.add(shaft, head); scene.add(g);
  const set = (at: THREE.Vector3, dir: THREE.Vector3, len: number) => {
    g.visible = true; g.position.copy(at);
    g.quaternion.setFromUnitVectors(Y, dir.clone().normalize());
    shaft.scale.y = max(0.01, len - 0.2); shaft.position.y = (len - 0.2) / 2; head.position.y = len - 0.11;
  };
  return { g, set };
}

export type Step = 'heading' | 'matrix2' | 'order' | 'euler' | 'matrix3' | 'average' | 'circle' | 'vector' | 'plus' | 'quat';
/** Where each step looks from: azimuth from +x and elevation in degrees, and distance. */
const VIEWS: Partial<Record<Step, [number, number, number]>> = { heading: [-90, 75, 8.2], matrix2: [-90, 80, 10.5], circle: [-90, 70, 9.5], order: [-70, 28, 12.5] };

export function createRotationView() {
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
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun, new THREE.HemisphereLight(0xdfe7ee, 0x1a1c1e, 1.4));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x1d2023, roughness: 1, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
  floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(40, 40, 0x30353a, 0x272b2f); grid.rotation.x = PI / 2; grid.position.z = 0.002; scene.add(grid);

  const bodies = [0, 1].map(() => { const b = new THREE.Group(), bot = robot(scene); bot.g.position.set(0, 0, -0.2); b.add(bot.g); b.scale.setScalar(SIZE); scene.add(b); return b; });
  const own = [0, 1].map(() => COLORS.map(c => arrow(scene, c))), world = AXES.map(() => arrow(scene, GREY, true)), thin = COLORS.map(c => arrow(scene, c, true)), spin = arrow(scene, WHITE);
  const ring = (color: string, r: number) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 10, 96), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, roughness: 0.6 }));
    scene.add(m); return m;
  };
  const rings = [ring(ORANGE, 1.55), ring(GREEN, 1.85), ring(BLUE, 2.15)], circle = ring(GREY, LONG);
  const line = (color: string, width: number, dashed = false) => { const l = new Line2(new LineGeometry(), new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, dashed, dashSize: 0.2, gapSize: 0.14 })); scene.add(l); return l; };
  const trail = line(ORANGE, 3), ray = line(WHITE, 2, true), tangent = line(WHITE, 2, true), onMap = line(GREY, 2, true), ahead = line(ORANGE, 4, true), aside = line(GREEN, 4, true);
  const setLine = (l: Line2, pts: THREE.Vector3[]) => { l.visible = true; l.geometry.dispose(); l.geometry = new LineGeometry(); l.geometry.setPositions(pts.flatMap(p => [p.x, p.y, p.z])); l.computeLineDistances(); };
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: 0x7d6343, roughness: 0.85 }));
  crate.castShadow = true; scene.add(crate);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), new THREE.MeshStandardMaterial({ color: WHITE, emissive: WHITE, emissiveIntensity: 0.5 }));
  scene.add(dot);

  let shownIn: HTMLElement | null = null, step: Step | '' = '';
  /** Shows `s` in `box`, with its labels on the canvas `overlay`. Returns the rotation of the first robot. */
  return (box: HTMLElement, overlay: string, s: Step, { yaw = 0, pitch = 0, roll = 0, angle = 0, tilt = 35, t = 0, mirror = false } = {}) => {
    const w = box.clientWidth, h = box.clientHeight, flat = s === 'heading' || s === 'matrix2' || s === 'circle', C = s === 'circle' ? new THREE.Vector3(0, 0, FLOOR) : flat ? new THREE.Vector3(0, 0, 0.2 * 0.9) : new THREE.Vector3(0, 0, H);
    if (shownIn !== box || s !== step) {
      if (shownIn !== box) { box.prepend(renderer.domElement); shownIn = box; }
      step = s;
      const [az, el, dist] = VIEWS[s] ?? [-58, 20, 8.5], at = s === 'matrix2' ? new THREE.Vector3(1.3, -0.4, C.z) : s === 'heading' ? new THREE.Vector3(1.3, 1.1, C.z) : new THREE.Vector3(0, 0, C.z);
      controls.target.copy(at);
      camera.position.set(at.x + dist * cos(el * D) * cos(az * D), at.y + dist * cos(el * D) * sin(az * D), at.z + dist * sin(el * D));
    }
    // panels differ in height, so a new width alone would miss a new height and stretch the picture
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    for (const a of [...own.flat(), ...world, ...thin, spin]) a.g.visible = false;
    for (const o of [...rings, circle, trail, ray, tangent, onMap, ahead, aside, crate, dot, bodies[1]]) o.visible = false;
    // on the floor of steps heading and matrix2 the robot is drawn small, so it does not cover the 3 m to the crate
    const small = s === 'heading' || s === 'matrix2', len = small ? 0.7 : LONG;
    bodies[0].visible = true; bodies[0].position.copy(C); bodies[0].scale.setScalar(small ? 0.9 : SIZE);
    const keys: [string, string, string][] = [], tags: [string, THREE.Vector3, string][] = [], axes: [THREE.Matrix4, THREE.Vector3, number][] = [];
    let title = '', R = new THREE.Matrix4(), shown: THREE.Matrix4 | null = null;
    const arc = (axis: THREE.Vector3, from: number, to: number, at: THREE.Vector3, r = LONG) => setLine(trail, Array.from({ length: 65 }, (_, k) => X.clone().applyMatrix4(exp(axis, (from + (k / 64) * (to - from)) * D)).multiplyScalar(r).add(at)));

    if (s === 'heading' || s === 'matrix2') {
      // only the turn. In step matrix2, t turns the robot from 0 to θ, carrying the reading ᵇp with it: at t = 0 the numbers are read in map's axes, at t = 1 they land on the crate as ᵐp
      const turned = s === 'matrix2' ? angle * t : angle, crateAt = new THREE.Vector3(...CRATE, 0).add(C), full = exp(Z, angle * D);
      R = exp(Z, turned * D);
      const lift = new THREE.Vector3(0, 0, 0.02), fwd = X.clone().applyMatrix4(R), left = Y.clone().applyMatrix4(R);
      const reach = crateAt.clone().sub(C), along = reach.dot(X.clone().applyMatrix4(full)), side = reach.dot(Y.clone().applyMatrix4(full));
      const corner = C.clone().addScaledVector(fwd, along), point = corner.clone().addScaledVector(left, side);
      crate.visible = true; crate.position.set(crateAt.x, crateAt.y, 0.25);
      setLine(ahead, [C, corner].map(p => p.clone().add(lift))); setLine(aside, [corner, point].map(p => p.clone().add(lift)));
      world[0].set(C, X, 3.6); world[1].set(C, Y, 2.8);
      if (Math.abs(turned) > 1) { arc(Z, 0, turned, C, 0.75); tags.push(['θ', X.clone().applyMatrix4(exp(Z, (turned / 2) * D)).multiplyScalar(1).add(C), ORANGE]); }
      tags.push(['map x', X.clone().multiplyScalar(4).add(C), GREY], ['map y', Y.clone().multiplyScalar(3.1).add(C), GREY]);
      tags.push([`${Math.abs(along).toFixed(1)} m ${along < 0 ? 'behind' : 'ahead'}`, C.clone().lerp(corner, 0.75).addScaledVector(left, 0.55), ORANGE], [`${Math.abs(side).toFixed(1)} m ${side < 0 ? 'right' : 'left'}`, corner.clone().lerp(point, 0.5).addScaledVector(fwd, 0.4), GREEN]);
      if (s === 'matrix2') {
        dot.visible = true; dot.position.set(point.x, point.y, 0.3);
        const p = point.clone().sub(C), name = t < 0.01 ? `ᵇp = (${along.toFixed(1)}, ${side.toFixed(1)}), drawn on map's axes` : t > 0.99 ? `ᵐp = (${p.x.toFixed(1)}, ${p.y.toFixed(1)})` : 'turning by θ…';
        tags.push([name, point.clone().add(new THREE.Vector3(0, -0.55, 0)), WHITE]);
      }
      axes.push([s === 'heading' ? R.clone().multiply(new THREE.Matrix4().makeScale(1, -1, 1)) : R, C, 2]);
      title = s === 'heading' ? 'The LiDAR reads ahead and right; the map wants x and y' : 'Turn ᵇp by θ, and it becomes ᵐp';
      keys.push(['→', s === 'heading' ? 'the robot’s ahead and right turn with θ; map x and y stay put' : 'base_link’s x and y, turning from map’s axes to θ', WHITE], ['- -', 'what the LiDAR reads', ORANGE]);
      if (s === 'matrix2') keys.push(['●', 'the point: ᵇp before the turn, ᵐp after', WHITE]);
    } else if (s === 'order') {
      // the same two turns in the opposite order, side by side
      const first = 90 * min(1, t), second = 90 * max(0, min(1, t - 1));
      bodies[1].visible = true;
      [[-2.2, false], [2.2, true]].forEach(([x, zFirst], i) => {
        const at = new THREE.Vector3(x as number, 0, H), M = ordered(first, second, zFirst as boolean);
        bodies[i].position.copy(at); bodies[i].quaternion.setFromRotationMatrix(M);
        axes.push([M, at, 3]);
        tags.push([zFirst ? 'z, then x' : 'x, then z', at.clone().add(new THREE.Vector3(0, 0, 2.5)), WHITE]);
        if (i === 0) R = M;
      });
      title = t < 1 ? 'First turn: 90° about x on the left, about z on the right' : 'Second turn: the other axis, 90° each';
      keys.push(['→', 'x forward, y left, z up', WHITE]);
    } else if (s === 'euler' || s === 'matrix3') {
      R = euler(yaw, pitch, roll);
      // a mirror keeps lengths and right angles but flips y, which no turn can do; the robot is symmetric left to right, so only the arrow shows it
      shown = mirror ? R.clone().multiply(new THREE.Matrix4().makeScale(1, -1, 1)) : R;
      axes.push([shown, C, 3]);
      if (s === 'euler') {
        // roll turns about the robot's x, pitch about y once yawed, yaw about the world's z
        const normals = [X.clone().applyMatrix4(R), Y.clone().applyMatrix4(euler(yaw, 0, 0)), Z];
        rings.forEach((r, i) => { r.visible = true; r.position.copy(C); r.quaternion.setFromUnitVectors(Z, normals[i]); });
        title = 'Each Euler angle turns about its own ring';
        keys.push(['○', 'roll ring, about the robot’s x', ORANGE], ['○', 'pitch ring, about y after the yaw', GREEN], ['○', 'yaw ring, about the world’s z', BLUE]);
      } else {
        AXES.forEach((a, i) => world[i].set(C, a, LONG));
        title = 'The three columns of R are where the robot’s axes point';
        keys.push(['→', mirror ? 'mirrored: y now points right' : 'x forward, y left, z up: the columns of R', WHITE], ['→', 'the world’s axes', GREY]);
      }
    } else if (s === 'average') {
      bodies[0].visible = false;
      const M = average(t);
      AXES.forEach((a, i) => { const c = a.clone().applyMatrix4(M); own[0][i].set(C, c, c.length() * LONG); world[i].set(C, a, LONG); thin[i].set(C, a.clone().applyMatrix4(END), LONG); });
      title = 'The average of two rotation matrices';
      keys.push(['→', '(1−t)R₁ + tR₂: shrinks and leans', WHITE], ['→', 'R₁, grey, and R₂, thin', GREY]);
    } else if (s === 'circle') {
      // tau is a step along the line touching the circle: straight, it leaves the circle; wrapped, it turns the robot
      const tau = angle * D, start = 30 * D, tip = new THREE.Vector3(cos(start), sin(start), 0), along = new THREE.Vector3(-sin(start), cos(start), 0);
      R = exp(Z, start + tau);
      circle.visible = true; circle.position.copy(C).setZ(C.z - 0.06); circle.quaternion.identity();
      setLine(tangent, [tip.clone().addScaledVector(along, -1.6).multiplyScalar(LONG).add(C), tip.clone().addScaledVector(along, 1.6).multiplyScalar(LONG).add(C)]);
      const straight = tip.clone().addScaledVector(along, tau);
      world[0].set(C, straight, straight.length() * LONG);
      if (Math.abs(angle) > 1) arc(Z, 30, 30 + angle, C);
      axes.push([R, C, 1]);
      tags.push(['straight', straight.clone().normalize().multiplyScalar(straight.length() * LONG + 0.4).add(C), GREY]);
      title = 'A step along the line, then wrapped onto the circle';
      keys.push(['→', 'wrapped onto the circle: Exp, a real turn', ORANGE], ['→', 'straight along the line: off the circle', GREY], ['- -', 'the line that touches the circle', WHITE]);
    } else if (s === 'vector' || s === 'quat') {
      const axis = tilted(tilt);
      R = exp(axis, angle * D);
      spin.set(C, axis, 2.6);
      if (angle > 1) arc(axis, 0, min(angle, 360), C);
      axes.push([R, C, 3]);
      title = s === 'vector' ? 'One turn about one axis: the rotation vector θu' : 'The same turn, kept as a quaternion';
      tags.push(['u', axis.clone().multiplyScalar(2.85).add(C), WHITE]);
      keys.push(['→', 'the axis u', WHITE], ['—', 'path of the x axis', ORANGE]);
    } else {
      R = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromRotationMatrix(END), t));
      axes.push([R, C, 3]);
      const M = average(t);
      AXES.forEach((a, i) => { const c = a.clone().applyMatrix4(M); thin[i].set(C, c, c.length() * LONG); });
      title = 'From R₁ to R₂: along Exp, or by averaging';
      keys.push(['→', 'R₁ ⊕ t(R₂ ⊖ R₁): stays a rotation', WHITE], ['→', '(1−t)R₁ + tR₂, thin: shrinks and leans', GREY]);
    }
    bodies[0].quaternion.setFromRotationMatrix(R);
    if (s === 'average') axes.length = 0;
    axes.forEach(([M, at, n], k) => AXES.slice(0, n).forEach((a, i) => {
      const d = a.clone().applyMatrix4(M); own[k][i].set(at, d, len);
      if (s !== 'order') tags.push([(s === 'heading' ? ['ahead', 'right'] : s === 'matrix2' ? ['ahead', 'left'] : ['x', 'y', 'z'])[i], d.multiplyScalar(len + 0.35).add(at), COLORS[i]]);
    }));
    if (s === 'average') AXES.forEach((a, i) => tags.push([['x', 'y', 'z'][i], a.clone().applyMatrix4(average(t)).multiplyScalar(LONG + 0.25).add(C), COLORS[i]]));

    const top = 36, bottom = keys.length * 20 + 22, vh = h - top - bottom;
    renderer.setViewport(0, bottom, w, vh); camera.aspect = w / vh; camera.updateProjectionMatrix();
    for (const l of [trail, ray, tangent, onMap, ahead, aside]) l.material.resolution.set(w, vh);
    controls.update(); renderer.render(scene, camera);
    const { g } = canvas(overlay);
    label(g, title, [w / 2, 18], WHITE);
    for (const [text, at, c] of tags) {
      const q = at.clone().project(camera), p: [number, number] = [(q.x + 1) * w / 2, top + (1 - q.y) * vh / 2];
      if (text.length > 1) { label(g, text, p, c); continue; }
      g.font = 'italic 700 20px KaTeX_Math, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c;
      g.fillText(text, ...p);
    }
    keys.forEach(([mark, text, c], i) => label(g, `${mark} ${text}`, [14, h - 14 - (keys.length - 1 - i) * 20], c, 'left'));
    label(g, '↻ drag to turn', [w - 14, h - 14], GREY, 'right');
    return shown ?? R;
  };
}

export const apart = (a: THREE.Vector3, b: THREE.Vector3) => acos(min(1, Math.abs(a.dot(b)) / (a.length() * b.length()))) / D;
