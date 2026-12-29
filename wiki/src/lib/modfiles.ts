// The published mods of this repository, read as they are: the case studies and examples quote them, never copy them.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Fields, Rec } from './data.ts';

const root = join(process.cwd(), '..');
export function repoFile(path: string): string {
  const full = join(root, path);
  if (path.includes('..') || !existsSync(full)) throw new Error(`no file ${path} in the repository`);
  return readFileSync(full, 'utf8');
}
/** The part of a file between two lines that contain these words, both included. */
export function excerpt(path: string, from?: string, to?: string): { code: string; line: number } {
  const lines = repoFile(path).trimEnd().split('\n');
  const a = from ? lines.findIndex((l) => l.includes(from)) : 0;
  if (a < 0) throw new Error(`${path}: nothing contains «${from}»`);
  const b = to ? lines.findIndex((l, i) => i >= a && l.includes(to)) : lines.length - 1;
  if (b < 0) throw new Error(`${path}: nothing after «${from}» contains «${to}»`);
  return { code: lines.slice(a, b + 1).join('\n'), line: a + 1 };
}
/** A real record of a kind the game itself does not use, taken from a published mod. */
export function modRecord(kind: string): { mod: string; rec: Rec } | undefined {
  for (const mod of ['odin_mist', 'elf_ring'])
    for (const f of readdirSync(join(root, 'mods', mod, 'data')).filter((x) => x.endsWith('.json'))) {
      const data = JSON.parse(repoFile(`mods/${mod}/data/${f}`)) as Record<string, Fields[]>;
      const rec = data[kind]?.[0];
      if (rec) return { mod, rec: rec as Rec };
    }
  return undefined;
}
