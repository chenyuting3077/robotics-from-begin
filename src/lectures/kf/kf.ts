/** The numbers of lecture 9: lecture 1's robot drives along its bottom corridor, and a Kalman filter tracks its position p along x and its speed v from the IMU and the LiDAR. */
const { sin, cos, sqrt, log, min, max, exp, PI } = Math;

/** The corridor: the robot drives along y = LANE from x = START to START + RUN in T seconds; the wall behind it is at x = 0; a pillar stands beside the lane. */
export const LANE = 1.3, START = 1.5, RUN = 9, T = 16, DT = 0.1, STEPS = Math.round(T / DT);
export const PILLARS = [{ x: 4, y: 0.5 }, { x: 7, y: 0.5 }], SIDE = LANE - PILLARS[0].y;
/** The IMU's accelerometer: its noise and a bias the filter does not know; the LiDAR's range noise; a scan every SCAN seconds. */
export const SIGMA_A = 0.08, BIAS = 0.03, SIGMA_Z = 0.15, SCAN = 1;

export interface Truth { p: number; v: number; a: number }
export function truth(t: number): Truth {
  const u = min(1, max(0, t / T)), w = 2 * PI * u;
  return { p: START + RUN * (u - sin(w) / (2 * PI)), v: (RUN / T) * (1 - cos(w)), a: t > 0 && t < T ? (RUN / T / T) * 2 * PI * sin(w) : 0 };
}

/** A fixed sequence of standard normal numbers, so every reader sees the same run. */
export function gauss(k: number) {
  const r = (n: number) => { const s = sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  return sqrt(-2 * log(max(1e-9, r(2 * k + 1)))) * cos(2 * PI * r(2 * k + 2));
}

export const accel = (k: number, bias = true) => truth(k * DT).a + (bias ? BIAS : 0) + SIGMA_A * gauss(k);
export const range = (k: number, which = -1) => {
  const p = truth(k * DT).p, n = SIGMA_Z * gauss(10_000 + 3 * k + which + 1);
  return (which < 0 ? p : pillarRange(p, which)) + n;
};
export const pillarRange = (p: number, which = 1) => Math.hypot(p - PILLARS[which].x, SIDE);

export type Vec = [number, number];
export type Mat = [number, number, number, number];
export interface Belief { x: Vec; P: Mat }

export function predict({ x, P }: Belief, a: number, dt = DT, q = SIGMA_A * SIGMA_A): Belief {
  const [p, v] = x, [a11, a12, , a22] = P, b1 = (dt * dt) / 2, b2 = dt;
  const p11 = a11 + 2 * dt * a12 + dt * dt * a22, p12 = a12 + dt * a22;
  return { x: [p + v * dt + b1 * a, v + b2 * a], P: [p11 + b1 * b1 * q, p12 + b1 * b2 * q, p12 + b1 * b2 * q, a22 + b2 * b2 * q] };
}

/** One update with a single number `z` whose model at the estimate gives `h` and Jacobian H = [H1, H2], of noise variance `r`. */
export function update({ x, P }: Belief, z: number, h: number, H: Vec, r = SIGMA_Z * SIGMA_Z): Belief & { K: Vec } {
  const [a11, a12, , a22] = P, ph1 = a11 * H[0] + a12 * H[1], ph2 = a12 * H[0] + a22 * H[1], S = H[0] * ph1 + H[1] * ph2 + r;
  const K: Vec = [ph1 / S, ph2 / S], e = z - h;
  return { x: [x[0] + K[0] * e, x[1] + K[1] * e], P: [a11 - K[0] * ph1, a12 - K[0] * ph2, a12 - K[0] * ph2, a22 - K[1] * ph2], K };
}
export const wallModel = (x: Vec) => ({ h: x[0], H: [1, 0] as Vec });
export const pillarModel = (x: Vec, which: number) => { const h = pillarRange(x[0], which); return { h, H: [(x[0] - PILLARS[which].x) / h, 0] as Vec }; };

export const START_BELIEF: Belief = { x: [START, 0], P: [0.05 * 0.05, 0, 0, 0.05 * 0.05] };

/** Runs the filter over the whole drive and keeps the belief at each step. `every` is the time between updates, 0 for none; `pillars` adds the ranges to the pillars, an EKF. */
export function run(every: number, pillars = false, bias = true): (Belief & { scan: boolean })[] {
  let b = START_BELIEF;
  const out = [{ ...b, scan: false }], each = Math.round(every / DT);
  for (let k = 1; k <= STEPS; k++) {
    b = predict(b, accel(k - 1, bias));
    const scan = every > 0 && k % each === 0;
    if (scan) {
      const m = wallModel(b.x); b = update(b, range(k), m.h, m.H);
      if (pillars) PILLARS.forEach((_, i) => { const n = pillarModel(b.x, i); b = update(b, range(k, i), n.h, n.H); });
    }
    out.push({ ...b, scan });
  }
  return out;
}

export const DEAD = (() => {
  let p = START, v = 0; const out = [{ p, v }];
  for (let k = 0; k < STEPS; k++) { const a = accel(k); p += v * DT + (a * DT * DT) / 2; v += a * DT; out.push({ p, v }); }
  return out;
})();

export const LIDAR_ONLY = Array.from({ length: STEPS + 1 }, (_, k) => {
  const each = Math.round(SCAN / DT), at = Math.floor(k / each) * each, before = at - each;
  return { p: range(at), v: before >= 0 ? (range(at) - range(before)) / SCAN : 0 };
});

export function combine1(xp: number, P: number, z: number, R: number) {
  const K = P / (P + R);
  return { K, x: xp + K * (z - xp), P: (1 - K) * P };
}

export const LONG = 2, SAMPLES = 60;
export const PRIOR2: Belief = { x: [4.2, 0.6], P: [0.25 * 0.25, 0, 0, 0.2 * 0.2] };
export const SIGMA_LONG = 0.15;
export const AFTER_F = predict(PRIOR2, 0, LONG, 0), AFTER_Q = predict(PRIOR2, 0, LONG, SIGMA_LONG * SIGMA_LONG);
export const DRAWS = Array.from({ length: SAMPLES }, (_, i) => {
  const [p0, v0] = PRIOR2.x, p = p0 + 0.25 * gauss(500 + 3 * i), v = v0 + 0.2 * gauss(501 + 3 * i), w = SIGMA_LONG * gauss(502 + 3 * i);
  const f: Vec = [p + v * LONG, v], q: Vec = [f[0] + (w * LONG * LONG) / 2, f[1] + w * LONG];
  return { start: [p, v] as Vec, f, q };
});

/** The 2σ ellipse of a 2 × 2 covariance about `x`, as `n` points. */
export function ellipse(x: Vec, [a, b, , d]: Mat, n = 72, k = 2): Vec[] {
  const tr = (a + d) / 2, det = sqrt(max(0, ((a - d) / 2) ** 2 + b * b)), l1 = tr + det, l2 = max(1e-12, tr - det), th = 0.5 * Math.atan2(2 * b, a - d);
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = (2 * PI * i) / n, u = k * sqrt(l1) * cos(s), w = k * sqrt(l2) * sin(s);
    return [x[0] + u * cos(th) - w * sin(th), x[1] + u * sin(th) + w * cos(th)];
  });
}

export const normal = (x: number, m: number, s: number) => exp(-0.5 * ((x - m) / s) ** 2) / (s * sqrt(2 * PI));

export const MAP1 = { prior: 5.6, sigma: 0.6, truth: 6.5, sigmaZ: 0.05 };
export const Z1 = pillarRange(MAP1.truth);
export const cost1 = (p: number) => ((p - MAP1.prior) / MAP1.sigma) ** 2 + ((Z1 - pillarRange(p)) / MAP1.sigmaZ) ** 2;
/** The cost with the range linearized at `at`, a parabola whose lowest point is the next estimate. */
export function linearized(at: number) {
  const h = pillarRange(at), H = (at - PILLARS[1].x) / h, P = MAP1.sigma ** 2, R = MAP1.sigmaZ ** 2;
  const K = (P * H) / (H * H * P + R), next = MAP1.prior + K * (Z1 - h - H * (MAP1.prior - at));
  return { H, next, variance: 1 / (1 / P + (H * H) / R), cost: (p: number) => ((p - MAP1.prior) / MAP1.sigma) ** 2 + ((Z1 - h - H * (p - at)) / MAP1.sigmaZ) ** 2 };
}
export const ITERATES = (() => { const out = [MAP1.prior]; for (let i = 0; i < 6; i++) out.push(linearized(out[i]).next); return out; })();
export const POSTERIOR = (() => {
  const xs = Array.from({ length: 601 }, (_, i) => 3 + (6 * i) / 600), ys = xs.map(p => exp(-cost1(p) / 2)), area = ys.reduce((s, y) => s + y, 0) * 0.01;
  return xs.map((p, i): Vec => [p, ys[i] / area]);
})();

export const NEAR_CASES = {
  far: { truth: 5.2, estimate: 5.2 },
  near: { truth: 6.6, estimate: 6.6 },
  flat: { truth: 6.0, estimate: 6.9 },
} as const;
export type NearCase = keyof typeof NEAR_CASES;

/** Section 9: the bias joins the state, x = [p, v, b], so the ranges can correct it through its correlation with the speed. */
export const SIGMA_B = 0.002;
type M = number[][];
const mul = (A: M, B: M) => A.map(r => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
const tr = (A: M) => A[0].map((_, j) => A.map(r => r[j]));
const add = (A: M, B: M) => A.map((r, i) => r.map((a, j) => a + B[i][j]));
export interface Belief3 { x: number[]; P: M; scan: boolean }
export function run3(every: number): Belief3[] {
  let x = [START, 0, 0], P: M = [[0.05 ** 2, 0, 0], [0, 0.05 ** 2, 0], [0, 0, 0.05 ** 2]];
  const F: M = [[1, DT, -DT * DT / 2], [0, 1, -DT], [0, 0, 1]], Ga = [[DT * DT / 2], [DT], [0]], Gb = [[0], [0], [1]];
  const Q = add(mul(Ga, tr(Ga)).map(r => r.map(a => a * SIGMA_A ** 2)), mul(Gb, tr(Gb)).map(r => r.map(a => a * SIGMA_B ** 2)));
  const out: Belief3[] = [{ x, P, scan: false }], each = Math.round(every / DT);
  const fix = (z: number, h: number, H: number[]) => {
    const PH = P.map(r => r.reduce((s, a, k) => s + a * H[k], 0)), S = H.reduce((s, a, k) => s + a * PH[k], 0) + SIGMA_Z ** 2, K = PH.map(a => a / S);
    x = x.map((a, i) => a + K[i] * (z - h)); P = P.map((r, i) => r.map((a, j) => a - K[i] * PH[j]));
  };
  for (let k = 1; k <= STEPS; k++) {
    const a = accel(k - 1) - x[2];
    x = [x[0] + x[1] * DT + a * DT * DT / 2, x[1] + a * DT, x[2]]; P = add(mul(mul(F, P), tr(F)), Q);
    const scan = every > 0 && k % each === 0;
    if (scan) {
      fix(range(k), x[0], [1, 0, 0]);
      PILLARS.forEach((_, i) => { const h = pillarRange(x[0], i); fix(range(k, i), h, [(x[0] - PILLARS[i].x) / h, 0, 0]); });
    }
    out.push({ x, P, scan });
  }
  return out;
}
