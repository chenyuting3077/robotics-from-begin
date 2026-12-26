/** Runs check-lecture.mjs on every page whose imports reach a file changed since `base`. Usage: node scripts/check-changed.mjs <base-ref> <site-url> [--list] */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const [base, site] = process.argv.slice(2);
const changed = new Set(execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' }).split('\n').filter(Boolean).map((f) => resolve(f)));
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.astro') ? [join(dir, e.name)] : []));
const imports = (file) => [...readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g)]
  .map((m) => resolve(dirname(file), m[1]))
  .map((p) => [p, `${p}.ts`, join(p, 'index.ts')].find((q) => existsSync(q) && !q.endsWith('/')))
  .filter(Boolean);
const reaches = (page) => {
  const seen = new Set(), todo = [resolve(page)];
  while (todo.length) { const f = todo.pop(); if (seen.has(f)) continue; seen.add(f); if (/\.(astro|ts|mdx|mjs|js)$/.test(f)) todo.push(...imports(f)); }
  return [...seen].some((f) => changed.has(f));
};

const pages = walk('src/pages').filter(reaches);
let failed = 0;
for (const page of pages) {
  const route = relative('src/pages', page).replace(/\.astro$/, '').replace(/(^|\/)index$/, '');
  const mdx = imports(page).find((f) => f.endsWith('.mdx'));
  const args = ['scripts/check-lecture.mjs', `${site}/${route}${route ? '/' : ''}`, ...(mdx ? ['--src', relative('.', mdx)] : [])];
  console.log(`\n## ${route || '/'}`);
  if (process.argv.includes('--list')) { console.log(args.slice(1).join(' ')); continue; }
  try { execFileSync('node', args, { stdio: 'inherit' }); } catch { failed++; }
}
if (!pages.length) console.log('no page reaches a changed file');
process.exit(failed ? 1 : 0);
