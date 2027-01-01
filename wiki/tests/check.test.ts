// The checker of files: every example and published mod passes, and each kind of mistake is named with its line.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { check } from '../src/lib/check/index.ts';
import { entries } from '../src/lib/data.ts';
import { treeStage } from '../src/lib/tree-return.ts';
import { colonyBudget } from '../src/lib/check/flora.ts';
import { checkRecord, checkRefs } from '../src/lib/check/records.ts';
import { Desk, type Files, type Fields } from '../src/lib/check/types.ts';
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
    const seen = handler.replace('flora.regrown', 'marine.discovered').replace('species', 'entry').replace('my_mod:bell', 'core:marine.orca');
    const local = good.replace('rc.5', 'rc.10').replace('server', 'client');
    has(lua(local, seen), 'scripts/main.lua', 1, /needs the permission marine.observe/);
    const approved = local.replace('"permissions":[]', '"permissions":["marine.observe"]');
    assert.ok(!problems(lua(approved, seen)).some((p) => p.includes('marine.discovered')));
    has(lua(approved.replace('rc.10', 'rc.9'), seen), 'scripts/main.lua', 1, /needs API 1.0.0-rc.10/);
    has(lua(approved.replace('client', 'server'), seen), 'scripts/main.lua', 1, /no event «marine.discovered»/);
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

test('all documented flora pass the editor checks, including references and season multipliers', () => {
  const kind = en.kinds.find((k) => k.id === 'core:flora')!;
  const has = (k: string, id: string) => !!en.ids[k]?.some(([x]) => x === id);
  const plants = entries(kind.id);
  assert.ok(plants.length > 0);
  for (const { rec } of plants) {
    const no = (field: string, why: string) => assert.fail(rec.id + ' ' + field + ' ' + why);
    checkRecord(kind, rec, no, (id) => has('core:item', id));
    checkRefs(new Desk(en, 'en'), kind, rec, no, has);
  }
});

const plant = (fields: Fields) => base().set('data/flora.json', JSON.stringify({
  'core:flora': [{
    id: 'my_mod:plant', name: 'my_mod:item.thing.name', kind: 'ground', layer: 'small',
    density_milli: 100, height_mm: 120, radius_mm: 40, materials: ['grass'], ...fields,
  }],
}, null, 2));

test('low-flow marsh plants require a ground colony with a drainage threshold', () => {
  const valid = { colony_marsh_damp_milli: 680, moisture_min_milli: 450, colony_per_cell_milli: 690 };
  assert.deepEqual(problems(plant(valid)), problems(base()));
  const invalid: Fields[] = [
    { moisture_min_milli: 0 }, { colony_per_cell_milli: 0 }, { colony_on_host: true, colony_near: ['tree'] },
  ];
  for (const change of invalid)
    assert.match(problems(plant({ ...valid, ...change })).join(), /colony_marsh_damp_milli/);
});

test('the editor compares both site clocks and preserves explicit overrides', () => {
  const pine = { id: 'core:pine' };
  const birch = { id: 'core:birch' };
  assert.equal(treeStage(pine, 1, 4), 'stump');
  assert.equal(treeStage(pine, 2, 4), 'seedling');
  assert.equal(treeStage(pine, 3.5, 4), 'established');
  assert.equal(treeStage(pine, 3.5, 5), 'seedling');
  assert.equal(treeStage(birch, 1, 4), 'shoot');
  assert.equal(treeStage(birch, 2, 4), 'sapling');
  assert.equal(treeStage(birch, 4, 4), 'canopy');
  assert.equal(treeStage(birch, 4, 5), 'established');
  assert.equal(treeStage({ ...birch, tree_regrowth: 'none' }, 5, 5), 'stump');
  assert.equal(treeStage({ ...pine, tree_regrowth: 'mature' }, 4, 5), 'stump');
  assert.equal(treeStage({ id: 'my_mod:pine' }, 3, 5), 'stump');
  assert.equal(treeStage({ id: 'my_mod:pine', tree_regrowth: 'coppice' }, 1, 5), 'shoot');
});

test('tree schedules and outskirts retention exclude other kinds', () => {
  for (const tree_regrowth of ['none', 'coppice', 'seedling', 'mature']) {
    assert.match(problems(plant({ tree_regrowth })).join(), /only trees/);
    assert.deepEqual(problems(plant({ kind: 'tree', layer: 'large', tree_regrowth })), problems(base()));
  }
  assert.match(problems(plant({ village_outskirts_keep_milli: 0 })).join(), /only trees/);
  assert.match(problems(plant({ kind: 'tree', tree_regrowth: 'instant' })).join(), /tree_regrowth/);
});

test('habitats honour omitted defaults, incomplete variants and colony hosts', () => {
  assert.deepEqual(problems(plant({ exposure_max_milli: -200, colony_near: ['tree', 'core:birch'], colony_on_host: true })), problems(base()));
  assert.deepEqual(problems(plant({ derive: 'core:thrift', colony_size_min: 5 })), problems(base()));
  const files = plant({ layer: 'large', colony_size_min: 2, colony_on_host: true, colony_per_cell_milli: 100, canopy_min_milli: 800, canopy_max_milli: 500 });
  for (const key of ['colony_size_min', 'colony_near', 'colony_per_cell_milli', 'canopy_min_milli'])
    assert.ok(problems(files).some((s) => s.includes(key)));
  assert.match(problems(plant({ colony_near: ['ground'] })).join(), /unknown core:flora/);
  assert.match(problems(plant({ biomes: { wetland_valley: 2.5 }, materials: ['any'] })).join(), /ground material/);
  assert.match(problems(plant({ biomes: { ocean: 3001 } })).join(), /0 to 3000/);
  assert.match(problems(plant({ scale_min_milli: 1001 })).join(), /scale_max_milli/);
});

test('the file checker locates seasonal crop mistakes in both languages', () => {
  const files = plant({ keeps_plant: true, bonus_rain_milli: 0, season_times: { 'core:log': { 'core:unknown': 5 } } });
  const errors = problems(files).join();
  for (const key of ['regrow_days', 'gather_bonus', 'missing from yields', 'unknown core:season', '0 to 4']) assert.ok(errors.includes(key), errors);
  const line = files.get('data/flora.json')!.split('\n').findIndex((s) => s.includes('core:unknown')) + 1;
  assert.ok(check(files, es, 'es').problems.some((p) => p.line === line && p.text.includes('entero de 0 a 4')));
  assert.deepEqual(problems(plant({ yields: ['core:log'], season_times: { 'core:log': { 'core:season.vetr': 0 } } })), problems(base()));
});

test('colony peaks count a fractional attempt only after scaling whole thousandths', () => {
  assert.deepEqual(colonyBudget(920, 8), { default_peak: 8, dense_peak: 16, shared_slots: 96 });
  assert.equal(colonyBudget(0, 24).dense_peak, 0);
  assert.equal(colonyBudget(6061, 24).dense_peak, 240);
  assert.equal(colonyBudget(6062, 24).dense_peak, 264);
  assert.equal(colonyBudget(8000, 24).dense_peak, 336);
});
