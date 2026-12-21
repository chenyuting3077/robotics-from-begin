/** CartPole-v1 of Gymnasium: a cart pushed left or right with 10 N, and a pole hinged on top. State: x, ẋ, θ, θ̇. */
export const GRAVITY = 9.8, CART = 1, POLE = 0.1, HALF_LENGTH = 0.5, FORCE = 10, TAU = 0.02;
export const MAX_ANGLE = (12 * Math.PI) / 180, MAX_X = 2.4, MAX_STEPS = 500;

export interface Pole { length: number; mass: number }
export const NOMINAL: Pole = { length: HALF_LENGTH, mass: POLE };

/** One Euler step with a force in newtons, as Gymnasium computes it. */
export function step([x, v, theta, omega]: number[], force: number, { length, mass }: Pole = NOMINAL): number[] {
  const total = CART + mass, c = Math.cos(theta), s = Math.sin(theta);
  const temp = (force + mass * length * omega * omega * s) / total;
  const alpha = (GRAVITY * s - c * temp) / (length * (4 / 3 - (mass * c * c) / total));
  const a = temp - (mass * length * alpha * c) / total;
  return [x + TAU * v, v + TAU * a, theta + TAU * omega, omega + TAU * alpha];
}

export const fallen = ([x, , theta]: number[]) => Math.abs(x) > MAX_X || Math.abs(theta) > MAX_ANGLE;

/** A start like Gymnasium's reset: every number uniform in ±0.05. */
export const start = (random: () => number) => [0, 0, 0, 0].map(() => 0.1 * random() - 0.05);

/** mulberry32: a small seeded generator, so that every run can be repeated. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Policy = (state: number[]) => number;

/** Runs one episode; actions are 0 (push left) and 1 (push right). */
export function episode(policy: Policy, random: () => number, pole: Pole = NOMINAL, first = start(random)) {
  const states = [first], actions: number[] = [];
  for (let k = 0; k < MAX_STEPS; k++) {
    const a = policy(states[k]);
    actions.push(a);
    states.push(step(states[k], a ? FORCE : -FORCE, pole));
    if (fallen(states[k + 1])) break;
  }
  return { states, actions, steps: actions.length };
}
