// The checker of files: every example and published mod passes, and each kind of mistake is named with its line.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { check } from '../src/lib/check/index.ts';
import type { Files } from '../src/lib/check/types.ts';
import { rules } from '../src/lib/rules.ts';

const en = rules('en');
const es = rules('es');
const folder = (at: string): Files => {
  const out: Files = new Map();
  const walk = (path: string): void => {
    for (const f of readdirSync(join(at, path))) {
      const p = path ? `${path}/${f}` : f;
      if (f.startsWith('.')) continue;
      if (statSync(join(at, p)).isDirectory()) walk(p);
      else out.set(p, /\.(json|lua)$/.test(f) ? readFileSync(join(at, p), 'utf8') : '');
    }
  };
  walk('');
  return out;
};
const base = (): Files =>
  new Map([
    ['pack.json', '{\n  "id": "my_mod",\n  "version": "0.1.0",\n  "api": 1,\n  "affects": ["simulation", "presentation"],\n  "dependencies": { "core": "^0.1.0" }\n}'],
    ['data/items.json', '{ "core:item": [\n  { "id": "my_mod:thing", "name": "my_mod:item.thing.name", "weight_g": 40 }\n] }'],
    ['i18n/en.json', '{ "my_mod:item.thing.name": "Thing" }'],
    ['i18n/es.json', '{ "my_mod:item.thing.name": "Cosa" }'],
  ]);
const problems = (files: Files): string[] => check(files, en, 'en').problems.map((p) => `${p.level} ${p.file}:${p.line ?? ''} ${p.text}`);
const has = (files: Files, file: string, line: number | undefined, words: RegExp): void => {
  const found = check(files, en, 'en').problems;
  assert.ok(found.some((p) => p.file === file && p.line === line && words.test(p.text)), `${file}:${line} ${words}\n${problems(files).join('\n')}`);
};
const swap = (file: string, a: string, b: string): Files => {
  const f = base();
  const text = f.get(file) ?? '';
  assert.ok(text.includes(a));
  return f.set(file, text.replace(a, b));
};

const root = join(process.cwd(), '..');
const all = [join(root, 'templates/first_mod'), ...['examples', '../mods'].flatMap((d) => readdirSync(d).map((x) => join(process.cwd(), d, x)))].filter((p) => existsSync(join(p, 'pack.json')));
test('every example and every published mod passes', () => {
  assert.ok(all.length > 30);
  for (const at of all) assert.deepEqual(check(folder(at), en, 'en').problems.filter((p) => p.level === 'no' || /utmark\.|event/.test(p.text)), [], at);
});
test('a small mod has nothing to say but its missing mod.json', () => {
  assert.deepEqual(problems(base()).length, 1);
  assert.match(problems(base())[0] ?? '', /^look mod\.json/);
});
test('an interface theme has its places, and its JSON is read', () => {
  const theme = (file: string, text = '{ "schema": 1 }'): Files => base().set(file, text);
  for (const file of ['ui/components/health.json', 'ui/images/plank.png']) assert.equal(problems(theme(file)).length, 1, file);
  // The theme itself is read against its schema: one that says who it is has nothing more said of it.
  has(theme('ui/theme.json'), 'ui/theme.json', 1, /"id" is missing/);
  assert.equal(problems(theme('ui/theme.json', '{ "schema": 1, "id": "my_mod:theme", "name": "my_mod:theme.name", "extends": "core:classic" }')).length, 1);
  for (const file of ['ui/menu.rml', 'ui/style.rcss', 'ui/images/plank.svg', 'ui/images/deep/plank.png']) has(theme(file), file, undefined, /cannot have this file/);
  has(theme('ui/theme.json', '{\n  "schema": 1,\n}'), 'ui/theme.json', 3, /comma after the last/);
});
test('JSON: comments pass, mistakes give their line', () => {
  assert.equal(problems(swap('pack.json', '"api"', '// one\n "api"')).length, 1);
  has(swap('pack.json', '"api": 1,', '"api": 1'), 'pack.json', 5, /comma or a brace is missing after «api»/);
  has(swap('pack.json', '"api": 1,', '"api": 1, "id": "x",'), 'pack.json', 4, /twice/);
  has(swap('pack.json', '"^0.1.0" }', '"^0.1.0" },'), 'pack.json', 7, /comma after the last/);
  has(swap('pack.json', '"0.1.0"', "'0.1.0'"), 'pack.json', 3, /double quotes/);
});
test('pack.json', () => {
  has(swap('pack.json', '"0.1.0"', '"0.1"'), 'pack.json', 3, /three numbers/);
  has(swap('pack.json', '^0.1.0', '^0.1'), 'pack.json', 6, /range/);
  has(swap('pack.json', '"simulation", ', ''), 'data/items.json', 1, /needs "simulation"/);
  has(swap('pack.json', '"my_mod"', '"My-Mod"'), 'pack.json', 2, /lower case/);
});
test('records', () => {
  has(swap('data/items.json', '40', '"40"'), 'data/items.json', 2, /weight_g: a whole number/);
  has(swap('data/items.json', '40', '-1'), 'data/items.json', 2, /outside 0\.\.1000000/);
  has(swap('data/items.json', 'weight_g', 'weight'), 'data/items.json', 2, /no such field/);
  has(swap('data/items.json', '"my_mod:thing"', '"core:club"'), 'data/items.json', 2, /overrides/);
  has(swap('data/items.json', '40', '40, "durability": 5, "stack_max": 3'), 'data/items.json', 2, /stack_max 1/);
  has(swap('i18n/en.json', 'thing', 'other'), 'data/items.json', 2, /not in i18n\/en\.json/);
  const f = base().set('data/recipes.json', '{ "core:recipe": [ { "id": "my_mod:r", "name": "core:recipe.club.name",\n "inputs": [ { "item": "core:stik", "count": 1 } ],\n "outputs": [ { "item": "my_mod:thing", "count": 0 } ], "station": "oven" } ] }');
  has(f, 'data/recipes.json', 2, /no item «core:stik»/);
  has(f, 'data/recipes.json', 3, /count is a whole number/);
  has(f, 'data/recipes.json', 3, /not one of none, workbench, fire, forge/);
});
test('lua.json and scripts', () => {
  const lua = (json: string, code: string): Files => base().set('lua.json', json).set('scripts/main.lua', code);
  const good = '{"api":"1.0.0-rc.5","scope":"server","entries":["scripts/main.lua"],"permissions":[],"revision":1}';
  has(lua(good, '-- pairs(x)\nlocal t = "math.floor"\nfor k in pairs(t) do end'), 'scripts/main.lua', 3, /«pairs» is not there/);
  assert.equal(problems(lua(good, '-- pairs(x)\n--[[ math.floor()\n]] local t = "next(x)"')).length, 1);
  has(lua(good, 'local u = utmark\nu.players.fly()'), 'scripts/main.lua', 2, /utmark\.players\.fly does not exist/);
  has(lua(good, 'utmark.weather.set("rain")'), 'scripts/main.lua', 1, /permission|does not exist/);
  has(lua(good, 'utmark.events.on("core:nothing", function() end)'), 'scripts/main.lua', 1, /no event «core:nothing»/);
  for (const verb of ['on', 'once', 'filter']) {
    const extra = verb === 'filter' ? '"species", "my_mod:bell", ' : '';
    const handler = 'utmark.events.' + verb + '("flora.regrown", ' + extra + 'function(e) end)';
    has(lua(good.replace('rc.5', 'rc.8'), handler), 'scripts/main.lua', 1, /flora.regrown needs API 1.0.0-rc.9/);
    const current = good.replace('rc.5', 'rc.9');
    assert.ok(!problems(lua(current, handler)).some((p) => p.includes('flora.regrown')));
    has(lua(current.replace('server', 'client'), handler), 'scripts/main.lua', 1, /no event «flora.regrown»/);
  }
  has(lua(good.replace('"permissions":[]', '"permissions":["map"]'), 'local a'), 'lua.json', 1, /no permission «map»/);
  has(lua(good.replace('main.lua', 'other.lua'), 'local a'), 'scripts/main.lua', undefined, /not in the "entries"/);
  has(lua(good.replace('server', 'client'), 'local a'), 'lua.json', 1, /affects "simulation"/);
});
test('the same problems in both languages', () => {
  const f = swap('data/items.json', '40', '"40"');
  assert.equal(check(f, en, 'en').problems.length, check(f, es, 'es').problems.length);
  assert.notDeepEqual(check(f, en, 'en').problems, check(f, es, 'es').problems);
});
