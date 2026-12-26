/** Small drawing helpers for the 2D figures of the SLAM lectures: lines, arrows, dots, small text and blocks. */
type Ctx = CanvasRenderingContext2D;
const { max } = Math;
export type Pt = [number, number];

export function line(g: Ctx, pts: Pt[], c: string, w = 2, dash: number[] = []) {
  g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.stroke(); g.setLineDash([]);
}
export function arrow(g: Ctx, pts: Pt[], c: string, w = 2, dash: number[] = []) {
  line(g, pts, c, w, dash);
  const [a, b] = pts.slice(-2), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, s = 5 + 2 * w;
  g.fillStyle = c; g.beginPath(); g.moveTo(...b); g.lineTo(b[0] - ux * s - uy * s * 0.55, b[1] - uy * s + ux * s * 0.55); g.lineTo(b[0] - ux * s + uy * s * 0.55, b[1] - uy * s - ux * s * 0.55); g.fill();
}
export function dot(g: Ctx, p: Pt, r: number, c: string) { g.fillStyle = c; g.beginPath(); g.arc(...p, r, 0, 7); g.fill(); }
export function small(g: Ctx, text: string, p: Pt, c: string, align: CanvasTextAlign = 'center') {
  g.font = '500 12px Archivo, system-ui'; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(text, ...p);
}
/** A rounded block with a bold name and a smaller line under it; `on` lights it in its colour; `px` sizes the name, the line 2 px smaller. */
export function block(g: Ctx, [x, y]: Pt, bw: number, bh: number, name: string, sub: string, c: string, on: boolean, px = 14) {
  g.fillStyle = on ? `${c}33` : '#161616'; g.strokeStyle = on ? c : '#444'; g.lineWidth = on ? 2.5 : 1.5;
  g.beginPath(); g.roundRect(x - bw / 2, y - bh / 2, bw, bh, 10); g.fill(); g.stroke();
  g.font = `700 ${px}px Archivo, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#fff' : c; g.fillText(name, x, sub ? y - px * 0.65 : y);
  if (!sub) return;
  g.font = `500 ${px - 2}px Archivo, system-ui`; g.fillStyle = on ? '#fff' : '#a3a3a3'; g.fillText(sub, x, y + px * 0.8);
}
/** The name size, at most 14 px, at which every block's name and line fit in `bw`. */
export function blockPx(g: Ctx, bw: number, rows: { name: string; sub: string }[]) {
  let px = 14;
  const fits = () => rows.every(({ name, sub }) => { g.font = `700 ${px}px Archivo, system-ui`; const a = g.measureText(name).width; g.font = `500 ${px - 2}px Archivo, system-ui`; return max(a, sub ? g.measureText(sub).width : 0) <= bw - 12; });
  while (px > 9 && !fits()) px--;
  return px;
}
