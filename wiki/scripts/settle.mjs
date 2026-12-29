// Takes every page from the place where it is built, dist/es/reference/items/, to its address, dist/es/creadores/referencia/items/.
import { existsSync, globSync, mkdirSync, readdirSync, renameSync, rmdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { address } from '../src/lib/address.ts';
import { playerWords } from '../src/lib/players/names.ts';

export function settle(root) {
  let n = 0;
  // The deepest first: what is left in a folder when it moves has already gone.
  const pages = ['en', 'es'].flatMap((l) => globSync(`${l}/**/index.html`, { cwd: root }).map((f) => [l, f]));
  const moves = pages.map(([l, f]) => [join(root, f), join(root, address(l, f.slice(3).replace(/\/?index\.html$/, ''), playerWords), 'index.html')]).filter(([a, b]) => a !== b);
  const news = new Set(moves.map(([, to]) => to));
  if (news.size !== moves.length) throw new Error('two pages want the same address');
  // In two steps, because the address of one page can be the place of another.
  for (const [from] of moves) renameSync(from, `${from}.moving`);
  for (const [from, to] of moves) {
    if (existsSync(to)) throw new Error(`there is a page already at ${to}`);
    mkdirSync(dirname(to), { recursive: true });
    renameSync(`${from}.moving`, to);
    n++;
  }
  const empty = (dir) => {
    for (const d of readdirSync(dir, { withFileTypes: true })) if (d.isDirectory()) empty(join(dir, d.name));
    if (!readdirSync(dir).length) rmdirSync(dir);
  };
  for (const l of ['en', 'es']) empty(join(root, l));
  return n;
}
