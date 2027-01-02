import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const mods = join(process.cwd(), '../mods');
/** The files of that name the published mods carry, by the mod. */
export function published(name: string): Record<string, object> {
  const out: Record<string, object> = {};
  for (const mod of existsSync(mods) ? readdirSync(mods).toSorted() : []) {
    const file = join(mods, mod, 'ui', name);
    if (existsSync(file)) out[mod] = JSON.parse(readFileSync(file, 'utf8')) as object;
  }
  return out;
}
