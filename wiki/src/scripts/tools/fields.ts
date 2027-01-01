// One control for each type of field. Each of them tells its value, or nothing when it is left as the game has it.
import { AMOUNTS } from '../../lib/check/records.ts';
import { type FieldRule, type Fields, type Json, type KindRule, type Rules, isTable, seasonList } from '../../lib/check/types.ts';
import { pretty } from '../../lib/pretty.ts';
import { button, el, say } from './kit.ts';

export interface Control {
  at: HTMLElement;
  /** Undefined when the field is to be left out. */
  value(): Json | undefined;
  /** What cannot even be read, such as a list with a comma too many. */
  fault?(): string | undefined;
}

/** The ids of a kind, to choose from while somebody writes. Any other can be written too. */
function idsOf(rules: Rules, kind: string): string {
  const id = `ids-${kind.replace(/\W/g, '-')}`;
  if (!document.getElementById(id)) {
    const list = el('datalist');
    list.id = id;
    list.append(
      ...(rules.ids[kind] ?? []).map(([x, name]) => {
        const o = el('option', '', name);
        o.value = x;
        return o;
      }),
    );
    document.body.append(list);
  }
  return id;
}
const box = (type: string, value: string, mono = true): HTMLInputElement => {
  const i = el('input', `field${mono ? ' mono' : ''}`);
  i.type = type;
  i.value = value;
  i.autocomplete = 'off';
  i.spellcheck = false;
  return i;
};
const told = (v: Json | undefined): string => (v === undefined || v === '' ? '' : Array.isArray(v) ? v.join(', ') : String(v));

function amounts(rules: Rules, start: Json | undefined, again: () => void): Control {
  const rows = el('div', 'rows');
  const add = (item = '', count = 1): void => {
    const what = box('text', item);
    what.setAttribute('list', idsOf(rules, 'core:item'));
    what.setAttribute('aria-label', say('Item', 'Objeto'));
    what.placeholder = 'core:bast_fibre';
    const many = box('number', String(count));
    many.min = '1';
    many.max = '9999';
    many.setAttribute('aria-label', say('How many', 'Cuántos'));
    const row = el('div', '', what, many, button(say('Remove', 'Quitar'), () => {
      row.remove();
      again();
    }, 'quiet'));
    rows.append(row);
  };
  for (const x of Array.isArray(start) ? start : []) if (isTable(x)) add(String(x.item), Number(x.count));
  const more = button(say('Add an item', 'Añadir un objeto'), () => {
    add();
    rows.lastElementChild?.querySelector('input')?.focus();
  }, 'quiet');
  return {
    at: el('div', '', rows, more),
    value: () => {
      const list = [...rows.children].flatMap((r) => {
        const [item, count] = [...r.querySelectorAll('input')];
        return item?.value ? [{ item: item.value.trim(), count: Number(count?.value) }] : [];
      });
      return list.length || Array.isArray(start) ? list : undefined;
    },
  };
}

export function control(rules: Rules, kind: KindRule, f: FieldRule, start: Fields, again: () => void): Control {
  const v = start[f.name];
  const id = `f-${f.name}`;
  if (AMOUNTS[kind.id]?.includes(f.name)) return amounts(rules, v, again);
  if (f.type === 'bool') {
    const i = el('input');
    i.type = 'checkbox';
    i.id = id;
    i.checked = (v ?? f.default) === true;
    return { at: i, value: () => (i.checked === (f.default === true) && !f.required ? undefined : i.checked) };
  }
  if (f.one_of) {
    const s = el('select', 'field');
    s.id = id;
    if (!f.required || v === undefined) s.append(new Option(f.required ? say('Choose…', 'Elige…') : `${say('As it is', 'Sin cambiar')}${f.default ? `: ${String(f.default)}` : ''}`, ''));
    for (const x of f.one_of) if (x) s.append(new Option(x, x));
    s.value = v === undefined || (v === f.default && !f.required) ? '' : String(v);
    return { at: s, value: () => s.value || undefined };
  }
  if (f.type === 'any') {
    const t = el('textarea', 'field mono');
    t.id = id;
    t.rows = 4;
    t.spellcheck = false;
    t.value = v === undefined ? '' : pretty(v).trimEnd();
    const read = (): Json | undefined => (t.value.trim() ? (JSON.parse(t.value) as Json) : undefined);
    const safe = <T>(yes: () => T, no: () => T): T => {
      try {
        return yes();
      } catch {
        return no();
      }
    };
    return {
      at: t,
      value: () => safe(read, () => undefined),
      fault: () => safe(() => void read(), () => say('This is not JSON yet.', 'Esto aún no es JSON.')),
    };
  }
  const numeric = f.type === 'integer' || f.type === 'number';
  const i = box(numeric ? 'number' : 'text', v === f.default && !f.required ? '' : told(v));
  i.id = id;
  // A missing season list inherits the schema calendar. [] explicitly clears it.
  if (seasonList(f) && Array.isArray(v) && !v.length) i.value = '[]';
  if (numeric) {
    i.step = f.type === 'integer' ? '1' : 'any';
    if (f.min !== undefined) i.min = String(f.min);
    if (f.max !== undefined) i.max = String(f.max);
  }
  if (f.type === 'id' && f.ref) i.setAttribute('list', idsOf(rules, f.ref));
  if (f.default !== undefined) i.placeholder = told(f.default);
  return {
    at: i,
    fault: () => numeric && i.validity.badInput ? say('Complete the number.', 'Completa el número.') : undefined,
    value: () => {
      const t = i.value.trim();
      if (!t) return undefined;
      if (numeric) return Number(t);
      if (seasonList(f) && t === '[]') return [];
      return f.type === 'string list' ? t.split(',').map((x) => x.trim()).filter(Boolean) : t;
    },
  };
}
/** What the field takes, in few words. */
export function takes(kind: KindRule, f: FieldRule, rules: Rules): string {
  if (AMOUNTS[kind.id]?.includes(f.name)) return '';
  const range = f.min !== undefined && f.max !== undefined ? say(`${f.min} to ${f.max}`, `de ${f.min} a ${f.max}`) : f.min !== undefined ? say(`from ${f.min}`, `desde ${f.min}`) : '';
  const of = rules.kinds.find((k) => k.id === f.ref)?.one;
  if (seasonList(f)) return say('season ids separated by commas, [] for an empty list, blank for the default', 'estaciones separadas por comas, [] para vaciar la lista, en blanco para usar el valor predeterminado');
  if (f.type === 'string list') return say('words separated by commas', 'palabras separadas por comas');
  if (f.type === 'id') return of ? `id · ${of}` : 'id';
  if (f.type === 'integer') return range ? say(`whole number, ${range}`, `entero, ${range}`) : say('whole number', 'entero');
  if (f.type === 'number') return range ? say(`number, ${range}`, `número, ${range}`) : say('number', 'número');
  return f.type === 'any' ? 'JSON' : '';
}
