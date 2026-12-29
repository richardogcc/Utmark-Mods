// Checks the short example of every Lua function: first against the published contract and then, when UTMARK_MOD
// names the tool of an installed game, by wrapping it in a tiny mod and asking utmark-mod to validate it.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { functions, permissionsOf, problems, usedFunctions } from './lib/lua-check.mjs';

const notes = JSON.parse(readFileSync(join(import.meta.dirname, '../src/data/editorial/functions.json'), 'utf8'));
const tool = process.env.UTMARK_MOD;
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

for (const [name, note] of Object.entries(notes)) {
  const code = note.code.join('\n');
  const shared = /mods\.context\(\) == "client"/.test(code);
  const own = usedFunctions(code).found.some((u) => functions.get(u.name)?.side === 'C') ? 'C' : functions.get(name).side;
  const side = shared ? 'B' : own === 'C' ? 'C' : 'S';
  const say = (text) => {
    wrong++;
    console.error(`${name}: ${text}`);
  };
  if (!code.includes(`utmark.${name}(`)) say('its example does not use it');
  for (const p of problems(code, side)) say(p);
  if (!tool) continue;
  const dir = join(place, 'my_mod');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  const write = (file, value) => writeFileSync(join(dir, file), typeof value === 'string' ? value : JSON.stringify(value));
  const more = declared(code);
  const permissions = permissionsOf(code);
  if (more.commands && !permissions.includes('commands')) permissions.push('commands');
  if ((more.channels || more.listen) && !permissions.includes('messaging')) permissions.push('messaging');
  write('pack.json', { id: 'my_mod', version: '0.1.0', api: 1, affects: [side === 'C' ? 'presentation' : 'simulation'], dependencies: { core: '^0.1.0' } });
  write('mod.json', { format: 1, name: { en: 'Example', es: 'Ejemplo' }, author: 'Example', category: 'interface', multiplayer: 'required', license: 'CC0-1.0', gameVersion: '>=0.2.0' });
  write('lua.json', { api: '1.0.0-rc.5', scope: shared ? 'shared' : side === 'C' ? 'client' : 'server', revision: 1, entries: ['scripts/main.lua'], permissions, settings: {}, ...more });
  write('scripts/main.lua', `${code}\n`);
  try {
    execFileSync(tool, ['validate', dir], { stdio: 'pipe' });
  } catch (e) {
    say(String(e.stderr || e.stdout).trim().split('\n')[0]);
  }
}
if (place) rmSync(place, { recursive: true, force: true });
console.log(`${Object.keys(notes).length} examples checked${tool ? ' with utmark-mod' : ''}, ${wrong} problems`);
process.exit(wrong ? 1 : 0);
