/** The 3D figures of lecture 1, drawn with three.js: one renderer, moved into whichever panel is on screen, with its labels on a 2D canvas on top. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { canvas } from '../../lib/canvas';
import { GREEN, GREY, ORANGE, WHITE } from '../../lib/colors';
import { label } from '../../lib/figure';
import { BEAMS, BLOCKS, HIT, LIGHT, MOUNT, PILLARS, REACH, ROOM, SCANS, SEEN, START, STEPS, TRUE, WALL, cast3, drift, odometry, place, scan, type P3, type Pose } from './world';

const { cos, min, max, PI } = Math, D = PI / 180, CAP = 50_000;
/** Where each step looks from: the point looked at, then azimuth from +x and elevation in degrees, and distance. */
const VIEWS: [P3, number, number, number][] = [
  [[5, 3.6, 0.4], -112, 40, 13.5], [[2.4, 2, 0.6], -100, 38, 6.5], [[3.2, 2.2, 0.3], -95, 62, 10.5], [[5, 3, 0], -90, 80, 11],
  [[6, 4, 0], -100, 58, 15], [[6, 4, 0], -100, 58, 15], [[6, 4, 0], -100, 58, 15],
];
/** Points darker near the floor and brighter up the walls, as height-coloured LiDAR viewers do. */
const EARLY = new THREE.Color(ORANGE), LATE = new THREE.Color(GREEN), LOW = new THREE.Color(0x4f8a00), HIGH = new THREE.Color(0xe4ff8a);
const NOW = 9 * (STEPS / SCANS), sub = (n: number) => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[+d]);
/** The scan of step 2, with the azimuth index of each point so that it can grow as the beams turn. */
const FULL = scan(START, 180), FULL_AZ: number[] = [];
for (let k = 0; k < 180; k++) for (const e of BEAMS) if (cast3([START[0], START[1], MOUNT], START[2] + (k / 180) * 2 * PI, e)) FULL_AZ.push(k);

export function world(scene: THREE.Scene) {
  const solid = (color: number, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 });
  const add = (mesh: THREE.Mesh, cast = true) => { mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh); return mesh; };
  // pushed back in depth so the grid, the paths and the floor hits of the scan never fight it for the same pixels
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(ROOM.x1 + 6, ROOM.y1 + 6), Object.assign(solid(0x1d2023, 1), { polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 })), false);
  floor.position.set(ROOM.x1 / 2, ROOM.y1 / 2, 0);
  const grid = new THREE.GridHelper(ROOM.x1 + 6, ROOM.x1 + 6, 0x30353a, 0x272b2f);
  grid.rotation.x = PI / 2; grid.position.set(ROOM.x1 / 2, ROOM.y1 / 2, 0.002); scene.add(grid);
  // The outer walls are see-through, so that the inside can be seen from any side.
  const glass = new THREE.MeshStandardMaterial({ color: 0x9aa1a8, roughness: 0.9, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const T = 0.12, outer: [number, number, number, number][] = [[ROOM.x1 / 2, -T / 2, ROOM.x1 + 2 * T, T], [ROOM.x1 / 2, ROOM.y1 + T / 2, ROOM.x1 + 2 * T, T], [-T / 2, ROOM.y1 / 2, T, ROOM.y1], [ROOM.x1 + T / 2, ROOM.y1 / 2, T, ROOM.y1]];
  for (const [x, y, w, d] of outer) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, d, WALL), glass); m.position.set(x, y, WALL / 2); scene.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x8a9096, transparent: true, opacity: 0.5 }));
    e.position.copy(m.position); scene.add(e);
  }
  for (const b of BLOCKS) {
    const m = add(new THREE.Mesh(new RoundedBoxGeometry(b.x1 - b.x0, b.y1 - b.y0, b.top, 2, 0.03), b.top < WALL ? solid(0x7d6343) : solid(0x5d6369)));
    m.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.top / 2);
  }
  for (const p of PILLARS) { const m = add(new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, WALL, 32), solid(0xaeb3b8))); m.rotation.x = PI / 2; m.position.set(p.x, p.y, WALL / 2); }
}

/** A small wheeled robot with a LiDAR on a mast, its x axis forward; its stripe takes the colour of the pose it stands for. */
export function robot(scene: THREE.Scene) {
  const g = new THREE.Group(), part = (geo: THREE.BufferGeometry, color: number, at: P3, glow = false) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.2, emissive: glow ? color : 0, emissiveIntensity: glow ? 0.8 : 0 }));
    m.position.set(...at); m.castShadow = true; g.add(m); return m;
  };
  part(new RoundedBoxGeometry(0.62, 0.44, 0.18, 3, 0.05), 0xe3e6e9, [0, 0, 0.17]);
  const stripe = part(new RoundedBoxGeometry(0.64, 0.46, 0.04, 2, 0.015), 0x76b900, [0, 0, 0.11], true);
  for (const [x, y] of [[0.2, 0.23], [0.2, -0.23], [-0.2, 0.23], [-0.2, -0.23]]) part(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 24), 0x16181a, [x, y, 0.085]);
  part(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 12), 0x30343a, [0.12, 0, 0.42]).rotation.x = PI / 2;
  part(new THREE.CylinderGeometry(0.055, 0.055, 0.075, 28), 0x1b1e21, [0.12, 0, MOUNT]).rotation.x = PI / 2;
  part(new THREE.TorusGeometry(0.056, 0.008, 8, 28), 0x76b900, [0.12, 0, MOUNT], true);
  scene.add(g);
  return { g, stripe: stripe.material as THREE.MeshStandardMaterial };
}

export function createSlamView() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none';
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 60);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = controls.enablePan = false; controls.maxPolarAngle = 1.5; controls.enableDamping = true;
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(2, -4, 12); sun.target.position.set(6, 4, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow, { bias: -0.0005, normalBias: 0.02 });
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 30 });
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xdfe7ee, 0x1a1c1e, 1.4));
  world(scene);
  const bot = robot(scene);

  const pos = new Float32Array(CAP * 3), col = new Float32Array(CAP * 3), cloud = new THREE.BufferGeometry();
  cloud.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cloud.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(cloud, new THREE.PointsMaterial({ size: 0.075, vertexColors: true }));
  points.frustumCulled = false;
  const beamPos = new Float32Array(16 * 6), beamGeo = new THREE.BufferGeometry();
  beamGeo.setAttribute('position', new THREE.BufferAttribute(beamPos, 3));
  const beams = new THREE.LineSegments(beamGeo, new THREE.LineBasicMaterial({ color: GREEN, transparent: true, opacity: 0.45 }));
  beams.frustumCulled = false;
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: GREEN }));
  const fat = (color: string, dashed = false) => new Line2(new LineGeometry(), new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: 3, dashed, dashSize: 0.25, gapSize: 0.18 }));
  const truePath = fat(WHITE, true), estPath = fat(ORANGE), gap = fat(WHITE, true);
  const ghostPos = new Float32Array(2000 * 3), ghostGeo = new THREE.BufferGeometry();
  ghostGeo.setAttribute('position', new THREE.BufferAttribute(ghostPos, 3));
  const ghost = new THREE.Points(ghostGeo, new THREE.PointsMaterial({ size: 0.13, color: 0xffffff, transparent: true, opacity: 0.6 }));
  ghost.frustumCulled = false;
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.54, 48), new THREE.MeshBasicMaterial({ color: GREEN, side: THREE.DoubleSide }));
  scene.add(points, ghost, beams, pulse, truePath, estPath, gap, halo);

  let shownIn: HTMLElement | null = null, step = -1, made = { error: NaN, odom: [] as Pose[], closed: [] as Pose[] };
  const color = new THREE.Color();
  const setPoints = (list: P3[], lit = (_i: number) => true, time?: (i: number) => number) => {
    const n = min(list.length, CAP);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = list[i]; pos.set([x, y, z], 3 * i);
      (time ? color.lerpColors(EARLY, LATE, time(i)) : color.lerpColors(LOW, HIGH, max(0, min(1, z / WALL)))).multiplyScalar(lit(i) ? 1 : 0.2); col.set([color.r, color.g, color.b], 3 * i);
    }
    cloud.setDrawRange(0, n); cloud.attributes.position.needsUpdate = cloud.attributes.color.needsUpdate = true;
  };
  const rays = new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({ vertexColors: true, linewidth: 1.5 }));
  rays.frustumCulled = false; scene.add(rays);
  /** A few rays, each the angle and distance the LiDAR recorded, from `from` to `to`, coloured by `tint`. */
  const setRays = (list: [P3, P3, THREE.Color][]) => {
    rays.visible = list.length > 0;
    if (!rays.visible) return;
    rays.geometry.dispose(); rays.geometry = new LineSegmentsGeometry();
    rays.geometry.setPositions(list.flatMap(([a, b]) => [...a, ...b]));
    rays.geometry.setColors(list.flatMap(([, , c]) => [c.r, c.g, c.b, c.r, c.g, c.b]));
  };
  const setGhost = (list: P3[]) => { list.slice(0, 2000).forEach((p, i) => ghostPos.set(p, 3 * i)); ghostGeo.setDrawRange(0, min(list.length, 2000)); ghostGeo.attributes.position.needsUpdate = true; };
  const setLine = (line: Line2, poses: Pose[]) => {
    line.visible = poses.length > 1;
    if (!line.visible) return;
    line.geometry.dispose(); line.geometry = new LineGeometry();
    line.geometry.setPositions(poses.flatMap(p => [p[0], p[1], 0.03]));
    line.computeLineDistances();
  };
  const setBeams = (from: P3, azimuth: number) => {
    let n = 0;
    for (const e of BEAMS) { const q = cast3(from, azimuth, e); if (q) beamPos.set([...from, ...q], 6 * n++); }
    beamGeo.setDrawRange(0, 2 * n); beamGeo.attributes.position.needsUpdate = true; beams.visible = true;
  };
  const placeBot = ([x, y, h]: Pose, estimated = false) => {
    bot.g.position.set(x, y, 0); bot.g.rotation.z = h;
    bot.stripe.color.set(estimated ? ORANGE : GREEN); bot.stripe.emissive.set(estimated ? ORANGE : GREEN);
  };

  /** Shows step `s` in `box`, with its labels on the canvas `overlay`: the integer part picks the figure, the fraction how far it has played. */
  return (box: HTMLElement, overlay: string, s: number, { skew = 1.4, clock = 2, error = 0.05, term = '', phase = 0 } = {}) => {
    const now = Math.floor(s), p = min(1, max(0, s - now)), w = box.clientWidth, h = box.clientHeight;
    if (shownIn !== box || now !== step) {
      if (shownIn !== box) { box.prepend(renderer.domElement); shownIn = box; }
      step = now;
      const [target, az, el, dist] = VIEWS[min(step, 6)];
      controls.target.set(...target);
      camera.position.set(target[0] + dist * cos(el * D) * cos(az * D), target[1] + dist * cos(el * D) * Math.sin(az * D), target[2] + dist * Math.sin(el * D));
    }
    // panels differ in height, so a new width alone would miss a new height and stretch the picture
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    if (made.error !== error) made = { error, ...odometry(error) };
    const { odom, closed } = made, keys: [string, string, string][] = [];
    let title = '', math: Record<string, number> = {}, tag: [string, P3] | null = null;
    beams.visible = pulse.visible = truePath.visible = estPath.visible = gap.visible = halo.visible = rays.visible = false;
    estPath.material.linewidth = 3;
    points.material.size = 0.075; setPoints([]); setGhost([]); placeBot(START);

    if (step === 0) {
      title = 'A robot in a building it has never seen';
      keys.push(['■', 'the building, unknown to the robot', GREY]);
    } else if (step === 1) {
      title = 'One pulse out and back: time gives distance';
      const there = p < 0.5 ? p * 2 : 2 - p * 2, from: P3 = [START[0] + 0.12, START[1], MOUNT];
      pulse.visible = true; pulse.position.set(...(from.map((v, i) => v + (HIT[i] - v) * there) as P3));
      beamPos.set([...from, ...HIT], 0); beamGeo.setDrawRange(0, 2); beamGeo.attributes.position.needsUpdate = true; beams.visible = true;
      if (p >= 0.5) setPoints([HIT]);
      math = { t: (2 * REACH * p) / LIGHT, d: REACH, back: +(p >= 0.999) };
      keys.push(['●', 'the laser pulse', GREEN]);
    } else if (step === 2) {
      title = 'Spin 16 beams: one scan';
      const k = Math.floor(p * 180), n = FULL_AZ.findIndex(a => a >= k), shown = n < 0 ? FULL.length : n;
      setPoints(FULL.slice(0, shown).map(q => place(START, q)));
      if (p < 1) setBeams([START[0] + 0.12, START[1], MOUNT], START[2] + p * 2 * PI);
      math = { points: shown };
      keys.push(['●', 'scan points, coloured by height', GREEN]);
    } else if (step === 3) {
      // clock 0..1: the turn, robot driving; 1..2: every point slides to where it is drawn from the end of the turn
      const pose = (f: number): Pose => [START[0] + skew * f, START[1], 0], end = pose(1), turn = min(1, clock), slide = max(0, min(1, clock - 1));
      const at = pose(turn), shown: P3[] = [], real: P3[] = [], when: number[] = [], ray: [P3, P3, THREE.Color][] = [], GO = 0.08;
      for (let k = 0; k < 360 * turn; k++) {
        const f = k / 360, q = pose(f);
        for (const e of BEAMS.filter(b => Math.abs(b) < 0.02)) {
          const r = cast3([q[0], q[1], MOUNT], f * 2 * PI, e);
          if (r) { real.push(r); when.push(f); shown.push([r[0] + slide * (end[0] - q[0]), r[1] + slide * (end[1] - q[1]), r[2]]); }
        }
      }
      // four of the rays, each drawn once: out to the wall, then back to the robot
      for (const f of [0.05, 0.3, 0.55, 0.8]) {
        const q = pose(f), r = cast3([q[0], q[1], MOUNT], f * 2 * PI, BEAMS[7]), dx = slide * (end[0] - q[0]), t = (turn - f) / GO;
        if (!r || t < 0) continue;
        const o: P3 = [q[0] + 0.12 + dx, q[1], MOUNT], tip: P3 = [r[0] + dx, r[1], r[2]], c = new THREE.Color().lerpColors(EARLY, LATE, f), along = (a: P3, b: P3, k: number): P3 => [0, 1, 2].map(n => a[n] + (b[n] - a[n]) * min(1, k)) as P3;
        if (t < 1) { ray.push([o, along(o, tip, t), c]); continue; }
        ray.push([o, tip, t < 2 ? c.clone().multiplyScalar(0.4) : c]);
        if (t < 2) ray.push([tip, along(tip, o, t - 1), c]);
      }
      points.material.size = 0.16; setPoints(shown, () => true, i => when[i]); placeBot(at);
      if (slide > 0) setGhost(real);
      setRays(ray);
      setLine(truePath, [START, at]);
      halo.visible = true; halo.position.set(START[0], START[1], 0.04); tag = ['start', [START[0] - 1, START[1], 0]];
      title = clock < 1 ? 'Each point is a ray: an angle and a distance from where the robot was' : 'Start every ray from where the turn ends, and its point moves too';
      keys.push(['●', 'orange: measured first, green: measured last', GREEN], ['●', 'where the points really are', WHITE], ['- -', 'path in one turn', WHITE]);
      math = { skew };
    } else {
      const fix = step === 5 ? p : step === 6 ? 1 : 0, upto = step === 4 ? Math.round(p * STEPS) : step === 6 ? NOW : STEPS;
      const est = odom.map((e, i): Pose => [e[0] + fix * (closed[i][0] - e[0]), e[1] + fix * (closed[i][1] - e[1]), e[2] + fix * (closed[i][2] - e[2])]), cloudNow: P3[] = [], first: number[] = [];
      for (let n = 0; n < SCANS && (n * STEPS) / SCANS <= upto; n++) { first.push(cloudNow.length); for (const q of SEEN[n]) cloudNow.push(place(est[(n * STEPS) / SCANS], q)); }
      first.push(cloudNow.length);
      // step 6 lights what each symbol of P(x_k, m | Z, U, x_0) stands for
      const ring = (at: Pose, text: string) => { halo.visible = true; halo.position.set(at[0], at[1], 0.04); tag = [text, [at[0], at[1], 1.1]]; };
      const scan = Math.min(first.length - 2, Math.floor(phase * (first.length - 1))), at = (scan * STEPS) / SCANS;
      if (term === 'Z') ring(est[at], `Z${sub(scan)}`);
      if (term === 'x') ring(est[upto], 'xₖ');
      if (term === 'x0') ring(est[0], 'x₀');
      if (term === 'U') estPath.material.linewidth = 7;
      setPoints(cloudNow, i => !term || term === 'm' || (term === 'Z' && i >= first[scan] && i < first[scan + 1]));
      placeBot(est[upto], step < 6);
      setLine(estPath, est.slice(0, upto + 1));
      if (step < 6) setLine(truePath, TRUE.slice(0, upto + 1));
      if (step === 5) setLine(gap, [odom[STEPS], START]);
      title = step === 4 ? 'Odometry: chain scan to scan, and errors pile up' : step === 5 ? 'Loop closure: back at the start, pull the path into place' : 'SLAM: the path and the map, together';
      if (step < 6) keys.push(['—', 'believed path', ORANGE], ['- -', 'true path', WHITE], ['●', 'scans, placed on the believed path', GREEN]);
      else keys.push(['—', 'the path', ORANGE], ['●', 'the map', GREEN]);
      math = { drift: drift(est, upto) };
    }

    // the scene is drawn between the title and the key so no text sits on it
    const top = 36, bottom = keys.length * 20 + 22, vh = h - top - bottom;
    renderer.setViewport(0, bottom, w, vh); camera.aspect = w / vh; camera.updateProjectionMatrix();
    for (const line of [truePath, estPath, gap, rays]) line.material.resolution.set(w, vh);
    controls.update(); renderer.render(scene, camera);
    const { g } = canvas(overlay);
    label(g, title, [w / 2, 18], WHITE);
    if (step === 0) tag = ['?', [START[0], START[1], 1.1]];
    if (tag) {
      const q = new THREE.Vector3(...tag[1]).project(camera);
      g.font = `700 ${tag[0].length > 3 ? 16 : 30}px system-ui, sans-serif`; g.fillStyle = step ? GREEN : WHITE; g.textAlign = 'center';
      g.fillText(tag[0], (q.x + 1) * w / 2, top + (1 - q.y) * vh / 2);
    }
    keys.forEach(([mark, text, c], i) => label(g, `${mark} ${text}`, [14, h - 14 - (keys.length - 1 - i) * 20], c, 'left'));
    label(g, '↻ drag to turn', [w - 14, h - 14], GREY, 'right');
    return math;
  };
}
