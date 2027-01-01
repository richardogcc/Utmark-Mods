import type { Fields, KindRule } from './types.ts';
import type { No } from './records.ts';

// Same local checks as marine_species_kind and the parts of check_patrol that need no registry.
export function checkSpecies(r: Fields, no: No): void {
  if (Number(r.group_min) > Number(r.group_max))
    no('group_min', 'the smallest group exceeds the largest', 'el grupo mínimo supera al máximo');
  if (Number(r.cruise_mms) > Number(r.max_mms))
    no('cruise_mms', 'cruising speed exceeds the speed limit', 'la velocidad de crucero supera la máxima');
  if (!!r.patrol_like !== !!r.patrol_slot)
    no(r.patrol_like ? 'patrol_slot' : 'patrol_like', 'set patrol_like and patrol_slot together', 'indica juntos patrol_like y patrol_slot');
  if (r.patrol_on_request !== undefined && !r.patrol_like && !r.patrol_slot)
    no('patrol_on_request', 'only patrols can require a request', 'solo una patrulla puede exigir una solicitud');
  if (Number(r.solitary_worlds_milli) && !r.solitary_body)
    no('solitary_body', 'a solitary visitor needs a body', 'hace falta el cuerpo del visitante solitario');
  if ((r.solitary_breach_season !== undefined || r.solitary_max_rain_milli !== undefined) && r.solitary_breach_milli === undefined)
    no('solitary_breach_milli', 'set a breach rate for these conditions', 'indica la frecuencia de salto para estas condiciones');
}

// Only compare records available together. The game resolves other
// packages, inherited properties and the underlying patrol profile.
export function checkBodyDepth(species: Fields, kind: KindRule,
  bodies: Map<string, Fields>, no: No) {
  if (kind.id !== 'core:marine_species') return;
  for (const f of kind.fields) {
    if (f.ref !== 'core:marine_body') continue;
    const id = species[f.name];
    const body = typeof id === 'string' ? bodies.get(id) : undefined;
    if (!body) continue;
    const height = Number(body.above_mm) + Number(body.below_mm);
    if (height > Number(species.min_depth_mm))
      no('min_depth_mm', f.name + ' (' + id + ') needs at least ' + height + ' mm of water',
        f.name + ' (' + id + ') necesita al menos ' + height + ' mm de agua');
    if (body.coat_milli !== undefined)
      no(f.name, 'a local coat cannot be a species body', 'un pelaje local no puede ser el cuerpo de una especie');
  }
}

type Role = 'female' | 'male' | 'juvenile' | 'calf';

// marine_family.cpp consumes one 0..99 roll per member. The editor lets
// creators vary the rolls directly, without estimating a seed or location.
export function familyMember(r: Fields, previous: Role | undefined, roll: number) {
  let role: Role = 'female';
  if (previous) {
    if (r.calf_body && previous === 'female' && roll < 26) role = 'calf';
    else if (r.juvenile_body && roll >= 26 && roll < 51) role = 'juvenile';
    else if (roll >= 76) role = 'male';
  }
  const body = role === 'female' ? r.adult_body : r[role + '_body'] || r.adult_body;
  return { role, body: String(body) };
}

// A conditional comparison of the two seasonal_shelf profiles, after
// occupancy, destination and corridor checks (marine_home.hpp).
export function shelfPass(r: Fields, profile: 'humpback' | 'dolphin', draw: number, cold: number) {
  const share = Number(r.shelf_migration_milli ?? (profile === 'humpback' ? 1000 : 0));
  const eligible = Number(r.resident_every) !== 1 && draw < share;
  // cold is the interpolated annual factor, independent of regional warmth.
  const south = eligible ? cold / 2 : 0;
  return { share, eligible, south, moving: south > 0 && south < 500 };
}

// MarineHabitat::visitor uses one integer draw, including when a seasonal school is present.
export function visitBands(r: Fields, warmth: number) {
  const mild = Math.max(0, Math.min(1000, warmth));
  const regular = Math.floor((Number(r.cold_visit_milli) * (1000 - mild) + Number(r.mild_visit_milli) * mild) / 1000);
  const withSchool = Math.min(1000, regular + Number(r.school_bonus_milli));
  return { regular, withSchool };
}
