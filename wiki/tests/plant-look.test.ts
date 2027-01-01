import assert from 'node:assert/strict';
import test from 'node:test';
import { entries } from '../src/lib/data.ts';
import { rules } from '../src/lib/rules.ts';
import { checkRecord, checkRefs } from '../src/lib/check/records.ts';
import { Desk, type Fields } from '../src/lib/check/types.ts';
import { pigment, seasonalLook, withLookDefaults } from '../src/lib/plant-look.ts';

const schema = rules('en');
const look = schema.kinds.find(k => k.id === 'core:plant_look')!;
const spring = 'core:season.var';

function issues(rec: Fields, kind = look) {
  if (kind === look && !rec.derive) rec = { habit: 'bush', ...rec };
  const bad: string[] = [];
  const note = (key: string) => { bad.push(key); };
  checkRecord(kind, rec, note, () => true);
  checkRefs(new Desk(schema, 'en'), kind, rec, note,
    (k, id) => k !== 'core:season' || id === 'orchard:rain' || !!schema.ids[k]?.some(([x]) => x === id));
  return bad;
}

test('published plant looks and all nine colour fields match the plant schema', () => {
  const all = entries(look.id);
  assert.ok(all.length);
  for (const e of all) assert.deepEqual(issues(e.rec), [], String(e.rec.id));
  const colours = look.fields.filter(f => pigment(f.name));
  assert.equal(colours.length, 9);
  for (const { name } of colours) {
    for (const value of ['#f00', 'ffee00', '#fg0123', '#00000000', 0])
      assert.ok(issues({ [name]: value }).includes(name));
    assert.deepEqual(issues({ [name]: '#00FfaA' }), []);
  }
});

test('plant forms and counts use defaults, without guessing inherited values', () => {
  assert.deepEqual(issues({}), []);
  assert.deepEqual(issues({ leaf: 'none', leaves: 0 }), []);
  assert.deepEqual(issues({ flower: 'bell', leaf: 'none', fruits: 1 }), ['flowers', 'leaves', 'fruits']);
  const derived = { derive: 'core:bilberry', autumn_colour: null, flowers: 2 };
  assert.deepEqual(issues(derived), []);
  assert.deepEqual(issues({ ...derived, leaf_colour: '#xyz' }), ['leaf_colour']);
});

test('season references include mod ids and locate the invalid entry in each calendar', () => {
  assert.deepEqual(issues({ flower_in: [spring, 'orchard:rain', 'core:season.missing'] }), ['flower_in/2']);
  const flora = schema.kinds.find(k => k.id === 'core:flora')!;
  assert.ok(issues({ stands_in: ['core:season.missing'] }, flora).includes('stands_in/0'));
});

test('plant calendar distinguishes inheritance, empty lists and crop precedence', () => {
  const def = withLookDefaults(look, { flower: 'bell', flowers: 1, fruit: 'berry', fruits: 1,
    winter: 'bare', autumn_colour: '#cb4312', autumn_in: [spring], winter_in: [spring], unripe_in: [spring] });
  assert.deepEqual(seasonalLook(def, spring), { adorned: false, bloom: true, green: false, foliage: 'bare' });
  assert.deepEqual(seasonalLook(def, spring, true), { adorned: true, bloom: false, green: false, foliage: 'bare' });
  const barren = withLookDefaults(look, { ...def, flower_in: [], winter_in: [] });
  assert.deepEqual(seasonalLook(barren, spring), { adorned: false, bloom: false, green: true, foliage: 'autumn' });
  assert.equal(seasonalLook(def, 'core:season.haust').adorned, true);
  assert.equal(seasonalLook(def, 'core:season.haust', false).adorned, false);
});
