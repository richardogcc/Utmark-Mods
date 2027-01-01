import assert from 'node:assert/strict';
import test from 'node:test';
import { rules } from '../src/lib/rules.ts';
import { readFileSync } from 'node:fs';
import { entries } from '../src/lib/data.ts';
import { recordBytes, depthIssue, formData, resolveRecords, editRecord, openRecords } from '../src/lib/check/record-file.ts';
import { type Fields } from '../src/lib/check/types.ts';
import { pretty } from '../src/lib/pretty.ts';

const schema = rules('en');
const id = 'herbs:blue';
const look = { id, habit: 'herb', flower_in: [], leaf_colour: '#557f38' };
const file = (text: string) => openRecords(text, 'sky_bell.json', schema, 'en');

test('local edits preserve the rest of a native botanical starter and omitted controls', () => {
  const data = {
    'core:achievement': [{ id: 'herbs:journal', condition: { match: { species: id } } }],
    'core:flora': [{ id, name: 'herbs:blue.name', kind: 'ground', layer: 'small', materials: ['grass'],
      look: id, density_milli: 80, height_mm: 330, radius_mm: 260, keeps_plant: false, stands_in: [] }],
    'core:plant_look': [look, { ...look, id: 'herbs:yellow' }],
  };
  const doc = file('// local starter\n' + pretty(data));
  assert.deepEqual(doc.rows.map(r => r.id), [id, id, 'herbs:yellow']);
  const update = editRecord(doc.rows[0]!.data, { id, height_mm: 330 });
  update({ id, height_mm: 375 });
  const paint = editRecord(doc.rows[1]!.data, { id, leaf_colour: '#557f38' });
  paint({ id, leaf_colour: '#af91dc' });
  data['core:flora'][0]!.height_mm = 375;
  data['core:plant_look'][0]!.leaf_colour = '#af91dc';
  assert.deepEqual(file(pretty(doc.data)).data, data);
});

test('returning to an omitted value restores explicit defaults and removes temporary additions', () => {
  const original: Fields = { id, winter_in: [], leaves: 24 };
  const update = editRecord(original, { winter_in: [] });
  update({ leaves: 12, flower_colour: '#667711' });
  assert.deepEqual(original, { id, leaves: 12, flower_colour: '#667711' });
  update({ winter_in: [] });
  assert.deepEqual(original, { id, winter_in: [], leaves: 24 });
});

test('local import refuses ambiguous records, lossy conversions and invalid files', () => {
  for (const bad of [[look, look], [{ ...look, id: 'core:bilberry' }], [{ ...look, derive: 'other:bilberry' }],
    [{ ...look, extra: 1 }], [{ ...look, flower_in: ['a,b'] }], [], [{ ...look, flowers: 1 }]]) {
    assert.throws(() => file(JSON.stringify({ 'core:plant_look': bad })));
  }
  assert.throws(() => file('{"core:flora":[],"core:flora":[]}'), /twice/);
  assert.throws(() => file('{"core:item":[{"id":1e999}]}'), /number/);
  assert.throws(() => file(' '.repeat(recordBytes + 1)), /64 KiB/);
  assert.equal(openRecords(pretty({ 'core:plant_look': [look] }), '../x.json', schema, 'es').file, 'records.json');
});

test('a marine starter retains its base, explicit overrides and optional removals', async () => {
  const parent = 'core:greenland_shark';
  const base = entries('core:marine_species').find(e => e.rec.id === parent)!.rec;
  const source = { id: 'sea:drifter', derive: parent, name: 'sea:drifter.name', min_depth_mm: 34000,
    patrol_like: parent, patrol_slot: 2 };
  const doc = file(pretty({ 'core:marine_species': [source] }));
  await assert.rejects(resolveRecords(doc, 'en', async () => undefined), /Missing base/);
  await resolveRecords(doc, 'en', async () => base);
  const row = doc.rows[0]!;
  const shown = formData(row);
  assert.equal(shown.cruise_mms, base.cruise_mms);
  const update = editRecord(row.data, shown, row.base);
  const changed = { ...shown, min_depth_mm: 35500 } as Fields;
  delete changed.habitat;
  update(changed);
  assert.deepEqual(row.data, { ...source, min_depth_mm: 35500, habitat: null });
  assert.equal(formData(row).habitat, undefined);
  update(shown);
  assert.deepEqual(row.data, source);
  assert.ok(base.habitat);
});

test('shelf visitors require the full vertical reach of every local role', () => {
  const doc = file(readFileSync(new URL('../examples/shelf_visitors/data/shelf.json', import.meta.url), 'utf8'));
  const species = doc.rows.find(r => r.kind.id === 'core:marine_species')!.data;
  const body = doc.rows.find(r => r.kind.id === 'core:marine_body')!.data;
  assert.equal(depthIssue(doc, 'en'), undefined);
  species.min_depth_mm = 1099;
  assert.match(depthIssue(doc, 'en')!, /adult_body.*1100/);
  species.min_depth_mm = 1100;
  assert.equal(depthIssue(doc, 'es'), undefined);
  assert.equal(species.adult_body, body.id);
  species.calf_body = 'shelf_visitors:adult';
  species.adult_body = 'external:adult';
  body.above_mm = 611;
  assert.match(depthIssue(doc, 'es')!, /calf_body.*1101/);
  body.coat_milli = 10;
  species.min_depth_mm = 6000;
  assert.match(depthIssue(doc, 'en')!, /coat/);
});
