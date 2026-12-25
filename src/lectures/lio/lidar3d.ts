/** The 3D figure of lecture 16: a spinning LiDAR and a prism LiDAR on the robot of lecture 1, in its room, leaving their points as time goes on. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BLUE, GREEN } from '../../lib/colors';
import { robot, world } from '../what-is-slam/figure';
import { BEAMS, MOUNT, cast3, type P3 } from '../what-is-slam/world';

const { cos, sin, min, PI } = Math, D = PI / 180, RATE = 4000;
/** Facing the long side of the room's big block, 1.7 m away, so both patterns land on one flat wall. */
const X = 6, Y = 0.9, HEAD = PI / 2, EYE: P3 = [X + 0.12 * cos(HEAD), Y + 0.12 * sin(HEAD), MOUNT];
/** One turn of the spinning LiDAR, a degree at a time, in the order the beams sweep it. */
const SPIN: P3[] = [], SPIN_AT: number[] = [];
for (let k = 0; k < 360; k++) { SPIN_AT.push(SPIN.length); for (const e of BEAMS) { const q = cast3(EYE, HEAD + k * D, e); if (q) SPIN.push(q); } }
SPIN_AT.push(SPIN.length);
/** One second of the prism LiDAR: the rosette of two prisms turning at speeds with no common period, 35° round straight ahead. */
const PRISM: P3[] = [], PRISM_AT: number[] = [];
for (let i = 0; i < RATE; i++) {
  const t = i / RATE, w1 = 2 * PI * 17, w2 = -w1 * 0.618034, az = 17.5 * (cos(w1 * t) + cos(w2 * t)), el = 17.5 * (sin(w1 * t) + sin(w2 * t));
  PRISM_AT.push(PRISM.length);
  const q = cast3(EYE, HEAD + az * D, el * D); if (q) PRISM.push(q);
}
PRISM_AT.push(PRISM.length);

const cloud = (list: P3[], color: string, size: number) => {
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(list.flat()), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size })); pts.frustumCulled = false;
  return pts;
};

/** Mounts the view in `box`; the returned function draws it after `ms` milliseconds, with the spinning LiDAR, the prism one, or both. */
export function createLidarView(box: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none';
  box.prepend(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.3, 60);
  camera.up.set(0, 0, 1);
  camera.position.set(X - 2.4, Y - 3.6, 3.2);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(X, 2.2, 0.8);
  controls.enableZoom = controls.enablePan = false; controls.maxPolarAngle = 1.5; controls.enableDamping = true;
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(2, -4, 12); sun.target.position.set(6, 4, 0);
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xdfe7ee, 0x1a1c1e, 1.4));
  world(scene);
  const bot = robot(scene); bot.g.position.set(X, Y, 0); bot.g.rotation.z = HEAD;
  const spin = cloud(SPIN, BLUE, 0.05), prism = cloud(PRISM, GREEN, 0.06);
  const beamPos = new Float32Array(BEAMS.length * 6), beamGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(beamPos, 3));
  const beams = new THREE.LineSegments(beamGeo, new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0.5 })); beams.frustumCulled = false;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.11), new THREE.MeshStandardMaterial({ color: 0x1b1e21, roughness: 0.5 }));
  head.position.set(...EYE); head.rotation.z = HEAD;
  const rayPos = new Float32Array(6), rayGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rayPos, 3));
  const ray = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: GREEN })); ray.frustumCulled = false;
  scene.add(spin, prism, beams, head, ray);
  return (ms: number, kind: 'spin' | 'prism' | 'both') => {
    const spinOn = kind !== 'prism', prismOn = kind !== 'spin';
    spin.visible = beams.visible = spinOn; prism.visible = ray.visible = prismOn; head.visible = kind === 'prism';
    const w = box.clientWidth, h = box.clientHeight;
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const swept = 360 * ms / 100, k = Math.floor(min(360, swept));
    spin.geometry.setDrawRange(0, SPIN_AT[k]);
    const shown = PRISM_AT[min(RATE, Math.round(ms / 1000 * RATE))];
    prism.geometry.setDrawRange(0, shown);
    if (shown) { rayPos.set([...EYE, ...PRISM[shown - 1]]); rayGeo.attributes.position.needsUpdate = true; }
    ray.visible = prismOn && shown > 0;
    let n = 0;
    if (ms > 0) for (const e of BEAMS) { const q = cast3(EYE, HEAD + (swept % 360) * D, e); if (q) beamPos.set([...EYE, ...q], 6 * n++); }
    beamGeo.setDrawRange(0, 2 * n); beamGeo.attributes.position.needsUpdate = true;
    controls.update(); renderer.render(scene, camera);
  };
}
