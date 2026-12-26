/** Shows text in the page's language: the English text is the key into a Chinese table, and `{n}` in a key stands for a number. Usage: addZh({ 'Time': '時間' }); t('Time'). */
export type Lang = 'en' | 'zh';
const ZH = new Map<string, string>(), PATTERNS: [RegExp, string][] = [], missing = new Set<string>();
const NUM = '(-?[\\d.,]+)';

export function addZh(table: Record<string, string>) {
  for (const [en, zh] of Object.entries(table)) {
    if (!en.includes('{n}')) { ZH.set(en, zh); continue; }
    const re = en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replaceAll('{n}', NUM);
    PATTERNS.push([new RegExp(`^${re}$`), zh]);
  }
}

export const pageLang = (): Lang => (typeof document !== 'undefined' && document.documentElement.lang.startsWith('zh') ? 'zh' : 'en');

export function t(en: string, lang: Lang = pageLang()) {
  if (lang === 'en' || !/[A-Za-z]/.test(en)) return en;
  const zh = ZH.get(en);
  if (zh !== undefined) return zh;
  for (const [re, out] of PATTERNS) {
    const m = en.match(re);
    if (m) { let k = 1; return out.replace(/\{n\}/g, () => m[k++]); }
  }
  // a missing entry shows in English; the warning lists what is left to translate
  if (!missing.has(en)) { missing.add(en); console.warn('zh missing:', en); }
  return en;
}
