// The "patches" of a data file: changes to records of the game or of other mods, operation by operation. It follows what
// the game refuses when it reads them; what depends on the value a record has at that moment only the game can tell.
import type { Read } from './json.ts';
import type { Pack } from './manifests.ts';
import { type Desk, type Fields, type Json, isId, isTable } from './types.ts';

export const OPS = ['set', 'add', 'subtract', 'multiply', 'clamp', 'append', 'remove', 'replace', 'add_tag', 'remove_tag'] as const;
export const OPS_MOST = 32;
const NUMBERS = ['add', 'subtract', 'multiply', 'clamp'];
const isNumber = (v: Json | undefined): v is number => typeof v === 'number' && Number.isFinite(v);

export interface Target {
  kind: string;
  id: string;
  file: string;
  line: number | undefined;
}

export function checkPatches(d: Desk, file: string, read: Read, pack: Pack | undefined, list: Json): Target[] {
  const out: Target[] = [];
  if (!Array.isArray(list)) {
    d.no(file, read.line('patches'), '"patches" must be a list of patches in brackets', '"patches" debe ser una lista de parches entre corchetes');
    return out;
  }
  list.forEach((raw, i) => {
    const at = `patches/${i}`;
    const where = read.line(at);
    const no = (path: string, en: string, es: string): void => d.no(file, read.line(`${at}/${path}`) ?? where, `patches[${i}] · ${en}`, `patches[${i}] · ${es}`);
    if (!isTable(raw) || typeof raw.target_kind !== 'string' || typeof raw.target_id !== 'string' || !Array.isArray(raw.operations) || Object.keys(raw).length !== 3)
      return no('', 'a patch is { "target_kind", "target_id", "operations" } and nothing else', 'un parche es { "target_kind", "target_id", "operations" } y nada más');
    const kind = d.rules.kinds.find((k) => k.id === raw.target_kind);
    if (!kind) return no('target_kind', `there is no kind of record «${raw.target_kind}»`, `no hay ningún tipo de registro «${raw.target_kind}»`);
    if (pack && !pack.affects.includes(kind.class)) no('target_kind', `«${kind.id}» needs "${kind.class}" in the "affects" of pack.json`, `«${kind.id}» necesita "${kind.class}" en el "affects" de pack.json`);
    if (!isId(raw.target_id)) no('target_id', 'the id of a record is expected, such as core:stone_axe', 'se espera el id de un registro, como core:stone_axe');
    else out.push({ kind: kind.id, id: raw.target_id, file, line: read.line(`${at}/target_id`) ?? where });
    if (!raw.operations.length || raw.operations.length > OPS_MOST) return no('operations', `a patch has from 1 to ${OPS_MOST} operations`, `un parche tiene de 1 a ${OPS_MOST} operaciones`);
    raw.operations.forEach((one, j) => {
      const op: Fields = isTable(one) ? one : {};
      const say = (en: string, es: string): void => no(`operations/${j}`, `operations[${j}]: ${en}`, `operations[${j}]: ${es}`);
      const known = (OPS as readonly Json[]).includes(op.op ?? null);
      if (!known || (op.field !== undefined && typeof op.field !== 'string') || Object.keys(op).some((k) => k !== 'op' && k !== 'field' && k !== 'value'))
        return say(`an operation is { "op", "field", "value" }, with op one of ${OPS.join(', ')}`, `una operación es { "op", "field", "value" }, y op es uno de ${OPS.join(', ')}`);
      const name = String(op.op);
      const tag = name === 'add_tag' || name === 'remove_tag';
      const field = typeof op.field === 'string' ? op.field : tag ? 'tags' : '';
      const f = kind.fields.find((x) => x.name === field);
      if (!f) return say(`«${kind.one}» has no field «${field}»`, `«${kind.one}» no tiene ningún campo «${field}»`);
      const policy = kind.patch === false ? 'fixed' : (f.patch ?? 'free');
      if (policy === 'fixed') return say(`«${field}» cannot be changed by a patch`, `un parche no puede cambiar «${field}»`);
      if (policy === 'extend' && name !== 'append' && name !== 'add_tag') return say(`«${field}» can only be added to (append, add_tag)`, `a «${field}» solo se le puede añadir (append, add_tag)`);
      if (op.value === undefined && name !== 'set') return say('the operation needs a "value"', 'la operación necesita un "value"');
      const whole = f.type === 'integer';
      if (name === 'set') {
        if ((op.value === undefined || op.value === null) && f.required) say(`«${field}» is required and cannot be taken away`, `«${field}» es obligatorio y no se puede quitar`);
      } else if (NUMBERS.includes(name)) {
        if (f.type !== 'integer' && f.type !== 'number') return say(`«${field}» is not a number`, `«${field}» no es un número`);
        if (name === 'clamp') {
          const v = isTable(op.value) ? op.value : {};
          if ((!isNumber(v.min) && !isNumber(v.max)) || Object.keys(v).some((k) => k !== 'min' && k !== 'max')) say('clamp takes { "min", "max" } with a number in at least one', 'clamp lleva { "min", "max" } con un número en al menos uno');
          else if (whole && [v.min, v.max].some((x) => x !== undefined && !Number.isInteger(x))) say('a whole field is clamped to whole numbers', 'un campo entero se limita con números enteros');
        } else if (!isNumber(op.value)) say(`${name} takes a number`, `${name} lleva un número`);
        else if (whole && name !== 'multiply' && !Number.isInteger(op.value)) say(`a whole field takes a whole number to ${name}`, `un campo entero lleva un número entero en ${name}`);
      } else {
        if (f.type !== 'string list' && f.type !== 'any') return say(`«${field}» is not a list`, `«${field}» no es una lista`);
        if (tag && typeof op.value !== 'string') say(`${name} takes a text`, `${name} lleva un texto`);
        else if (name === 'replace' && (!isTable(op.value) || op.value.old === undefined || op.value.new === undefined || op.value.new === null)) say('replace takes { "old", "new" }', 'replace lleva { "old", "new" }');
        else if (f.type === 'string list' && name !== 'replace' && typeof op.value !== 'string') say(`«${field}» is a list of texts`, `«${field}» es una lista de textos`);
      }
    });
  });
  return out;
}

/** A patch of a record that is not there is left out by the game, with a note: worth a look, not a fault. */
export function checkTargets(d: Desk, targets: Target[], has: (kind: string, id: string) => boolean, far: (id: string) => boolean): void {
  for (const t of targets)
    if (!has(t.kind, t.id) && !far(t.id))
      d.look(t.file, t.line, `there is no «${t.id}» in ${t.kind} here: the game leaves the patch out, with a note, when the record is not loaded`, `aquí no hay ningún «${t.id}» en ${t.kind}: el juego omite el parche, con una nota, cuando el registro no está cargado`);
}
