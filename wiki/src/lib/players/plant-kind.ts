import { type Entry, find } from '../data.ts';

// Submerged scenery has a depth envelope but no ordinary scatter or colony source.
// A bank plant can dip below sea level. Understory props can have zero density.
export function bedScenery(e: Entry) {
  const r = e.rec;
  return e.kind === 'core:flora' && Number(r.alt_min_cm) < 0 &&
    r.density_milli === 0 && r.colony_per_cell_milli === 0;
}

// These labels belong to the guide. Keep the original kind for pack rules and host matching.
export function fieldKind(e: Entry): string {
  const r = e.rec;
  if (r.kind !== 'ground') return String(r.kind);
  const habit = find('core:plant_look', r.look)?.rec.habit;
  if (habit === 'floating') return 'floating';
  if (habit === 'cap') return 'fungus';
  if (bedScenery(e)) return 'submerged';
  if (Number(r.shore_wetness_min) > 0) return 'waterside';
  if (habit === 'litter') return 'litter';
  // Match the journal's bush shape even for low plants in the ground layer.
  if (habit === 'bush' || habit === 'cane') return 'shrub';
  return 'ground';
}
