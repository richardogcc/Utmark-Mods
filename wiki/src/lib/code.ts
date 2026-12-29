// Code as the site shows it: coloured for both themes, with numbered lines and every known identifier linked.
import { createHighlighter, type DecorationItem } from 'shiki';
import { type Lang, engine, lua, withId } from './data.ts';
import { entryUrl, eventUrl, functionUrl } from './routes.ts';
import { ink, parchment } from './code-theme.ts';

const highlighter = await createHighlighter({
  themes: [ink, parchment],
  langs: ['lua', 'json', 'shellscript', 'powershell'],
});
export type CodeLang = 'lua' | 'json' | 'sh' | 'powershell' | 'text';

const functions = new Set(lua.functions.map((f) => f.name));
const events = new Set(engine.events.map((e) => e.name));

function links(lang: Lang, code: string, self?: string): DecorationItem[] {
  const out: DecorationItem[] = [];
  const add = (start: number, length: number, href: string): void => {
    if (href === self) return;
    out.push({ start, end: start + length, tagName: 'a', properties: { href, class: 'id' }, alwaysWrap: true });
  };
  const short = /local\s+(\w+)\s*=\s*utmark\b/.exec(code)?.[1];
  for (const m of code.matchAll(new RegExp(`(?<![\\w.])(?:utmark${short ? `|${short}` : ''})\\.([a-z]+\\.[a-z_]+)`, 'g')))
    if (m[1] && functions.has(m[1])) add(m.index, m[0].length, functionUrl(lang, m[1]));
  for (const m of code.matchAll(/"([a-z_]+(?::[a-z_.0-9]+|\.[a-z_]+))"/g)) {
    const id = m[1] ?? '';
    const found = events.has(id) ? eventUrl(lang, id) : withId(id)[0] ? entryUrl(lang, best(id)) : undefined;
    if (found) add(m.index + 1, id.length, found);
  }
  return out;
}
const best = (id: string): ReturnType<typeof withId>[number] => {
  const all = withId(id);
  const e = all.find((x) => x.kind === 'core:item') ?? all[0];
  if (!e) throw new Error(id);
  return e;
};

export function highlight(code: string, as: CodeLang, lang: Lang, marked: number[] = [], self?: string): string {
  const clean = code.replace(/\s+$/, '');
  return highlighter.codeToHtml(clean, {
    lang: as === 'sh' ? 'shellscript' : as,
    themes: { dark: 'utmark-ink', light: 'utmark-parchment' },
    defaultColor: false,
    decorations: as === 'lua' || as === 'json' ? links(lang, clean, self) : [],
    transformers: [
      {
        line(node, n) {
          if (marked.includes(n)) this.addClassToHast(node, 'marked');
        },
      },
    ],
  });
}
