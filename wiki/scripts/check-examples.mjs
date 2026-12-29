// Checks every example folder of the wiki: its script against the published contract, and the whole folder with
// utmark-mod when UTMARK_MOD names the tool of an installed game.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { permissionsOf, problems } from './lib/lua-check.mjs';

const root = join(import.meta.dirname, '../examples');
const tool = process.env.UTMARK_MOD;
let wrong = 0;
const names = readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
for (const name of names) {
  const at = join(root, name);
  const say = (text) => {
    wrong++;
    console.error(`${name}: ${text}`);
  };
  const info = JSON.parse(readFileSync(join(at, 'mod.json'), 'utf8'));
  for (const field of ['name', 'summary']) for (const l of ['en', 'es']) if (!info[field]?.[l]) say(`mod.json has no ${field} in ${l}`);
  if (existsSync(join(at, 'lua.json'))) {
    const lua = JSON.parse(readFileSync(join(at, 'lua.json'), 'utf8'));
    const code = lua.entries.map((e) => readFileSync(join(at, e), 'utf8')).join('\n');
    for (const p of problems(code, { server: 'S', client: 'C', shared: 'B' }[lua.scope], lua.permissions)) say(p);
    const used = permissionsOf(code);
    for (const p of lua.permissions) if (!used.includes(p) && !(p === 'commands' && lua.commands) && !(p === 'messaging' && lua.listen)) say(`asks for ${p} and does not use it`);
  }
  if (!tool) continue;
  try {
    // An example that needs another one is checked beside it.
    const needs = Object.keys(JSON.parse(readFileSync(join(at, 'pack.json'), 'utf8')).dependencies ?? {}).filter((d) => d !== 'core');
    execFileSync(tool, ['validate', at, ...needs.flatMap((d) => ['--beside', join(root, d)])], { stdio: 'pipe' });
  } catch (e) {
    say(String(e.stderr || e.stdout).trim().split('\n')[0]);
  }
}
console.log(`${names.length} example folders checked${tool ? ' with utmark-mod' : ''}, ${wrong} problems`);
process.exit(wrong ? 1 : 0);
