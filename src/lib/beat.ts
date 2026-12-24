/** The beat being read, and how far into it: the integer part counts the `[data-beat]` blocks whose top passed the middle of the window. */
export function position() {
  const line = innerHeight * 0.5;
  let s = 0;
  document.querySelectorAll<HTMLElement>('[data-beat]').forEach((b, i) => {
    const r = b.getBoundingClientRect();
    if (r.top < line) s = i + Math.min(0.999, (line - r.top) / r.height);
  });
  return s;
}
