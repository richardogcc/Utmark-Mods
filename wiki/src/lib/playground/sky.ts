import { readJson } from '../check/json.ts';
import { type Fields, type Json, type Lang, isId, isTable } from '../check/types.ts';
import type { ValidateFunction } from 'ajv';

export const maxBytes = 32768;
export const original = (): Fields => ({ schema: 1, id: 'my_sky:night' });
export function example(file: Fields): Fields {
  const source = String(file.id).split(':')[0];
  return JSON.parse(JSON.stringify(file, (_, value) =>
    typeof value === 'string' && value.startsWith(source + ':') ? 'my_sky:' + value.slice(source!.length + 1) : value)) as Fields;
}

export const print = (file: Fields) => JSON.stringify(file, null, 2) + '\n';
export const bytes = (text: string) => new TextEncoder().encode(text).length;

export function parseSky(text: string, lang: Lang, check: ValidateFunction): Fields {
  const es = lang === 'es';
  const limit = es ? 'El archivo supera 32 KiB.' : 'The file exceeds 32 KiB.';
  if (bytes(text) > maxBytes) throw Error(limit);
  const read = readJson(text, lang);
  const value = read.value;
  if (!check(value) || !isTable(value)) {
    const err = check.errors?.[0];
    const path = err?.instancePath.slice(1) ?? '';
    const at = read.line(path) ?? 1;
    const param = err?.params ?? {};
    const bound = param.limit === undefined ? undefined : [param.comparison, param.limit].join(' ').trim();
    const detail = param.additionalProperty ?? param.missingProperty ?? bound ?? param.type ?? err?.keyword;
    throw Error((es ? 'Revisa la línea ' : 'Check line ') + at + ' · ' + (path || 'sky.json') + ' · ' + String(detail ?? ''));
  }
  if (!isId(value.id) || value.id.startsWith('core:') || value.extends === value.id ||
      (value.extends !== undefined && !isId(value.extends)))
    throw Error(es ? 'Revisa id y extends. Usa el nombre de tu paquete.' : 'Check id and extends. Use your own pack namespace.');
  const pack = value.id.split(':')[0] + ':';
  for (const list of [value.bodies, value.constellations]) {
    const ids = new Set<string>();
    if (Array.isArray(list)) for (const item of list) {
      if (!isTable(item) || !isId(item.id) || !item.id.startsWith(pack) || ids.has(item.id))
        throw Error(es ? 'Usa identificadores únicos de tu paquete.' : 'Use unique IDs from your pack.');
      ids.add(item.id);
    }
  }
  if (bytes(print(value)) > maxBytes) throw Error(limit);
  return value;
}

export function group(value: Json | undefined): Fields {
  return isTable(value) ? value : {};
}

export const number = (v: Json | undefined, fallback = 1): number => typeof v === 'number' ? v : fallback;

// Client disc_constants and visual_disc_radius_rad, expressed in degrees.
export function radius(disc: Fields, altitude: number, cap: number) {
  const t = Math.max(0, Math.min(1, Math.sin(altitude * Math.PI / 180) / 0.34));
  const weight = Math.pow(1 - t * t * (3 - 2 * t), number(disc.horizon_curve));
  return Math.min(cap, 0.8 * number(disc.size_multiplier) * (1 + (number(disc.horizon_multiplier, 1.25) - 1) * weight));
}
