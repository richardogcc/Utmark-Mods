// A written page as plain Markdown, for programs that read text: the pieces of the site become what they stand for.
import { levels, percent } from './levels.ts';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { rewritten } from './address.ts';
import { type Lang, entries, find, kindDecl, kindOf, meta, name, withId } from './data.ts';
import { SITE } from './open.ts';
import { guidePiece } from './players/plain-pieces.ts';
import { playerWords } from './players/names.ts';
import { givenIn, keyOf, sayPlain } from './players/words.ts';
import { summary } from './summary.ts';
import { page } from './routes.ts';

const root = join(process.cwd(), 'src', 'content');
const fence = (as: string, code: string, title = ''): string => `\n${title ? `${title}:\n\n` : ''}\`\`\`${as}\n${code.trimEnd()}\n\`\`\`\n`;

function attributes(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of text.matchAll(/([a-z]+)=(?:"([^"]*)"|\{`([\s\S]*?)`\}|\{(\d+)\})/g)) out[m[1] ?? ''] = m[2] ?? m[3] ?? m[4] ?? '';
  return out;
}
function file(a: Record<string, string>): string {
  const [of = '', path = ''] = [a.of, a.path];
  const all = readFileSync(join(process.cwd(), '..', of.includes('/') ? of : `wiki/examples/${of}`, path), 'utf8').trimEnd().split('\n');
  const [from = 1, to = all.length] = a.lines ? a.lines.split('-').map(Number) : [];
  return fence(path.split('.').at(-1) ?? '', all.slice(from - 1, to).join('\n'), `\`${path}\``);
}
const record = (lang: Lang, a: Record<string, string>): string => {
  const id = a.id?.includes(':') ? a.id : `core:${a.id}`;
  const e = withId(id)[0];
  return `${e ? name(lang, e) : ''} (\`${id}\`)`;
};
function table(a: Record<string, string>): string {
  const kind = kindDecl(`core:${a.k}`).id;
  const fields = (a.f ?? '').split(',');
  const rows = a.ids ? a.ids.split(',').map((x) => find(kind, `core:${x}`)) : entries(kind);
  const line = (cells: string[]): string => `| ${cells.join(' | ')} |`;
  return [
    '',
    line(['id', ...fields]),
    line(['---', ...fields.map(() => '---')]),
    ...rows.map((e) => (e ? line([`\`${e.rec.id}\``, ...fields.map((f) => JSON.stringify(e.rec[f] ?? '').replace(/^"|"$/g, ''))]) : '')),
    '',
  ].join('\n');
}
const more = (path: string): string => `${SITE}/reference/${path}.json`;

function piece(lang: Lang, tag: string, raw: string): string {
  const a = attributes(raw);
  switch (tag) {
    case 'F': return `\`utmark.${a.n}\``;
    case 'E':
    case 'P': return `\`${a.n}\``;
    case 'N': return String(entries(kindDecl(`core:${a.k}`).id).length);
    case 'K': return a.f ? `\`${a.f}\`` : kindOf(kindDecl(`core:${a.k}`).id)[lang].many.toLowerCase();
    case 'V': {
      const e = a.id ? find(`core:${a.k}`, `core:${a.id}`) : entries(`core:${a.k}`)[0];
      return `${JSON.stringify(e?.rec[a.f ?? ''])} (\`${a.f}\`)`;
    }
    case 'R': return record(lang, a);
    case 'File': return file(a);
    case 'Block': return fence(a.as ?? '', a.code ?? '', a.file ? `\`${a.file}\`` : '');
    case 'Table': return table(a);
    case 'Key': return (a.a ?? '').split(',').map((x) => `[${keyOf(lang, x.trim())}]`).join(' ');
    case 'Say': return `“${sayPlain(lang, a.t ?? '', givenIn(a.with))}”`;
    case 'Recipe': {
      const e = find(kindDecl(`core:${a.k ?? 'recipe'}`).id, `core:${a.id}`);
      return e ? `\n- ${name(lang, e)}: ${summary(lang, e)}\n` : '';
    }
    case 'Veil': return `\n**${a.about}** (${lang === 'es' ? 'contiene spoilers' : 'contains spoilers'})\n`;
    case 'Flow': return `\n${(a.steps ?? '').split('|').map((s, i) => `${i + 1}. ${s.trim().replace('::', ': ')}`).join('\n')}\n`;
    case 'Picture': return a.alt ? `[${a.alt}]` : '';
    case 'Levels': {
      const level = levels().find((l) => l.id === a.of);
      return level ? `\n${level.text[lang]}\n\n${level.rows.map((r) => `- ${r.title[lang]}: ${r.have} / ${r.total} (${percent(r)} %), ${r.of[lang]}`).join('\n')}\n` : `\n${more('coverage')}\n`;
    }
    case 'Limits': return `\n${more('limits')}\n`;
    case 'Skills': return `\n${more('skills')}\n`;
    case 'Versions': return `\nGame ${meta.game}, Lua API ${meta.lua_api}, Pack API ${meta.pack_api}. ${more('compatibility')}\n`;
    case 'Open': return `\n${more('index')}\n`;
    case 'Note': return a.title ? `\n**${a.title}**\n` : '';
    default: {
      const text = guidePiece(lang, tag, a);
      if (text === undefined) throw new Error(`plain text does not know <${tag}>`);
      return text;
    }
  }
}
/** `path` is the address without the language: tutorials/first-script. */
export function plain(lang: Lang, path: string): string {
  const [shelf = '', ...rest] = path.split('/');
  const place = ['mechanics', 'tutorials', 'mods', 'players'].includes(shelf) ? `${shelf}/${rest.join('/')}` : `pages/${path}`;
  const source = readFileSync(join(root, lang, `${place}.mdx`), 'utf8');
  const [, head = '', body = ''] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? [];
  const says = (key: string): string => JSON.parse(new RegExp(`^${key}: (".*")$`, 'm').exec(head)?.[1] ?? '""') as string;
  const text = body
    .split(/(^```[\s\S]*?^```$)/m)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/<([A-Z][A-Za-z]*)((?:"[^"]*"|\{`[\s\S]*?`\}|[^>"{]|\{\d+\})*?)(\/?)>/g, (_, tag: string, raw: string, shut: string) => (shut || tag === 'Note' || tag === 'Veil' ? piece(lang, tag, raw) : ''))
            .replace(/<\/[A-Z][A-Za-z]*>/g, '')
            .replace(/\]\((\/(?!\/)[^)]*)/g, (_, link: string) => `](${SITE}${rewritten(link, playerWords)}`),
    )
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return `# ${says('title')}\n\n${SITE}${page(lang, path)}\n\n${says('text')}\n\n${text}\n`;
}
/** The pages of a shelf in the order in which they are read. */
export function onShelf(lang: Lang, shelf: string): string[] {
  const at = join(root, lang, shelf);
  const order = (f: string): number => Number(/^order: (\d+)/m.exec(readFileSync(join(at, f), 'utf8'))?.[1] ?? 0);
  return readdirSync(at)
    .filter((f) => f.endsWith('.mdx'))
    .toSorted((a, b) => order(a) - order(b))
    .map((f) => `${shelf}/${f.slice(0, -4)}`);
}
