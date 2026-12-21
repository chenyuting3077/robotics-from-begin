/** PPO with two small networks, set up like the course: Stable-Baselines3 with the RL Zoo settings for CartPole-v1. */
import { MAX_STEPS, FORCE, fallen, seeded, start, step } from './cartpole';

export const SETTINGS = { envs: 8, steps: 32, epochs: 20, gamma: 0.98, lambda: 0.8, clip: 0.2, rate: 1e-3, valueWeight: 0.5, total: 100_000 };
export type Settings = typeof SETTINGS;

const HIDDEN = 64;

/** A network 4 → 64 → 64 → out with tanh, in one flat array of weights. */
class Net {
  readonly sizes: number[];
  readonly w: Float64Array;
  readonly offsets: number[] = [];
  constructor(out: number, random: () => number, lastGain: number) {
    this.sizes = [4, HIDDEN, HIDDEN, out];
    let n = 0;
    for (let l = 0; l < 3; l++) { this.offsets.push(n); n += this.sizes[l + 1] * this.sizes[l] + this.sizes[l + 1]; }
    this.w = new Float64Array(n);
    for (let l = 0; l < 3; l++) orthogonal(this.w, this.offsets[l], this.sizes[l + 1], this.sizes[l], l < 2 ? Math.SQRT2 : lastGain, random);
    this.acts = this.sizes.map(k => new Float64Array(k));
    this.deltas = this.sizes.map(k => new Float64Array(k));
  }
  private readonly acts: Float64Array[];
  private readonly deltas: Float64Array[];
  /** The output stays valid until the next call; the activations are kept for `backward`. */
  forward(x: ArrayLike<number>) {
    const acts = this.acts;
    for (let j = 0; j < 4; j++) acts[0][j] = x[j];
    for (let l = 0; l < 3; l++) {
      const into = this.sizes[l], out = this.sizes[l + 1], o = this.offsets[l], bias = o + out * into, input = acts[l], y = acts[l + 1], w = this.w;
      for (let i = 0; i < out; i++) {
        let sum = w[bias + i];
        for (let j = 0, r = o + i * into; j < into; j++) sum += w[r + j] * input[j];
        y[i] = l < 2 ? Math.tanh(sum) : sum;
      }
    }
    return acts[3];
  }
  /** Adds the gradient of the last forward pass to `grad`, given the gradient of the output. */
  backward(dOut: ArrayLike<number>, grad: Float64Array) {
    const w = this.w;
    let d = this.deltas[3];
    for (let i = 0; i < d.length; i++) d[i] = dOut[i];
    for (let l = 2; l >= 0; l--) {
      const into = this.sizes[l], out = this.sizes[l + 1], o = this.offsets[l], bias = o + out * into, x = this.acts[l], dx = this.deltas[l];
      dx.fill(0);
      for (let i = 0; i < out; i++) {
        const di = d[i];
        if (!di) continue;
        grad[bias + i] += di;
        for (let j = 0, r = o + i * into; j < into; j++) { grad[r + j] += di * x[j]; dx[j] += w[r + j] * di; }
      }
      if (l) for (let j = 0; j < into; j++) dx[j] *= 1 - x[j] * x[j];
      d = dx;
    }
  }
}

function orthogonal(w: Float64Array, at: number, rows: number, cols: number, gain: number, random: () => number) {
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const tall = rows >= cols, n = tall ? rows : cols, k = tall ? cols : rows, v = Array.from({ length: k }, () => Array.from({ length: n }, normal));
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < i; j++) { const dot = v[i].reduce((s, x, m) => s + x * v[j][m], 0); v[i] = v[i].map((x, m) => x - dot * v[j][m]); }
    const norm = Math.hypot(...v[i]); v[i] = v[i].map(x => x / norm);
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) w[at + r * cols + c] = gain * (tall ? v[c][r] : v[r][c]);
}

/** Adam, with Stable-Baselines3's epsilon. */
function adam(size: number) {
  const m = new Float64Array(size), v = new Float64Array(size);
  let t = 0;
  return (w: Float64Array, g: Float64Array, rate: number) => {
    t++;
    const c1 = 1 - 0.9 ** t, c2 = 1 - 0.999 ** t;
    for (let i = 0; i < size; i++) {
      m[i] = 0.9 * m[i] + 0.1 * g[i]; v[i] = 0.999 * v[i] + 0.001 * g[i] * g[i];
      w[i] -= (rate * m[i]) / c1 / (Math.sqrt(v[i] / c2) + 1e-5);
    }
  };
}

const softmax = (o: ArrayLike<number>) => { const a = o[0], b = o[1]; const p = 1 / (1 + Math.exp(a - b)); return [1 - p, p]; };

export interface Agent { actor: Net; critic: Net }
export interface Saved { actor: string; critic: string }

const encode = (w: Float64Array) => btoa(String.fromCharCode(...new Uint8Array(Float32Array.from(w).buffer)));
const decode = (text: string, into: Float64Array) => into.set(new Float32Array(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer));
export const save = (agent: Agent): Saved => ({ actor: encode(agent.actor.w), critic: encode(agent.critic.w) });
/** Weights are kept as float32, which is plenty for acting. */
export function load(saved: Saved): Agent {
  const none = () => 0.5, agent = { actor: new Net(2, none, 1), critic: new Net(1, none, 1) };
  decode(saved.actor, agent.actor.w); decode(saved.critic, agent.critic.w);
  return agent;
}
/** Probability of pushing right. */
export const rightProbability = (agent: Agent, s: number[]) => softmax(agent.actor.forward(s))[1];
export const value = (agent: Agent, s: number[]) => agent.critic.forward(s)[0];
export const copy = (agent: Agent): Agent => { const c = load(save(agent)); c.actor.w.set(agent.actor.w); c.critic.w.set(agent.critic.w); return c; };
export const greedy = (agent: Agent) => (s: number[]) => (rightProbability(agent, s) > 0.5 ? 1 : 0);

export interface Sample { s: number[]; a: number; logp: number; v: number; r: number; start: boolean }
export interface Scored extends Sample { adv: number; target: number }
type Step = ReturnType<typeof adam>;
export const optimizers = (agent: Agent) => ({ actor: adam(agent.actor.w.length), critic: adam(agent.critic.w.length) });

/** Advantages with GAE, for one environment; `last` is the state after the batch, and whether it starts a new episode. */
export function score(list: Sample[], agent: Agent, last: { s: number[]; fresh: boolean }, set: Settings): Scored[] {
  const out: Scored[] = [];
  let gae = 0, nextValue = value(agent, last.s), nextStart = last.fresh;
  for (let t = list.length - 1; t >= 0; t--) {
    const x = list[t], go = nextStart ? 0 : 1, delta = x.r + set.gamma * nextValue * go - x.v;
    gae = delta + set.gamma * set.lambda * go * gae;
    out.unshift({ ...x, adv: gae, target: gae + x.v });
    nextValue = x.v; nextStart = x.start;
  }
  return out;
}

/** `epochs` steps of Adam on the clipped loss, all samples in one batch. Returns the share of samples that were clipped. */
export function learn(agent: Agent, samples: Scored[], step: { actor: Step; critic: Step }, set: Settings, clip: number, rate: number) {
  const gA = new Float64Array(agent.actor.w.length), gC = new Float64Array(agent.critic.w.length), n = samples.length;
  const mean = samples.reduce((s, x) => s + x.adv, 0) / n, sd = Math.sqrt(samples.reduce((s, x) => s + (x.adv - mean) ** 2, 0) / (n - 1)) + 1e-8;
  let clipped = 0;
  for (let epoch = 0; epoch < set.epochs; epoch++) {
    gA.fill(0); gC.fill(0); clipped = 0;
    for (const x of samples) {
      const adv = (x.adv - mean) / sd, prob = softmax(agent.actor.forward(x.s)), ratio = prob[x.a] / Math.exp(x.logp);
      const free = ratio * adv <= Math.min(Math.max(ratio, 1 - clip), 1 + clip) * adv;
      if (!free) clipped++;
      const dLogp = free ? (-adv * ratio) / n : 0;
      if (dLogp) agent.actor.backward([dLogp * ((x.a === 0 ? 1 : 0) - prob[0]), dLogp * ((x.a === 1 ? 1 : 0) - prob[1])], gA);
      const v = agent.critic.forward(x.s)[0];
      agent.critic.backward([(set.valueWeight * 2 * (v - x.target)) / n], gC);
    }
    let norm = 0;
    for (const g of [gA, gC]) for (let i = 0; i < g.length; i++) norm += g[i] * g[i];
    const scale = Math.min(1, 0.5 / (Math.sqrt(norm) + 1e-6));
    if (scale < 1) for (const g of [gA, gC]) for (let i = 0; i < g.length; i++) g[i] *= scale;
    step.actor(agent.actor.w, gA, rate); step.critic(agent.critic.w, gC, rate);
  }
  return clipped / n;
}

/** Plays `steps` steps in each environment with actions drawn from the policy. Finished episodes go to `finished`. */
export function collect(agent: Agent, envs: { s: number[]; k: number; ret: number; fresh: boolean }[], set: Settings, random: () => number, finished: number[]) {
  const batch: Sample[][] = envs.map(() => []);
  for (let t = 0; t < set.steps; t++) envs.forEach((e, i) => {
    const p = rightProbability(agent, e.s), a = random() < p ? 1 : 0, v = value(agent, e.s);
    let s = step(e.s, a ? FORCE : -FORCE), r = 1;
    e.k++; e.ret++;
    const end = fallen(s), cut = !end && e.k >= MAX_STEPS;
    // A time limit is not a fall: the state after it still has value, so it is added to the reward.
    if (cut) r += set.gamma * value(agent, s);
    batch[i].push({ s: e.s, a, logp: Math.log(a ? p : 1 - p), v, r, start: e.fresh });
    e.fresh = end || cut;
    if (e.fresh) { finished.push(e.ret); s = start(random); e.k = e.ret = 0; }
    e.s = s;
  });
  return batch.flatMap((list, i) => score(list, agent, envs[i], set));
}

export const newEnvs = (n: number, random: () => number) => Array.from({ length: n }, () => ({ s: start(random), k: 0, ret: 0, fresh: true }));
export const newAgent = (random: () => number): Agent => ({ actor: new Net(2, random, 0.01), critic: new Net(1, random, 1) });

/** Trains step by step: every call of `next` collects one batch and learns from it. Rate and clip fall linearly to zero. */
export function trainer(seed: number, set: Settings = SETTINGS) {
  const random = seeded(seed), agent = newAgent(random), step = optimizers(agent), envs = newEnvs(set.envs, random), finished: number[] = [];
  let done = 0;
  const next = () => {
    const progress = 1 - done / set.total, samples = collect(agent, envs, set, random, finished);
    done += samples.length;
    const clipped = learn(agent, samples, step, set, set.clip * progress, set.rate * progress);
    return { done, returns: finished.splice(0), clipped };
  };
  return { agent, next, get done() { return done; } };
}
