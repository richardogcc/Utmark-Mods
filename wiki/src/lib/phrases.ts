// How a link between two records reads from the side of the one that is named.
import type { Both, Entry } from './data.ts';
import { type Link, linksTo } from './relations.ts';

export type Way = 'get' | 'use' | 'other';
interface Phrase extends Both {
  way: Way;
}
const p = (way: Way, en: string, es: string): Phrase => ({ way, en, es });
// The first rule that fits wins: the kind that names, and how the path begins.
const rules: readonly (readonly [kind: string, path: string, phrase: Phrase])[] = [
  ['recipe', 'outputs', p('get', 'Craft it', 'Fabricándolo')],
  ['dish', 'outputs', p('get', 'Cook it', 'Cocinándolo')],
  ['producer', 'outputs', p('get', 'Produce it', 'Produciéndolo')],
  ['flora', 'yields', p('get', 'Gather it from', 'Recogiéndolo de')],
  ['flora', 'gather_', p('get', 'Sometimes while gathering', 'A veces, al recoger')],
  ['flora', 'reap_item', p('get', 'With the right tool in the bag, while gathering', 'Con la herramienta adecuada en la bolsa, al recoger')],
  ['flora', 'strike_bonus', p('get', 'Sometimes when it breaks', 'A veces, al romperse')],
  ['fauna', 'yields', p('get', 'Butcher it from', 'Despiezando')],
  ['fauna', 'season_yields', p('get', 'Butcher it from, in one season', 'Despiezando, en una estación')],
  ['fish', 'item', p('get', 'Catch it', 'Pescándolo')],
  ['fish', 'cut', p('get', 'Cut it from', 'Cortándolo de')],
  ['livestock', 'product', p('get', 'Keep and feed', 'Criando y alimentando')],
  ['livestock', 'litter', p('get', 'Raked up while tending', 'Rastrillado al cuidar de')],
  ['livestock', 'milk', p('get', 'Milk', 'Ordeñando')],
  ['item', 'spoils_to', p('get', 'What is left when this goes bad', 'Lo que queda cuando se estropea')],
  ['item', 'salvage_returns', p('get', 'Take apart', 'Deshaciendo')],
  ['profession', 'goods', p('get', 'Trade with', 'En un trueque con')],
  ['ware', 'item', p('get', 'In the trade of the settlements', 'En el comercio de los poblados')],
  ['errand', 'reward', p('get', 'As thanks for an errand', 'Como pago de un recado')],
  ['promise', 'ends[].reward', p('get', 'As thanks for a promise', 'Como pago de una promesa')],
  ['achievement', 'reward', p('get', 'As a reward', 'Como recompensa')],
  ['region', 'find_item', p('get', 'Only in the ground of', 'Solo en el suelo de')],
  ['region', 'craft_item', p('get', 'Made and sold in', 'Se hace y se vende en')],
  ['region', 'camp_leaves', p('get', 'Left in camps of', 'Abandonado en campamentos de')],

  ['recipe', 'inputs', p('use', 'Ingredient of recipes', 'Ingrediente de recetas')],
  ['dish', 'inputs', p('use', 'Ingredient of dishes', 'Ingrediente de platos')],
  ['producer', 'inputs', p('use', 'Raw material of', 'Materia prima de')],
  ['piece', 'cost', p('use', 'Build with it', 'Para construir')],
  ['livestock', 'browse', p('use', 'Wild fruit eaten by', 'Frutos silvestres que come')],
  ['livestock', 'feed', p('use', 'Feeds', 'Alimenta a')],
  ['bow', 'arrow', p('use', 'Arrow of', 'Flecha de')],
  ['bow', 'other_arrows', p('use', 'Arrow of', 'Flecha de')],
  ['errand', 'wanted', p('use', 'Asked for in errands', 'Lo piden en recados')],
  ['promise', 'ends[].wanted', p('use', 'Asked for in promises', 'Lo piden en promesas')],
  ['region', 'prized', p('use', 'Well paid in', 'Se paga bien en')],
  ['achievement', 'condition', p('use', 'Counts for achievements', 'Cuenta para logros')],
  ['gesture', 'prop', p('use', 'Held in a gesture', 'Se sostiene en un gesto')],
  ['producer', 'piece', p('use', 'Makes', 'Produce')],
  ['producer', 'chance', p('other', 'Taken by', 'Cae en')],
  ['producer', 'offering_at', p('use', 'Offerings of the day', 'Ofrendas de esos días')],

  ['tool', 'item', p('use', 'As a tool', 'Como herramienta')],
  ['weapon', 'item', p('use', 'As a weapon', 'Como arma')],
  ['bow', 'item', p('use', 'As a bow', 'Como arco')],
  ['food', 'item', p('use', 'As food', 'Como alimento')],
  ['wearable', 'item', p('use', 'As clothing', 'Como prenda')],
  ['vessel', 'item', p('use', 'As a vessel', 'Como recipiente')],
  ['rod', 'item', p('use', 'As a fishing rod', 'Como caña')],
  ['bait', 'item', p('use', 'As bait', 'Como cebo')],
  ['food', 'effect', p('get', 'Eat', 'Comiendo')],
  ['water', 'effect', p('get', 'Drink', 'Bebiendo')],
  ['fauna', 'bite_effect', p('get', 'Bitten by', 'Por la mordedura de')],
  ['fauna', 'young', p('other', 'Young of', 'Cría de')],
  ['livestock', 'species', p('use', 'Kept as livestock', 'Se cría como ganado')],
  ['livestock', 'wild', p('use', 'Tamed as', 'Domesticado como')],
  ['livestock', 'young', p('other', 'Young of the livestock', 'Cría del ganado')],
  ['region', 'beasts', p('other', 'Lives in', 'Vive en')],
  ['region', 'find_from', p('other', 'Special find in', 'Hallazgo especial en')],
  ['region', 'camp_piece', p('other', 'Found in camps of', 'Aparece en campamentos de')],
  ['region', 'craft_piece', p('other', 'Workshop of', 'Taller de')],
  ['bait', 'favours', p('other', 'Drawn by the bait', 'Lo atrae el cebo')],
  ['piece', 'category', p('other', 'Pieces in it', 'Piezas que contiene')],
  ['profession', 'hand', p('other', 'In the hand of', 'En la mano de')],
  ['promise', 'who', p('other', 'Asks for promises', 'Pide promesas')],
  ['promise', 'after', p('other', 'Comes before', 'Va antes de')],
  ['achievement', 'after', p('other', 'Leads to', 'Lleva a')],
  ['achievement', 'closes', p('other', 'Closed by', 'Lo cierra')],
  ['errand', 'not_in', p('other', 'Not asked then', 'Entonces no se pide')],
  ['producer', 'season_pct', p('other', 'Changes the pace of', 'Cambia el ritmo de')],
  ['fish', 'season_pct', p('other', 'Changes the bite of', 'Cambia la picada de')],
  ['flora', 'season_times', p('other', 'Changes what is gathered from', 'Cambia lo que se recoge de')],
  ['flora', 'stands_in', p('other', 'Seen then', 'Se ve entonces')],
  ['fauna', 'season_yields', p('other', 'Changes what is taken from', 'Cambia lo que se saca de')],
  ['flora', 'colony_near', p('other', 'Nearby or attached colonies', 'Colonias que crecen cerca o sobre este soporte')],
  ['marine_species', 'adult_body', p('other', 'Adult swimming profile of', 'Perfil de nado adulto de')],
  ['marine_species', 'male_body', p('other', 'Male swimming profile of', 'Perfil de nado de los machos de')],
  ['marine_species', 'juvenile_body', p('other', 'Juvenile swimming profile of', 'Perfil de nado de los juveniles de')],
  ['marine_species', 'calf_body', p('other', 'Calf swimming profile of', 'Perfil de nado de las crías de')],
  ['marine_species', 'solitary_body', p('other', 'Solitary adult profile of', 'Perfil de adulto solitario de')],
  ['marine_habitat', 'display_season', p('other', 'Display season in', 'Estación de actividad en')],
  ['marine_habitat', 'school_prey', p('other', 'Prey in', 'Presa en')],
  ['marine_species', 'habitat', p('other', 'Habitat of', 'Hábitat de')],
  ['flora', 'look', p('other', 'Drawn like this', 'Se dibuja así')],
  ['plant_look', 'flower_in', p('other', 'In flower then', 'En flor entonces')],
  ['plant_look', 'unripe_in', p('other', 'With green fruit then', 'Con fruto verde entonces')],
  ['plant_look', 'fruit_in', p('other', 'With ripe fruit then', 'Con fruto maduro entonces')],
  ['plant_look', 'autumn_in', p('other', 'In autumn colour then', 'Con color de otoño entonces')],
  ['plant_look', 'winter_in', p('other', 'In its winter state then', 'En su estado de invierno entonces')],
];
/** Links that say nothing to a reader: the picture that stands for something. */
const SILENT = new Set(['achievement icon', 'piece catalogue_icon']);

export interface Mention extends Phrase {
  links: Link[];
}
export function mentions(e: Entry): Mention[] {
  const out = new Map<string, Mention>();
  for (const l of linksTo(e)) {
    const kind = l.from.kind.slice(5);
    if (SILENT.has(`${kind} ${l.path}`)) continue;
    const fits = rules.filter((r) => r[0] === kind && l.path.startsWith(r[1]));
    // A season is named beside what is taken in it: it has words of its own.
    const rule = e.kind === 'core:season' ? fits.at(-1) : fits[0];
    if (!rule) throw new Error(`no words for ${kind} ${l.path}`);
    const key = rule[2].en;
    const m = out.get(key) ?? { ...rule[2], links: [] };
    if (!m.links.some((x) => x.from === l.from)) m.links.push(l);
    out.set(key, m);
  }
  return [...out.values()].sort((a, b) => rank(a) - rank(b));
}
const order = rules.map((r) => r[2].en);
const rank = (m: Mention): number => order.indexOf(m.en);
