/** Play and pause for the panels of lectures 2 and 3: a slider moves by itself until the reader takes it or presses pause. */
import { input } from '../../lib/dom';
import { t } from '../../lib/i18n';

const PAUSE = `<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="1"/><rect x="7" y="1.5" width="3" height="9" rx="1"/></svg>`, PLAY = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z"/></svg>`;

/** `sliders` maps each slider to the key of its panel's play button. */
export function autoplay(sliders: Record<string, string>) {
  const paused = new Set<string>();
  const pause = (key: string, on: boolean) => {
    if (on) paused.add(key); else paused.delete(key);
    const b = document.querySelector<HTMLButtonElement>(`[data-play="${key}"]`)!;
    b.innerHTML = on ? PLAY : PAUSE; b.setAttribute('aria-label', t(on ? 'Play' : 'Pause'));
  };
  document.querySelectorAll<HTMLButtonElement>('[data-play]').forEach(b => { b.onclick = () => pause(b.dataset.play!, !paused.has(b.dataset.play!)); });
  Object.entries(sliders).forEach(([id, key]) => input(id).addEventListener('input', () => pause(key, true)));
  /** Moves slider `id` while panel `key` plays: a sweep that holds at the end, or a wave. */
  return (key: string, id: string, seconds: number, wave = false) => {
    if (paused.has(key)) return;
    const el = input(id), t = (performance.now() / 1000 / seconds) % 1, k = wave ? (1 - Math.cos(2 * Math.PI * t)) / 2 : Math.min(1, t * 1.2), lo = +el.min, hi = +el.max, step = +el.step || 1;
    el.value = String(Math.round((lo + (hi - lo) * k) / step) * step);
  };
}
