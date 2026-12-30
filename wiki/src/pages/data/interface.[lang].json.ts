// What the playground of the interface reads in the browser: the parts, the values, the names the game's own editor
// gives them, the schemas, and the themes and wheels of the published mods to start from.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Lang, LANGS } from '../../lib/data.ts';
import { bindingText, bindingUnit, partName, partText, ui } from '../../lib/interface.ts';
import type { Lab } from '../../lib/playground/lab.ts';

export const getStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));
const mods = join(process.cwd(), '../mods');
/** The files of that name the published mods carry, by the mod. */
function published(name: string): Record<string, object> {
  const out: Record<string, object> = {};
  for (const mod of existsSync(mods) ? readdirSync(mods).toSorted() : []) {
    const file = join(mods, mod, 'ui', name);
    if (existsSync(file)) out[mod] = JSON.parse(readFileSync(file, 'utf8')) as object;
  }
  return out;
}
const words = (l: Lang, shelf: Record<string, Record<Lang, string>>): Record<string, string> => Object.fromEntries(Object.entries(shelf).map(([k, v]) => [k, v[l]]));
export const GET = ({ params }: { params: { lang: Lang } }): Response => {
  const l = params.lang;
  const lab: Lab = {
    parts: ui.components.map((p) => ({ ...p, name: partName(l, p), text: partText(l, p) })),
    values: ui.bindings.map((b) => ({ name: b.name, type: b.type, text: bindingText(l, b), unit: bindingUnit(l, b) })),
    names: { fields: words(l, ui.names.fields), anchors: words(l, ui.names.anchors), types: words(l, ui.names.types), labels: words(l, ui.names.labels), icons: words(l, ui.names.icons), materials: words(l, ui.names.materials), fonts: words(l, ui.names.fonts) },
    wheels: ui.wheels.map((w) => ({ id: w.id, name: w[l], from: w.from })),
    schemas: { theme: ui.schemas.theme, wheels: ui.schemas.wheels },
    themes: published('theme.json'),
    wheelFiles: published('wheels.json'),
  };
  return new Response(JSON.stringify(lab), { headers: { 'content-type': 'application/json' } });
};
