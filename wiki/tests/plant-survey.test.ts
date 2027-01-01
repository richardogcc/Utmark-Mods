import test from 'node:test';
import assert from 'node:assert/strict';
import { compareSurveys, readSurvey, surveyBytes } from '../src/lib/plant-survey.ts';

const shrub = { id: 'core:heather', x_mm: -16100, z_mm: 1200, source: 'understory', colony: false, sapling: false };
const plot = { seed: '18446744073709551615', cx: -1, cz: 0, plants: [shrub] };
const pack = { ...shrub, x_mm: -250, source: 'colony', colony: true, id: 'test:lilac' };
const file = JSON.stringify(plot);

test('two local surveys share one scale even across a negative cell boundary', () => {
  const compared = compareSurveys([file, JSON.stringify({ ...plot, plants: [pack, shrub] })]);
  assert.deepEqual(compared.species, ['core:heather', 'test:lilac']);
  assert.equal(compared.margin, 600);
  assert.equal(compared.plots[0]!.plants[0]!.x, -100);
  assert.equal(compared.plots[1]!.plants[0]!.x, 15750);
  assert.deepEqual(compareSurveys([JSON.stringify({ ...plot, plants: [] })]).species, []);
});

test('reject other seeds, other cells and invalid survey rows', () => {
  for (const change of [{ seed: '18446744073709551614' }, { cz: -1 }])
    assert.throws(() => compareSurveys([file, JSON.stringify({ ...plot, ...change })]), /location/);
  for (const change of [{ cx: 250 }, { seed: '18446744073709551616' }, { plants: {} }])
    assert.throws(() => readSurvey(JSON.stringify({ ...plot, ...change })));
  for (const change of [{ x_mm: 7999999 }, { source: 'unknown' }, { colony: true }, { id: '<div>' }, { z_mm: 1.5 }])
    assert.throws(() => readSurvey(JSON.stringify({ ...plot, plants: [{ ...shrub, ...change }] })));
  assert.throws(() => readSurvey(' '.repeat(surveyBytes + 1)), /size/);
  assert.throws(() => compareSurveys([file, file, file]), /count/);
});
