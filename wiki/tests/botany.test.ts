import assert from 'node:assert/strict';
import test from 'node:test';
import { LANGS, entries, find } from '../src/lib/data.ts';
import { activityTags, habitat, habitatKeys, habitatName, regionFinds, siteTags, suggestedRegions, plantCalendar, plantGoods, plantYear } from '../src/lib/players/botany.ts';
import { seasons } from '../src/lib/players/kin.ts';

const plant = (id: string) => find('core:flora', 'core:' + id)!;

test('the standing plant, flower and harvest have separate seasons', () => {
  const bell = plant('harebell');
  const rows = plantYear(bell);
  assert.deepEqual(rows.map((s) => s.present), [true, true, true, false]);
  assert.deepEqual(rows.map((s) => s.bloom), [false, true, true, false]);
  assert.deepEqual(rows.map((s) => s.crop.length), [0, 1, 1, 0]);
  assert.deepEqual(plantYear(plant('chanterelle')).map((s) => s.present), [false, true, true, false]);
  assert.match(activityTags(bell), /sumar\/bloom/);
  assert.doesNotMatch(activityTags(bell), /var\/gather|vetr\//);
  assert.match(seasons('es', bell)[3]!.text, /Fuera de temporada/);
});

test('fruit follows the actual crop and repeated ids count as units before autumn multipliers', () => {
  const bush = plant('bilberry');
  assert.equal(plantGoods(bush)[0]?.count, 2);
  assert.deepEqual(plantYear(bush).map((s) => s.crop[0]?.units ?? 0), [0, 2, 4, 0]);
  assert.match(activityTags(bush), /sumar\/ripe/);
  assert.ok(plantYear(plant('bramble'))[1]?.green);
  assert.doesNotMatch(activityTags(plant('lily_of_the_valley')), /ripe|gather/);
  assert.match(plantCalendar('en', plant('poppy'))[2]!.text, /Seed pods/);
  assert.doesNotMatch(activityTags(plant('pine')), /gather/);
});

test('the guide links every base yield and suppresses absent plants in both languages', () => {
  for (const e of entries('core:flora')) {
    assert.equal(plantGoods(e).reduce((n, r) => n + r.count, 0), (e.rec.yields as string[]).length);
    for (const r of plantYear(e)) {
      if (!r.present) assert.ok(!r.crop.length && !r.bloom && !r.ripe && !r.green && !r.detail);
      if (r.ripe) assert.ok(!r.bloom && r.crop.length);
    }
    for (const lang of LANGS) {
      for (const r of seasons(lang, e)) assert.doesNotMatch(r.text, /core:|undefined|NaN/);
    }
  }
});

test('regions link both ways and colony hosts accept species and kinds', () => {
  const flower = plant('thrift');
  assert.deepEqual(habitat(flower)?.places.map((e) => e.rec.biome), ['archipelago_coast', 'coastal_plains']);
  assert.match(siteTags(flower)!, /open/);
  assert.deepEqual(habitat(plant('chanterelle'))?.hosts.map((e) => e.slug), ['birch', 'spruce']);
  assert.deepEqual(habitat(plant('log_caps'))?.hosts.map((e) => e.slug), ['driftwood', 'windfall']);
  for (const region of suggestedRegions) {
    for (const e of regionFinds(region)) {
      assert.ok(habitat(e)?.places.includes(region));
      assert.ok(siteTags(e)?.split(' ').includes(String(region.rec.biome)));
    }
  }
  for (const lang of LANGS) {
    for (const key of habitatKeys) assert.doesNotMatch(habitatName(lang, key), /botany|undefined|^$/);
  }
});
