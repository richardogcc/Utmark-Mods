import assert from 'node:assert/strict';
import test from 'node:test';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { groups, schema, complete, sample } from '../src/lib/sky-reference.ts';
import { parseSky } from '../src/lib/playground/sky.ts';

test('both sky guides cover the same SDK fields and all examples can be edited locally', () => {
  const check = new Ajv2020({ strict: false }).compile(schema);
  const en = groups('en'), es = groups('es');
  const keys = (rows: typeof en) => rows.flatMap(g => g.rows.map(r => g.id + '.' + r.key));
  assert.deepEqual(keys(es), keys(en));
  assert.equal(new Set(keys(en)).size, keys(en).length);
  for (const g of [...en,...es]) {
    assert.ok(g.rows.length > 0, g.id);
    for (const row of g.rows) {
      assert.ok(row.note && row.shape, g.id + '.' + row.key);
      assert.ok(row.since >= g.since);
    }
    assert.equal(parseSky(sample(g.id), 'en', check).id, 'my_sky:night');
  }
  assert.ok(parseSky(complete, 'es', check).constellations);
});
