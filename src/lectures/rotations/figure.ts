/** The 3D figures of lectures 2 and 3: the robot and its axes, turned on the floor and in the air. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { canvas } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE, YELLOW } from '../../lib/colors';
import { label } from '../../lib/figure';
import { robot } from '../what-is-slam/figure';

const { cos, sin, acos, min, max, PI } = Math, D = PI / 180, H = 2.2, LONG = 1.9, SIZE = 1.8, FLOOR = 0.2 * SIZE;
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), AXES = [X, Y, Z], COLORS = [ORANGE, GREEN, BLUE];

/** Yaw about z, then pitch about the new y, then roll about the newest x: R = Rz(yaw) Ry(pitch) Rx(roll). */
export const euler = (yaw: number, pitch: number, roll: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(roll * D, pitch * D, yaw * D, 'ZYX'));
export const exp = (axis: THREE.Vector3, angle: number) => new THREE.Matrix4().makeRotationAxis(axis.clone().normalize(), angle);
/** The axis tilted from straight up towards +x by `tilt` degrees, then a little towards +y so it is not in a plane of the grid. */
export const tilted = (tilt: number) => new THREE.Vector3(sin(tilt * D) * 0.9, sin(tilt * D) * 0.44, cos(tilt * D)).normalize();
/** The crate of the floor steps, in map: at θ = 45° it is (2.83, 1.41) in base_link, so it is in the first quarter of both. */
export const P: [number, number] = [1, 3];
export const END = exp(new THREE.Vector3(0.3, -0.5, 1), 150 * D);
/** The two robots of step `order`: one turns about x and then z, the other about z and then x. */
export const ordered = (first: number, second: number, zFirst: boolean) => zFirst ? new THREE.Matrix4().makeRotationX(second * D).multiply(new THREE.Matrix4().makeRotationZ(first * D)) : new THREE.Matrix4().makeRotationZ(second * D).multiply(new THREE.Matrix4().makeRotationX(first * D));
export const average = (t: number) => { const m = new THREE.Matrix4(), I = new THREE.Matrix4(); m.elements.forEach((_, i) => { m.elements[i] = (1 - t) * I.elements[i] + t * END.elements[i]; }); return m; };

/** An arrow along `dir` from `at`, `len` long; made of a shaft and a cone so it can be thick. */
export function arrow(scene: THREE.Scene, color: string, thin = false) {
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

export type Step = 'grids' | 'walk' | 'order' | 'euler' | 'matrix3' | 'average' | 'circle' | 'vector' | 'gyro' | 'plus' | 'quat';
/** Step gyro: what the gyroscope reads at each of its readings, about the robot's own axes; first it turns left, then tips its nose up. */
export const READINGS = 24, TURN = 7.5;
export const reading = (i: number) => (i < READINGS / 2 ? Z.clone() : Y.clone().negate());
/** The rotation after the first `n` readings, each applied as R Exp(ωΔt). */
export const gyro = (n: number) => { const R = new THREE.Matrix4(); for (let i = 0; i < n; i++) R.multiply(exp(reading(i), TURN * D)); return R; };
/** Step quat: q₂ turns QTURN° about z from q₁ = 1; slerp to q₂ turns that way, to −q₂, the same pose, 360° − QTURN the other way. */
export const QTURN = 120;
/** Where each step looks from: azimuth from +x and elevation in degrees, and distance. */
const VIEWS: Partial<Record<Step, [number, number, number]>> = { grids: [-90, 62, 9.2], walk: [-90, 62, 9.2], circle: [-90, 70, 9.5], order: [-70, 28, 12.5], quat: [-90, 42, 12], gyro: [-58, 16, 11.5] };
/** The floor steps look at the middle of the robot and the crate, not at the robot. */
const AT: Partial<Record<Step, [number, number]>> = { grids: [1.2, 1.4], walk: [1.2, 1.4] };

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
  const own = [0, 1].map(() => COLORS.map(c => arrow(scene, c))), world = AXES.map(() => arrow(scene, GREY, true)), thin = COLORS.map(c => arrow(scene, c, true)), thin2 = COLORS.map(c => arrow(scene, c, true)), spin = arrow(scene, WHITE);
  const ring = (color: string, r: number) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 10, 96), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, roughness: 0.6 }));
    scene.add(m); return m;
  };
  const rings = [ring(ORANGE, 1.55), ring(GREEN, 1.85), ring(BLUE, 2.15)], circle = ring(GREY, LONG);
  const line = (color: string, width: number, dashed = false) => { const l = new Line2(new LineGeometry(), new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, dashed, dashSize: 0.2, gapSize: 0.14 })); scene.add(l); return l; };
  const trail = line(ORANGE, 3), trail2 = line(ORANGE, 3), ray = line(WHITE, 2, true), tangent = line(WHITE, 2, true), legX = line(ORANGE, 4), legY = line(GREEN, 4), turn = line(YELLOW, 3), dropX = line(ORANGE, 2, true), dropY = line(GREEN, 2, true);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), new THREE.MeshStandardMaterial({ color: 0xc09060, roughness: 0.8, transparent: true, opacity: 0.7, depthWrite: false }));
  crate.castShadow = true; scene.add(crate);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), new THREE.MeshStandardMaterial({ color: WHITE, emissive: WHITE, emissiveIntensity: 0.5 }));
  scene.add(dot);
  const ticks = Array.from({ length: READINGS + 1 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), new THREE.MeshStandardMaterial({ color: ORANGE, emissive: ORANGE, emissiveIntensity: 0.5 })); scene.add(m); return m; });
  const cells = Array.from({ length: 13 }, (_, k) => k - 6).flatMap(k => [-7, k, 0, 7, k, 0, k, -7, 0, k, 7, 0]);
  const flatGrid = (color: number, opacity: number, z: number) => { const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(cells, 3)), new THREE.LineBasicMaterial({ color, transparent: true, opacity })); l.position.z = z; scene.add(l); return l; };
  const mapGrid = flatGrid(0xb0b4b8, 0.3, 0.004), baseGrid = flatGrid(0x78aaff, 0.4, 0.008);
  const setLine = (l: Line2, pts: THREE.Vector3[]) => { l.visible = true; l.geometry.dispose(); l.geometry = new LineGeometry(); l.geometry.setPositions(pts.flatMap(p => [p.x, p.y, p.z])); l.computeLineDistances(); };

  let shownIn: HTMLElement | null = null, step: Step | '' = '';
  /** Shows `s` in `box`, with its labels on the canvas `overlay`. Returns the rotation of the first robot. */
  return (box: HTMLElement, overlay: string, s: Step, { yaw = 0, pitch = 0, roll = 0, angle = 0, tilt = 35, t = 0, mirror = false } = {}) => {
    const w = box.clientWidth, h = box.clientHeight, floorStep = s === 'grids' || s === 'walk', C = new THREE.Vector3(0, 0, s === 'circle' ? FLOOR : floorStep ? 0.18 : H);
    if (shownIn !== box || s !== step) {
      if (shownIn !== box) { box.prepend(renderer.domElement); shownIn = box; }
      step = s;
      const [az, el, dist] = VIEWS[s] ?? [-58, 20, 8.5], [ax, ay] = AT[s] ?? [0, 0], at = new THREE.Vector3(ax, ay, C.z);
      controls.target.copy(at);
      camera.position.set(at.x + dist * cos(el * D) * cos(az * D), at.y + dist * cos(el * D) * sin(az * D), at.z + dist * sin(el * D));
    }
    // panels differ in height, so a new width alone would miss a new height and stretch the picture
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    for (const a of [...own.flat(), ...world, ...thin, ...thin2, spin]) a.g.visible = false;
    for (const o of [...rings, circle, trail, trail2, ray, tangent, legX, legY, turn, dropX, dropY, crate, dot, ...ticks, mapGrid, baseGrid, bodies[1]]) o.visible = false;
    // on the floor the robot is drawn small, so it does not cover the grids between it and the crate, and smaller still in walk, where the one-metre arrows start under it
    bodies[0].visible = true; bodies[0].position.copy(C); bodies[0].scale.setScalar(s === 'walk' ? 0.5 : floorStep ? 0.9 : SIZE);
    const keys: [string, string, string][] = [], tags: [string, THREE.Vector3, string][] = [], axes: [THREE.Matrix4, THREE.Vector3, number][] = [];
    let title = '', R = new THREE.Matrix4(), shown: THREE.Matrix4 | null = null;
    const arc = (axis: THREE.Vector3, from: number, to: number, at: THREE.Vector3, r = LONG, l = trail) => setLine(l, Array.from({ length: 65 }, (_, k) => X.clone().applyMatrix4(exp(axis, (from + (k / 64) * (to - from)) * D)).multiplyScalar(r).add(at)));

    if (floorStep) {
      // the crate read in map's grid and in base_link's, turned by θ; nothing turns while t walks ᵇp, first along base_link x and then along y, so the map numbers of the dot add up to ᵐp
      const turned = angle * D;
      R = exp(Z, turned);
      const bx = X.clone().applyMatrix4(R), by = Y.clone().applyMatrix4(R), u = P[0] * cos(turned) + P[1] * sin(turned), v = -P[0] * sin(turned) + P[1] * cos(turned);
      const [a, b] = s === 'walk' ? [u * min(1, 2 * t), v * max(0, 2 * t - 1)] : [u, v];
      const O = new THREE.Vector3(0, 0, 0.03), corner = O.clone().addScaledVector(bx, a), point = corner.clone().addScaledVector(by, b), crateAt = new THREE.Vector3(P[0], P[1], 0);
      mapGrid.visible = baseGrid.visible = true; baseGrid.rotation.z = turned;
      crate.visible = true; crate.position.set(P[0], P[1], 0.225);
      // grids only states the problem: the LiDAR's beam to the crate, and its two readings; the walk along base_link's arrows is left to step walk
      if (s === 'walk') { dot.visible = true; dot.position.copy(point).setZ(0.1); setLine(legX, [O, corner]); setLine(legY, [corner, point]); }
      else setLine(ray, [new THREE.Vector3(0, 0, 0.54), new THREE.Vector3(P[0], P[1], 0.225)]);
      if (Math.abs(turned) > D) { setLine(turn, Array.from({ length: 33 }, (_, k) => new THREE.Vector3(cos(turned * k / 32), sin(turned * k / 32), 0).multiplyScalar(0.95).add(O))); tags.push(['θ', new THREE.Vector3(cos(turned / 2), sin(turned / 2), 0).multiplyScalar(1.25).add(O), YELLOW]); }
      world[0].set(C, X, 3.6); world[1].set(C, Y, 3.7);
      // in step walk the arrows are one metre, so where their tips meet the map axes are their map numbers, cos θ and sin θ
      const arm = s === 'walk' ? 1 : 1.6, tipAt = (d: THREE.Vector3, k: number) => d.clone().multiplyScalar(k).setZ(O.z);
      own[0][0].set(C, bx, arm); own[0][1].set(C, by, arm);
      if (s === 'walk') ([[dropX, bx], [dropY, by]] as const).forEach(([l, d]) => setLine(l, [new THREE.Vector3(d.x, 0, O.z), tipAt(d, 1), new THREE.Vector3(0, d.y, O.z)]));
      tags.push(['map x', X.clone().multiplyScalar(4.1).add(C), GREY], ['map y', Y.clone().multiplyScalar(4.05).add(C), GREY]);
      const f1 = (n: number) => n.toFixed(1).replace('-', '−'), f2 = (n: number) => (n < -0.005 ? '−' : '') + Math.abs(n).toFixed(2), side = (text: string, at: THREE.Vector3, down: number, c: string, right = 1.35) => tags.push([text, at.clone().add(new THREE.Vector3(right, -down, 0.3)), c]);
      const named = (n: string, d: THREE.Vector3) => s === 'walk' ? `${n} = (${f2(d.x)}, ${f2(d.y)})` : n;
      tags.push([named('base_link x', bx), bx.clone().multiplyScalar(arm + 0.55).addScaledVector(by, -0.3).add(C), ORANGE], [named('base_link y', by), by.clone().multiplyScalar(arm + 0.4).addScaledVector(bx, 0.35).add(C), GREEN]);
      if (s === 'grids') {
        side('map: (1, 3)', crateAt, 0, GREY, 2.0); side(`LiDAR: ${f2(u)} ahead, ${f2(Math.abs(v))} ${v < 0 ? 'right' : 'left'}`, crateAt, 0.42, WHITE, 2.0);
        title = 'One crate, read in two grids';
      } else {
        side(`(${f1(point.x)}, ${f1(point.y)}) in map`, point, 0.2, WHITE);
        title = 'Walk ᵇp along base_link, add up map’s numbers';
      }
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
    } else if (s === 'gyro') {
      // each reading is a small arrow about the robot's own axes, so once it has turned left, "nose up" is about its turned y
      const n = Math.round(t);
      R = gyro(n);
      const tips = Array.from({ length: n + 1 }, (_, i) => X.clone().applyMatrix4(gyro(i)).multiplyScalar(LONG).add(C));
      tips.forEach((p, i) => { ticks[i].visible = true; ticks[i].position.copy(p); });
      if (n > 0) setLine(trail, tips);
      // the reading's axis is always one of the robot's own, so its arrow reaches past that axis to be seen
      if (n < READINGS) { const w = reading(n).applyMatrix4(R); spin.set(C, w, LONG + 1); tags.push(['ωΔt', w.multiplyScalar(LONG + 1.35).add(C), WHITE]); }
      axes.push([R, C, 3]);
      title = n < READINGS ? `Reading ${n + 1}: turn ${TURN}° about the white arrow` : `${READINGS} readings, ${READINGS} small turns`;
      keys.push(['●', 'the tip of x after each reading', ORANGE], ['→', 'ωΔt of the next reading, along the robot’s own axis', WHITE]);
    } else if (s === 'quat') {
      // q runs at half the angle, so slerp to −q₂ walks q the other way round, and the robot turns the long way
      bodies[1].visible = true;
      const end = exp(Z, QTURN * D);
      ([[-2.3, QTURN, GREEN], [2.3, QTURN - 360, YELLOW]] as const).forEach(([x, full, c], i) => {
        const at = new THREE.Vector3(x, 0, H), M = exp(Z, full * t * D);
        bodies[i].position.copy(at); bodies[i].quaternion.setFromRotationMatrix(M);
        axes.push([M, at, 2]);
        AXES.slice(0, 2).forEach((a, k) => (i ? thin2 : thin)[k].set(at, a.clone().applyMatrix4(end), LONG));
        if (Math.abs(full * t) > 1) arc(Z, 0, full * t, at, LONG, i ? trail2 : trail);
        tags.push([i ? `towards −q₂: ${360 - QTURN}° the other way` : `towards q₂: ${QTURN}°`, at.clone().add(new THREE.Vector3(0, -2.6, 0)), c]);
        if (i === 0) R = M;
      });
      title = 'Slerp from q₁ to q₂, and to −q₂, the same pose';
      keys.push(['→', 'thin: where both end, the same pose', WHITE], ['—', 'path of the x axis', ORANGE]);
    } else if (s === 'vector') {
      const axis = tilted(tilt);
      R = exp(axis, angle * D);
      spin.set(C, axis, 2.6);
      if (angle > 1) arc(axis, 0, min(angle, 360), C);
      axes.push([R, C, 3]);
      title = 'One turn about one axis: the rotation vector θu';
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
      const d = a.clone().applyMatrix4(M); own[k][i].set(at, d, LONG);
      if (s !== 'order' && s !== 'quat') tags.push([['x', 'y', 'z'][i], d.multiplyScalar(LONG + 0.4).add(at), COLORS[i]]);
    }));
    if (s === 'average') AXES.forEach((a, i) => tags.push([['x', 'y', 'z'][i], a.clone().applyMatrix4(average(t)).multiplyScalar(LONG + 0.25).add(C), COLORS[i]]));

    const top = 36, bottom = keys.length * 20 + 22, vh = h - top - bottom;
    renderer.setViewport(0, bottom, w, vh); camera.aspect = w / vh; camera.updateProjectionMatrix();
    for (const l of [trail, trail2, ray, tangent, legX, legY, turn, dropX, dropY]) l.material.resolution.set(w, vh);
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
