// Compiled into the static reference, never sent as a snapshot to the browser.
import { byVersion, documented, snapshot } from './changes.ts';
import { type FieldDecl, type Fields, type Json, type Lang, entries } from './data.ts';
import { repoFile } from './modfiles.ts';

const first = new Map<string, string>();
let starters: Record<string, Fields[]> | undefined;

export const isMarine = (kind: string) => kind.startsWith('core:marine_');

function firstSeen(kind: string, field: string) {
  if (!first.size) {
    for (const version of documented) {
      if (byVersion(version, '0.2.0-alpha.51') < 0) continue;
      for (const decl of snapshot(version).kinds ?? []) {
        if (!isMarine(decl.id)) continue;
        for (const f of decl.fields) {
          const key = decl.id + '/' + f.name;
          if (!first.has(key)) first.set(key, version);
        }
      }
    }
  }
  return first.get(kind + '/' + field);
}

// Fields only present in the tutorial's conditional patches or when a
// patrol waits for a request. The unit tests check them against the SDK.
const optional: Fields = {
  solitary_breach_milli: 500, solitary_breach_season: 'core:season.sumar', solitary_max_rain_milli: 100,
  solitary_note: 'legend:oar.note', solitary_return: 'legend:oar.return', solitary_rumour: 'legend:oar.rumour',
  patrol_on_request: true, display_season: 'core:season.var',
  strike_season: 'core:season.haust', strike_chance_milli: 0, strike_window_s: 300, strike_rest_s: 120,
  alongside_season: 'core:season.vetr', alongside_chance_milli: 750, alongside_window_s: 300, alongside_rest_s: 120,
};

function sample(kind: string, field: string): Json | undefined {
  const match = entries(kind).find(e => e.rec[field] !== undefined);
  if (match) return match.rec[field];
  starters ??= JSON.parse(repoFile('mods/northern_seas/data/shelf.json')) as Record<string, Fields[]>;
  return starters[kind]?.find(row => row[field] !== undefined)?.[field] ?? optional[field];
}

export function marineField(lang: Lang, kind: string, f: FieldDecl) {
  if (!isMarine(kind)) return;
  const unit = f.name.endsWith('_mm') ? 'mm' : f.name.endsWith('_mms') ? 'mm/s'
    : f.name.endsWith('_milli') ? '‰' : f.name.endsWith('_s') ? 's' : undefined;
  const role = f.presentation ? (lang === 'es' ? 'Presentación' : 'Presentation')
    : (lang === 'es' ? 'Simulación compartida' : 'Shared simulation');
  return { role, unit, since: firstSeen(kind, f.name), example: sample(kind, f.name) };
}
