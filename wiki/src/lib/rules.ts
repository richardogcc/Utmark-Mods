// What the tools of the browser are told about the game: the fields of every kind, the known ids and the functions.
import { type Rules } from './check/types.ts';
import { type Both, type Lang, engine, entries, eventText, fieldDoc, kindOf, kinds, lua, meta, name, picture, read } from './data.ts';
import { ui } from './interface.ts';
import { fileOf, kindUrl } from './routes.ts';

const categories = read<Record<string, Both>>('editorial/mod-categories.json');
export const rules = (l: Lang): Rules => ({
  game: meta.game,
  apis: engine.api_versions.map((v) => v.api),
  kinds: kinds.map((k) => ({
    id: k.id,
    one: kindOf(k.id)[l].one,
    many: kindOf(k.id)[l].many,
    class: k.class,
    url: kindUrl(l, k.id),
    file: fileOf(k.id),
    closed: k.closed,
    patch: k.levels.patch,
    fields: k.fields.map(({ presentation: _, ...f }) => ({ ...f, doc: fieldDoc(l, k.id, f) })),
  })),
  ids: Object.fromEntries(kinds.map((k) => [k.id, entries(k.id).map((e) => [e.rec.id, name(l, e), picture(e) ?? 0])])),
  functions: Object.fromEntries(lua.functions.map((f) => [f.name, [f.permission, f.side, f.since]])),
  events: Object.fromEntries(engine.events.map((e) => [e.name, [e.side, eventText[e.name]?.since ?? "", eventText[e.name]?.permission ?? ""]])),
  permissions: lua.permissions.map((p) => ({ id: p.id, text: p[l] })),
  categories: Object.entries(categories).map(([id, t]) => ({ id, text: t[l] })),
  ui: { theme: ui.schemas.theme, wheels: ui.schemas.wheels },
});
