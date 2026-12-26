/** Keeps the reader's place across the language switch: the link carries which part of the text is read and how far into it, since the two languages differ in length but not in parts. Usage: setUpLangSwitch(). */
const LINE = 0.35;

const parts = () => [...document.querySelectorAll<HTMLElement>('main [data-step]')];

export function setUpLangSwitch() {
  const a = document.querySelector<HTMLAnchorElement>('a.lang');
  if (!a) return;
  a.addEventListener('click', e => {
    const at = innerHeight * LINE, all = parts();
    let i = 0;
    all.forEach((p, k) => { if (p.getBoundingClientRect().top <= at) i = k; });
    const r = all[i]?.getBoundingClientRect(), f = r ? Math.min(1, Math.max(0, (at - r.top) / r.height)) : 0;
    e.preventDefault();
    location.href = `${a.href.split('#')[0]}#at-${i}-${f.toFixed(3)}`;
  });
  const m = location.hash.match(/^#at-(\d+)-([\d.]+)$/);
  if (!m) return;
  // fonts and math change the layout as they load, so the place is found once they are in
  const go = () => {
    const p = parts()[+m[1]];
    if (p) scrollTo({ top: scrollY + p.getBoundingClientRect().top + +m[2] * p.offsetHeight - innerHeight * LINE });
    history.replaceState(null, '', location.pathname + location.search);
  };
  document.fonts.ready.then(() => requestAnimationFrame(go));
}
