// What is left to do once the pages are written: shorter marks, the index of texts, the map of the site and robots.txt.
import { execFileSync } from 'node:child_process';
import { globSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as pagefind from 'pagefind';
import { settle } from './settle.mjs';

const root = join(import.meta.dirname, '../dist');
const at = (f) => join(root, f);
const files = (what) => globSync(what, { cwd: root }).sort();
const site = (process.env.WIKI_SITE ?? 'https://utmark-wiki.vercel.app').replace(/\/$/, '');

// The pages are built under their names; here each goes to its address.
const moved = settle(root);
console.log(`${moved} pages at their addresses`);

// Astro marks every element of a component with a long attribute. Only the elements that a rule of that component could
// match keep theirs, and shorter: it takes a quarter off each page. A rule without a tag or a class keeps them all.
const LONG = /data-astro-cid-\w{8}/g;
const sheets = files('_astro/*.{css,js}');
const html = files('**/*.html');
// A script adds these classes later: the element is found by its tag, or all are kept.
const LATER = new Set(['.done', '.on', '.over', '.bad', '.open', '.plates', '.wrapped']);
const used = new Map(); // mark -> the tags, .classes or * its rules ask for
const css = sheets.filter((f) => f.endsWith('.css')).map((f) => readFileSync(at(f), 'utf8'));
for (const text of [...css, ...html.flatMap((f) => [...readFileSync(at(f), 'utf8').matchAll(/<style>(.*?)<\/style>/gs)].map((m) => m[1]))]) {
  for (const [, before, long] of text.matchAll(/([^\s>+~,{}();]*)\[(data-astro-cid-\w{8})\]/g)) {
    if (!used.has(long)) used.set(long, new Set());
    const classes = before.match(/\.[\w-]+/g)?.filter((c) => !LATER.has(c));
    const tag = /^[a-z][\w-]*/.exec(before)?.[0];
    for (const what of classes?.length ? classes : [tag ?? '*']) used.get(long).add(what);
  }
}
const often = new Map([...used.keys()].map((long) => [long, 0]));
for (const f of html) for (const [m] of readFileSync(at(f), 'utf8').matchAll(LONG)) if (often.has(m)) often.set(m, often.get(m) + 1);
const short = (i) => (i < 26 ? String.fromCharCode(97 + i) : `x${(i - 26).toString(36)}`);
const marks = new Map([...often].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([long], i) => [long, `data-${short(i)}`]));
const wanted = (tag, inside, long) => {
  const set = used.get(long);
  if (!set) return false;
  if (set.has('*') || set.has(tag)) return true;
  return (/\sclass="([^"]*)"/.exec(inside)?.[1] ?? '').split(/\s+/).some((c) => set.has(`.${c}`));
};
for (const f of html) {
  const text = readFileSync(at(f), 'utf8').replace(/<([a-z][\w-]*)((?:\s[^<>"]*(?:"[^"]*"[^<>"]*)*))>/g, (all, tag, inside) =>
    all.replace(/ data-astro-cid-\w{8}/g, (m) => (wanted(tag, inside, m.trim()) ? ` ${marks.get(m.trim())}` : '')));
  // The index of texts would join the cells of a table into one word.
  writeFileSync(at(f), text.replace(/<\/t[dh]>(?=<t[dh])/g, '$& '));
}
for (const f of sheets) writeFileSync(at(f), readFileSync(at(f), 'utf8').replace(LONG, (m) => marks.get(m) ?? m));

for (const f of html) if (/<script(?![^>]*\ssrc=)(?![^>]*json")[^>]*>/.test(readFileSync(at(f), 'utf8'))) throw new Error(`${f} has a script inside, which the rules of the site do not let run`);
const pages = files('**/index.html');
const map = [];
for (const f of pages) {
  const html = readFileSync(at(f), 'utf8');
  if (/<meta name="robots" content="noindex/.test(html) || !/<link rel="canonical"/.test(html)) continue;
  const [en, es] = ['en', 'es'].map((l) => new RegExp(`hreflang="${l}" href="([^"]+)"`).exec(html)?.[1]);
  map.push(`<url><loc>${site}/${f.replace(/index\.html$/, '')}</loc><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="es" href="${es}"/></url>`);
}
writeFileSync(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${map.join('\n')}\n</urlset>\n`);
writeFileSync(at('robots.txt'), `User-agent: *\nAllow: /\n\n# For assistants: ${site}/llms.txt\nSitemap: ${site}/sitemap.xml\n`);

const { index } = await pagefind.createIndex();
const { page_count, errors } = await index.addDirectory({ path: root });
if (errors.length) throw new Error(errors.join('\n'));
await index.writeFiles({ outputPath: at('pagefind') });
await pagefind.close();

const size = files('**/*').map((f) => statSync(at(f))).filter((s) => s.isFile());
const total = size.reduce((n, s) => n + s.size, 0) / 1e6;
// The host takes 100 MB in one go from the free plan. The site is sent as one compressed archive (see README.md).
const sent = execFileSync('tar', ['czf', '-', '-C', root, '.'], { maxBuffer: 2 ** 30 }).length / 1e6;
console.log(`${pages.length} pages, ${map.length} in the map, ${page_count} in the index of texts, ${size.length} files, ${total.toFixed(1)} MB, ${sent.toFixed(1)} MB to send`);
if (sent > 90 || size.length > 14000) throw new Error('the site is too large to be sent');
