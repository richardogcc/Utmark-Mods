// lua.json and the scripts it lists. A script is read as text and never runs here.
import { type Read } from './json.ts';
import type { Pack } from './manifests.ts';
import { type Desk, type Files, type Json, isPackId, isTable, size } from './types.ts';

export interface Script {
  api: string;
  scope: string;
  permissions: string[];
  entries: string[];
  heard: string[];
}
const FIELDS = ['api', 'scope', 'revision', 'entries', 'permissions', 'settings', 'commands', 'channels', 'listen'];
const SETTING = ['default', 'kind', 'min', 'max', 'choices', 'requires', 'group', 'description'];
const TYPES = ['integer', 'boolean', 'text'];

// These actions require a player command on the server.
export const needsCommand = (permission: string): boolean => permission === 'construction' || permission === 'foraging';

/** What this API and scope can ask for. */
export function permissionsFor(d: Desk['rules'], api: string, scope: string): string[] {
  const age = d.apis.indexOf(api);
  const has = new Set(
    Object.values(d.functions)
      .filter(([p, side, since]) => p && d.apis.indexOf(since) <= age && ((scope !== 'client' && side !== 'C') || (scope !== 'server' && side !== 'S')))
      .map(([p]) => p),
  );
  return [...has].filter((p) => !needsCommand(p) || scope === 'server').sort();
}

export function checkLua(d: Desk, read: Read, text: string, pack: Pack | undefined): Script | undefined {
  const file = 'lua.json';
  const v = read.value;
  if (!isTable(v)) return void d.no(file, 1, 'it must be an object in braces', 'debe ser un objeto entre llaves');
  const no = (field: string, en: string, es: string): void => d.no(file, read.line(field) ?? 1, `${field.replaceAll('/', '.')}: ${en}`, `${field.replaceAll('/', '.')}: ${es}`);
  if (size(text) > 8192) d.no(file, 1, 'it is over 8192 bytes', 'pasa de 8192 bytes');
  for (const k of Object.keys(v)) if (!FIELDS.includes(k)) no(k, `there is no such field. They are ${FIELDS.join(', ')}`, `no existe ese campo. Son ${FIELDS.join(', ')}`);
  const { apis } = d.rules;
  const api = String(v.api);
  if (!apis.includes(api)) no('api', `there is no such API. Write one of ${apis.join(', ')}`, `no existe esa API. Escribe una de ${apis.join(', ')}`);
  const scope = String(v.scope);
  const server = scope === 'server' || scope === 'shared';
  if (!server && scope !== 'client') no('scope', 'write "server", "client" or "shared"', 'escribe "server", "client" o "shared"');
  else if (pack && server !== pack.affects.includes('simulation'))
    server
      ? no('scope', 'a script that runs on the server needs "simulation" in the "affects" of pack.json', 'un script que corre en el servidor necesita "simulation" en el "affects" de pack.json')
      : no('scope', 'the pack affects "simulation", so its script is "server" or "shared"', 'el paquete afecta a "simulation", así que su script es "server" o "shared"');
  if (!Number.isInteger(v.revision) || Number(v.revision) < 1 || Number(v.revision) > 65535) no('revision', 'a whole number from 1 to 65535 is expected', 'se espera un entero de 1 a 65535');
  const entries = Array.isArray(v.entries) ? v.entries.map(String) : [];
  if (!entries.length || entries.length > 8 || new Set(entries).size !== entries.length) no('entries', 'a list of 1 to 8 different scripts is expected', 'se espera una lista de 1 a 8 scripts distintos');
  for (const e of entries) if (e.length > 80 || !/^scripts\/[a-z0-9_]{1,64}\.lua$/.test(e)) no('entries', `«${e}» must be scripts/NAME.lua, in lower case`, `«${e}» debe ser scripts/NOMBRE.lua, en minúsculas`);
  const permissions = Array.isArray(v.permissions) ? v.permissions.map(String) : [];
  if (!Array.isArray(v.permissions)) no('permissions', 'a list is expected; [] if it asks for none', 'se espera una lista; [] si no pide ninguno');
  const can = permissionsFor(d.rules, api, scope);
  for (const p of permissions)
    if (!can.includes(p) && apis.includes(api)) no('permissions', `API ${api} with scope ${scope} has no permission «${p}». It can ask for ${can.join(', ')}`, `la API ${api} con scope ${scope} no tiene el permiso «${p}». Puede pedir ${can.join(', ')}`);
  if (new Set(permissions).size !== permissions.length) no('permissions', 'one is there twice', 'hay uno repetido');
  if (!permissions.includes('commands'))
    for (const p of permissions.filter(needsCommand))
      no('permissions', `"${p}" requires server scope and the commands permission`, `"${p}" requiere scope "server" y el permiso commands`);
  settings(v.settings, no);
  for (const key of ['commands', 'channels', 'listen'] as const) {
    const group = v[key];
    if (group === undefined) continue;
    const need = key === 'commands' ? 'commands' : 'messaging';
    if (!isTable(group) || Object.keys(group).length > 8) no(key, 'an object of at most 8 is expected', 'se espera un objeto de 8 como mucho');
    else {
      if (!server || !permissions.includes(need)) no(key, `it needs a script on the server and the permission "${need}"`, `necesita un script en el servidor y el permiso "${need}"`);
      for (const [name, row] of Object.entries(group)) {
        const right = key === 'listen' ? name.split(':').length === 2 && name.split(':').every(isPackId) : isPackId(name);
        if (!right || name.length > 64) no(`${key}/${name}`, key === 'listen' ? 'write "other_mod:channel"' : 'the name uses lower case letters, digits and underscores', key === 'listen' ? 'escribe "otro_mod:canal"' : 'el nombre usa minúsculas, cifras y guiones bajos');
        if (key !== 'commands') {
          if (!TYPES.includes(String(row))) no(`${key}/${name}`, `the types are ${TYPES.join(', ')}`, `los tipos son ${TYPES.join(', ')}`);
        } else if (
          !isTable(row) ||
          Object.keys(row).length !== 3 ||
          !['player', 'moderator', 'admin'].includes(String(row.role)) ||
          !['none', ...TYPES].includes(String(row.type)) ||
          typeof row.help !== 'string' ||
          !row.help ||
          size(row.help) > 64
        )
          no(`${key}/${name}`, 'it needs role (player, moderator, admin), type (none, integer, boolean, text) and help of 1 to 64 bytes, and nothing else', 'necesita role (player, moderator, admin), type (none, integer, boolean, text) y help de 1 a 64 bytes, y nada más');
      }
    }
  }
  const names = (x: Json | undefined): string[] => (isTable(x) ? Object.keys(x) : []);
  return { api, scope, permissions, entries, heard: [...names(v.listen), ...names(v.channels)] };
}

function settings(all: Json | undefined, no: (field: string, en: string, es: string) => void): void {
  if (all === undefined) return;
  if (!isTable(all) || Object.keys(all).length > 16) return no('settings', 'an object of at most 16 settings is expected', 'se espera un objeto de 16 ajustes como mucho');
  const simple = (x: Json | undefined): boolean => typeof x === 'boolean' || Number.isInteger(x) || (typeof x === 'string' && size(x) <= 256);
  for (const [key, v] of Object.entries(all)) {
    const at = `settings/${key}`;
    if (!isPackId(key) || key.length > 32) no(at, 'the name uses lower case letters, digits and underscores, 32 at most', 'el nombre usa minúsculas, cifras y guiones bajos, 32 como mucho');
    if (!isTable(v)) {
      if (!simple(v)) no(at, 'a whole number, true, false or a text of 256 bytes is expected', 'se espera un entero, true, false o un texto de 256 bytes');
      continue;
    }
    const base = v.default;
    if (base === undefined) {
      no(at, 'there is no "default"', 'falta "default"');
      continue;
    }
    for (const k of Object.keys(v)) if (!SETTING.includes(k)) no(`${at}/${k}`, `there is no such field. They are ${SETTING.join(', ')}`, `no existe ese campo. Son ${SETTING.join(', ')}`);
    for (const k of ['min', 'max']) if (v[k] !== undefined && (typeof v[k] !== 'number' || typeof base !== 'number')) no(`${at}/${k}`, 'a limit is a number, and its "default" too', 'un límite es un número, y su "default" también');
    if (v.choices !== undefined && (!Array.isArray(v.choices) || !v.choices.length || v.choices.length > 12 || v.choices.some((c) => typeof c !== typeof base)))
      no(`${at}/choices`, 'a list of 1 to 12 values of the type of "default" is expected', 'se espera una lista de 1 a 12 valores del tipo de "default"');
    else if (Array.isArray(v.choices) && !v.choices.includes(base)) no(`${at}/default`, 'it is not one of its choices', 'no es una de sus opciones');
    if (typeof base === 'number' && ((typeof v.min === 'number' && base < v.min) || (typeof v.max === 'number' && base > v.max))) no(`${at}/default`, 'it is outside its own limits', 'está fuera de sus propios límites');
    if (v.kind !== undefined && (v.kind === 'color' ? !/^#[0-9a-fA-F]{6}$/.test(String(base)) : v.kind !== 'key' || !isPackId(base) || base.length > 31))
      no(`${at}/kind`, '"color" needs a default such as "#c9a227", and "key" the name of a key', '"color" necesita un default como "#c9a227", y "key" el nombre de una tecla');
    if (v.requires !== undefined) {
      const other = all[String(v.requires)];
      const yes = isTable(other) ? typeof other.default === 'boolean' && other.requires === undefined : typeof other === 'boolean';
      if (!yes) no(`${at}/requires`, 'it must name a setting that is true or false and needs no other', 'debe nombrar un ajuste que sea true o false y no necesite otro');
    }
    for (const k of ['group', 'description']) {
      const t = v[k];
      if (t !== undefined && typeof t !== 'string' && !(isTable(t) && t.en !== undefined)) no(`${at}/${k}`, 'a text is expected, or { "en": …, "es": … }', 'se espera un texto, o { "en": …, "es": … }');
    }
  }
}

const ABSENT = 'ipairs pairs next math string table print tostring tonumber type pcall error assert select setmetatable require dofile load os io coroutine debug'.split(' ');
/** The words of a script with their lines; texts keep their quote in front, comments are gone. */
function words(s: string): [text: string, line: number][] {
  const out: [string, number][] = [];
  const all = /--\[(=*)\[[\s\S]*?(?:\]\1\]|$)|--[^\n]*|\[(=*)\[[\s\S]*?(?:\]\2\]|$)|"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?|[A-Za-z_]\w*|\.{2,3}|\d[\w.]*|\n|[^\s]/g;
  let line = 1;
  for (const [t] of s.matchAll(all)) {
    if (!t.startsWith('--') && t !== '\n') out.push([/^\[=*\[/.test(t) ? '"' : t, line]);
    line += t.split('\n').length - 1;
  }
  return out;
}

export function checkScripts(d: Desk, files: Files, script: Script | undefined): void {
  const scripts = [...files.keys()].filter((f) => f.startsWith('scripts/'));
  for (const e of script?.entries ?? []) if (!files.has(e)) d.no('lua.json', undefined, `entries names ${e}, which is not there`, `entries nombra ${e}, que no está`);
  for (const f of scripts) {
    const text = files.get(f) as string;
    if (script && !script.entries.includes(f)) d.no(f, undefined, 'it is not in the "entries" of lua.json', 'no está en el "entries" de lua.json');
    if (!text || size(text) > 32768 || text.includes('\0')) d.no(f, undefined, 'it is empty, over 32768 bytes or not a text', 'está vacío, pasa de 32768 bytes o no es un texto');
    if (script) readScript(d, f, text, script);
  }
}
function readScript(d: Desk, file: string, text: string, script: Script): void {
  const w = words(text);
  const at = (i: number): string => w[i]?.[0] ?? '';
  const isName = (s: string): boolean => /^[A-Za-z_]/.test(s);
  const own = new Set<string>();
  const engine = new Set(['utmark']);
  w.forEach(([t], i) => {
    if (t === 'local' && at(i + 1) !== 'function')
      for (let j = i + 1; isName(at(j)); j += 2) {
        own.add(at(j));
        if (at(j + 1) === '=' && at(j + 2) === 'utmark' && at(j + 3) !== '.') engine.add(at(j));
        if (at(j + 1) !== ',') break;
      }
    else if (t === 'function' || t === 'for') for (let j = i + 1; j < w.length && !(t === 'for' ? ['in', '='] : [')']).includes(at(j)); j++) if (isName(at(j))) own.add(at(j));
  });
  const told = new Set<string>();
  const tell = (level: 'no' | 'look', line: number, key: string, en: string, es: string): void => {
    if (!told.has(key)) d[level](file, line, en, es);
    told.add(key);
  };
  const { rules } = d;
  const server = script.scope !== 'client';
  const client = script.scope !== 'server';
  w.forEach(([t, line], i) => {
    if (!isName(t) || ['.', ':'].includes(at(i - 1))) return;
    if (ABSENT.includes(t) && !own.has(t)) {
      if (['(', '.', '['].includes(at(i + 1)) || /^["']/.test(at(i + 1))) tell('no', line, t, `«${t}» is not there: a script has only utmark and the language itself`, `«${t}» no existe: un script solo tiene utmark y el propio lenguaje`);
      return;
    }
    if (!engine.has(t) || at(i + 1) !== '.' || at(i + 3) !== '.') return;
    const call = `${at(i + 2)}.${at(i + 4)}`;
    const f = rules.functions[call];
    if (!f) return tell('no', line, call, `utmark.${call} does not exist in API ${rules.apis.at(-1)}`, `utmark.${call} no existe en la API ${rules.apis.at(-1)}`);
    const [permission, side, since] = f;
    if (rules.apis.indexOf(since) > rules.apis.indexOf(script.api)) tell('look', line, `${call} since`, `utmark.${call} needs "api": "${since}" in lua.json, which says ${script.api}`, `utmark.${call} necesita "api": "${since}" en lua.json, que dice ${script.api}`);
    if (permission && !script.permissions.includes(permission)) tell('look', line, `${call} permission`, `utmark.${call} needs the permission "${permission}" in lua.json`, `utmark.${call} necesita el permiso "${permission}" en lua.json`);
    if ((side === 'S' && !server) || (side === 'C' && !client)) tell('look', line, `${call} side`, `utmark.${call} answers only on the ${side === 'S' ? 'server' : 'client'}; lua.json says ${script.scope}`, `utmark.${call} solo responde en el ${side === 'S' ? 'servidor' : 'cliente'}; lua.json dice ${script.scope}`);
    const event = at(i + 6);
    if (['events.on', 'events.once', 'events.filter'].includes(call) && at(i + 5) === '(' && /^["'].+["']$/.test(event)) {
      const name = event.slice(1, -1);
      const [where, first, needs] = Object.hasOwn(rules.events, name) ? rules.events[name]! : ['', ''];
      if (first && rules.apis.indexOf(first) > rules.apis.indexOf(script.api))
        tell('look', line, name + ' since', name + ' needs API ' + first + ' or later', name + ' necesita la API ' + first + ' o posterior');
      if (needs && !script.permissions.includes(needs))
        tell('look', line, name + ' permission', name + ' needs the permission ' + needs, name + ' necesita el permiso ' + needs);
      const heard = script.heard.includes(name) || (where && (where === 'both' || (where === 'server' ? server : client)));
      if (!heard) tell('look', line, name, `no event «${name}» reaches this script (scope ${script.scope})`, `ningún evento «${name}» llega a este script (scope ${script.scope})`);
    }
  });
}
