/** Section 10: PPO trains in the browser; the cart-pole shows the policy as it is now. */
import { axes, canvas, path, type Box } from '../../lib/canvas';
import { GREEN } from '../../lib/colors';
import { $, input } from '../../lib/dom';
import type { Point } from '../../lib/svg';
import { MAX_STEPS, seeded } from './cartpole';
import { Runner, average } from './draw';
import { SETTINGS, newAgent } from './ppo';
import { ppo } from './panels';

const TEST_EVERY = 1024;

export function trainFigure() {
  const agent = newAgent(seeded(0)), runner = new Runner(9), episodes: Point[] = [], means: Point[] = [];
  let worker: Worker | null = null, going = false, done = 0, seconds = 0, started = 0;
  const label = () => {
    $('trainGo').textContent = going ? 'Pause' : done ? 'Go on' : 'Train';
    $('trainGo').setAttribute('aria-pressed', String(going));
  };
  const reset = () => {
    worker?.terminate(); worker = null; going = false; done = 0; seconds = 0; episodes.length = means.length = 0;
    const fresh = newAgent(seeded(+input('seed').value));
    agent.actor.w.set(fresh.actor.w);
    runner.restart(); label();
  };
  $('trainGo').onclick = () => {
    if (done >= SETTINGS.total) return;
    if (!worker) {
      worker = new Worker(new URL('./train.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }: MessageEvent<{ done: number; returns: number[]; actor: Float64Array }>) => {
        seconds += (performance.now() - started) / 1000; started = performance.now();
        for (const r of data.returns) episodes.push([data.done, r]);
        done = data.done; agent.actor.w.set(data.actor);
        if (done % TEST_EVERY < SETTINGS.envs * SETTINGS.steps) means.push([done, average(ppo(agent), 5, undefined, done)]);
        if (done >= SETTINGS.total) { going = false; label(); }
      };
      means.push([0, average(ppo(agent), 5, undefined, 0)]);
      worker.postMessage({ go: true, seed: +input('seed').value });
    } else worker.postMessage({ go: !going });
    going = !going; started = performance.now(); label();
  };
  $('trainReset').onclick = reset;
  input('seed').oninput = () => { $('seedv').textContent = input('seed').value; reset(); };
  $('seedv').textContent = input('seed').value;
  reset();
  return (passed: number) => {
    runner.tick(passed, ppo(agent));
    const view = canvas('trainFig');
    runner.draw(view.g, view.w, view.h);
    const { g, w, h } = canvas('trainCurve'), box: Box = { l: 48, r: w - 14, t: 10, b: h - 26 }, span = Math.max(20_000, Math.ceil(done / 20_000) * 20_000);
    const X = (k: number) => box.l + ((box.r - box.l) * k) / span, Y = (r: number) => box.b - ((box.b - box.t) * r) / MAX_STEPS;
    axes(g, box, [0, span / 2, span].map(k => [X(k), `${k / 1000}k`]), [0, 250, 500].map(r => [Y(r), r]));
    g.fillStyle = 'rgba(255,255,255,.25)';
    for (const [k, r] of episodes) g.fillRect(X(k) - 1, Y(r) - 1, 2, 2);
    path(g, { color: GREEN }, means.map(([k, r]): Point => [X(k), Y(r)]), 2.5);
    $('trainNow').textContent = done ? `${done.toLocaleString('en')} of ${SETTINGS.total.toLocaleString('en')} steps, ${seconds.toFixed(0)} s. ${runner.text}` : `The network is untrained. ${runner.text}`;
  };
}
