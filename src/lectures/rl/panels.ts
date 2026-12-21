/** The figures of sections 1 to 9, 11 and 12. */
import { axes, canvas, disc, path, segment, type Box } from '../../lib/canvas';
import { BLUE, GREEN, ORANGE, WHITE } from '../../lib/colors';
import { $, input } from '../../lib/dom';
import { label, press } from '../../lib/figure';
import type { Point } from '../../lib/svg';
import agents from './agents.json';
import { FORCE, MAX_ANGLE, MAX_STEPS, NOMINAL, TAU, fallen, seeded, start, step } from './cartpole';
import { Runner, average, type Controller } from './draw';
import { lqrForce } from './lqr';
import { SETTINGS, collect, copy, learn, load, newAgent, newEnvs, optimizers, rightProbability, score, value, type Agent, type Sample } from './ppo';

const { abs, max, min, log, exp } = Math;
export const TRAINED = load(agents.trained), EARLY = load(agents.early), UNTRAINED = newAgent(seeded(agents.seed));
const push = (right: boolean) => (right ? FORCE : -FORCE);
export const ppo = (agent: Agent): Controller => s => push(rightProbability(agent, s) > 0.5);
const DEGREE = Math.PI / 180;

/** Section 1: random pushes, or the trained policy. */
export function goalFigure() {
  const runner = new Runner(1);
  let trained = false;
  const show = (on: boolean) => { trained = on; runner.restart(); if (on) press('goalTrained', 'goalRandom'); else press('goalRandom', 'goalTrained'); };
  $('goalRandom').onclick = () => show(false);
  $('goalTrained').onclick = () => show(true);
  show(false);
  return (passed: number) => {
    runner.tick(passed, trained ? ppo(TRAINED) : () => push(runner.random() < 0.5));
    const { g, w, h } = canvas('goalFig');
    runner.draw(g, w, h);
    $('goalNow').textContent = runner.text;
  };
}

/** Section 2: the reader is the agent, one step per click. */
export function playFigure() {
  const runner = new Runner(2);
  let chosen: number | null = null;
  const choose = (right: boolean) => {
    if (runner.over) { runner.restart(); chosen = null; return; }
    chosen = right ? 1 : 0;
    runner.act(push(right));
    if (right) press('pushRight', 'pushLeft'); else press('pushLeft', 'pushRight');
  };
  $('pushLeft').onclick = () => choose(false);
  $('pushRight').onclick = () => choose(true);
  addEventListener('keydown', e => {
    if ($('playPanel').hidden || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault(); choose(e.key === 'ArrowRight');
  });
  return () => {
    const { g, w, h } = canvas('playFig');
    runner.draw(g, w, h);
    const [x, v, theta, omega] = runner.s;
    $('loopAction').textContent = chosen === null ? 'waiting for you' : `a = ${chosen}: push ${chosen ? 'right' : 'left'}`;
    $('loopState').textContent = `s = [${x.toFixed(2)} m, ${v.toFixed(2)} m/s, ${(theta / DEGREE).toFixed(1)}°, ${omega.toFixed(2)} rad/s]${runner.over ? ', episode over' : chosen === null ? '' : ', r = 1'}`;
    $('playNow').textContent = runner.over === 'fell' ? `Terminated: it fell. Return ${runner.k}. Click again to start over.`
      : runner.over === 'end' ? `Truncated at ${MAX_STEPS} steps. Return ${MAX_STEPS}. Click again to start over.`
      : runner.k ? `Step ${runner.k}. Return so far: ${runner.k}.` : 'Choose the first push.';
    if (!runner.k) for (const id of ['pushLeft', 'pushRight']) $(id).setAttribute('aria-pressed', 'false');
  };
}

/** Section 3: how much a reward t steps ahead counts. */
export function discountFigure() {
  const STEPS = 200;
  return () => {
    const gamma = +input('gamma').value, { g, w, h } = canvas('discountFig'), box: Box = { l: 44, r: w - 14, t: 16, b: h - 28 };
    const X = (t: number) => box.l + ((box.r - box.l) * t) / STEPS, Y = (v: number) => box.b - (box.b - box.t) * v, ahead = 1 / (1 - gamma);
    axes(g, box, [0, 50, 100, 150, 200].map(t => [X(t), `${(t * TAU).toFixed(0)} s`]), [0, 0.5, 1].map(v => [Y(v), v]));
    g.fillStyle = GREEN;
    for (let t = 0; t < STEPS; t++) g.fillRect(X(t), Y(gamma ** t), max(1, X(1) - X(0) - 0.5), Y(0) - Y(gamma ** t));
    if (ahead <= STEPS) {
      g.strokeStyle = WHITE; g.setLineDash([5, 5]); g.lineWidth = 1.5; segment(g, [X(ahead), box.t], [X(ahead), box.b]); g.setLineDash([]);
      label(g, `${ahead.toFixed(0)} steps`, [X(ahead) + 8, box.t + 10], WHITE, 'left');
    }
    $('gammav').textContent = gamma.toFixed(3);
    $('discountNow').textContent = `All weights add up to 1/(1 − γ) = ${ahead.toFixed(0)} steps, or ${(ahead * TAU).toFixed(1)} s.`;
  };
}

/** Section 4: random pushes, or a rule that pushes towards the lean. */
export function ruleFigure() {
  const runner = new Runner(4), lean: Controller = s => push(s[2] > 0);
  const random = seeded(40), scores = { random: average(() => push(random() < 0.5), 100), lean: average(lean) };
  let rule = false;
  const show = (on: boolean) => { rule = on; runner.restart(); if (on) press('ruleLean', 'ruleRandom'); else press('ruleRandom', 'ruleLean'); };
  $('ruleRandom').onclick = () => show(false);
  $('ruleLean').onclick = () => show(true);
  show(false);
  return (passed: number) => {
    runner.tick(passed, rule ? lean : () => push(runner.random() < 0.5));
    const { g, w, h } = canvas('ruleFig');
    runner.draw(g, w, h);
    $('ruleNow').textContent = `${runner.text} On average, it lasts ${(rule ? scores.lean : scores.random).toFixed(0)} steps.`;
  };
}

/** Section 5: the probability of pushing right, over the tilt. */
export function policyFigure() {
  let agent = UNTRAINED;
  const show = (trained: boolean) => { agent = trained ? TRAINED : UNTRAINED; if (trained) press('netTrained', 'netNew'); else press('netNew', 'netTrained'); };
  $('netNew').onclick = () => show(false);
  $('netTrained').onclick = () => show(true);
  show(false);
  return () => {
    const spin = +input('spin').value, { g, w, h } = canvas('policyFig'), box: Box = { l: 52, r: w - 16, t: 14, b: h - 30 }, most = MAX_ANGLE / DEGREE;
    const X = (deg: number) => box.l + ((box.r - box.l) * (deg + most)) / (2 * most), Y = (p: number) => box.b - (box.b - box.t) * p;
    axes(g, box, [-12, -6, 0, 6, 12].map(d => [X(d), `${d}°`]), [0, 0.5, 1].map(p => [Y(p), p]));
    const points: Point[] = [];
    for (let d = -most; d <= most + 1e-9; d += 0.25) points.push([X(d), Y(rightProbability(agent, [0, 0, d * DEGREE, spin]))]);
    path(g, { color: GREEN }, points, 3);
    $('spinv').textContent = `${spin.toFixed(2)} rad/s`;
    const p = rightProbability(agent, [0, 0, 3 * DEGREE, spin]);
    $('policyNow').textContent = `Leaning 3° to the right: it pushes right with probability ${p.toFixed(2)}.`;
  };
}

/** One episode of the half-trained policy, with actions drawn at random from it. */
function sampledEpisode(agent: Agent, seed: number) {
  const random = seeded(seed), list: Sample[] = [];
  let s = start(random), fresh = true;
  for (let k = 0; k < MAX_STEPS; k++) {
    const p = rightProbability(agent, s), a = random() < p ? 1 : 0, next = step(s, push(a === 1));
    list.push({ s, a, logp: log(a ? p : 1 - p), v: value(agent, s), r: 1, start: fresh });
    fresh = false; s = next;
    if (fallen(s)) return { list, last: { s, fresh: true } };
  }
  return { list, last: { s, fresh: false } };
}

/** Section 6: value and advantage along one episode that ends in a fall. */
export function advantageFigure() {
  const { list, last } = sampledEpisode(EARLY, 102), n = list.length;
  return () => {
    const lambda = +input('lambda').value, scored = score(list, EARLY, last, { ...SETTINGS, lambda });
    const span = (n + 5) * TAU;
    const chart = (id: string, lo: number, hi: number, ticks: number[]) => {
      const { g, w, h } = canvas(id), box: Box = { l: 52, r: w - 14, t: 10, b: h - 26 };
      const X = (k: number) => box.l + ((box.r - box.l) * k * TAU) / span, Y = (v: number) => box.b - ((box.b - box.t) * (v - lo)) / (hi - lo);
      axes(g, box, [0, 1, 2].filter(t => t <= span).map(t => [box.l + ((box.r - box.l) * t) / span, `${t} s`]), ticks.map(v => [Y(v), v]));
      return { g, X, Y, box };
    };
    const top = chart('valueFig', 0, 50, [0, 25, 50]);
    path(top.g, { color: BLUE }, list.map((x, k): Point => [top.X(k), top.Y(x.v)]), 2.5);
    let G = 0;
    const real: Point[] = [];
    for (let k = n - 1; k >= 0; k--) { G = 1 + SETTINGS.gamma * G; real.unshift([top.X(k), top.Y(G)]); }
    path(top.g, { color: WHITE, implicit: true }, real, 2);
    const most = 1.15 * max(1, ...scored.map(x => abs(x.adv))), tick = Math.floor(most / 1.15), bottom = chart('advFig', -most, most, [-tick, 0, tick]);
    for (const [k, x] of scored.entries()) {
      bottom.g.fillStyle = x.adv >= 0 ? GREEN : ORANGE;
      bottom.g.fillRect(bottom.X(k), min(bottom.Y(x.adv), bottom.Y(0)), max(1, bottom.X(1) - bottom.X(0) - 0.6), abs(bottom.Y(x.adv) - bottom.Y(0)));
    }
    $('lambdav').textContent = lambda.toFixed(2);
    const blamed = scored.filter(x => x.adv < 0).length;
    $('advNow').textContent = `It fell after ${n} steps. ${blamed} of the actions were worse than expected.`;
  };
}

/** Sections 7 and 8: one batch learned 20 times; how far each probability moved. */
export function clipFigure() {
  const random = seeded(5), envs = newEnvs(SETTINGS.envs, random);
  for (let warm = 0; warm < 3; warm++) collect(EARLY, envs, SETTINGS, random, []);
  const samples = collect(EARLY, envs, SETTINGS, random, []), CLIPS = [Infinity, 0.05, 0.1, 0.2, 0.3, 0.5], cache = new Map<number, number[]>();
  const mean = samples.reduce((s, x) => s + x.adv, 0) / samples.length, sd = Math.sqrt(samples.reduce((s, x) => s + (x.adv - mean) ** 2, 0) / samples.length);
  const ratios = (clip: number) => {
    if (!cache.has(clip)) {
      const agent = copy(EARLY);
      learn(agent, samples, optimizers(agent), SETTINGS, clip, SETTINGS.rate);
      cache.set(clip, samples.map(x => { const p = rightProbability(agent, x.s); return (x.a ? p : 1 - p) / exp(x.logp); }));
    }
    return cache.get(clip)!;
  };
  return () => {
    const clip = CLIPS[+input('clip').value], rho = ratios(clip), { g, w, h } = canvas('clipFig'), box: Box = { l: 52, r: w - 16, t: 14, b: h - 30 };
    const X = (a: number) => box.l + ((box.r - box.l) * (a + 3)) / 6, Y = (r: number) => box.b - ((box.b - box.t) * (log(r) + log(10))) / (2 * log(10));
    if (clip < Infinity) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(box.l, Y(1 + clip), box.r - box.l, Y(1 - clip) - Y(1 + clip)); }
    axes(g, box, [-3, -2, -1, 0, 1, 2, 3].map(a => [X(a), a]), [0.1, 0.5, 1, 2, 10].map(r => [Y(r), r]));
    g.strokeStyle = '#555'; g.lineWidth = 1; segment(g, [X(0), box.t], [X(0), box.b]);
    samples.forEach((x, i) => {
      const a = max(-2.95, min(2.95, (x.adv - mean) / sd));
      g.fillStyle = a >= 0 ? GREEN : ORANGE; disc(g, [X(a), Y(max(0.1, min(10, rho[i])))], 3);
    });
    $('clipv').textContent = clip === Infinity ? 'none' : String(clip);
    const sorted = [...rho].sort((a, b) => a - b), q = (f: number) => sorted[Math.round(f * (sorted.length - 1))];
    $('clipNow').textContent = `Ratios from ${q(0).toFixed(2)} to ${q(1).toFixed(2)}.`;
  };
}

/** Section 9: the four steps of a round of PPO, and what is left when it is used. */
export function archFigure() {
  const STEPS = [
    '1. Play: 8 cart-poles, 32 steps each. The actor draws each action from its probabilities.',
    '2. Keep: every step goes into the batch, with the probability π_old that the actor gave.',
    '3. Judge: the critic gives V(s), and GAE turns it into an advantage for every action.',
    '4. Learn: one loss updates the actor and the critic, 20 times over the batch. Then back to 1.',
  ];
  let use = false, step = 0;
  const show = () => {
    document.querySelectorAll<SVGGElement>('#archFig g[data-part]').forEach(g => g.classList.toggle('off', use ? !g.dataset.part!.includes('use') : step > 0 && !g.dataset.part!.split(' ').includes(String(step))));
    $('archEnv').textContent = use ? 'the cart-pole' : '8 cart-poles';
    $('archAction').textContent = use ? 'action a, the likelier one' : 'action a, drawn at random';
    $('archStepRow').hidden = use;
    $('archStepv').textContent = step ? `${step} of 4` : 'All';
    $('archNow').textContent = use ? 'Only the actor is left. It takes the likelier action. The critic, the batch and the loss are not needed.'
      : step ? STEPS[step - 1] : 'One round: 1 play, 2 keep, 3 judge, 4 learn, and then again from 1. Press › to go through it.';
    if (use) press('archUse', 'archTrain'); else press('archTrain', 'archUse');
  };
  $('archTrain').onclick = () => { use = false; show(); };
  $('archUse').onclick = () => { use = true; show(); };
  const move = (by: number) => { step = (step + by + 5) % 5; show(); };
  $('archPrev').onclick = () => move(-1);
  $('archNext').onclick = () => move(1);
  addEventListener('keydown', e => {
    if ($('archPanel').hidden || use || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1);
  });
  show();
  return () => {};
}

/** Section 11: the same controllers on a longer or shorter pole. */
export function lengthFigure() {
  const SCALES = [0.25, 0.5, 1, 2, 4, 8], cache = new Map<string, number>(), runner = new Runner(10);
  let useLqr = false;
  const show = (lqr: boolean) => { useLqr = lqr; runner.restart(); if (lqr) press('lenLqr', 'lenPpo'); else press('lenPpo', 'lenLqr'); };
  $('lenPpo').onclick = () => show(false);
  $('lenLqr').onclick = () => show(true);
  input('scale').oninput = () => runner.restart();
  show(false);
  return (passed: number) => {
    const scale = SCALES[+input('scale').value], pole = { ...NOMINAL, length: NOMINAL.length * scale }, key = `${scale} ${useLqr}`, control = useLqr ? lqrForce : ppo(TRAINED);
    runner.pole = pole;
    if (!cache.has(key)) cache.set(key, average(control, 10, pole, 2000));
    runner.tick(passed, control);
    const { g, w, h } = canvas('lengthFig');
    runner.draw(g, w, h);
    $('scalev').textContent = `${scale}×`;
    $('lengthNow').textContent = `${runner.text} Over 10 episodes: ${cache.get(key)!.toFixed(0)} steps on average.`;
  };
}

/** Section 12: the force of each controller over time, from the same start. */
export function compareFigure() {
  const STARTS: [string, number[]][] = [['the usual start', start(seeded(1000))], ['tilted 0.2 rad', [0, 0, 0.2, 0]], ['2 m from the middle', [2, 0, 0, 0]]];
  const run = (control: Controller, first: number[]) => {
    const states = [first], forces: number[] = [];
    for (let k = 0; k < MAX_STEPS; k++) { forces.push(control(states[k])); states.push(step(states[k], forces[k])); if (fallen(states[k + 1])) break; }
    return { states, forces };
  };
  const runs = STARTS.map(([, s]) => [run(ppo(TRAINED), s), run(lqrForce, s)]);
  return () => {
    const which = +input('from').value, [p, l] = runs[which], SPAN = 3, { g, w, h } = canvas('compareFig'), box: Box = { l: 52, r: w - 14, t: 12, b: h - 26 };
    const X = (k: number) => box.l + ((box.r - box.l) * k * TAU) / SPAN, Y = (f: number) => box.b - ((box.b - box.t) * (f + 12)) / 24;
    axes(g, box, [0, 1, 2, 3].map(t => [box.l + ((box.r - box.l) * t) / SPAN, `${t} s`]), [-10, 0, 10].map(f => [Y(f), `${f} N`]));
    const line = (f: number[], color: string, width: number) => path(g, { color }, f.slice(0, SPAN / TAU).map((v, k): Point => [X(k), Y(v)]), width);
    line(p.forces, WHITE, 1.5); line(l.forces, BLUE, 2.5);
    const tilt = (r: typeof p) => max(...r.states.map(s => abs(s[2]))) / DEGREE, steps = (r: typeof p) => r.forces.length;
    $('fromv').textContent = STARTS[which][0];
    $('compareTilt').innerHTML = `<tr><th></th><th>Steps</th><th>Largest tilt</th><th>Mean |F|</th></tr>` + [['PPO', p], ['LQR', l]].map(([name, r]) => {
      const run = r as typeof p;
      return `<tr><td>${name}</td><td>${steps(run)}</td><td>${tilt(run).toFixed(1)}°</td><td>${(run.forces.reduce((s, f) => s + abs(f), 0) / run.forces.length).toFixed(1)} N</td></tr>`;
    }).join('');
  };
}
