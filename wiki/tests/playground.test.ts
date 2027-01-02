// The playground: its gauges and wheels have the measures of the game, and the checker of ui/ passes every published
// theme and names each kind of mistake with its line.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { check } from '../src/lib/check/index.ts';
import type { Files } from '../src/lib/check/types.ts';
import { ui } from '../src/lib/interface.ts';
import { SPANS, TOKENS } from '../src/lib/playground/game.ts';
import { gauge, label, lit } from '../src/lib/playground/gauge.ts';
import { resolve, tidy, tokensOf } from '../src/lib/playground/hud.ts';
import { counts, middle, pagesOf, slices } from '../src/lib/playground/wheel.ts';
import { rules } from '../src/lib/rules.ts';

const en = rules('en');
const found = (file: string, text: string): string[] => check(new Map([[file, text]]) as Files, en, 'en').problems.map((p) => `${p.level} ${p.line ?? ''} ${p.text}`);
const look = { type: 'ring' as const, fill: '#ff0000', track: '#000000', thickness: 8, segments: 5, start: -120, sweep: 240 };

test('a gauge has the pieces the game draws', () => {
  assert.equal(gauge({ ...look, type: 'bar' }, 0.5, 100, 10)[1]?.d, 'M0 0 H50 V10 H0 Z');
  assert.equal(gauge({ ...look, type: 'vertical_bar' }, 0.25, 10, 100)[1]?.d, 'M0 75 H10 V100 H0 Z');
  assert.equal(gauge({ ...look, type: 'segments' }, 0.5, 100, 10).filter((s) => s.colour === '#ff0000').length, 3);
  assert.equal(gauge({ ...look, type: 'segments' }, 0, 100, 10).filter((s) => s.colour === '#ff0000').length, 0);
  assert.equal(gauge(look, 0, 64, 64).length, 1); // an empty ring is only its track
  assert.match(gauge(look, 0.25, 64, 64)[1]?.d ?? '', /^M32 1 A31 31 0 0 1 63 32 /); // a quarter: from the top to the right
  assert.match(gauge({ ...look, type: 'arc' }, 1, 64, 64)[0]?.d ?? '', / 0 1 1 /); // 240 degrees is the long way round
  assert.deepEqual(gauge({ ...look, type: 'rune' }, 0.5, 64, 64), []);
  assert.equal(lit(0.001, 5), 1);
  assert.equal(lit(1, 5), 5);
  assert.equal(label('percent', true, 0.626), '63%');
  assert.equal(label('value', false, 41.6), '42');
  assert.equal(label('none', true, 0.5), '');
});

test('a part stands where its anchor and its offset say', () => {
  const screen = { w: 1280, h: 720 };
  const plain = resolve({}, ui.components, screen);
  assert.equal(plain.length, ui.components.length);
  const health = plain.find((p) => p.id === 'core:hud.health');
  assert.deepEqual([health?.x, health?.y, health?.type], [20, 720 - 16 - 68, 'native']);
  // The native row fits all five icons at their declared size, including a 6 dp gap after each.
  const food = plain.find((p) => p.id === 'core:hud.hunger');
  assert.deepEqual([health?.w, food?.w, food?.h, food?.x], [68, 56, 56, 156]);
  const square = resolve({ components: [{ target: 'core:hud.hunger', type: 'segments' }] }, ui.components, screen);
  const gauge = square.find((p) => p.id === 'core:hud.hunger');
  assert.deepEqual([gauge?.w, gauge?.h], [56, 56]);
  const fewer = resolve({ components: [{ target: 'core:hud.stamina', visible: false }, { target: 'core:hud.thirst', anchor: 'top' }] }, ui.components, screen);
  assert.deepEqual(fewer.filter((p) => /health|hunger|temperature/.test(p.id)).map((p) => [p.x, p.w]), [[20, 68], [94, 56], [156, 56]]); // three fit
  const map = plain.find((p) => p.id === 'core:hud.minimap');
  assert.deepEqual([map?.x, map?.y], [1280 - 18 - 204, 14]);
  const theme = { tokens: { 'color.health': '#112233', 'hud.scale': 9 }, components: [{ target: 'core:hud.health', type: 'ring', anchor: 'top_right' }, { target: 'my_mod:moon', type: 'arc', binding: 'world.moon.illuminated' }, { target: 'my_mod:no_type' }] };
  const themed = resolve(theme, ui.components, screen);
  const ring = themed.find((p) => p.id === 'core:hud.health');
  assert.deepEqual([ring?.type, ring?.look.fill, ring?.scale, ring?.y], ['ring', '#112233', 2, 0]); // another anchor forgets the offset; the scale is brought in
  assert.equal(themed.at(-1)?.id, 'my_mod:moon');
  assert.equal(themed.at(-1)?.look.fill, TOKENS['color.highlight']);
  assert.equal(themed.length, ui.components.length + 1); // a part of its own without a type is left out
  assert.equal(tokensOf({ tokens: { 'color.nothing': '#000000' } })['color.nothing'], undefined);
  assert.deepEqual(tidy({ schema: 1, id: 'a:b', tokens: {}, components: [{ target: 'core:hud.health' }, { target: 'core:hud.hotbar', style: {}, scale: 1.2 }] }), { schema: 1, id: 'a:b', components: [{ target: 'core:hud.hotbar', scale: 1.2 }] });
});

test('the playground knows every token and no other', () => {
  assert.deepEqual(Object.keys(TOKENS), ui.tokens.map((t) => t.name));
  const style = Object.keys((ui.schemas.theme.properties?.components?.items?.properties?.style as { properties: object }).properties);
  for (const path of Object.keys(SPANS.theme).filter((p) => p.startsWith('components[].style.'))) assert.ok(style.includes(path.slice(19)), path);
});

test('a wheel is cut as the game cuts it', () => {
  const one = slices({ inner: 80, outer: 230, gap: 1.5, turn: 0, counts: [8, 0] });
  assert.equal(one.length, 8);
  assert.deepEqual([one[0]?.from, one[0]?.sweep, one[0]?.inner, one[0]?.outer], [-21.75, 43.5, 80, 230]);
  assert.deepEqual(middle(one[0] as (typeof one)[0]), { x: 0, y: -155 });
  const two = slices({ inner: 80, outer: 230, gap: 0, turn: 0, counts: [9, 3] });
  assert.deepEqual([two[0]?.outer, two[9]?.inner, two[9]?.outer, two[9]?.sweep], [155, 155, 230, 120]);
  assert.deepEqual(counts(12, 9), [9, 3]);
  assert.deepEqual(pagesOf([1, 2, 3, 4, 5], 3, 1), [[1, 2, 3], [4, 5]]);
});

test('the checker reads a theme and the wheels', () => {
  const good = '{\n  "schema": 1,\n  "id": "my_mod:theme",\n  "extends": "core:classic",\n  "tokens": { "color.accent": "#c9a66b", "hud.scale": 1.1 },\n  "components": [\n    { "target": "core:hud.health", "type": "ring", "style": { "thickness": 9 } }\n  ]\n}';
  assert.deepEqual(found('ui/theme.json', good), []);
  const has = (file: string, text: string, words: RegExp): void => assert.ok(found(file, text).some((p) => words.test(p)), `${words}\n${found(file, text).join('\n')}`);
  has('ui/theme.json', good.replace('"thickness": 9', '"thicknes": 9'), /^look 7 .*thicknes.*did you mean "thickness"/);
  has('ui/theme.json', good.replace('"thickness": 9', '"thickness": 90'), /^look 7 .*from 1 to 64/);
  has('ui/theme.json', good.replace('"ring"', '"circle"'), /^look 7 .*not one of its values/);
  has('ui/theme.json', good.replace('#c9a66b', 'gold'), /^look 5 .*colour/);
  has('ui/theme.json', good.replace('"hud.scale": 1.1', '"hud.scale": 4'), /^look 5 .*0\.5 to 2/);
  has('ui/theme.json', good.replace('core:hud.health', 'core:hud.helth'), /did you mean "core:hud.health"/);
  has('ui/theme.json', good.replace('core:hud.health', 'my_mod:moon'), /^look 7 .*gauge of your own/);
  has('ui/theme.json', good.replace('  "schema": 1,\n', ''), /^no .*"schema" is missing/);
  has('ui/theme.json', good.replace('my_mod:theme', 'My Theme'), /^no 3 /);
  const wheels = '{\n  "schema": 1,\n  "wheels": [\n    { "id": "my_mod:camp", "style": { "per_ring": 8 }, "pages": [ { "sectors": [ { "from": "core:gestures" } ] } ] }\n  ]\n}';
  assert.deepEqual(found('ui/wheels.json', wheels), []);
  has('ui/wheels.json', wheels.replace('"per_ring": 8', '"per_ring": 20'), /^look 4 .*from 3 to 12/);
  has('ui/wheels.json', wheels.replace('"per_ring": 8', '"inner": 150, "outer": 180'), /at least 60 dp/);
  has('ui/wheels.json', wheels.replace('{ "from": "core:gestures" }', '{ "name": "x" }'), /one of "action", "wheel" or "from"/);
  has('ui/wheels.json', wheels.replace('"pages"', '"pagez"'), /did you mean "pages"/);
});

test('every published theme and wheel passes', () => {
  const mods = join(import.meta.dirname, '../../mods');
  let read = 0;
  for (const mod of existsSync(mods) ? readdirSync(mods) : []) {
    for (const name of ['theme.json', 'wheels.json']) {
      const file = join(mods, mod, 'ui', name);
      if (!existsSync(file)) continue;
      read++;
      assert.deepEqual(found(`ui/${name}`, readFileSync(file, 'utf8')), [], file);
    }
  }
  assert.ok(read > 0);
});
