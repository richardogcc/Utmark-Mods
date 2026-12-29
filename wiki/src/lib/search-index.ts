// The index of the search: small enough to be fetched once, when somebody searches for the first time.
import { type Entry, type Json, type Lang, allEntries, engine, eventText, fieldDoc, isTable, kindOf, kinds, lua, name, picture, read, short, spoiler, structures, withId } from './data.ts';
import { notes } from './luaapi.ts';
import { PAGES } from './nav.ts';
import type { Found, Index } from './rank.ts';
import { entryUrl, eventUrl, functionUrl, kindUrl, permissionUrl, structureUrl } from './routes.ts';
import { summary } from './summary.ts';
import { other, pick } from './ui.ts';
import { shelf, slugOf } from './written.ts';

const bare = (url: string): string => url.replace(/^\/(en|es)\//, '');
const cut = (s: string, n = 96): string => {
  const first = s.split(/(?<=[.!?]) /)[0] ?? s;
  return first.length > n ? `${first.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : first;
};

/** Every id that a record names, told by its name: so that an ingredient finds its recipes. */
function mentioned(l: Lang, e: Entry): string[] {
  const out = new Set<string>();
  const walk = (v: Json): void => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (isTable(v)) Object.values(v).forEach(walk);
    else if (typeof v === 'string' && v.includes(':') && v !== e.rec.id) for (const x of withId(v).slice(0, 1)) if (!spoiler(x)) out.add(name(l, x));
  };
  Object.values(e.rec).forEach(walk);
  return [...out].slice(0, 8);
}

const GAIN: Record<string, number> = { 'core:item': 8, 'core:recipe': 6, 'core:piece': 5, 'core:tool': 4, 'core:fauna': 3, 'core:flora': 3, 'core:achievement': -12, 'core:ware': -4 };

export async function makeIndex(l: Lang): Promise<Index> {
  const groups: string[] = [];
  const bias: number[] = [];
  const group = (title: string, gain = 0): number => {
    const at = groups.indexOf(title);
    if (at >= 0) return at;
    bias.push(gain);
    return groups.push(title) - 1;
  };
  const entries: Found[] = [];
  const add = (e: Found): void => void entries.push(Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined && v !== '')) as unknown as Found);

  const guides = [
    ['mechanics', pick(l, 'Mechanics', 'Mecánicas')],
    ['tutorials', pick(l, 'Tutorials', 'Tutoriales')],
    ['mods', pick(l, 'Mods explained', 'Mods explicados')],
  ] as const;
  for (const [folder, title] of guides) {
    const twins = await shelf(other(l), folder);
    for (const e of await shelf(l, folder)) {
      const twin = twins.find((x) => slugOf(x.id) === slugOf(e.id));
      add({ t: e.data.title, u: `${folder}/${slugOf(e.id)}/`, g: group(title, 6), w: `${twin?.data.title ?? ''} ${slugOf(e.id)}`, n: cut(e.data.text) });
    }
  }
  for (const list of Object.values(PAGES)) for (const [path, en, es] of list) add({ t: pick(l, en, es), u: `${path}/`, g: group(pick(l, 'Pages', 'Páginas'), 2), w: `${pick(l, es, en)} ${path}` });

  for (const k of kinds) add({ t: kindOf(k.id)[l].many, u: bare(kindUrl(l, k.id)), i: k.id, g: group(pick(l, 'Types of record', 'Tipos de registro'), 3), w: `${kindOf(k.id)[other(l)].many} ${kindOf(k.id)[l].one}`, n: cut(kindOf(k.id)[l].intro) });
  for (const e of allEntries()) {
    const g = group(kindOf(e.kind)[l].many, GAIN[e.kind] ?? 0);
    if (spoiler(e)) {
      // Only who already knows its id is taken to it.
      add({ t: e.rec.id, u: bare(entryUrl(l, e)), i: e.rec.id, g: group(pick(l, 'Hidden achievements', 'Logros ocultos'), -40) });
      continue;
    }
    const tags = Array.isArray(e.rec.tags) ? e.rec.tags.join(' ') : '';
    const w = [name(other(l), e), tags, e.rec.category, e.rec.station, ...mentioned(l, e)].filter((x) => typeof x === 'string').join(' ');
    add({ t: name(l, e), u: bare(entryUrl(l, e)), i: e.rec.id, g, w, n: cut(summary(l, e)), p: picture(e)?.replace('/media/', '') });
  }
  for (const f of lua.functions)
    add({ t: f.name, u: bare(functionUrl(l, f.name)), i: `utmark.${f.name}`, g: group(pick(l, 'Functions', 'Funciones')), w: `${f.name.split('.')[0]} ${f.permission} ${cut(notes[f.name]?.[other(l)].lead ?? '', 70)}`, n: cut(notes[f.name]?.[l].lead ?? f[l]) });
  for (const e of engine.events)
    add({ t: e.name, u: bare(eventUrl(l, e.name)), i: e.name, g: group(pick(l, 'Events', 'Eventos')), w: `${eventText[e.name]?.group ?? ''} ${cut(eventText[e.name]?.[other(l)] ?? '', 70)}`, n: cut(eventText[e.name]?.[l] ?? '') });
  for (const p of lua.permissions) add({ t: p.id, u: bare(permissionUrl(l, p.id)), i: p.id, g: group(pick(l, 'Permissions', 'Permisos')), n: cut(p[l]) });
  for (const s of structures) add({ t: s[l].name, u: bare(structureUrl(l, s.id)), i: s.id, g: group(pick(l, 'Structures', 'Estructuras')), w: `${s[other(l)].name} ${s.fields.map((f) => f.name).join(' ')}`, n: cut(s[l].text) });

  // A field that many kinds share is told once for each, because it does not mean the same in all.
  for (const k of kinds)
    for (const f of k.fields)
      if (!['id', 'name', 'description', 'desc'].includes(f.name))
        add({ t: `${f.name} · ${kindOf(k.id)[l].one}`, u: `${bare(kindUrl(l, k.id))}#field-${f.name}`, i: `${short(k.id)}.${f.name}`, g: group(pick(l, 'Fields', 'Campos'), -14), n: cut(fieldDoc(l, k.id, f), 80) });
  const tags = new Map<string, number>();
  for (const e of engine.records['core:item'] ?? []) for (const x of Array.isArray(e.tags) ? e.tags : []) if (typeof x === 'string') tags.set(x, (tags.get(x) ?? 0) + 1);
  for (const [x, n] of tags) add({ t: x, u: `reference/items/?q=${encodeURIComponent(x)}`, i: x, g: group(pick(l, 'Tags', 'Etiquetas'), -70), n: pick(l, `${n} items carry it`, `La llevan ${n} objetos`) });
  return { groups, bias, alias: read<string[][]>('editorial/aliases.json'), entries };
}
