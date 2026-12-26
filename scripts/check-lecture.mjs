/** Runs every mechanical check on one lecture page and screenshots each figure state. Usage: node scripts/check-lecture.mjs <url> [--src file.mdx] [--out dir] */
import { readFileSync, mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const url = args[0];
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
const src = opt('--src'), out = opt('--out');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const problems = [];
const report = (kind, text) => problems.push(`${kind}: ${text}`);

if (src) {
  const CJK = '[\\u4e00-\\u9fff]';
  const strip = (l) => l.replace(/\$[^$\n]*\$/g, 'M').replace(/<L n=\{\d+\}\s*\/>/g, '第 9 講').replace(/<[^>]+>/g, '');
  readFileSync(src, 'utf8').split('\n').forEach((line, i) => {
    if (/^(import |\$\$|\\|&|\|)/.test(line.trim())) return;
    const s = strip(line), at = `${src}:${i + 1}`;
    for (const m of s.matchAll(new RegExp(`${CJK}[A-Za-z0-9]|[A-Za-z0-9]${CJK}`, 'g'))) report('no space between Chinese and Latin', `${at} …${s.slice(Math.max(0, m.index - 6), m.index + 8)}…`);
    for (const m of s.matchAll(new RegExp(`${CJK}[,;:!?]|[,;:!?]${CJK}`, 'g'))) report('half-width punctuation in Chinese', `${at} …${s.slice(Math.max(0, m.index - 6), m.index + 8)}…`);
    for (const m of s.matchAll(/[，。；：、（）「」！？] | [，。；：、（）「」！？]/g)) report('space next to full-width punctuation', `${at} …${s.slice(Math.max(0, m.index - 6), m.index + 8)}…`);
    [...s.matchAll(/\*\*/g)].filter((_, k) => k % 2).forEach((m) => {
      if (/[。，：；、！？]/.test(s[m.index - 1] ?? '') && /[^\s。，：；、！？]/.test(s[m.index + 2] ?? ' ')) report('bold closes after punctuation and will not render', `${at} …${s.slice(Math.max(0, m.index - 8), m.index + 6)}…`);
    });
  });
}

// Ubuntu 23.10+ runners forbid the user namespaces Chrome's sandbox needs.
const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...(process.env.CI ? ['--no-sandbox'] : [])] });
const page = await browser.newPage();
const missing = new Set(), errors = new Set();
page.on('console', (m) => { const t = m.text(); if (t.startsWith('zh missing:')) missing.add(t.slice(12)); else if (m.type() === 'error') errors.add(t); });
page.on('pageerror', (e) => errors.add(e.message));
page.on('framenavigated', (f) => { if (f === page.mainFrame() && loaded) report('page reloaded during the check', 'a file changed; run again without editing'); });
let loaded = false;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
if (out) mkdirSync(out, { recursive: true });

for (const width of [960]) {
  await page.setViewport({ width, height: 1000 });
  await page.goto(url, { waitUntil: 'networkidle0' });
  loaded = true;
  const text = await page.evaluate(() => ({
    katexErrors: document.querySelectorAll('.katex-error').length,
    stars: (document.querySelector('main')?.innerText.match(/\*\*/g) ?? []).length,
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  if (text.katexErrors) report('formula errors', `${text.katexErrors} at ${width}`);
  if (text.stars) report('unrendered ** in the text', `${text.stars} at ${width}`);
  if (text.overflow > 0) report('horizontal overflow', `${text.overflow}px at ${width}`);
  const steps = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-step]')].map((e) => e.dataset.step))]);
  for (const n of steps) {
    await page.evaluate((n) => document.querySelector(`[data-step="${n}"]`).scrollIntoView({ block: 'start' }), n);
    await wait(800);
    const buttons = await page.evaluate(() => [...document.querySelectorAll('.panel:not([hidden]) .choice button')].map((b) => b.id));
    for (const id of buttons.length ? buttons : [null]) {
      if (id) await page.evaluate((id) => document.getElementById(id).click(), id);
      await wait(1800);
      if (out) await page.screenshot({ path: `${out}/${width}-${n}${id ? '-' + id : ''}.png` });
      for (let k = 0; k < 4; k++) {
        await page.evaluate(() => document.querySelectorAll('.panel:not([hidden]) input[type=range]').forEach((r) => { r.value = String(+r.min + Math.random() * (+r.max - +r.min)); r.dispatchEvent(new Event('input', { bubbles: true })); }));
        await wait(600);
      }
    }
  }
  loaded = false;
}
await browser.close();

for (const m of missing) report('untranslated', m);
for (const e of errors) report('page error', e);
console.log(problems.length ? problems.join('\n') : 'all checks passed');
if (out) console.log(`screenshots in ${out}`);
process.exit(problems.length ? 1 : 0);
