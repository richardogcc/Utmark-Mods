import assert from 'node:assert/strict';
import test from 'node:test';
import { LANGS, capture, entries, find, valueText } from '../src/lib/data.ts';
import { browseLinks } from '../src/lib/players/harvest.ts';
import { activityTags, browseSeasons, categories, plantErrands, foragePriority, fieldPicture, plantPictures, habitat, habitatKeys, habitatName, regionFinds, siteTags, suggestedRegions, plantCalendar, plantGoods, plantUses, plantYear } from '../src/lib/players/botany.ts';
import { seasons, ways } from '../src/lib/players/kin.ts';
import { yieldCounts } from '../src/lib/plant-crop.ts';
import { ledger } from '../src/lib/players/ledger.ts';
import { parts } from '../src/lib/players/body.ts';
import { summary } from '../src/lib/summary.ts';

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

// The raw data still declares yields for these seven visual-only bed specimens.
const bedWithYields = ['bed_stone', 'bladder_wrack', 'eelgrass', 'kelp', 'pondweed', 'red_weed', 'sea_fingers'];

test('the reference keeps every base yield and the guide links only attainable ones', () => {
  for (const e of entries('core:flora')) {
    const raw = e.rec.yields as string[];
    assert.equal([...yieldCounts(e.rec).values()].reduce((a, b) => a + b, 0), raw.length);
    for (const id of raw) assert.ok(find('core:item', id));
    const expected = bedWithYields.includes(e.rec.id.slice(5)) ? 0 : raw.length;
    assert.equal(plantGoods(e).reduce((n, r) => n + r.count, 0), expected, e.rec.id);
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
  for (const id of ['cottongrass', 'marsh_marigold'])
    assert.deepEqual(habitat(plant(id))?.places.map((e) => e.rec.biome), ['wetland_valley']);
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

test('food and harmful effects follow the item and the available season in Utmark', () => {
  const cap = plant('fly_agaric');
  assert.match(activityTags(cap), /haust\/harmful/);
  assert.doesNotMatch(activityTags(cap), /\/food|vetr\/harmful/);
  assert.equal(plantUses(cap)[0]?.links.get('harmful')?.[0]?.rec.id, 'core:queasy');
  assert.match(activityTags(plant('chanterelle')), /sumar\/food/);
  const heather = activityTags(plant('heather'));
  assert.match(heather, /haust\/food/);
  assert.match(heather, /haust\/bloom/);
  assert.match(heather, /sumar\/bloom/);
  assert.deepEqual(plantYear(plant('heather')).map((r) => r.bloom), [false, true, true, false]);
  assert.match(heather, /vetr\/dressing/);
  assert.doesNotMatch(heather, /vetr\/food/);
  assert.deepEqual(plantUses(plant('pine')), []);
});

test('flower crafts follow recipe inputs and actual harvest dates', () => {
  const bell = plant('harebell');
  assert.match(activityTags(bell), /haust\/dye/);
  assert.doesNotMatch(activityTags(bell), /var\/dye|vetr\/dye|\/arrangement|\/sell/);
  assert.deepEqual(plantUses(bell)[0]?.links.get('dye')?.map((e) => e.rec.id), ['core:blue_dye']);
  const daisy = plant('oxeye_daisy');
  assert.match(activityTags(daisy), /sumar\/arrangement/);
  assert.doesNotMatch(activityTags(daisy), /haust\/arrangement|\/dye/);
  assert.deepEqual(plantUses(daisy)[0]?.links.get('arrangement')?.map((e) => e.rec.id).sort(),
    ['core:flower_crown', 'core:wild_bouquet']);
  // A flower colour alone does not make the plant an ingredient.
  assert.doesNotMatch(activityTags(plant('flax')), /\/dye/);
});

test('garden inputs remain chance finds and do not inflate the crop', () => {
  const berry = plant('wild_strawberry');
  assert.match(activityTags(berry), /sumar\/garden/);
  assert.doesNotMatch(activityTags(berry), /haust\/garden|var\/garden|vetr\/garden/);
  const runner = plantUses(berry).find((row) => row.bonus);
  assert.equal(runner?.item.rec.id, 'core:strawberry_runner');
  assert.equal(runner?.links.get('garden')?.[0]?.rec.piece, 'core:garden_plot');
  assert.deepEqual(plantYear(berry)[1]?.crop.map((r) => r.item.rec.id), ['core:wild_strawberries']);
  const grass = plantUses(plant('grass_tussock'));
  assert.ok(grass.some((r) => r.bonus && r.item.rec.id === 'core:barley' && r.links.has('garden')));
  assert.equal(plantUses(plant('chanterelle')).length, 1);
});

test('garden inputs only count for cultivation when the wild crop itself can be grown', () => {
  const berry = activityTags(plant('wild_strawberry'));
  assert.match(berry, /sumar\/cultivate/);
  assert.doesNotMatch(berry, /var\/cultivate|haust\/cultivate|vetr\/cultivate/);
  assert.match(activityTags(plant('flax')), /sumar\/cultivate/);
  for (const id of ['fern', 'heather', 'grass_tussock']) {
    const tags = activityTags(plant(id));
    assert.match(tags, /\/garden/);
    assert.doesNotMatch(tags, /\/cultivate/);
  }
});

test('flora categories are localised even without a habitat clue', () => {
  for (const key of categories) {
    for (const lang of LANGS) assert.ok(valueText[key]?.[lang]);
  }
  for (const id of ['bilberry', 'dwarf_willow']) {
    assert.equal(plant(id).rec.kind, 'ground');
    assert.match(siteTags(plant(id))!, /kind\/shrub/);
  }
  assert.ok(siteTags(plant('pine'))?.split(' ').includes('kind/tree'));
  assert.ok(siteTags(plant('boulder'))?.split(' ').includes('kind/rock'));
});

test('both ages link back to the plants they can browse, independently of feed items', () => {
  const berry = plant('lingonberry');
  const birds = browseLinks(berry);
  assert.deepEqual(birds.map((e) => e.rec.id), ['core:hen', 'core:chick']);
  for (const bird of birds) {
    assert.deepEqual(browseLinks(bird), [plant('wild_strawberry'), berry]);
    assert.deepEqual(browseSeasons(bird, berry).map((s) => s.slug), ['haust', 'vetr']);
    assert.deepEqual(browseSeasons(plant('wild_strawberry'), bird).map((s) => s.slug), ['sumar']);
  }
  const heath = plant('crowberry');
  const flock = browseLinks(heath);
  assert.deepEqual(flock.map((e) => e.rec.id), ['core:wool_sheep', 'core:lamb']);
  for (const animal of flock) {
    assert.deepEqual(browseLinks(animal), [heath]);
    assert.deepEqual(browseSeasons(heath, animal).map((s) => s.slug), ['vetr']);
    assert.deepEqual(browseSeasons(animal, heath), browseSeasons(heath, animal));
    assert.deepEqual(browseSeasons(animal, berry), []);
  }
  assert.deepEqual(browseLinks(plant('bilberry')), []);
  assert.deepEqual(browseLinks(find('core:item', 'core:barley')!), []);
});

test('livestock browse follows ripe crops and winter pasture rules', () => {
  for (const [season, expected] of [
    ['var', []], ['sumar', ['wild-strawberry']], ['haust', ['lingonberry']],
    ['vetr', ['crowberry', 'lingonberry']],
  ] as const) {
    const matches = entries('core:flora').filter((e) => activityTags(e).split(' ').includes(season + '/browse'));
    assert.deepEqual(matches.map((e) => e.slug).sort(), expected);
  }
});

test('hired hands need a crop in season and a positive priority', () => {
  for (const id of ['fly_agaric', 'ember_cap']) {
    assert.equal(foragePriority(plant(id)), 0);
    assert.match(activityTags(plant(id)), /\/gather/);
    assert.doesNotMatch(activityTags(plant(id)), /\/forage/);
  }
  assert.equal(foragePriority(plant('pine')), undefined);
  assert.equal(foragePriority(plant('bolete')), 2);
  assert.equal(foragePriority(plant('wild_strawberry')), 1);
  assert.match(activityTags(plant('wild_strawberry')), /sumar\/forage/);
  assert.doesNotMatch(activityTags(plant('wild_strawberry')), /vetr\/forage/);
});

test('silver follows the ware for the harvested item, with a separate regional preference', () => {
  const berry = plant('wild_strawberry');
  assert.match(activityTags(berry), /sumar\/sell/);
  assert.doesNotMatch(activityTags(berry), /haust\/sell|vetr\/sell|var\/sell/);
  const links = plantUses(berry).find(({ bonus }) => !bonus)!.links;
  assert.deepEqual(links.get('sell')?.map((e) => e.rec.id), ['core:region.archipelago_coast']);
  assert.doesNotMatch(activityTags(plant('fly_agaric')), /\/sell/);
  assert.equal(plantUses(berry).find(({ bonus }) => bonus)?.links.has('sell'), false);
});

test('a fresh crop can meet a yard request only during their shared seasons', () => {
  const berry = plant('wild_strawberry');
  const orders = plantErrands(berry);
  assert.equal(orders.length, 1);
  assert.ok(orders[0]);
  assert.equal(orders[0].order.rec.yard, 'coast');
  assert.equal(orders[0].count, 8);
  assert.equal(orders[0].item.rec.id, 'core:wild_strawberries');
  assert.deepEqual(orders[0].seasons.map((s) => s.slug), ['sumar']);
  assert.deepEqual(plantErrands(plant('yarrow')).map(({ order, count, seasons }) =>
    [order.rec.yard, count, ...seasons.map((s) => s.slug)]), [['inland', 5, 'sumar', 'haust']]);
  assert.deepEqual(plantErrands(plant('bolete')).map(({ order, count }) => [order.rec.yard, count]), [['any', 6]]);
  assert.deepEqual(plantErrands(plant('fly_agaric')), []);
  assert.deepEqual(plantErrands(find('core:item', 'core:mushroom')!), []);
  assert.doesNotMatch(activityTags(plant('pine')), /\/errand/);
  assert.match(activityTags(berry), /sumar\/errand/);
  assert.doesNotMatch(activityTags(berry), /haust\/errand/);
  assert.match(activityTags(plant('stone_scatter')), /vetr\/errand/);
  assert.doesNotMatch(activityTags(plant('bolete')), /vetr\/errand/);
  // A mod can extend the harvest without changing the summer request.
  const extended = { ...berry, rec: { ...berry.rec, season_times: {} } };
  assert.match(activityTags(extended), /haust\/sell/);
  assert.doesNotMatch(activityTags(extended), /haust\/errand/);
});

test('field photographs have public species, two sizes and captions in both languages', () => {
  for (const id of Object.keys(plantPictures)) {
    const e = find('core:flora', id)!;
    for (const lang of LANGS) {
      const field = fieldPicture(lang, e)!;
      assert.ok(field.alt.length > 30);
      assert.ok(activityTags(e).split(' ').includes(field.season + '/present'), id);
      const image = capture(field.name);
      assert.equal(image.width, 1920);
      assert.equal(image.height, 476);
    }
  }
  assert.equal(fieldPicture('en', plant('bolete'))?.season, 'haust');
  assert.equal(fieldPicture('es', plant('flax'))?.caption, 'Verano en Utmark · Día 9');
  assert.equal(fieldPicture('en', find('core:item', 'core:fly_agaric')!), undefined);
});

test('the colour belongs to the organ on show, never the default colour of a missing part', () => {
  const palette = (name: string) => plantYear(plant(name)).map((row) => row.colour);
  assert.deepEqual(palette('lingonberry'), ['pale', 'green', 'red', 'red']);
  assert.deepEqual(palette('wild_strawberry'), ['pale', 'red', undefined, undefined]);
  assert.deepEqual(palette('fly_agaric'), [undefined, 'red', 'red', undefined]);
  assert.equal(palette('flax')[1], 'blue');
  assert.equal(palette('thrift')[1], 'pink');
  assert.equal(palette('chanterelle')[1], 'orange');
  assert.equal(palette('bilberry')[2], 'blue');
  assert.match(activityTags(plant('lingonberry')), /haust\/colour-red/);
  assert.doesNotMatch(activityTags(plant('lingonberry')), /sumar\/colour-red/);
  for (const e of entries('core:flora')) {
    for (const row of plantYear(e)) {
      if (!row.present) assert.equal(row.colour, undefined);
      if (row.ripe || row.green || row.bloom || row.detail) assert.ok(row.colour, e.rec.id);
    }
  }
});

test('day 21 fruit matches the harvest from the winter field route', () => {
  const winter = entries('core:flora').flatMap((e) => {
    const row = plantYear(e).find((s) => s.season.slug === 'vetr');
    return row?.ripe ? [[e.slug, row.crop.map((c) => c.units)]] : [];
  });
  assert.deepEqual(winter, [['crowberry', [2]], ['lingonberry', [2]], ['wild-rose', [3]]]);
});

test('plant pages, summaries and filters agree on aquatic habitats and fungi', () => {
  for (const [id, kind] of [['water_lily', 'floating'], ['cattail', 'waterside'], ['bank_moss', 'waterside'],
    ['kelp', 'submerged'], ['rust_seep', 'rock'], ['bolete', 'fungus'], ['wrack', 'litter']] as const) {
    const e = plant(id);
    assert.ok(siteTags(e)?.split(' ').includes('kind/' + kind), id);
    for (const l of LANGS) assert.equal(ledger(l, e).find((row) => row.field === 'kind')?.text, valueText[kind]?.[l]);
  }
  assert.match(summary('es', plant('water_lily')), /flotante/);
  assert.match(summary('en', plant('water_lily')), /floating/i);
});

test('seabed props do not advertise a scatter altitude to players', () => {
  for (const id of [...bedWithYields, 'tidal_rock']) {
    const e = plant(id);
    for (const lang of LANGS) {
      const shown = ledger(lang, e).map((row) => row.field);
      assert.ok(shown.includes('height_mm'), id);
      assert.ok(!shown.includes('alt_max_cm'), id);
    }
  }
  for (const id of ['pine', 'meadowsweet', 'yellow_iris', 'shore_slab', 'water_lily']) {
    const e = plant(id);
    for (const lang of LANGS) assert.equal(ledger(lang, e).find((row) => row.field === 'alt_max_cm')?.n, e.rec.alt_max_cm);
  }
});

test('bed scenery offers no crop, errands, fibre or stone routes to players', () => {
  for (const id of bedWithYields) {
    const e = plant(id);
    const bank = { ...e, rec: { ...e.rec, colony_per_cell_milli: 200 } };
    assert.ok(plantGoods(bank).length, 'a real colony near the shore remains collectible');
    assert.ok((e.rec.yields as string[]).length, 'the creator reference keeps its raw fields');
    assert.deepEqual(plantGoods(e), []);
    assert.deepEqual(plantUses(e), []);
    assert.deepEqual(plantErrands(e), []);
    assert.equal(foragePriority(e), undefined);
    assert.doesNotMatch(activityTags(e), /gather|forage/);
    assert.ok(!parts(e).includes('yields'));
    assert.doesNotMatch(summary('en', e), /It gives/);
    const item = find('core:item', (e.rec.yields as string[])[0])!;
    assert.ok(!ways(item, 'get').some((m) => m.links.some((x) => x.from === e)));
  }
  for (const id of ['nettle', 'deadfall', 'mossy_stone', 'stone_scatter']) {
    assert.ok(plantGoods(plant(id)).length, id);
  }
  assert.ok(ways(find('core:item', 'core:fibre')!, 'get').some((m) => m.links.some((x) => x.from === plant('nettle'))));
});
