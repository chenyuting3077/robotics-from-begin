/** The cart-pole on a canvas, and a runner that plays it in real time. */
import { disc, segment } from '../../lib/canvas';
import { GREEN, ORANGE, WHITE } from '../../lib/colors';
import type { Point } from '../../lib/svg';
import { FORCE, MAX_STEPS, MAX_X, NOMINAL, TAU, fallen, seeded, start, step, type Pole } from './cartpole';

export function drawCart(g: CanvasRenderingContext2D, w: number, h: number, [x, , theta]: number[], force: number, pole: Pole = NOMINAL, color = WHITE) {
  const k = Math.min(w / (2 * MAX_X + 0.9), (h - 40) / (2 * pole.length + 0.45)), ground = Math.min(h - 18, h / 2 + k * (pole.length + 0.2)), at = (m: number) => w / 2 + k * m;
  g.lineWidth = 2; g.strokeStyle = '#444'; segment(g, [at(-MAX_X - 0.3), ground], [at(MAX_X + 0.3), ground]);
  g.strokeStyle = ORANGE; g.lineWidth = 3;
  [-1, 1].forEach(side => segment(g, [at(side * MAX_X), ground - 9], [at(side * MAX_X), ground + 6]));
  const cw = Math.max(36, 0.5 * k), ch = Math.max(20, 0.28 * k), top: Point = [at(x), ground - ch - 4];
  g.fillStyle = '#2b2f33'; g.strokeStyle = '#666'; g.lineWidth = 1.5;
  g.beginPath(); g.roundRect(at(x) - cw / 2, ground - ch - 4, cw, ch, 4); g.fill(); g.stroke();
  g.fillStyle = '#666'; [-1, 1].forEach(side => disc(g, [at(x) + (side * cw) / 3, ground - 4], 4));
  const tip: Point = [top[0] + 2 * pole.length * k * Math.sin(theta), top[1] - 2 * pole.length * k * Math.cos(theta)];
  g.strokeStyle = g.fillStyle = color; g.lineWidth = 6; g.lineCap = 'round'; segment(g, top, tip); g.lineCap = 'butt';
  disc(g, top, 4);
  if (force) {
    const y = ground - ch / 2 - 4, from = at(x) + (Math.sign(force) * cw) / 2 + Math.sign(force) * 6, len = 34 * Math.abs(force) / FORCE;
    g.strokeStyle = g.fillStyle = GREEN; g.lineWidth = 4; segment(g, [from, y], [from + Math.sign(force) * (len - 8), y]);
    g.beginPath(); g.moveTo(from + Math.sign(force) * len, y); g.lineTo(from + Math.sign(force) * (len - 11), y - 7); g.lineTo(from + Math.sign(force) * (len - 11), y + 7); g.fill();
  }
}

export type Controller = (s: number[]) => number;

/** Plays episodes one after another, at `speed` times real time; a fallen pole stays on screen for a moment. */
export class Runner {
  s: number[] = []; k = 0; force = 0; over: 'fell' | 'end' | '' = ''; wait = 0; private time = 0;
  readonly random: () => number;
  constructor(seed: number, public pole: Pole = NOMINAL) { this.random = seeded(seed); this.restart(); }
  restart(first = start(this.random)) { this.s = first; this.k = 0; this.force = 0; this.over = ''; this.wait = 0; this.time = 0; }
  act(force: number) {
    this.force = force;
    this.s = step(this.s, force, this.pole);
    this.k++;
    if (fallen(this.s)) this.over = 'fell'; else if (this.k >= MAX_STEPS) this.over = 'end';
  }
  tick(passed: number, control: Controller, speed = 1, pause = 1.2) {
    if (this.over) { this.wait += passed; if (this.wait > pause) this.restart(); return; }
    this.time += passed * speed;
    while (this.time >= TAU && !this.over) {
      this.time -= TAU;
      this.act(control(this.s));
    }
  }
  draw(g: CanvasRenderingContext2D, w: number, h: number) { drawCart(g, w, h, this.s, this.force, this.pole, this.over === 'fell' ? ORANGE : WHITE); }
  get text() {
    return this.over === 'fell' ? `It fell after ${this.k} steps.` : this.over === 'end' ? `${MAX_STEPS} steps: the episode is over. It never fell.` : `Step ${this.k}.`;
  }
}

/** Steps survived, averaged over `n` episodes with fixed starts. */
export function average(control: Controller, n = 20, pole: Pole = NOMINAL, seed = 1000) {
  let sum = 0;
  for (let e = 0; e < n; e++) {
    let s = start(seeded(seed + e)), k = 0;
    for (; k < MAX_STEPS; k++) { s = step(s, control(s), pole); if (fallen(s)) { k++; break; } }
    sum += k;
  }
  return sum / n;
}
