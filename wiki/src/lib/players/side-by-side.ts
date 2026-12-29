// Things of a sort in a table, with the fields that say what each is good for, in the words of the guide.
import { type Entry, type Lang, entries, find, kindDecl } from '../data.ts';
import { ledger } from './ledger.ts';
import { secret } from './secrets.ts';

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
