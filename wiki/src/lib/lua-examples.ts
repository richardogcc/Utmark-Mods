// Finds where the published mods and SDK examples use a function or an event, and quotes that block with its link.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), '..');
export const REPOSITORY = 'https://github.com/richardogcc/Utmark-Mods';
export interface Quote {
  path: string;
  line: number;
  code: string;
  href: string;
}
interface Block {
  path: string;
  line: number;
  code: string;
  uses: Set<string>;
  listens: Set<string>;
}

function scripts(folder: string): string[] {
  if (!existsSync(join(root, folder))) return [];
  return readdirSync(join(root, folder), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(root, folder, d.name, 'scripts')))
    .flatMap((d) => readdirSync(join(root, folder, d.name, 'scripts')).filter((f) => f.endsWith('.lua')).map((f) => `${folder}/${d.name}/scripts/${f}`));
}

/** The statements that start at the margin: a subscription or a function with all its lines and its comment. */
function blocks(path: string): Block[] {
  const lines = readFileSync(join(root, path), 'utf8').trimEnd().split('\n');
  const names = new Set(['utmark']);
  let short = '';
  for (const l of lines)
    for (const m of l.matchAll(/local\s+(\w+)\s*=\s*utmark\s*(?:$|[;\s])/g)) {
      short = m[1] ?? '';
      names.add(short);
    }
  const call = new RegExp(`\\b(?:${[...names].join('|')})\\.([a-z]+\\.[a-z_]+)`, 'g');
  const out: Block[] = [];
  let from = 0;
  const close = (to: number): void => {
    let code = lines.slice(from, to).join('\n').trim();
    if (code) {
      // The block is shown alone, so it carries the short name that its file gives to the API.
      const needs = short && new RegExp(`(?<![\\w.])${short}\\.`).test(code) && !code.includes(`local ${short} =`);
      if (needs) code = `local ${short} = utmark\n\n${code}`;
      const skip = lines.slice(from, to).findIndex((l) => l.trim());
      out.push({
        path,
        line: from + skip + 1,
        code,
        uses: new Set([...code.matchAll(call)].map((m) => m[1] ?? '')),
        listens: new Set([...code.matchAll(/events\.(?:on|once|filter)\(\s*"([^"]+)"/g)].map((m) => m[1] ?? '')),
      });
    }
    from = to;
  };
  for (let i = 1; i < lines.length; i++) {
    const l = lines[i] ?? '';
    const before = lines[i - 1] ?? '';
    const starts = /^(local|utmark|\w+\.|for|if|function|--)/.test(l);
    if (starts && !before.startsWith('--')) close(i);
  }
  close(lines.length);
  return out;
}

const all = [...scripts('mods'), ...scripts('wiki/examples'), ...scripts('sdk/lua/examples')].flatMap(blocks);
/** The clearest use: not a one-line trifle if there is something better, and never a wall of code. */
function best(list: Block[]): Quote | undefined {
  const size = (b: Block): number => b.code.split('\n').length;
  const fit = list.filter((b) => size(b) <= 34);
  const pickOne = fit.toSorted((a, b) => Math.abs(size(a) - 10) - Math.abs(size(b) - 10))[0];
  return pickOne && { path: pickOne.path, line: pickOne.line, code: pickOne.code, href: `${REPOSITORY}/blob/main/${pickOne.path}#L${pickOne.line}` };
}
export const quoteFunction = (name: string): Quote | undefined => best(all.filter((b) => b.uses.has(name)));
export const quoteEvent = (name: string): Quote | undefined => best(all.filter((b) => b.listens.has(name)));
