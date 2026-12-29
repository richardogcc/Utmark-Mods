// pack.json and mod.json: what the game loads and what a person reads about it.
import { type Read } from './json.ts';
import { type Desk, type Fields, type Json, isId, isPackId, isRange, isTable, isVersion, size } from './types.ts';

export interface Pack {
  id: string;
  affects: string[];
  dependencies: string[];
  overrides: string[];
}
export const AFFECTS = ['generation', 'simulation', 'presentation'];
const PACK = ['id', 'version', 'api', 'affects', 'dependencies', 'after', 'before', 'conflicts', 'overrides'];

export function checkPack(d: Desk, read: Read, text: string): Pack | undefined {
  const file = 'pack.json';
  const v = read.value;
  if (!isTable(v)) return void d.no(file, 1, 'it must be an object in braces', 'debe ser un objeto entre llaves');
  const no = (field: string, en: string, es: string): void => d.no(file, read.line(field) ?? 1, `${field}: ${en}`, `${field}: ${es}`);
  if (size(text) > 65536) d.no(file, 1, 'it is over 64 KiB', 'pasa de 64 KiB');
  for (const k of Object.keys(v)) if (!PACK.includes(k)) no(k, `there is no such field. They are ${PACK.join(', ')}`, `no existe ese campo. Son ${PACK.join(', ')}`);
  if (!isPackId(v.id)) no('id', 'it needs 1 to 64 lower case letters, digits or underscores', 'necesita de 1 a 64 minúsculas, cifras o guiones bajos');
  if (!isVersion(v.version)) no('version', 'write three numbers, such as "0.1.0"', 'escribe tres números, como "0.1.0"');
  if (v.api !== 1) no('api', 'the only one there is is 1, without quotes', 'la única que hay es 1, sin comillas');
  const affects = Array.isArray(v.affects) ? v.affects : [];
  if (!affects.length || affects.some((a) => !AFFECTS.includes(String(a))))
    no('affects', `it needs at least one of ${AFFECTS.join(', ')}`, `necesita al menos uno de ${AFFECTS.join(', ')}`);
  const deps = isTable(v.dependencies) ? v.dependencies : {};
  if (v.dependencies !== undefined && !isTable(v.dependencies)) no('dependencies', 'it must be an object, such as { "core": "^0.1.0" }', 'debe ser un objeto, como { "core": "^0.1.0" }');
  for (const [id, r] of Object.entries(deps)) {
    if (!isPackId(id) || id === v.id) no(`dependencies/${id}`, 'it is not the id of another pack', 'no es el id de otro paquete');
    if (!isRange(r)) no(`dependencies/${id}`, 'the range of versions is not well written: "^0.1.0", ">=0.2.0 <0.3.0" or "*"', 'el intervalo de versiones no está bien escrito: "^0.1.0", ">=0.2.0 <0.3.0" o "*"');
  }
  if (!Object.hasOwn(deps, 'core')) d.look(file, 1, 'dependencies does not name "core", the base of the game', 'dependencies no nombra "core", la base del juego');
  for (const k of ['after', 'before', 'conflicts']) {
    const list = v[k];
    if (list !== undefined && (!Array.isArray(list) || list.some((x) => !isPackId(x) || x === v.id))) no(k, 'it must be a list of ids of other packs', 'debe ser una lista de ids de otros paquetes');
  }
  const overrides = Array.isArray(v.overrides) ? v.overrides.filter(isId) : [];
  if (v.overrides !== undefined && (!Array.isArray(v.overrides) || overrides.length !== v.overrides.length || overrides.some((x) => x.startsWith(`${String(v.id)}:`))))
    no('overrides', 'it must be a list of ids of records of other packs, such as "core:club"', 'debe ser una lista de ids de registros de otros paquetes, como "core:club"');
  const known = new Set(Object.values(d.rules.ids).flatMap((l) => l.map(([id]) => id)));
  for (const id of overrides) if (id.startsWith('core:') && !known.has(id)) d.look(file, read.line('overrides'), `overrides: the game has no record «${id}»`, `overrides: el juego no tiene ningún registro «${id}»`);
  return { id: String(v.id), affects: affects.map(String), dependencies: Object.keys(deps), overrides };
}

const MOD = ['format', 'name', 'summary', 'description', 'features', 'author', 'category', 'tags', 'gameVersion', 'multiplayer', 'optional', 'permissions', 'license', 'links', 'icon', 'cover', 'gallery', 'changes'];
// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are what is looked for
const CONTROL = /[\u0000-\u0009\u000b-\u001f\u007f]/;

export function checkMod(d: Desk, read: Read, text: string, pack: Pack | undefined): void {
  const file = 'mod.json';
  const v = read.value;
  if (!isTable(v)) return d.no(file, 1, 'it must be an object in braces', 'debe ser un objeto entre llaves');
  const no = (field: string, en: string, es: string): void => d.no(file, read.line(field) ?? 1, `${field}: ${en}`, `${field}: ${es}`);
  const plain = (s: Json | undefined): s is string => typeof s === 'string' && size(s) <= 20000 && !CONTROL.test(s);
  if (size(text) > 262144) d.no(file, 1, 'it is over 256 KiB', 'pasa de 256 KiB');
  for (const k of Object.keys(v)) if (!MOD.includes(k)) no(k, `there is no such field. They are ${MOD.join(', ')}`, `no existe ese campo. Son ${MOD.join(', ')}`);
  if (v.format !== 1) no('format', 'write 1, without quotes', 'escribe 1, sin comillas');
  const byLang = (k: string, lists: boolean): void => {
    const t = v[k];
    if (t === undefined) return;
    if (!isTable(t)) return no(k, 'it must be an object with one entry for each language', 'debe ser un objeto con una entrada por idioma');
    for (const [l, x] of Object.entries(t))
      if (lists ? !Array.isArray(x) || x.length > 64 || !x.every(plain) : !plain(x))
        no(`${k}/${l}`, lists ? 'it must be a list of at most 64 texts' : 'it must be a text of at most 20000 bytes', lists ? 'debe ser una lista de 64 textos como mucho' : 'debe ser un texto de 20000 bytes como mucho');
    for (const l of ['en', 'es']) if (t[l] === undefined || t[l] === '') d.look(file, read.line(k), `${k}: the text in «${l}» is missing`, `${k}: falta el texto en «${l}»`);
  };
  for (const k of ['name', 'summary', 'description']) byLang(k, false);
  byLang('features', true);
  if (v.name === undefined) d.look(file, 1, 'name: the name is missing', 'name: falta el nombre');
  for (const k of ['author', 'license']) {
    if (v[k] !== undefined && !plain(v[k])) no(k, 'it must be a text', 'debe ser un texto');
    else if (!v[k]) d.look(file, read.line(k) ?? 1, `${k}: it is empty; it is needed to publish`, `${k}: está vacío; hace falta para publicar`);
  }
  if (v.category !== undefined && !d.rules.categories.some((c) => c.id === v.category))
    no('category', `there is no such category. They are ${d.rules.categories.map((c) => c.id).join(', ')}`, `no existe esa categoría. Son ${d.rules.categories.map((c) => c.id).join(', ')}`);
  for (const k of ['tags', 'gallery']) {
    const list = v[k];
    if (list !== undefined && (!Array.isArray(list) || list.length > 64 || !list.every(plain))) no(k, 'it must be a list of at most 64 texts', 'debe ser una lista de 64 textos como mucho');
  }
  if (v.gameVersion !== undefined && v.gameVersion !== '' && !isRange(v.gameVersion))
    no('gameVersion', 'the range is not well written. It cannot name an Alpha: write ">=0.2.0"', 'el intervalo no está bien escrito. No puede nombrar una Alpha: escribe ">=0.2.0"');
  if (v.multiplayer !== undefined && v.multiplayer !== 'required' && v.multiplayer !== 'optional') no('multiplayer', 'write "required" or "optional"', 'escribe "required" u "optional"');
  if (v.multiplayer === 'optional' && pack?.affects.some((a) => a !== 'presentation'))
    no('multiplayer', 'a pack that affects "simulation" or "generation" is needed by everybody: write "required"', 'un paquete que afecta a "simulation" o "generation" lo necesitan todos: escribe "required"');
  if (v.optional !== undefined)
    if (!isTable(v.optional)) no('optional', 'it must be an object of ids and ranges', 'debe ser un objeto de ids e intervalos');
    else
      for (const [id, r] of Object.entries(v.optional)) {
        if (!isPackId(id) || !isRange(r)) no(`optional/${id}`, 'an id and a range of versions are expected', 'se esperan un id y un intervalo de versiones');
        else if (id === pack?.id || pack?.dependencies.includes(id)) no(`optional/${id}`, 'it is this mod, or a dependency already', 'es este mod, o ya es una dependencia');
      }
  if (v.permissions !== undefined && (!Array.isArray(v.permissions) || v.permissions.some((x) => x !== 'rules')))
    no('permissions', 'here only "rules" can go; those of Lua go in lua.json', 'aquí solo puede ir "rules"; los de Lua van en lua.json');
  if (v.links !== undefined)
    if (!isTable(v.links)) no('links', 'it must be an object', 'debe ser un objeto');
    else for (const [k, x] of Object.entries(v.links)) if (typeof x !== 'string' || !/^https:\/\/[^\s"<>\\]+$/.test(x) || x.length > 300) no(`links/${k}`, 'an https:// address of at most 300 characters is expected', 'se espera una dirección https:// de 300 caracteres como mucho');
  changes(v, no);
}
function changes(v: Fields, no: (field: string, en: string, es: string) => void): void {
  if (v.changes === undefined) return;
  if (!Array.isArray(v.changes) || v.changes.length > 500) return no('changes', 'it must be a list of at most 500 entries', 'debe ser una lista de 500 entradas como mucho');
  v.changes.forEach((c, i) => {
    if (!isTable(c) || !isVersion(c.version)) no(`changes/${i}`, 'each entry needs a "version" of three numbers', 'cada entrada necesita una "version" de tres números');
    else if (Object.keys(c).some((k) => !['version', 'date', 'text'].includes(k))) no(`changes/${i}`, 'an entry has only version, date and text', 'una entrada solo tiene version, date y text');
  });
}
