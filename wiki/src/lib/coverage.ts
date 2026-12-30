// How much of what the game makes public is explained here. It is counted at each build from the same data as the pages,
// so it cannot say more than there is. The local check of the repository fails if anything that must be whole is not.
import { globSync, readFileSync } from 'node:fs';
import { type Both, LANGS, type Lang, allEntries, description, engine, entries, eventText, fieldDoc, kindOf, kindText, kinds, lua, name, picture, structures } from './data.ts';
import { quoteEvent, quoteFunction } from './lua-examples.ts';
import { bindingText, bindingUnit, fields as uiFields, mayText, partName, partText, publicGestures, tokenName, tokenText, ui } from './interface.ts';
import { notes, params } from './luaapi.ts';
import { playerName, shelfOf } from './players/names.ts';
import { notes as advice } from './players/notes.ts';
import { book } from './players/skills.ts';
import { title } from './players/words.ts';

export interface Row {
  id: string;
  title: Both;
  of: number;
  have: Record<Lang, number>;
  /** Whether less than everything is a fault of the site. */
  must: boolean;
  missing: string[];
}
const b = (en: string, es: string): Both => ({ en, es });
function row<T>(id: string, title: Both, must: boolean, all: readonly T[], label: (x: T) => string, has: (l: Lang, x: T) => boolean): Row {
  const lacks = (l: Lang): T[] => all.filter((x) => !has(l, x));
  return {
    id, title, must,
    of: all.length,
    have: { en: all.length - lacks('en').length, es: all.length - lacks('es').length },
    missing: [...new Set(LANGS.flatMap(lacks).map(label))],
  };
}
const fields = kinds.flatMap((k) => k.fields.map((f) => ({ k, f })));
const records = allEntries();
const met = records.filter((e) => shelfOf(e.kind));
const inputs = lua.functions.filter((f) => f.args);
const written = (l: Lang): string[] => globSync('**/*.mdx', { cwd: `src/content/${l}` }).sort();
const pages = [...new Set(LANGS.flatMap(written))];
const lead = (l: Lang, p: string): boolean => written(l).includes(p) && /^text: ".{20,}"$/m.test(readFileSync(`src/content/${l}/${p}`, 'utf8'));

export const rows = (): Row[] => [
  row('kinds', b('Kinds of record, with an introduction', 'Tipos de registro, con introducción'), true, kinds, (k) => k.id, (l, k) => Boolean(kindText[k.id]?.[l].intro && kindOf(k.id)[l].make)),
  row('fields', b('Fields, with what they mean', 'Campos, con lo que significan'), true, fields, ({ k, f }) => `${k.id} ${f.name}`, (l, { k, f }) => Boolean(fieldDoc(l, k.id, f))),
  row('records', b('Records, each with its page and its name', 'Registros, cada uno con su página y su nombre'), true, records, (e) => `${e.kind} ${e.rec.id}`, (l, e) => Boolean(name(l, e))),
  row('functions', b('Lua functions, explained and with an example', 'Funciones de Lua, explicadas y con ejemplo'), true, lua.functions, (f) => f.name, (l, f) => Boolean(notes[f.name]?.[l].lead && notes[f.name]?.code.length)),
  row('parameters', b('Functions with parameters, all of them explained', 'Funciones con parámetros, todos explicados'), true, inputs, (f) => f.name, (l, f) => params(l, f).every((p) => p.text)),
  row('events', b('Events, explained field by field', 'Eventos, explicados campo a campo'), true, engine.events, (e) => e.name, (l, e) => Boolean(eventText[e.name]?.[l] && eventText[e.name]?.fields.every((f) => f[l]))),
  row('structures', b('Structures of the API', 'Estructuras de la API'), true, structures, (s) => s.id, (l, s) => Boolean(s[l].text && s.fields.every((f) => f[l]))),
  row('parts', b('Parts of the interface, named and described', 'Piezas de la interfaz, con nombre y descripción'), true, ui.components, (p) => p.id, (l, p) => Boolean(partName(l, p) && partText(l, p) && p.may.every((m) => mayText(l, m)))),
  row('bindings', b('Values a part may show, with their unit', 'Valores que una pieza puede mostrar, con su unidad'), true, ui.bindings, (x) => x.name, (l, x) => Boolean(bindingText(l, x) && bindingUnit(l, x))),
  row('tokens', b('Tokens of a theme', 'Tokens de un tema'), true, ui.tokens, (x) => x.name, (l, x) => Boolean(tokenText(l, x) && tokenName(l, x))),
  row('ui-fields', b('Fields of a theme, of a file of wheels and of a gesture', 'Campos de un tema, de un archivo de ruedas y de un gesto'), true, (['theme', 'wheels', 'gesture'] as const).flatMap((file) => uiFields(file).map((f) => ({ ...f, path: `${file}: ${f.path}` }))), (f) => f.path, (l, f) => Boolean(f.text[l] && f.values)),
  row('gestures', b('Public gestures, with their name', 'Gestos públicos, con su nombre'), true, publicGestures(), (g) => g.id, (l, g) => Boolean(g[l])),
  row('permissions', b('Permissions', 'Permisos'), true, lua.permissions, (p) => p.id, (l, p) => Boolean(p[l])),
  row('pages', b('Written pages: player guide, first steps, mechanics, tutorials and mods', 'Páginas escritas: guía del jugador, primeros pasos, mecánicas, tutoriales y mods'), true, pages, (p) => p, lead),
  row('met', b('Things of the player guide, each with its page', 'Cosas de la guía del jugador, cada una con su página'), true, met, (e) => `${e.kind} ${e.rec.id}`, (l, e) => Boolean(playerName(e) && title(l, e))),
  row('states', b('States on screen, with why they come or what the game says of them', 'Estados en pantalla, con por qué aparecen o lo que dice el juego'), true, entries('core:effect'), (e) => e.rec.id, (l, e) => Boolean(advice(e).why?.[l] ?? description(l, e))),
  row('skills', b('Skills, with how they grow', 'Habilidades, con cómo suben'), true, book.skills, (s) => s.id, (l, s) => Boolean(s[l].name && s[l].how)),
  row('quoted-functions', b('Functions quoted from a whole mod that works', 'Funciones citadas de un mod entero que funciona'), false, lua.functions, (f) => f.name, (_, f) => Boolean(quoteFunction(f.name))),
  row('quoted-events', b('Events quoted from a whole mod that works', 'Eventos citados de un mod entero que funciona'), false, engine.events, (e) => e.name, (_, e) => Boolean(quoteEvent(e.name))),
  row('pictures', b('Records with a picture', 'Registros con imagen'), false, records, (e) => kindOf(e.kind).en.many, (_, e) => Boolean(picture(e))),
  row('descriptions', b('Records that the game itself describes', 'Registros que el propio juego describe'), false, records, (e) => kindOf(e.kind).en.many, (l, e) => Boolean(description(l, e))),
];
/** What the site falls short of and should not. */
export const faults = (): string[] => rows().filter((r) => r.must && r.missing.length).map((r) => `${r.title.en}: ${r.missing.slice(0, 12).join(', ')}${r.missing.length > 12 ? ` and ${r.missing.length - 12} more` : ''}`);
export const byKind = (): { kind: string; records: number; fields: number; pictures: number }[] =>
  kinds.map((k) => ({ kind: k.id, records: entries(k.id).length, fields: k.fields.length, pictures: entries(k.id).filter(picture).length }));
