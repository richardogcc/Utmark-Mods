// The skills of the character: what the engine gives for each level, and what whoever plays asks about them.
import { type Both, type Lang, read } from '../data.ts';
import { num } from '../units.ts';

export interface Gain extends Both {
  each_level: number;
  most: number;
  unit: '%' | 's';
}
export interface Skill extends Both<{ name: string; how: string }> {
  id: string;
  group: string;
  effects: Gain[];
}
export const book = read<{ levels: number; curve: number[]; groups: Record<string, Both>; skills: Skill[] }>('editorial/skills.json');
export interface Told {
  teach: Both[];
  unlocks: (Both & { level: number })[];
  limits: Both[];
  tips: Both[];
  together: string[];
  see: string[];
}
const told = read<Record<string, Told>>('editorial/player-skills.json');
export const toldOf = (id: string): Told => {
  const t = told[id];
  if (!t) throw new Error(`nothing is told of the skill ${id}`);
  return t;
};
export const toldIds = Object.keys(told);
export const skillOf = (id: string): Skill => {
  const s = book.skills.find((x) => x.id === id);
  if (!s) throw new Error(`no skill ${id}`);
  return s;
};
/** What a level gives. Gathering begins with a leap: 8 % at its first level. */
export function gainAt(s: Skill, g: Gain, level: number): number {
  if (!level) return 0;
  const v = s.id === 'gathering' ? 8 + g.each_level * (level - 1) : g.each_level * level;
  return g.most < 0 ? Math.max(g.most, v) : Math.min(g.most, v);
}
export const signed = (l: Lang, v: number, unit: string): string => `${v > 0 ? '+' : v < 0 ? '−' : ''}${num(l, Math.abs(v), 2)} ${unit}`;
/** The levels that a page shows: enough to see the slope. */
export const STEPS = [1, 5, 10, 15, 20, 25, 30] as const;
