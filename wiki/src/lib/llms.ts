// The texts for assistants: an index with the rules, and the whole site in parts that can be read one by one.
import { address } from './address.ts';
import { type Entry, type FieldDecl, description, engine, entries, eventText, fieldDoc, kindOf, kinds, lua, meta, name, stamp, structures } from './data.ts';
import { onlyHere, sideOf, warning } from './event-notes.ts';
import { moment, notes, params } from './luaapi.ts';
import { GUIDE, PAGES } from './nav.ts';
import { SITE } from './open.ts';
import { onShelf, plain } from './plain.ts';
import { kindUrl, page } from './routes.ts';
import { rules } from './rules.ts';

const SIDE = { S: 'server', C: 'client', B: 'both' } as const;
const head = (title: string, says: string): string =>
  `# ${title}\n\n> ${says}\n> Game ${meta.game}, Lua API ${meta.lua_api}, Pack API ${meta.pack_api}, ${stamp.date}. Index and rules: ${SITE}/llms.txt\n`;

function api(): string {
  const functions = lua.functions.map((f) => {
    const n = notes[f.name]?.en;
    const list = params('en', f);
    return [
      `### utmark.${f.name}(${list.map((p) => `${p.name}${p.optional ? '?' : ''}: ${p.type}`).join(', ')}) -> ${f.result || 'nothing'}`,
      `${n?.lead ?? f.en} [side: ${SIDE[f.side as 'S']}; permission: ${f.permission || 'none'}; since: ${f.since}]`,
      `When: ${moment('en', f)}`,
      ...(list.length ? [`Parameters: ${list.map((p) => `${p.name}: ${p.text}`).join('; ')}`] : []),
      ...(n?.none ? [`Without an answer: ${n.none}`] : []),
      ...(n?.errors?.length ? [`Errors: ${n.errors.join(' ')}`] : []),
    ].join('\n');
  });
  const events = engine.events.map((e) => {
    const t = eventText[e.name];
    if (!t) throw new Error(`nothing written about ${e.name}`);
    const only = onlyHere(e.name);
    return [
      `### ${e.name}`,
      `${t.en} [side: ${SIDE[sideOf(e.name)]}]`,
      ...(t.fields.length ? [`Fields: ${t.fields.map((f) => `${f.name}: ${f.type} (${f.en})`).join('; ')}`] : []),
      ...(only.length ? [`Works only here or in few others: ${only.map((f) => `utmark.${f}`).join(', ')}`] : []),
      ...(warning(e.name) ? [`Mind: ${warning(e.name)?.en}`] : []),
    ].join('\n');
  });
  const types = structures.map((s) => `### ${s.id}\n${s.en.text}\n${s.fields.map((f) => `- ${f.name}${f.optional ? '?' : ''}: ${f.type}. ${f.en}`).join('\n')}`);
  return [
    head('Utmark Lua API, compact', 'Every function, event, structure, permission and limit. What is not here does not exist.'),
    `## Functions (${functions.length})`, ...functions,
    `## Events (${events.length})`, ...events,
    `## Structures (${types.length})`, ...types,
    `## Permissions (${lua.permissions.length})`, lua.permissions.map((p) => `- ${p.id}: ${p.en}`).join('\n'),
    '## Limits', '`steps` are counted in hundreds of Lua instructions. `script` is for one script in a tick, `session` for all of them.', `\`\`\`json\n${JSON.stringify(lua.limits, null, 1)}\n\`\`\``,
  ].join('\n\n');
}
const field = (kind: string, f: FieldDecl): string => {
  const facts = [
    f.type,
    f.required ? 'required' : `default ${JSON.stringify(f.default ?? null)}`,
    f.min !== undefined ? `from ${f.min}` : '',
    f.max !== undefined ? `to ${f.max}` : '',
    f.ref ? `names a ${f.ref}` : '',
    f.one_of ? `one of ${f.one_of.join(', ')}` : '',
  ].filter(Boolean);
  return `- ${f.name} (${facts.join('; ')}): ${fieldDoc('en', kind, f)}`;
};
const data = (): string =>
  [
    head('Kinds of record of Utmark', 'What may be written in data/*.json. The name of each list is the whole kind, such as "core:item". Records are never merged: to replace one, write it whole and name it in overrides.'),
    ...kinds.map((k) => {
      const first = entries(k.id)[0];
      return [
        `## ${k.id} (${entries(k.id).length} in the game; affects ${k.class})`,
        `${kindOf(k.id).en.intro}\n${kindOf(k.id).en.make}`,
        `- id (text; required): pack_id:name, in lower case\n${k.fields.map((f) => field(k.id, f)).join('\n')}`,
        ...(first ? [`One of the game: ${JSON.stringify(first.rec)}`] : []),
      ].join('\n\n');
    }),
    `## Categories of mod.json\n\n${rules('en').categories.map((c) => c.id).join(', ')}`,
  ].join('\n\n');
const one = (e: Entry): string => {
  const says = description('en', e)?.replace(/\s+/g, ' ');
  return `- ${e.rec.id} — ${name('en', e)} / ${name('es', e)}${says && says.length < 140 ? `. ${says}` : ''}`;
};
const ids = (): string =>
  [
    head('Every id of the game', 'id — name in English / in Spanish. An id that is not here, nor in the mod itself, does not exist.'),
    ...kinds.map((k) => `## ${k.id}\n\n${SITE}${kindUrl('en', k.id)}\n\n${entries(k.id).map(one).join('\n') || 'None in the game: it is for mods.'}`),
  ].join('\n\n');
const chapters = (): string[] => [GUIDE.days, GUIDE.live, GUIDE.work, GUIDE.world, GUIDE.game].flat().map(([p]) => p);
const raise = (what: string): never => {
  throw new Error(`nothing in ${what}`);
};

const written = (title: string, says: string, paths: string[]): string => [head(title, says), ...paths.map((p) => plain('en', p))].join('\n\n');
const guides = (): string[] => [...PAGES.start.map(([p]) => p), 'assistants', 'lua', 'lua/content', 'lua/changes', 'lua/adjusting', 'lua/coverage', 'lua/limits', ...PAGES.publish.map(([p]) => p)];

export const PARTS: Record<string, readonly [says: string, make: () => string]> = {
  api: ['every function, event, structure, permission and limit, compact', api],
  data: ['every kind of record with all its fields', data],
  ids: ['every id of the game with its name', ids],
  guides: ['first steps, how scripts run, limits, publishing', () => written('Guides of Utmark', 'The pages that explain how a mod is made and published.', guides())],
  mechanics: ['each system of the game and what a mod can do with it', () => written('Mechanics of Utmark', 'Each system of the game and what a mod can do with it.', onShelf('en', 'mechanics'))],
  tutorials: ['from an empty folder to a published mod', () => written('Tutorials of Utmark', 'From an empty folder to a published mod.', onShelf('en', 'tutorials'))],
  player: ['the guide for whoever plays: first days, living, trades, the world, controls and troubles. It tells the surprises of the game', () => written('Player guide of Utmark', 'How the game is played. The parts marked as spoilers are better not told to whoever has not asked.', chapters())],
  mods: ['the two official mods, taken apart', () => written('Mods explained', 'The official mods, taken apart.', onShelf('en', 'mods'))],
};
export const part = (id: string): string => (PARTS[id] ?? raise(id))[1]();
export const whole = (): string => [index(), ...Object.keys(PARTS).map(part)].join('\n\n---\n\n');

export function index(): string {
  const links = (paths: readonly (readonly [string, string, ...string[]])[]): string => paths.map(([p, text]) => `- [${text}](${SITE}${page('en', p)})`).join('\n');
  return `# Utmark Wiki

> The official site of Utmark, a survival and building game set in a Norse land: a guide for whoever plays and the reference for whoever makes mods. Game ${meta.game} (${meta.stage}), Lua API ${meta.lua_api}, Pack API ${meta.pack_api}. Everything is static, public and needs no key. In English under /en/ and in Spanish under /es/.

Rules for whoever writes a mod with this site:

- Use only ids that are in ${SITE}/reference/ids.json or in the mod itself. Never deduce one from a name.
- Use only functions and events that are in ${SITE}/reference/functions.json and events.json. There is no string, table, math, os, io, print, pcall or pairs.
- Ask in lua.json for the permission of each function that is used, and for no other.
- To read what the game has, use utmark.content (no permission). To change a record, write a patch in data/patches.json; a script cannot write records. To change a number while the game runs, use utmark.modify inside one of the points of coverage.json, with the permission balance.
- Respect side (server, client, both) and when (some functions work only inside certain events).
- In data/*.json the lists are named by the whole kind: "core:item", not "item". The mod's own records take its own pack id.
- pack.json: "api": 1 and "dependencies": {"core": "^0.1.0"}. mod.json: "gameVersion": ">=0.2.0", which cannot name an alpha. lua.json: "api" is the oldest version that has every function used.
- Records carry text keys. The words go in i18n/en.json and i18n/es.json, with the same keys.
- A script has no files, no network and no other programs. The code of the engine is not public and no mod needs it. If something is not documented here, say so.
- Do not say that the mod works until \`utmark-mod validate\`, \`test\` and \`try\` have passed, and a person has played it. The checker of the site does not run scripts.
- Give every file whole, with its path, and the commands to check it.

For questions about playing, use ${SITE}/llms/player.txt. What it says is what the game does by itself: a mod can change it. Do not tell a surprise that nobody has asked for.

The longer guide: ${SITE}${address('en', 'assistants')}

## Text to read

${Object.entries(PARTS).map(([id, [says]]) => `- [${id}](${SITE}/llms/${id}.txt): ${says}`).join('\n')}
- [all of it](${SITE}/llms-full.txt): the above in one file

## Structured reference

- [index.json](${SITE}/reference/index.json): the list of files, one for each kind of record and for each part of the API
- [functions.json](${SITE}/reference/functions.json), [events.json](${SITE}/reference/events.json), [types.json](${SITE}/reference/types.json), [permissions.json](${SITE}/reference/permissions.json), [limits.json](${SITE}/reference/limits.json)
- [ids.json](${SITE}/reference/ids.json): every id with its name
- [capabilities.json](${SITE}/reference/capabilities.json): what a mod can do with each kind of record
- [coverage.json](${SITE}/reference/coverage.json): for each kind, whether a script can read it, a pack add to it or patch it, which fields a patch may change, and the points at which a script may adjust a number
- [compatibility.json](${SITE}/reference/compatibility.json): versions and platforms
- [utmark.lua](${SITE}/reference/utmark.lua): the API as types for an editor
- [data.schema.json](${SITE}/reference/schemas/data.schema.json), [pack](${SITE}/reference/schemas/pack.schema.json), [mod](${SITE}/reference/schemas/mod.schema.json), [lua](${SITE}/reference/schemas/lua.schema.json)

## The guide of whoever plays

${links([['players', 'Player guide'], ...GUIDE.days, ...GUIDE.live, ...GUIDE.work, ...GUIDE.world, ...GUIDE.tools, ...GUIDE.game])}

## The portal of creators

${links([...PAGES.start, ['tutorials', 'Tutorials'], ['mechanics', 'Mechanics'], ['reference', 'Encyclopedia'], ...PAGES.lua, ['mods', 'Mods explained'], ...PAGES.tools, ...PAGES.publish, ...PAGES.about])}

## Optional

- [Mods, SDK, examples and templates](https://github.com/richardogcc/Utmark-Mods)
- [Download the game, with utmark-mod inside](https://github.com/richardogcc/Utmark/releases)
`;
}
