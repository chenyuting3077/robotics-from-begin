/** Draws, in every frame, the figure panels that are on screen, for a lecture whose figures sit in its text. */
import { $ } from './dom';

type Draw = (passed: number) => void;

/** `draw` maps the id of each panel to the function that draws it. */
export function runFigures(draw: Record<string, Draw>) {
  const seen = new Set<string>();
  const watch = new IntersectionObserver(entries => entries.forEach(e => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id))));
  Object.keys(draw).forEach(id => watch.observe($(id)));
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    const passed = Math.min(0.1, Math.max(0, now - last) / 1000);
    last = now;
    seen.forEach(id => draw[id](passed));
  });
}
