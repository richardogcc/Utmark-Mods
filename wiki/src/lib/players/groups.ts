// How each shelf of the guide is divided, in the words of whoever looks for something.
import { facets } from '../context.ts';
import { type Entry, type Lang, entries, find, name, valueText } from '../data.ts';
import { pick } from '../ui.ts';
import { SHELVES, type ShelfId } from './names.ts';
import { fieldKind } from './plant-kind.ts';
import { secret } from './secrets.ts';
import { title } from './words.ts';

const ITEM: readonly (readonly [id: string, en: string, es: string])[] = [
  ['tool', 'Tools', 'Herramientas'],
  ['arms', 'Weapons and shields', 'Armas y escudos'],
  ['worn', 'Clothes and armour', 'Ropa y armadura'],
  ['food', 'Food and drink', 'Comida y bebida'],
  ['material', 'Materials', 'Materiales'],
  ['light', 'Light', 'Luz'],
  ['placeable', 'To put somewhere', 'Para colocar'],
  ['misc', 'Other things', 'Otras cosas'],
];
function itemGroup(e: Entry): string {
  const f = facets(e).map((x) => x.kind.slice(5));
  const tags = (e.rec.tags as string[] | undefined) ?? [];
  if (f.includes('wearable')) return 'worn';
  if (tags.includes('weapon') || f.includes('bow')) return 'arms';
  if (f.includes('food')) return 'food';
  return String(e.rec.category);
}
function groupOf(l: Lang, e: Entry): [order: number, text: string] {
  const p = (en: string, es: string): string => pick(l, en, es);
  switch (e.kind) {
    case 'core:item': {
      const g = itemGroup(e);
      const i = ITEM.findIndex(([id]) => id === g);
      const row = ITEM[i];
      if (!row) throw new Error(`no group for ${e.rec.id}: ${g}`);
      return [i, p(row[1], row[2])];
    }
    case 'core:piece': {
      const c = find('core:build_category', e.rec.category);
      return c ? [entries('core:build_category').indexOf(c), name(l, c)] : [99, p('Part of the world', 'Parte del mundo')];
    }
    case 'core:recipe': {
      const s = String(e.rec.station);
      if (s === 'none') return [0, p('By hand, anywhere', 'A mano, en cualquier sitio')];
      const w = valueText[s]?.[l] ?? s;
      return [['workbench', 'fire', 'forge'].indexOf(s) + 1, p(`At a ${w}`, s === 'fire' ? 'Junto a un fuego' : s === 'forge' ? 'En una fragua' : `En un ${w}`)];
    }
    case 'core:dish':
      return [5, p('Cooked over a fire', 'Cocinado sobre un fuego')];
    case 'core:producer':
      return [6, p('Where work goes on by itself', 'En un puesto que trabaja solo')];
    case 'core:effect':
      return e.rec.harmful ? [1, p('They do you harm', 'Te perjudican')] : [0, p('They help you or tell you something', 'Te ayudan o te avisan de algo')];
    case 'core:flora':
      if (['floating', 'waterside', 'submerged'].includes(fieldKind(e))) return [3, p('In and beside the water', 'En el agua y en la ribera')];
      return e.rec.kind === 'tree' || e.rec.kind === 'driftwood' ? [0, p('Trees and wood', 'Árboles y madera')] : e.rec.kind === 'rock' ? [2, p('Stones and ore', 'Piedras y mineral')] : [1, p('Bushes, plants and what lies on the ground', 'Arbustos, plantas y lo que hay en el suelo')];
    case 'core:fauna':
      return entries('core:livestock').some((x) => x.rec.species === e.rec.id) ? [2, p('They can be kept', 'Se pueden criar')] : e.rec.behaviour === 'prey' && !e.rec.charge_mm ? [0, p('They run away', 'Huyen')] : [1, p('They attack', 'Atacan')];
    default:
      return [0, ''];
  }
}
export interface Group {
  text: string;
  list: Entry[];
}
/** The shelf in its groups, each one by name. What is a secret closes the shelf, all together. */
export function groups(l: Lang, shelf: ShelfId): Group[] {
  const by = new Map<string, { order: number; list: Entry[] }>();
  for (const e of SHELVES[shelf].kinds.flatMap((k) => entries(k))) {
    const [order, text] = secret(e) ? [100, pick(l, 'For you to discover', 'Para que lo descubras')] : groupOf(l, e);
    const g = by.get(text) ?? { order, list: [] };
    g.list.push(e);
    by.set(text, g);
  }
  return [...by].toSorted((a, b) => a[1].order - b[1].order).map(([text, g]) => ({ text, list: g.list.toSorted((a, b) => title(l, a).localeCompare(title(l, b), l)) }));
}
