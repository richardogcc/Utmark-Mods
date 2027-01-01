import assert from 'node:assert/strict';
import test from 'node:test';
import { rules } from '../src/lib/rules.ts';
import { botanicalBytes, editPlant, openPlants } from '../src/lib/check/plant-file.ts';
import { type Fields } from '../src/lib/check/types.ts';
import { pretty } from '../src/lib/pretty.ts';

const schema = rules('en');
const id = 'herbs:blue';
const look = { id, habit: 'herb', flower_in: [], leaf_colour: '#557f38' };
const file = (text: string) => openPlants(text, 'sky_bell.json', schema, 'en');

test('local edits preserve the rest of a native botanical starter and omitted controls', () => {
  const data = {
    'core:achievement': [{ id: 'herbs:journal', condition: { match: { species: id } } }],
    'core:flora': [{ id, name: 'herbs:blue.name', kind: 'ground', layer: 'small', materials: ['grass'],
      look: id, density_milli: 80, height_mm: 330, radius_mm: 260, keeps_plant: false, stands_in: [] }],
    'core:plant_look': [look, { ...look, id: 'herbs:yellow' }],
  };
  const doc = file('// local starter\n' + pretty(data));
  assert.deepEqual(doc.rows.map(r => r.id), [id, id, 'herbs:yellow']);
  const update = editPlant(doc.rows[0]!.data, { id, height_mm: 330 });
  update({ id, height_mm: 375 });
  const paint = editPlant(doc.rows[1]!.data, { id, leaf_colour: '#557f38' });
  paint({ id, leaf_colour: '#af91dc' });
  data['core:flora'][0]!.height_mm = 375;
  data['core:plant_look'][0]!.leaf_colour = '#af91dc';
  assert.deepEqual(file(pretty(doc.data)).data, data);
});

test('returning to an omitted value restores explicit defaults and removes temporary additions', () => {
  const original: Fields = { id, winter_in: [], leaves: 24 };
  const update = editPlant(original, { winter_in: [] });
  update({ leaves: 12, flower_colour: '#667711' });
  assert.deepEqual(original, { id, leaves: 12, flower_colour: '#667711' });
  update({ winter_in: [] });
  assert.deepEqual(original, { id, winter_in: [], leaves: 24 });
});

test('local import refuses ambiguous records, lossy conversions and invalid files', () => {
  for (const bad of [[look, look], [{ ...look, id: 'core:bilberry' }], [{ ...look, derive: 'core:bilberry' }],
    [{ ...look, extra: 1 }], [{ ...look, flower_in: ['a,b'] }], [], [{ ...look, flowers: 1 }]]) {
    assert.throws(() => file(JSON.stringify({ 'core:plant_look': bad })));
  }
  assert.throws(() => file('{"core:flora":[],"core:flora":[]}'), /twice/);
  assert.throws(() => file('{"core:item":[{"id":1e999}]}'), /number/);
  assert.throws(() => file(' '.repeat(botanicalBytes + 1)), /64 KiB/);
  assert.equal(openPlants(pretty({ 'core:plant_look': [look] }), '../x.json', schema, 'es').file, 'plants.json');
});
