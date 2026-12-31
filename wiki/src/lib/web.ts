// The web of relations that the explorer draws: who names whom and with what words, small enough to be fetched once.
import { kindEvents, kindFunctions } from './context.ts';
import { type Both, type Entry, type Lang, allEntries, entries, kindOf, kinds, name, picture, spoiler } from './data.ts';
import { mentions } from './phrases.ts';
import { linksFrom } from './relations.ts';
import { entryUrl, eventUrl, functionUrl } from './routes.ts';

export interface Web {
  kinds: { n: string; functions: number[]; events: number[] }[];
  /** kind, id, name, page, picture. */
  nodes: [kind: number, id: string, name: string, url: string, picture: string | 0][];
  words: string[];
  /** from, to, how the one that is named tells it, how the one that names tells it, how many. */
  links: [from: number, to: number, into: number, out: number, count: number][];
  functions: [name: string, url: string][];
  events: [name: string, url: string][];
}
const OUT: Record<string, Both> = {
  inputs: { en: 'Goes in', es: 'Entra' },
  outputs: { en: 'Comes out', es: 'Sale' },
  cost: { en: 'It costs', es: 'Cuesta' },
  yields: { en: 'It gives', es: 'Da' },
  piece: { en: 'Made in', es: 'Se hace en' },
  item: { en: 'It is the item', es: 'Es el objeto' },
  effect: { en: 'It causes', es: 'Provoca' },
  bite_effect: { en: 'Its bite causes', es: 'Su mordisco provoca' },
  salvage_returns: { en: 'Taken apart, gives', es: 'Al deshacerlo, da' },
  spoils_to: { en: 'It spoils into', es: 'Se estropea y queda en' },
  category: { en: 'In the category', es: 'En la categoría' },
  season_pct: { en: 'Its pace changes in', es: 'Su ritmo cambia en' },
  reward: { en: 'It is paid with', es: 'Se paga con' },
  wanted: { en: 'It asks for', es: 'Pide' },
  adult_body: { en: 'Adult', es: 'Adulto' },
  male_body: { en: 'Male', es: 'Macho' },
  juvenile_body: { en: 'Juvenile', es: 'Juvenil' },
  solitary_body: { en: 'Solitary adult', es: 'Adulto solitario' },
  display_season: { en: 'Display season', es: 'Estación de actividad' },
  school_prey: { en: 'School prey', es: 'Presa del banco' },
  calf_body: { en: 'Calf', es: 'Cría' },
  habitat: { en: 'Habitat', es: 'Hábitat' },
  arrow: { en: 'It shoots', es: 'Dispara' },
};
const STATION: [Both, Both] = [
  { en: 'Crafted here', es: 'Se fabrica aquí' },
  { en: 'Made at', es: 'Se hace en' },
];

export function web(l: Lang): Web {
  const list = allEntries().filter((e) => !spoiler(e));
  const at = new Map<Entry, number>(list.map((e, i) => [e, i]));
  const words: string[] = [];
  const word = (s: string): number => (words.includes(s) ? words.indexOf(s) : words.push(s) - 1);
  const functions: Web['functions'] = [];
  const events: Web['events'] = [];
  const place = (to: [string, string][], n: string, url: string): number => {
    const i = to.findIndex(([x]) => x === n);
    return i < 0 ? to.push([n, url]) - 1 : i;
  };
  const links: Web['links'] = [];
  for (const e of list) {
    for (const m of mentions(e))
      for (const k of m.links) {
        const from = at.get(k.from);
        const to = at.get(e);
        if (from === undefined || to === undefined) continue;
        const paths = linksFrom(k.from).filter((x) => x.to === e);
        const top = (paths.find((x) => x.path === k.path)?.path ?? k.path).split(/[.[]/)[0] ?? '';
        links.push([from, to, word(m[l]), word(OUT[top]?.[l] ?? kindOf(e.kind)[l].many), k.count ?? 0]);
      }
    const station = e.kind === 'core:recipe' && e.rec.station !== 'none' ? e.rec.station : undefined;
    if (station)
      for (const p of entries('core:piece')) if (p.rec.station === station) links.push([at.get(e) as number, at.get(p) as number, word(STATION[0][l]), word(STATION[1][l]), 0]);
  }
  return {
    kinds: kinds.map((k) => ({
      n: kindOf(k.id)[l].one,
      functions: kindFunctions(k.id).map((f) => place(functions, f, functionUrl(l, f))),
      events: kindEvents(k.id).map((x) => place(events, x, eventUrl(l, x))),
    })),
    nodes: list.map((e) => [kinds.findIndex((k) => k.id === e.kind), e.rec.id, name(l, e), entryUrl(l, e), picture(e) ?? 0]),
    words,
    links,
    functions,
    events,
  };
}
