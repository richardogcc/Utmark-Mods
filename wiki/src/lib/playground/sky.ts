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
  for (const id of Object.keys(group(value.profiles))) {
    if (id === value.id || !id.startsWith(pack))
      throw Error(es ? 'Cada perfil necesita un id distinto de tu paquete.' : 'Each profile needs a distinct ID from your pack.');
  }
  for (const disc of Object.keys(group(value.texture_sources))) {
    if (group(value[disc]).texture)
      throw Error(disc + (es ? ' · Elige texture o texture_sources.' : ' · Choose either texture or texture_sources.'));
  }
  for (const list of [value.sources, value.texture_sources]) {
    if (Object.values(group(list)).includes(value.id))
      throw Error(es ? 'El tema no puede usarse a sí mismo como fuente.' : 'A theme cannot be its own source.');
  }
  function checkCurve(keys: Json | undefined, path: string) {
    if (!Array.isArray(keys)) return;
    const seen = new Set<number>();
    for (const key of keys) {
      const minute = number(group(key).minute);
      if (seen.has(minute))
        throw Error(path + (es ? ' · Minuto repetido ' : ' · Repeated minute ') + minute);
      seen.add(minute);
    }
  }
  checkCurve(value.atmosphere, 'atmosphere');
  if (Array.isArray(value.atmosphere_layers)) for (const [i, layer] of value.atmosphere_layers.entries()) {
    const path = 'atmosphere_layers/' + i;
    const { above_m, below_m } = group(group(layer).when);
    if (typeof above_m === 'number' && typeof below_m === 'number' && above_m >= below_m)
      throw Error(path + (es ? ' · above_m debe ser menor que below_m.' : ' · above_m must be less than below_m.'));
    checkCurve(group(layer).keys, path + '/keys');
  }
  for (const list of [value.bodies, value.constellations]) {
    const ids = new Set<string>();
    if (Array.isArray(list)) for (const item of list) {
      if (!isTable(item) || !isId(item.id) || !item.id.startsWith(pack) || ids.has(item.id))
        throw Error(es ? 'Usa identificadores únicos de tu paquete.' : 'Use unique IDs from your pack.');
      ids.add(item.id);
    }
  }
  const source = group(value.sources).bodies ?? value.extends;
  const local = Array.isArray(value.bodies) ? value.bodies : [];
  if (Array.isArray(value.bodies) || !source || source === 'core:original') {
    for (const id of Object.keys(group(value.body_adjustments)))
      if (!local.some(body => group(body).id === id))
        throw Error((es ? 'Falta el astro ' : 'Missing body ') + id);
  }
  if (bytes(print(value)) > maxBytes) throw Error(limit);
  return value;
}

export function group(value: Json | undefined): Fields {
  return isTable(value) ? value : {};
}

// The playground only has the current document. Leave external targets for the game.
export function firstBody(file: Fields) {
  const body = group(Array.isArray(file.bodies) ? file.bodies[0] : undefined);
  const patch = group(file.body_adjustments)[String(body.id)];
  return isTable(patch) ? { view: { ...body, ...patch }, target: patch } : { view: body, target: body };
}

export const number = (v: Json | undefined, fallback = 1): number => typeof v === 'number' ? v : fallback;

// Client disc_constants and visual_disc_radius_rad, expressed in degrees.
export function radius(disc: Fields, altitude: number, cap: number) {
  const t = Math.max(0, Math.min(1, Math.sin(altitude * Math.PI / 180) / 0.34));
  const weight = Math.pow(1 - t * t * (3 - 2 * t), number(disc.horizon_curve));
  return Math.min(cap, 0.8 * number(disc.size_multiplier) * (1 + (number(disc.horizon_multiplier, 1.25) - 1) * weight));
}
