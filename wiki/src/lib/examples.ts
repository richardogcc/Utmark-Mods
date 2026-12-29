// The example folders: what they contain and the file in which they are downloaded.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), 'examples');
export function filesOf(name: string): string[] {
  const from = join(root, name);
  if (!existsSync(join(from, 'pack.json'))) throw new Error(`no example ${name}`);
  const walk = (at: string): string[] =>
    readdirSync(join(from, at))
      .toSorted()
      .flatMap((f) => {
        const path = at ? `${at}/${f}` : f;
        return f.startsWith('.') ? [] : statSync(join(from, path)).isDirectory() ? walk(path) : [path];
      });
  return walk('');
}
export const downloadOf = (name: string): string => `/downloads/${name}.zip`;
