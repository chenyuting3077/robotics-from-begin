/** The two floor figures of lecture 2, flat on a canvas: frame map, frame base_link turned by θ from it, and one point seen in both. Usage: drawFrames('headCv', 'point', 90) */
import { canvas, path, disc } from '../../lib/canvas';
import { GREEN, GREY, ORANGE, WHITE, YELLOW } from '../../lib/colors';
import { arrow, label } from '../../lib/figure';
import type { Point } from '../../lib/svg';

/** The point, in map: 1 along map x and 3 along map y; at θ = 45° it is (2.83, 1.41) in base_link, so it is in the first quarter of both. */
export const P: [number, number] = [1, 3];
const D = Math.PI / 180, AXIS = 1.6;

/** `point`: one point read in two grids, as in 3Blue1Brown's change of basis. `turn`: map's grid turns by `t` of θ into base_link's, carrying the point at ᵇp, as in 3Blue1Brown's linear transformations; the faint map grid stays behind. */
export function drawFrames(id: string, mode: 'point' | 'turn', theta: number, t = 1) {
  const { g, w, h } = canvas(id), s = Math.min(w / 5.2, h / 4.8), O: Point = [w * 0.3, h * 0.8];
  const at = ([x, y]: [number, number]): Point => [O[0] + x * s, O[1] - y * s];
  const turned = theta * t * D, bx: [number, number] = [Math.cos(turned), Math.sin(turned)], by: [number, number] = [-Math.sin(turned), Math.cos(turned)];
  const scale = (v: [number, number], k: number): [number, number] => [v[0] * k, v[1] * k];

  g.lineWidth = 1; g.strokeStyle = '#2a2e33';
  for (let k = -4; k <= 6; k++) { g.beginPath(); g.moveTo(...at([k, -4])); g.lineTo(...at([k, 4])); g.moveTo(...at([-4, k])); g.lineTo(...at([6, k])); g.stroke(); }
  const u = P[0] * Math.cos(theta * D) + P[1] * Math.sin(theta * D), v = -P[0] * Math.sin(theta * D) + P[1] * Math.cos(theta * D);
  g.strokeStyle = 'rgba(120,170,255,0.28)'; g.lineWidth = 1;
  for (let k = -6; k <= 6; k++) {
    const a = scale(bx, k), b = scale(by, k);
    g.beginPath(); g.moveTo(...at([a[0] - 7 * by[0], a[1] - 7 * by[1]])); g.lineTo(...at([a[0] + 7 * by[0], a[1] + 7 * by[1]]));
    g.moveTo(...at([b[0] - 7 * bx[0], b[1] - 7 * bx[1]])); g.lineTo(...at([b[0] + 7 * bx[0], b[1] + 7 * bx[1]])); g.stroke();
  }
  arrow(g, at([0, 0]), at([3.6, 0]), GREY); arrow(g, at([0, 0]), at([0, 3.7]), GREY);
  label(g, 'map x', at([3.6, -0.3]), GREY); label(g, 'map y', at([-0.45, 3.7]), GREY);

  if (mode === 'turn' && t < 1) { path(g, { color: '#555', implicit: true }, [at(scale(bx, AXIS)), at([0, 0]), at(scale(by, AXIS))], 1.5); }
  if (Math.abs(theta * t) > 1) {
    g.strokeStyle = YELLOW; g.lineWidth = 2.5; g.beginPath(); g.arc(O[0], O[1], 0.6 * s, 0, -turned, turned > 0); g.stroke();
    label(g, 'θ', at(scale([Math.cos(turned / 2), Math.sin(turned / 2)], 0.85)), YELLOW);
  }
  arrow(g, at([0, 0]), at(scale(bx, AXIS)), ORANGE); arrow(g, at([0, 0]), at(scale(by, AXIS)), GREEN);

  const corner = scale(bx, u), point: [number, number] = [corner[0] + v * by[0], corner[1] + v * by[1]];
  path(g, { color: ORANGE, implicit: true }, [at([0, 0]), at(corner)], 2.5); path(g, { color: GREEN, implicit: true }, [at(corner), at(point)], 2.5);
  const side = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] * AXIS * 0.6 + b[0] * k, a[1] * AXIS * 0.6 + b[1] * k];
  label(g, 'base_link x', at([bx[0] * (AXIS + 0.35) - by[0] * 0.25, bx[1] * (AXIS + 0.35) - by[1] * 0.25]), ORANGE); label(g, 'base_link y', at(side(by, bx, 0.35)), GREEN);
  g.fillStyle = WHITE; disc(g, at(point), 6);
  const by2 = (n: number) => n.toFixed(1).replace('-', '−'), tag = (text: string, color: string, down: number) => label(g, text, [at(point)[0] + 12, at(point)[1] + down], color, 'left');
  if (mode === 'point') {
    path(g, { color: GREY, implicit: true }, [at([P[0], 0]), at(P)], 1.5);
    tag('ᵐp = (1, 3)', WHITE, -26); tag(`ᵇp = (${by2(u)}, ${by2(v)})`, ORANGE, -6);
  } else {
    tag(t < 0.01 ? `(${by2(u)}, ${by2(v)}) on the grid` : t > 0.99 ? `ᵐp = (${by2(point[0])}, ${by2(point[1])})` : `(${by2(point[0])}, ${by2(point[1])})`, WHITE, -16);
  }
}
