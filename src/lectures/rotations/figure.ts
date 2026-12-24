/** The 3D figures of lecture 2: the robot turned by a rotation, with its three axes, the rings of Euler angles and the turn about one axis. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { canvas } from '../../lib/canvas';
import { BLUE, GREEN, GREY, ORANGE, WHITE } from '../../lib/colors';
import { label } from '../../lib/figure';
import { robot } from '../what-is-slam/figure';

const { cos, sin, acos, min, max, PI } = Math, D = PI / 180, H = 2.2, LONG = 1.9;
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), AXES = [X, Y, Z], COLORS = [ORANGE, GREEN, BLUE];

/** Yaw about z, then pitch about the new y, then roll about the newest x: R = Rz(yaw) Ry(pitch) Rx(roll). */
export const euler = (yaw: number, pitch: number, roll: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(roll * D, pitch * D, yaw * D, 'ZYX'));
export const exp = (axis: THREE.Vector3, angle: number) => new THREE.Matrix4().makeRotationAxis(axis.clone().normalize(), angle);
/** The axis tilted from straight up towards +x by `tilt` degrees, then a little towards +y so it is not in a plane of the grid. */
export const tilted = (tilt: number) => new THREE.Vector3(sin(tilt * D) * 0.9, sin(tilt * D) * 0.44, cos(tilt * D)).normalize();
export const END = exp(new THREE.Vector3(0.3, -0.5, 1), 150 * D);

/** An arrow along `dir` from the centre of the robot, `len` long; made of a shaft and a cone so it can be thick. */
function arrow(color: string, thin = false) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: color, emissiveIntensity: 0.35, transparent: thin, opacity: thin ? 0.55 : 1 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(thin ? 0.02 : 0.035, thin ? 0.02 : 0.035, 1, 12), m), head = new THREE.Mesh(new THREE.ConeGeometry(thin ? 0.06 : 0.09, 0.22, 20), m);
  g.add(shaft, head);
  const set = (dir: THREE.Vector3, len: number) => {
    g.visible = true;
    g.quaternion.setFromUnitVectors(Y, dir.clone().normalize());
    shaft.scale.y = max(0.01, len - 0.2); shaft.position.y = (len - 0.2) / 2; head.position.y = len - 0.11;
  };
  return { g, set };
}

export function createRotationView() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none';
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.3, 60);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = controls.enablePan = false; controls.enableDamping = true; controls.target.set(0, 0, H);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(3, -4, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow, { bias: -0.0005, normalBias: 0.02 });
  scene.add(sun, new THREE.HemisphereLight(0xdfe7ee, 0x1a1c1e, 1.4));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x1d2023, roughness: 1, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
  floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(40, 80, 0x30353a, 0x272b2f); grid.rotation.x = PI / 2; grid.position.z = 0.002; scene.add(grid);

  const body = new THREE.Group(), bot = robot(scene);
  bot.g.position.set(0, 0, -0.2); body.add(bot.g); body.position.z = H; body.scale.setScalar(1.8); scene.add(body);
  const own = COLORS.map(c => arrow(c)), world = AXES.map(() => arrow(GREY, true)), blend = COLORS.map(c => arrow(c, true)), spin = arrow(WHITE);
  for (const a of [...own, ...world, ...blend, spin]) { a.g.position.z = H; scene.add(a.g); }
  const ring = (color: string, r: number) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 10, 96), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, roughness: 0.6 }));
    m.position.z = H; scene.add(m); return m;
  };
  const rings = [ring(ORANGE, 1.55), ring(GREEN, 1.85), ring(BLUE, 2.15)];
  const trail = new Line2(new LineGeometry(), new LineMaterial({ color: new THREE.Color(ORANGE).getHex(), linewidth: 3 }));
  scene.add(trail);

  let shownIn: HTMLElement | null = null, step = -1;
  /** Shows step `s` in `box`: 0 the matrix, 1 Euler angles, 2 a turn about one axis, 3 the blend of two rotations, 4 the quaternion. Returns the rotation shown. */
  return (box: HTMLElement, overlay: string, s: number, { yaw = 0, pitch = 0, roll = 0, angle = 0, tilt = 35, t = 0 } = {}) => {
    const w = box.clientWidth, h = box.clientHeight;
    if (shownIn !== box || s !== step) {
      if (shownIn !== box) { box.prepend(renderer.domElement); shownIn = box; }
      step = s;
      const [az, el, dist] = [-58, 20, 8.5];
      camera.position.set(dist * cos(el * D) * cos(az * D), dist * cos(el * D) * sin(az * D), H + dist * sin(el * D));
    }
    // panels differ in height, so a new width alone would miss a new height and stretch the picture
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    for (const a of [...world, ...blend, spin]) a.g.visible = false;
    rings.forEach(r => { r.visible = false; }); trail.visible = false;
    const keys: [string, string, string][] = [];
    let title = '', R = new THREE.Matrix4(), tags: [string, THREE.Vector3, string][] = [];

    if (step <= 1) {
      R = euler(yaw, pitch, roll);
      title = step === 0 ? 'The three columns of R are where the robot’s axes point' : 'Each Euler angle turns about its own ring';
      if (step === 1) {
        // roll turns about the robot's x, pitch about y once yawed, yaw about the world's z
        const normals = [X.clone().applyMatrix4(R), Y.clone().applyMatrix4(euler(yaw, 0, 0)), Z];
        rings.forEach((r, i) => { r.visible = true; r.quaternion.setFromUnitVectors(Z, normals[i]); });
        keys.push(['○', 'roll ring, about the robot’s x', ORANGE], ['○', 'pitch ring, about y after the yaw', GREEN], ['○', 'yaw ring, about the world’s z', BLUE]);
      } else {
        AXES.forEach((a, i) => world[i].set(a, LONG));
        keys.push(['→', 'x forward, y left, z up: the columns of R', WHITE], ['→', 'the world’s axes', GREY]);
      }
    } else if (step === 2 || step === 4) {
      const axis = tilted(tilt);
      R = exp(axis, angle * D);
      spin.set(axis, 2.6);
      const tip: number[] = [];
      for (let k = 0; k <= 64; k++) { const p = X.clone().applyMatrix4(exp(axis, (k / 64) * min(angle, 360) * D)).multiplyScalar(LONG); tip.push(p.x, p.y, p.z + H); }
      trail.visible = angle > 1;
      if (trail.visible) { trail.geometry.dispose(); trail.geometry = new LineGeometry(); trail.geometry.setPositions(tip); }
      title = step === 2 ? 'One turn about one axis: the rotation vector θu' : 'The same turn, kept as a quaternion';
      tags.push(['u', axis.clone().multiplyScalar(2.85), WHITE]);
      keys.push(['→', 'the axis u', WHITE], ['—', 'path of the x axis', ORANGE]);
    } else {
      const turn = new THREE.Quaternion().setFromRotationMatrix(END), straight = new THREE.Matrix4();
      R = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().slerp(turn, t));
      straight.elements.forEach((_, i) => { straight.elements[i] = (1 - t) * new THREE.Matrix4().elements[i] + t * END.elements[i]; });
      AXES.forEach((a, i) => { const c = a.clone().applyMatrix4(straight); blend[i].set(c, c.length() * LONG); });
      title = 'Halfway between two rotations';
      keys.push(['→', 'R₁ Exp(t Log(R₁ᵀR₂)): stays a rotation', WHITE], ['→', '(1−t)R₁ + tR₂, thin: shrinks and leans', GREY]);
    }
    body.quaternion.setFromRotationMatrix(R);
    AXES.forEach((a, i) => { const d = a.clone().applyMatrix4(R); own[i].set(d, LONG); tags.push([['x', 'y', 'z'][i], d.multiplyScalar(LONG + 0.25), COLORS[i]]); });

    const top = 36, bottom = keys.length * 20 + 22, vh = h - top - bottom;
    renderer.setViewport(0, bottom, w, vh); camera.aspect = w / vh; camera.updateProjectionMatrix();
    trail.material.resolution.set(w, vh);
    controls.update(); renderer.render(scene, camera);
    const { g } = canvas(overlay);
    label(g, title, [w / 2, 18], WHITE);
    for (const [text, at, c] of tags) {
      const q = at.clone().add(new THREE.Vector3(0, 0, H)).project(camera);
      g.font = 'italic 700 20px KaTeX_Math, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c;
      g.fillText(text, (q.x + 1) * w / 2, top + (1 - q.y) * vh / 2);
    }
    keys.forEach(([mark, text, c], i) => label(g, `${mark} ${text}`, [14, h - 14 - (keys.length - 1 - i) * 20], c, 'left'));
    label(g, '↻ drag to turn', [w - 14, h - 14], GREY, 'right');
    return R;
  };
}

export const apart = (a: THREE.Vector3, b: THREE.Vector3) => acos(min(1, Math.abs(a.dot(b)) / (a.length() * b.length()))) / D;
