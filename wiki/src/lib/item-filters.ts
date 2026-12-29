// The questions a creator asks of the list of items that no single field answers.
import { isConsumable, isCraftable, isEquippable } from './book.ts';
import type { Entry, Lang } from './data.ts';
import { pick } from './ui.ts';

export interface Filter {
  name: string;
  label: string;
  values: [value: string, text: string][];
  of(e: Entry): string[];
}
const n = (e: Entry, f: string): number => (typeof e.rec[f] === 'number' ? (e.rec[f] as number) : 0);
const tags = (e: Entry): string[] => (Array.isArray(e.rec.tags) ? e.rec.tags.filter((x): x is string => typeof x === 'string') : []);

export function itemFilters(l: Lang, list: Entry[]): Filter[] {
  const traits: [string, string, (e: Entry) => boolean][] = [
    ['made', pick(l, 'Can be made', 'Se puede fabricar'), isCraftable],
    ['raw', pick(l, 'Nobody makes it', 'No se fabrica'), (e) => !isCraftable(e)],
    ['eaten', pick(l, 'Can be eaten or drunk', 'Se come o se bebe'), isConsumable],
    ['worn', pick(l, 'Held or worn', 'Se empuña o se lleva puesto'), isEquippable],
    ['wears', pick(l, 'Wears out', 'Se desgasta'), (e) => n(e, 'durability') > 0],
    ['stacks', pick(l, 'Piles up in a slot', 'Se apila en un hueco'), (e) => n(e, 'stack_max') > 1],
    ['single', pick(l, 'One to a slot', 'Uno por hueco'), (e) => n(e, 'stack_max') <= 1],
    ['spoils', pick(l, 'Spoils', 'Se estropea'), (e) => n(e, 'fresh_hours') > 0],
    ['apart', pick(l, 'Can be taken apart', 'Se puede deshacer'), (e) => Array.isArray(e.rec.salvage_returns)],
  ];
  const all = [...new Set(list.flatMap(tags))].map((x): [string, string] => [x, x]).toSorted((a, b) => a[1].localeCompare(b[1]));
  return [
    { name: 'is', label: pick(l, 'Trait', 'Rasgo'), values: traits.map(([v, t]) => [v, t]), of: (e) => traits.filter(([, , yes]) => yes(e)).map(([v]) => v) },
    {
      name: 'weighs',
      label: pick(l, 'Weight', 'Peso'),
      values: [
        ['light', pick(l, 'Up to 100 g', 'Hasta 100 g')],
        ['middle', pick(l, '100 g to 1 kg', 'De 100 g a 1 kg')],
        ['heavy', pick(l, 'Over 1 kg', 'Más de 1 kg')],
      ],
      of: (e) => [n(e, 'weight_g') <= 100 ? 'light' : n(e, 'weight_g') <= 1000 ? 'middle' : 'heavy'],
    },
    { name: 'tag', label: pick(l, 'Tag', 'Etiqueta'), values: all, of: tags },
  ];
}
