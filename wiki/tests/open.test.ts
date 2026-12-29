// The reference for other programs keeps the shape that its schema tells.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { allEntries, engine, lua } from '../src/lib/data.ts';
import { make, names } from '../src/lib/open.ts';

type Schema = { $ref?: string; type?: string; required?: string[]; properties?: Record<string, Schema>; additionalProperties?: Schema; items?: Schema; enum?: unknown[]; $defs?: Record<string, Schema> };
const root = JSON.parse(readFileSync('src/data/editorial/reference.schema.json', 'utf8')) as Schema;
const typeOf = (v: unknown): string => (Array.isArray(v) ? 'array' : v === null ? 'null' : Number.isInteger(v) ? 'integer' : typeof v);
function fits(s: Schema, v: unknown, at: string): string[] {
  if (s.$ref) {
    const to = root.$defs?.[s.$ref.replace('#/$defs/', '')];
    return to ? fits(to, v, at) : [`${s.$ref} does not exist`];
  }
  const is = typeOf(v);
  if (s.type && s.type !== is && !(s.type === 'number' && is === 'integer')) return [`${at}: ${is}, not ${s.type}`];
  if (s.enum && !s.enum.includes(v)) return [`${at}: ${String(v)}`];
  if (Array.isArray(v)) return s.items ? v.flatMap((x, i) => fits(s.items as Schema, x, `${at}[${i}]`)) : [];
  if (is !== 'object') return [];
  const o = v as Record<string, unknown>;
  return [
    ...(s.required ?? []).filter((k) => o[k] === undefined).map((k) => `${at}: no ${k}`),
    ...Object.entries(o).flatMap(([k, x]) => {
      const p = s.properties?.[k] ?? s.additionalProperties;
      return p && x !== undefined ? fits(p, x, `${at}.${k}`) : [];
    }),
  ];
}
const wire = (f: string): Record<string, unknown[]> => JSON.parse(JSON.stringify(make(f)));
for (const f of names()) test(`${f}.json follows the schema`, () => assert.deepEqual(fits(root, wire(f), f).slice(0, 5), []));
test('nothing public is left out', () => {
  const ids = names().flatMap((f) => (wire(f).records ?? []) as { id: string }[]).map((r) => r.id);
  assert.equal(ids.length, allEntries().length);
  assert.equal(wire('functions').functions?.length, lua.functions.length);
  assert.equal(wire('events').events?.length, engine.events.length);
});
test('the pictures that it names exist', () => {
  for (const f of names()) for (const r of (wire(f).records ?? []) as { picture?: string }[]) if (r.picture) assert.ok(existsSync(`public${r.picture}`), r.picture);
});
