import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { example, maxBytes, original, parseSky, print, radius } from '../src/lib/playground/sky.ts';
import { published } from '../src/lib/published.ts';
import type { Fields } from '../src/lib/check/types.ts';

const check = new Ajv2020({ strict: false }).compile(JSON.parse(readFileSync('../sdk/lua/schemas/sky.schema.json', 'utf8')));
const read = (file: Fields) => parseSky(print(file), 'en', check);

test('published examples keep the official documents intact and produce independent editable themes', () => {
  const skies = published('sky.json');
  for (const id of ['nine_realms', 'ragnarok', 'mythic_skies', 'realistic_astronomy']) {
    const file = skies[id] as Fields;
    assert.ok(file, id);
    const old = print(file);
    const copy = example(file);
    assert.deepEqual(read(copy), copy);
    assert.ok(String(copy.id).startsWith('my_sky:'));
    assert.equal(print(copy).includes('"' + id + ':'), false);
    assert.equal(print(file), old);
  }
  assert.deepEqual(read(original()), original());
});

test('rejects duplicate and foreign bodies, reserved namespaces and a cycle', () => {
  const own = original();
  const body = { id: 'my_sky:winter', type: 'ringed', name: { en: 'Winter', es: 'Invierno' } };
  assert.doesNotThrow(() => read({ ...own, bodies: [body] }));
  assert.throws(() => read({ ...own, bodies: [body, body] }), /unique/);
  assert.throws(() => read({ ...own, bodies: [{ ...body, id: 'other:winter' }] }), /unique/);
  assert.throws(() => read({ ...own, id: 'core:night' }), /namespace/);
  assert.throws(() => read({ ...own, extends: own.id! }), /extends/);
});

test('checks bytes before parsing, duplicate keys and schema bounds with source location', () => {
  assert.throws(() => parseSky('é'.repeat(maxBytes / 2 + 1), 'es', check), /32 KiB/);
  assert.throws(() => parseSky('{"id":"a:b","id":"a:c"}', 'es', check), /dos veces/);
  assert.throws(() => parseSky('{\n"schema":1,"id":"a:b",\n"sun":{"size_multiplier":20}}', 'es', check),
    /línea 3 · sun\/size_multiplier · <= 10/);
  assert.throws(() => read({ ...original(), lua: 'invalid' }), /lua/);
});

test('horizon growth is smooth and huge discs stop at the rendering limit', () => {
  assert.equal(radius({}, 0, 12), 1);
  assert.equal(radius({}, 45, 12), .8);
  assert.ok(radius({}, 10, 12) < 1 && radius({}, 10, 12) > .8);
  assert.equal(radius({ size_multiplier: 20, horizon_multiplier: 1.5 }, 0, 20), 20);
});
