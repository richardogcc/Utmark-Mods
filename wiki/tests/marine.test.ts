import assert from 'node:assert/strict';
import test from 'node:test';
import { kindEvents } from '../src/lib/context.ts';
import { type Entry, LANGS, eventText, entries, find, name, picture } from '../src/lib/data.ts';
import { summary } from '../src/lib/summary.ts';
import { seaPlates } from '../src/lib/players/side-by-side.ts';
import { urlFrom } from '../src/lib/players/links.ts';
import { entryUrl, page } from '../src/lib/routes.ts';
import { cost, functionNamed, kindsWithFunction, moment } from '../src/lib/luaapi.ts';
import { checkSpecies, familyMember, shelfPass, visitBands } from '../src/lib/check/marine.ts';
import { web } from '../src/lib/web.ts';

test('family rolls select the rig and keep a calf next to its mother', () => {
  const rigs = { adult_body: 'a', male_body: 'm', juvenile_body: 'j', calf_body: 'c' };
  const adult = { role: 'female', body: 'a' };
  assert.deepEqual(familyMember(rigs, undefined, 99), adult);
  for (const roll of [0, 25]) {
    assert.deepEqual(familyMember(rigs, 'female', roll), { role: 'calf', body: 'c' });
    for (const role of ['male', 'juvenile', 'calf'] as const) assert.deepEqual(familyMember(rigs, role, roll), adult);
  }
  for (const roll of [26, 50]) assert.deepEqual(familyMember(rigs, 'male', roll), { role: 'juvenile', body: 'j' });
  for (const roll of [51, 75]) assert.deepEqual(familyMember(rigs, 'female', roll), adult);
  for (const roll of [76, 99]) assert.deepEqual(familyMember(rigs, 'female', roll), { role: 'male', body: 'm' });
  const shared = { adult_body: 'a' };
  for (const roll of [0, 26]) assert.deepEqual(familyMember(shared, 'female', roll), adult);
  assert.deepEqual(familyMember(shared, 'female', 76), { role: 'male', body: 'a' });
});

test('changing a female into a juvenile also removes the following calf', () => {
  const species = find('core:marine_species', 'core:orca');
  assert.ok(species);
  const r = species.rec;
  const lead = familyMember(r, undefined, 0);
  const next = (roll: number) => familyMember(r, familyMember(r, lead.role, roll).role, 12);
  assert.equal(next(60).body, 'core:orca.calf');
  assert.equal(next(26).body, 'core:orca.female');
  assert.equal(next(12).body, 'core:orca.female');
});

test('a shelf route has independent profiles, strict rolls and two resting endpoints', () => {
  const dolphins = find('core:marine_habitat', 'core:dolphin.shelf');
  const whales = find('core:marine_habitat', 'core:humpback.shelf');
  assert.ok(dolphins && whales);
  const passage = (roll: number, cold: number) => shelfPass(dolphins.rec, 'dolphin', roll, cold);
  assert.deepEqual(passage(349, 500), { share: 350, eligible: true, south: 250, moving: true });
  assert.equal(passage(350, 500).eligible, false);
  assert.equal(passage(1, 0).moving, false);
  assert.equal(passage(1, 1000).south, 500);
  assert.equal(passage(1, 1000).moving, false);
  assert.equal(shelfPass(whales.rec, 'humpback', 999, 1).south, 0.5);
  assert.equal(shelfPass(whales.rec, 'dolphin', 0, 500).eligible, false);
  assert.equal(shelfPass({ ...whales.rec, shelf_migration_milli: 0 }, 'humpback', 0, 500).eligible, false);
  assert.equal(shelfPass({ ...dolphins.rec, resident_every: 1 }, 'dolphin', 0, 500).eligible, false);
});

test('one visitor roll uses integer climate interpolation and saturates at a thousand', () => {
  const habitat = { cold_visit_milli: 160, mild_visit_milli: 21, school_bonus_milli: 600 };
  assert.deepEqual(visitBands(habitat, 0), { regular: 160, withSchool: 760 });
  assert.deepEqual(visitBands(habitat, 500), { regular: 90, withSchool: 690 });
  assert.deepEqual(visitBands(habitat, 1300), { regular: 21, withSchool: 621 });
  assert.equal(visitBands({ ...habitat, school_bonus_milli: 1000 }, 0).withSchool, 1000);
});

test('the editor catches contradictory groups and incomplete patrol and solitary settings', () => {
  const errors: string[] = [];
  const note = (field: string) => { errors.push(field); };
  for (const e of entries('core:marine_species')) checkSpecies(e.rec, note);
  assert.deepEqual(errors, []);
  checkSpecies({ group_min: 5, group_max: 3, cruise_mms: 60, max_mms: 30, patrol_like: 'core:orca',
    solitary_worlds_milli: 1, solitary_max_rain_milli: 0 }, note);
  assert.deepEqual(errors, ['group_min', 'cruise_mms', 'patrol_slot', 'solitary_body', 'solitary_breach_milli']);
  errors.length = 0;
  checkSpecies({ group_min: 1, group_max: 1, patrol_slot: 1, solitary_breach_milli: 0, solitary_max_rain_milli: 0 }, note);
  assert.deepEqual(errors, ['patrol_like']);
  errors.length = 0;
  checkSpecies({ patrol_on_request: false }, note);
  assert.deepEqual(errors, ['patrol_on_request']);
  errors.length = 0;
  checkSpecies({ patrol_like: 'core:dolphin', patrol_slot: 3, patrol_on_request: true }, note);
  assert.deepEqual(errors, []);
});

test('crew, pair and activity events only carry the displayed body', () => {
  for (const id of ['marine.approached_boat', 'marine.left_boat', 'marine.group_seen',
                    'marine.hunt_started', 'marine.hunt_finished', 'marine.migration_started', 'marine.migration_finished']) {
    assert.ok(kindEvents('core:marine_body').includes(id));
    const event = eventText[id];
    assert.ok(event);
    assert.equal(event.permission, 'marine.observe');
    assert.deepEqual(event.fields.map(f => f.name), ['body']);
  }
});

for (const name of ['marine.set_behavior', 'marine.start_migration', 'marine.spawn_group', 'marine.dismiss']) {
  test(name + ' costs a server action on a patrol species', () => {
    const f = functionNamed(name);
    assert.equal(f.side, 'S');
    assert.deepEqual(kindsWithFunction(f.name), ['core:marine_species']);
    assert.match(cost('en', f), /actions on the server/);
    assert.match(cost('es', f), /acciones en el servidor/);
  });
}

for (const [name, kind] of [['marine.nearby', 'body'], ['ocean.is_navigable', 'species']] as const) {
  test(name + ' spends a spatial query on the server', () => {
    const f = functionNamed(name);
    assert.equal(f.side, 'S');
    assert.deepEqual(kindsWithFunction(f.name), ['core:marine_' + kind]);
    assert.match(cost('en', f), /queries about places/);
    assert.match(cost('es', f), /consultas sobre lugares/);
  });
}

test('marine definitions are public, bounded and linked to their record kinds', () => {
  for (const [method, kind] of [['species', 'species'], ['get_species', 'species'], ['body', 'body'], ['habitat', 'habitat']]) {
    const f = functionNamed('marine.' + method);
    assert.deepEqual(kindsWithFunction(f.name), ['core:marine_' + kind]);
    assert.equal(f.side, 'B');
    assert.match(cost('en', f), /content lookups/);
    assert.match(cost('es', f), /consultas de contenido/);
    assert.match(moment('es', f), /carga/);
  }
});

test('orca profiles have distinct names and two-way labels in the reference graph', () => {
  const orca = find('core:marine_species', 'core:orca');
  assert.ok(orca);
  for (const l of LANGS) {
    const { nodes, links, words } = web(l);
    const at = nodes.findIndex(([, id]) => id === orca.rec.id);
    assert.ok(at >= 0);
    const targets = links.filter(([from]) => from === at);
    const expected = ['adult_body', 'male_body', 'juvenile_body', 'calf_body', 'habitat'];
    for (const field of expected) {
      const match = targets.find(([, to]) => nodes[to]?.[1] === orca.rec[field]);
      assert.ok(match, field);
      assert.ok(words[match[2]] && words[match[3]]);
    }
    const bodies: Entry[] = entries('core:marine_body').filter((e) => expected.some((f) => orca.rec[f] === e.rec.id));
    assert.equal(new Set(bodies.map((e) => name(l, e))).size, 4);
    for (const body of bodies) assert.match(summary(l, body), /\d m/);
    assert.ok(summary(l, orca).includes(String(Number(orca.rec.min_depth_mm) / 1000) + ' m'));
  }
});

test('fish prey links lead players to feeding grounds and creators to the habitat record', () => {
  const habitat = find('core:marine_habitat', 'core:humpback.shelf');
  const prey = find('core:fish', 'core:fish.herring');
  assert.ok(habitat && prey);
  for (const l of LANGS) {
    const at = (route: string) => new URL(route, 'http://localhost');
    assert.equal(urlFrom(at(page(l, 'players/fishing')), l, habitat), page(l, 'players/exploration'));
    assert.equal(urlFrom(at(entryUrl(l, prey)), l, habitat), entryUrl(l, habitat));
  }
});

test('the journal illustrations and adult sizes come from the same species as the creator reference', () => {
  const species = entries('core:marine_species');
  assert.ok(species.length >= 8);
  assert.equal(new Set(species.map(picture)).size, species.length);
  for (const e of species) {
    assert.match(picture(e) ?? '', /^\/media\/field\/sea_.+\.webp$/);
    const adult = find('core:marine_body', e.rec.adult_body);
    assert.ok(adult && Number(adult.rec.length_mm) > 0);
  }
  for (const lang of LANGS) {
    const rows = seaPlates(lang);
    assert.deepEqual(rows.map((p) => p.size), rows.map((p) => p.size).toSorted((a, b) => b - a));
    assert.ok(rows.some((p) => p.length === (lang === 'es' ? '1,56 m' : '1.56 m')));
    const shark = find('core:marine_species', 'core:greenland_shark');
    assert.ok(shark);
    assert.match(summary(lang, shark), lang === 'es' ? /solitario/ : /alone/);
    const { nodes, links, words } = web(lang);
    for (const [fromId, toId] of [['core:humpback', 'core:humpback.white'], ['core:humpback.shelf', 'core:fish.herring']]) {
      const match = links.find(([from, to]) => nodes[from]?.[1] === fromId && nodes[to]?.[1] === toId);
      assert.ok(match, `${fromId} to ${toId}`);
      assert.ok(words[match[2]] && words[match[3]]);
    }
  }
});
