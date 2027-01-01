// The checker of files: what it is told about the game and what it answers. It is the same code in the browser, in the
// editors and in the tests. It looks at how files are written; only utmark-mod loads them as the game does.
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type Fields = Record<string, Json>;
export type Lang = 'en' | 'es';

export interface FieldRule {
  name: string;
  type: string;
  doc: string;
  required?: boolean;
  default?: Json;
  min?: number;
  max?: number;
  ref?: string;
  names?: string;
  one_of?: string[];
  /** What a patch may do to it; free when it is not told. */
  patch?: 'free' | 'extend' | 'fixed';
}
export const seasonList = (f: FieldRule) => f.type === 'string list' && f.names === 'core:season';

export interface KindRule {
  id: string;
  one: string;
  many: string;
  class: string;
  url: string;
  /** Its file in /reference/. */
  file: string;
  fields: FieldRule[];
  /** The game keeps a fixed list of its records: none is added and none is derived. */
  closed?: boolean;
  /** False when no patch may touch its records. */
  patch?: boolean;
}
/** What the documented version of the game knows. */
export interface Rules {
  game: string;
  apis: string[];
  kinds: KindRule[];
  /** For each kind, its records: id, name, picture. */
  ids: Record<string, [id: string, name: string, picture: string | 0][]>;
  functions: Record<string, [permission: string, side: string, since: string]>;
  events: Record<string, [side: string, since: string, permission: string]>;
  permissions: { id: string; text: string }[];
  categories: { id: string; text: string }[];
  /** The schemas of ui/theme.json and ui/wheels.json, as the game writes them. */
  ui: { theme: object; wheels: object };
}
export interface Problem {
  /** «no» stops the game from loading the pack; «look» deserves a look. */
  level: 'no' | 'look';
  file: string;
  line?: number | undefined;
  text: string;
}
/** The text files of a mod by their path: pack.json, data/items.json… */
export type Files = Map<string, string>;

/** What a checker of one file needs. */
export class Desk {
  readonly problems: Problem[] = [];
  readonly rules: Rules;
  readonly lang: Lang;
  constructor(rules: Rules, lang: Lang) {
    this.rules = rules;
    this.lang = lang;
  }
  say(en: string, es: string): string {
    return this.lang === 'es' ? es : en;
  }
  no(file: string, line: number | undefined, en: string, es: string): void {
    this.problems.push({ level: 'no', file, line, text: this.say(en, es) });
  }
  look(file: string, line: number | undefined, en: string, es: string): void {
    this.problems.push({ level: 'look', file, line, text: this.say(en, es) });
  }
}

const bytes = new TextEncoder();
export const size = (s: string): number => bytes.encode(s).length;
export const isPackId = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9_]{1,64}$/.test(s);
export const isId = (s: unknown): s is string => typeof s === 'string' && s.length <= 128 && /^[a-z0-9_]{1,64}:[a-z0-9_.-]+$/.test(s);
export const spaceOf = (id: string): string => id.slice(0, id.indexOf(':'));
export const isTable = (v: Json | undefined): v is Fields => typeof v === 'object' && v !== null && !Array.isArray(v);
const PART = '(0|[1-9]\\d{0,8})';
const VERSION = new RegExp(`^${PART}\\.${PART}\\.${PART}$`);
export const isVersion = (s: unknown): s is string => typeof s === 'string' && VERSION.test(s);
/** «>=0.2.0 <0.3.0», «^0.1.0», «*». Bounds are separated by one space. */
export const isRange = (s: unknown): s is string =>
  typeof s === 'string' && s !== '' && s.split(' ').every((b) => b === '*' || isVersion(b.replace(/^(>=|<=|>|<|\^)/, '')));
