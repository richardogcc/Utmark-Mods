// The files of ui/: a theme and the wheels. Names and choices come from the schemas the game writes; how far a number
// goes is repeated from the reference pages. A wrong name costs that value in the game, never the mod, so most of what
// is found here deserves a look and does not stop the game.
import { COLOURS, MOST, SPANS, isColour } from '../playground/game.ts';
import type { Read } from './json.ts';
import { type Desk, type Json, isId, isTable } from './types.ts';

export interface Schema {
  type?: string;
  enum?: Json[];
  const?: Json;
  required?: string[];
  properties?: Record<string, Schema>;
  additionalProperties?: boolean;
  items?: Schema;
  examples?: Json[];
}
export interface UiRules {
  theme: Schema;
  wheels: Schema;
}
export type UiFile = 'theme' | 'wheels';

/** Which file of ui/ a table is, by what it holds. */
export const uiKind = (file: string, v: Json): UiFile | undefined => (!isTable(v) ? undefined : 'wheels' in v || /(^|\/)wheels\.json$/.test(file) ? 'wheels' : /^ui\/(components|screens)\//.test(file) ? undefined : 'theme');

/** The name of `all` that looks most like `word`, if one is near. */
export function near(word: string, all: string[]): string | undefined {
  const far = (a: string, b: string): number => {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let last = row[0] as number;
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const keep = row[j] as number;
        row[j] = Math.min((row[j] as number) + 1, (row[j - 1] as number) + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1));
        last = keep;
      }
    }
    return row[b.length] as number;
  };
  const best = all.map((x) => [far(word.toLowerCase(), x.toLowerCase()), x] as const).toSorted((a, b) => a[0] - b[0])[0];
  return best && best[0] <= Math.max(2, Math.floor(word.length / 3)) ? best[1] : undefined;
}
const shown = (v: Json): string => (typeof v === 'string' ? `"${v}"` : JSON.stringify(v));

export function checkUi(d: Desk, file: string, read: Read, kind: UiFile, rules: UiRules, pack?: string): void {
  const spans = SPANS[kind];
  const most = MOST[kind];
  const walk = (v: Json, s: Schema, path: string, plain: string): void => {
    const line = read.line(path);
    const where = plain || (d.lang === 'es' ? 'el archivo' : 'the file');
    if (s.const !== undefined && v !== s.const) return d.no(file, line, `${where} is ${shown(s.const)}`, `${where} es ${shown(s.const)}`);
    if (s.enum && !s.enum.includes(v)) {
      const like = typeof v === 'string' ? near(v, s.enum.map(String)) : undefined;
      const all = s.enum.length <= 12 ? s.enum.join(', ') : '';
      return d.look(file, line, `${where}: ${shown(v)} is not one of its values${like ? `; did you mean "${like}"?` : all ? `: ${all}` : ''}`, `${where}: ${shown(v)} no es uno de sus valores${like ? `; ¿querías decir "${like}"?` : all ? `: ${all}` : ''}`);
    }
    if (s.type === 'string' && typeof v !== 'string') return d.look(file, line, `${where} is a text in quotes`, `${where} es un texto entre comillas`);
    const span = spans[plain];
    if (span) {
      if (typeof v !== 'number') d.look(file, line, `${where} is a number from ${span[0]} to ${span[1]}`, `${where} es un número de ${span[0]} a ${span[1]}`);
      else if (v < span[0] || v > span[1]) d.look(file, line, `${where} goes from ${span[0]} to ${span[1]}; the game brings ${v} to the nearest`, `${where} va de ${span[0]} a ${span[1]}; el juego lleva ${v} al más cercano`);
    }
    if (COLOURS.test(plain) && v !== '' && !isColour(v)) d.look(file, line, `${where} is a colour as "#b0503f" or "#b0503fcc"`, `${where} es un color como "#b0503f" o "#b0503fcc"`);
    if (s.type === 'array' || s.items) {
      if (!Array.isArray(v)) return d.look(file, line, `${where} is a list, in [ ]`, `${where} es una lista, entre [ ]`);
      const top = most[plain];
      if (top && v.length > top) d.look(file, line, `${where} has ${v.length} entries and the game reads ${top} at most`, `${where} tiene ${v.length} entradas y el juego lee ${top} como mucho`);
      v.forEach((x, i) => walk(x, s.items ?? {}, `${path}/${i}`, `${plain}[]`));
      return;
    }
    if (Array.isArray(v) && spans[`${plain}[]`]) v.forEach((x, i) => walk(x, {}, `${path}/${i}`, `${plain}[]`));
    if (s.type !== 'object' && !s.properties) return;
    if (!isTable(v)) return d.look(file, line, `${where} is an object, in { }`, `${where} es un objeto, entre { }`);
    const known = Object.keys(s.properties ?? {});
    for (const need of s.required ?? []) if (!(need in v)) d.no(file, line, `${plain ? `${plain}: ` : ''}"${need}" is missing`, `${plain ? `${plain}: ` : ''}falta "${need}"`);
    for (const [key, value] of Object.entries(v)) {
      const at = path ? `${path}/${key}` : key;
      const name = plain ? `${plain}.${key}` : key;
      const rule = s.properties?.[key];
      if (!rule && s.additionalProperties === false) {
        const like = near(key, known);
        d.look(file, read.line(at), `"${name}" is not a field the game reads${like ? `; did you mean "${like}"?` : ''}`, `"${name}" no es un campo que lea el juego${like ? `; ¿querías decir "${like}"?` : ''}`);
      } else walk(value, rule ?? {}, at, name);
    }
  };
  if (!isTable(read.value)) return d.no(file, 1, 'the file is an object, in { }', 'el archivo es un objeto, entre { }');
  walk(read.value, rules[kind], '', '');
  const mine = (id: Json | undefined, path: string, what: [string, string]): void => {
    if (id === undefined) return;
    if (!isId(id)) d.no(file, read.line(path), `${what[0]} is written as "my_mod:name", in small letters`, `${what[1]} se escribe como "mi_mod:nombre", en minúsculas`);
    else if (pack && !id.startsWith(`${pack}:`)) d.no(file, read.line(path), `${what[0]} begins with the id of the mod: "${pack}:…"`, `${what[1]} empieza por el id del mod: "${pack}:…"`);
  };
  if (kind === 'theme') {
    mine(read.value.id, 'id', ['the id of the theme', 'el id del tema']);
    const parts = Array.isArray(read.value.components) ? read.value.components : [];
    const core = new Set(rules.theme.properties?.components?.items?.properties?.target?.examples ?? []);
    let own = 0;
    parts.forEach((c, i) => {
      if (!isTable(c) || typeof c.target !== 'string' || core.has(c.target)) return;
      const line = read.line(`components/${i}/target`);
      if (c.target.startsWith('core:')) {
        const like = near(c.target, [...core].map(String));
        return d.look(file, line, `"${c.target}" is not a part of the game${like ? `; did you mean "${like}"?` : ''}`, `"${c.target}" no es una pieza del juego${like ? `; ¿querías decir "${like}"?` : ''}`);
      }
      if (!c.type || !c.binding) d.look(file, line, `"${c.target}" is a gauge of your own: it needs "type" and "binding", or the game leaves it out`, `"${c.target}" es un indicador propio: necesita "type" y "binding", o el juego lo deja fuera`);
      if (++own === 33) d.look(file, line, 'a theme has at most 32 gauges of its own', 'un tema tiene como mucho 32 indicadores propios');
    });
  } else {
    const wheels = Array.isArray(read.value.wheels) ? read.value.wheels : [];
    wheels.forEach((w, i) => {
      if (!isTable(w)) return;
      const style = isTable(w.style) ? w.style : {};
      const [inner, outer] = [style.inner ?? 80, style.outer ?? 230];
      if (typeof inner === 'number' && typeof outer === 'number' && outer - inner < 60) d.look(file, read.line(`wheels/${i}/style`), 'the ring of a wheel is at least 60 dp wide: "outer" less "inner"', 'el anillo de una rueda mide al menos 60 dp: "outer" menos "inner"');
      for (const list of ['pages', 'add']) {
        const pages = Array.isArray(w[list]) ? (w[list] as Json[]) : [];
        pages.forEach((p, j) => {
          const sectors = isTable(p) && Array.isArray(p.sectors) ? p.sectors : [];
          sectors.forEach((s, k) => {
            if (!isTable(s)) return;
            const ways = ['action', 'wheel', 'from'].filter((x) => x in s).length;
            if (ways !== 1) d.look(file, read.line(`wheels/${i}/${list}/${j}/sectors/${k}`), 'a sector has one of "action", "wheel" or "from", and only one', 'un sector tiene uno de "action", "wheel" o "from", y solo uno');
          });
        });
      }
    });
  }
}
