/** Clipped LQR on the same cart-pole, from a linearization of its Euler step, with the weights of the course. */
import { FORCE, step } from './cartpole';

const S = [0, 1, 2, 3], Q = [1, 0.1, 10, 0.1], R = 0.01, EPS = 1e-6;
const column = (f: (d: number) => number[]) => S.map(i => (f(EPS)[i] - f(-EPS)[i]) / (2 * EPS));
const A = S.map(j => column(d => step(S.map(i => (i === j ? d : 0)), 0))), B = column(d => step([0, 0, 0, 0], d));
const a = (i: number, j: number) => A[j][i];

/** The gain where the Riccati recursion stops changing. */
function gain() {
  let P = S.map(i => S.map(j => (i === j ? Q[i] : 0))), K = [0, 0, 0, 0];
  for (let n = 0; n < 20000; n++) {
    const PB = S.map(i => S.reduce((s, j) => s + P[i][j] * B[j], 0)), size = R + S.reduce((s, i) => s + B[i] * PB[i], 0);
    const PA = S.map(i => S.map(j => S.reduce((s, k) => s + P[i][k] * a(k, j), 0)));
    K = S.map(j => S.reduce((s, i) => s + PB[i] * a(i, j), 0) / size);
    const next = S.map(i => S.map(j => (i === j ? Q[i] : 0) + S.reduce((s, k) => s + a(k, i) * PA[k][j], 0) - size * K[i] * K[j]));
    // Rounding makes P lose its symmetry, and the unstable pole then makes that error grow.
    P = S.map(i => S.map(j => (next[i][j] + next[j][i]) / 2));
  }
  return K;
}

export const K = gain();
export const lqrForce = (s: number[]) => Math.max(-FORCE, Math.min(FORCE, -S.reduce((sum, i) => sum + K[i] * s[i], 0)));
