// Follows every link of the finished site: each address and each #part must exist. With --outside it also asks the other sites.
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '../dist');
const site = (process.env.WIKI_SITE ?? 'https://utmark-wiki.vercel.app').replace(/\/$/, '');
const parts = new Map();
const html = new Map(globSync('**/*.html', { cwd: root }).map((f) => [`/${f}`.replace(/index\.html$/, ''), readFileSync(join(root, f), 'utf8')]));
const ids = (page) => {
  if (!parts.has(page)) parts.set(page, new Set([...(html.get(page) ?? (page.endsWith('.svg') ? readFileSync(join(root, page), 'utf8') : '')).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return parts.get(page);
};
const isFile = (path) => existsSync(join(root, path)) && statSync(join(root, path)).isFile();
const wrong = new Map();
const outside = new Map();
let seen = 0;
// A value that nobody turned into words.
const raw = [...html, ...globSync('data/*.json', { cwd: root }).map((f) => [f, readFileSync(join(root, f), 'utf8')])].filter(([, text]) => text.includes('[object Object]')).map(([page]) => page);
if (raw.length) console.error(`values without words in ${raw.join(' ')}`);
for (const [page, text] of html) {
  const links = [...text.matchAll(/\s(?:href|src|srcset|content)="(?!#[0-9a-f]{6}")([^"]+)"/g)].flatMap((m) => (m[0].trimStart().startsWith('srcset') ? m[1].split(',').map((x) => x.trim().split(' ')[0]) : [m[1]]));
  for (const raw of new Set(links)) {
    const link = raw.replace(/&amp;|&#38;/g, '&').replace(site, '') || '/';
    if (/^https?:/.test(link)) {
      if (!outside.has(link)) outside.set(link, page);
      continue;
    }
    if (!/^[/#]/.test(link)) continue;
    seen++;
    const [path, part] = link.split('#');
    const to = (path || page).replace(/\?.*$/, '');
    const good = html.has(to) || isFile(decodeURI(to));
    if (!good || (part && !ids(to).has(decodeURIComponent(part)))) wrong.set(`${link}`, [...(wrong.get(link) ?? []), page]);
  }
}
for (const [link, pages] of wrong) console.error(`${link}  from ${pages.slice(0, 3).join(' ')}${pages.length > 3 ? ` and ${pages.length - 3} more` : ''}`);
console.log(`${html.size} pages, ${seen} links inside, ${wrong.size} broken, ${outside.size} addresses outside`);
let lost = 0;
if (process.argv.includes('--outside'))
  for (const [link, page] of outside) {
    const answer = await fetch(link, { method: 'HEAD', headers: { 'user-agent': 'curl/8' } }).then((r) => r.status, (e) => e.message);
    if (answer !== 200) {
      lost++;
      console.error(`${answer} ${link}  from ${page}`);
    }
  }
process.exit(wrong.size || lost || raw.length ? 1 : 0);
