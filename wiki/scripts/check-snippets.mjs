// Checks every short piece of Lua of the site (one for each function, one for each event that has its own, and those
// written inside the pages): first against the published contract and then, when UTMARK_MOD
// names the tool of an installed game, by wrapping it in a tiny mod and asking utmark-mod to validate it.
import { execFileSync } from 'node:child_process';
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { functions, permissionsOf, problems, usedFunctions } from './lib/lua-check.mjs';

const notes = JSON.parse(readFileSync(join(import.meta.dirname, '../src/data/editorial/functions.json'), 'utf8'));
const tool = process.env.UTMARK_MOD;
// Each piece is tried with the newest API the reference knows, so that the newest functions can be shown.
const { api } = JSON.parse(readFileSync(join(import.meta.dirname, '../src/data/generated/lua.json'), 'utf8'));
const place = tool ? mkdtempSync(join(tmpdir(), 'utmark-snippets-')) : '';
let wrong = 0;

function declared(code) {
  const more = {};
  for (const m of code.matchAll(/"(commands|channels|listen|settings)": (\{(?:[^{}]|\{[^{}]*\})*\})/g)) more[m[1]] = JSON.parse(m[2]);
  if (/commands? "path"/.test(code)) more.commands = { path: { role: 'player', type: 'integer', help: 'Choose' } };
  if (/commands "open" and "close"/.test(code))
    more.commands = Object.fromEntries(['open', 'close'].map((n) => [n, { role: 'player', type: 'integer', help: n }]));
  return more;
}

const snippets = Object.entries(notes).map(([name, note]) => ({ name, code: note.code.join('\n'), of: name }));
const events = JSON.parse(readFileSync(join(import.meta.dirname, '../src/data/editorial/events.json'), 'utf8'));
for (const [name, note] of Object.entries(events)) if (note.code) snippets.push({ name, code: [note.code].flat().join('\n') });
const root = join(import.meta.dirname, '../src/content');
for (const file of globSync('**/*.mdx', { cwd: root }).sort()) {
  let n = 0;
  // A fence with a file name of its own is a part of a longer file, checked with its example folder.
  for (const m of readFileSync(join(root, file), 'utf8').matchAll(/^```lua(.*)\n([\s\S]*?)^```/gm))
    if (!/\bpart\b/.test(m[1])) snippets.push({ name: `${file} #${++n}`, code: m[2].trim() });
}

for (const { name, code, of } of snippets) {
  const permissions = permissionsOf(code);
  const shared = /mods\.context\(\) == "client"/.test(code) ||
    (permissions.includes('sky.events.shared') && /mods\.context\(\) == "server"/.test(code));
  const own = usedFunctions(code).found.some((u) => functions.get(u.name)?.side === 'C') ? 'C' : of ? functions.get(of).side : 'S';
  const side = shared ? 'B' : own === 'C' ? 'C' : 'S';
  const say = (text) => {
    wrong++;
    console.error(`${name}: ${text}`);
  };
  if (of && !code.includes(`utmark.${of}(`)) say('its example does not use it');
  for (const p of problems(code, side)) say(p);
  if (!tool) continue;
  const dir = join(place, 'my_mod');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  const write = (file, value) => writeFileSync(join(dir, file), typeof value === 'string' ? value : JSON.stringify(value));
  const more = declared(code);
  if (/"commands\.run"/.test(code) && !more.commands) more.commands = { look: { role: 'player', type: 'none', help: 'Look around' } };
  if (more.commands && !permissions.includes('commands')) permissions.push('commands');
  if ((more.channels || more.listen) && !permissions.includes('messaging')) permissions.push('messaging');
  write('pack.json', { id: 'my_mod', version: '0.1.0', api: 1, affects: [side === 'C' ? 'presentation' : 'simulation'], dependencies: { core: '^0.1.0' } });
  write('mod.json', { format: 1, name: { en: 'Example', es: 'Ejemplo' }, author: 'Example', category: 'interface', multiplayer: 'required', license: 'CC0-1.0', gameVersion: '>=0.2.0' });
  write('lua.json', { api, scope: shared ? 'shared' : side === 'C' ? 'client' : 'server', revision: 1, entries: ['scripts/main.lua'], permissions, settings: {}, ...more });
  write('scripts/main.lua', `${code}\n`);
  try {
    execFileSync(tool, ['validate', dir], { stdio: 'pipe' });
  } catch (e) {
    say(String(e.stderr || e.stdout).trim().split('\n')[0]);
  }
}
if (place) rmSync(place, { recursive: true, force: true });
console.log(`${snippets.length} pieces of Lua checked${tool ? ' with utmark-mod' : ''}, ${wrong} problems`);
process.exit(wrong ? 1 : 0);
