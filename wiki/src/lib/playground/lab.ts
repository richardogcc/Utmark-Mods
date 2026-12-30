// What the pages of the playground are told about the game, and the numbers their stage plays with.
import type { CorePart } from './hud.ts';

export interface LabValue {
  name: string;
  type: 'number' | 'fraction' | 'integer';
  text: string;
  unit: string;
}
export interface Lab {
  parts: (CorePart & { name: string; text: string })[];
  values: LabValue[];
  names: Record<'fields' | 'anchors' | 'types' | 'labels' | 'icons' | 'materials' | 'fonts', Record<string, string>>;
  wheels: { id: string; name: string; from: string[] }[];
  schemas: { theme: object; wheels: object };
  /** The themes and wheels of the published mods, by the mod. */
  themes: Record<string, object>;
  wheelFiles: Record<string, object>;
}

/** What the page lets somebody move: the state of a body and of a day. They are the page's numbers, not a game's. */
export interface Play {
  health: number;
  stamina: number;
  hunger: number;
  thirst: number;
  temperature: number;
  wetness: number;
  breath: number;
  stealth: number;
  /** Points of a full body, the same for the five. */
  full: number;
  slot: number;
  heading: number;
  hour: number;
  day: number;
  yearDays: number;
  moon: number;
  sun: number;
  combat: boolean;
  building: boolean;
}
export const PLAY: Play = { health: 0.82, stamina: 0.6, hunger: 0.45, thirst: 0.7, temperature: 0.22, wetness: 0.1, breath: 1, stealth: 0, full: 100, slot: 3, heading: 40, hour: 14, day: 96, yearDays: 364, moon: 0.5, sun: 30, combat: false, building: false };

/** Every value a gauge can show, by its name, from what the page plays with. */
export function valuesOf(p: Play): Record<string, number> {
  const out: Record<string, number> = {};
  for (const body of ['health', 'stamina', 'hunger', 'thirst', 'temperature'] as const) {
    out[`player.${body}.normalized`] = p[body];
    out[`player.${body}.maximum`] = p.full;
    out[`player.${body}.current`] = p[body] * p.full;
  }
  out['player.wetness.normalized'] = p.wetness;
  out['player.breath.normalized'] = p.breath;
  out['player.stealth.normalized'] = p.stealth;
  out['player.hotbar.selected'] = p.slot;
  out['player.heading.degrees'] = p.heading;
  out['world.time.hour'] = p.hour;
  out['world.time.day_fraction'] = p.hour / 24;
  out['world.calendar.day'] = p.day;
  out['world.calendar.year_days'] = p.yearDays;
  out['world.calendar.year_fraction'] = (p.day - 1) / p.yearDays;
  out['world.moon.illuminated'] = p.moon;
  out['world.sun.elevation'] = p.sun;
  out['player.state.combat'] = Number(p.combat);
  out['player.state.building'] = Number(p.building);
  return out;
}
/** Whether a gauge of the body is low: 2 critical, 1 warning. Only the body's own parts of the whole warn. */
export function low(binding: string, value: number): 0 | 1 | 2 {
  if (!binding.startsWith('player.') || !binding.endsWith('.normalized')) return 0;
  return value < 0.1 ? 2 : value < 0.25 ? 1 : 0;
}
