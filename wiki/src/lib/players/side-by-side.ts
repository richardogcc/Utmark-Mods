// Things of a sort in a table, with the fields that say what each is good for, in the words of the guide.
import { type Entry, type Lang, entries, find, kindDecl, name, picture } from '../data.ts';
import { num } from '../units.ts';
import { ledger } from './ledger.ts';
import { secret } from './secrets.ts';

/** Journal prints show identifying marks. Their frame has no bearing on the animal's length. */
export function seaPlates(l: Lang) {
  return entries('core:marine_species').map((e) => {
    const size = find('core:marine_body', e.rec.adult_body)?.rec.length_mm;
    const src = picture(e);
    if (!src || typeof size !== 'number' || size <= 0) throw new Error(`Missing adult plate or length for ${e.rec.id}`);
    return { src, title: name(l, e), size, length: `${num(l, size / 1000)} m` };
  }).sort((a, b) => b.size - a.size);
}

const USUAL: Record<string, string> = {
  weapon: 'damage,reach_mm,stamina',
  tool: 'swing_ticks,stamina,reach_mm',
  food: 'satiety,hydration,health',
  wearable: 'insulation_mc,wet_insulation_pct,protection_pct',
  fish: 'active,waters,grams_max',
  livestock: 'product,product_days,tame_feeds,breed_days',
  fauna: 'behaviour,health,bite_damage',
};
export interface Table {
  heads: string[];
  rows: { e: Entry; cells: string[] }[];
}
/** Without `ids`, everything of the sort that is no secret; without `fields`, the usual ones that somebody there has. */
export function sideBySide(l: Lang, k: string, ids?: string, fields?: string): Table {
  const kind = kindDecl(`core:${k}`).id;
  const thing = (e: Entry): Entry => find('core:item', e.rec.item) ?? e;
  const list: Entry[] = ids
    ? ids.split(',').map((x) => {
        const e = [x, `${k}.${x}`, `wear.${x}`].map((id) => find(kind, `core:${id}`)).find(Boolean);
        if (!e) throw new Error(`no ${kind} ${x}`);
        return e;
      })
    : entries(kind).filter((e) => !secret(e) && !secret(thing(e)));
  const sheets = list.map((e) => ledger(l, e));
  const cols = (fields ?? USUAL[k] ?? '').split(',').flatMap((field) => {
    const label = sheets.flat().find((r) => r.field === field)?.label;
    if (!label && fields) throw new Error(`no ${kind} here says its ${field}`);
    return label ? [{ field, label }] : [];
  });
  return {
    heads: cols.map((c) => c.label),
    rows: list.map((e, i) => ({ e: thing(e), cells: cols.map((c) => sheets[i]?.find((r) => r.field === c.field)?.text ?? '—') })),
  };
}
