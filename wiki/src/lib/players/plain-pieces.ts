// The pieces that only the chapters of the guide use, as plain text.
import { type Lang, description, entries, find, kindDecl, meta, name } from '../data.ts';
import { CAUSES } from './causes.ts';
import { seaPlates, sideBySide } from './side-by-side.ts';
import { bindings, keyName, keyOf, sayPlain, title } from './words.ts';

const row = (cells: string[]): string => `| ${cells.join(' | ')} |`;
const table = (heads: string[], rows: string[][]): string => ['', row(heads), row(heads.map(() => '---')), ...rows.map(row), ''].join('\n');

/** The text of a piece, or nothing if it is not one of the guide. */
export function guidePiece(l: Lang, tag: string, a: Record<string, string>): string | undefined {
  const es = l === 'es';
  switch (tag) {
    case 'SeaPlates':
      return table(es ? ['Especie', 'Longitud del adulto'] : ['Species', 'Adult length'], seaPlates(l).map((p) => [p.title, p.length]));
    case 'Compare': {
      const t = sideBySide(l, a.k ?? '', a.ids, a.f);
      return table([es ? 'Nombre' : 'Name', ...t.heads], t.rows.map((r) => [title(l, r.e), ...r.cells]));
    }
    case 'Things': {
      const kind = kindDecl(`core:${a.k ?? 'item'}`).id;
      return `\n${(a.ids ?? '').split(',').flatMap((x) => find(kind, `core:${x}`) ?? find(kind, `core:${a.k}.${x}`) ?? []).map((e) => `- ${title(l, e)}`).join('\n')}\n`;
    }
    case 'Deeds':
      return `\n${entries('core:achievement').filter((e) => e.rec.group === a.group && e.rec.hidden !== true).map((e) => `- ${name(l, e)}: ${(description(l, e) ?? '').replace(/\{key:([^}]*)\}/g, (_, k: string) => `[${keyOf(l, k)}]`)}`).join('\n')}\n`;
    case 'Keys':
      return table(es ? ['Tecla', 'Qué hace'] : ['Key', 'What it does'], bindings.filter((b) => b.group === a.group).map((b) => [keyName(l, b.key), b[l]]));
    case 'Cause':
      return `\n**${CAUSES[a.k as keyof typeof CAUSES][l]}**\n`;
    case 'Now':
      return String(meta[a.of as 'game' | 'launcher']);
    case 'Year':
      return `\n${entries('core:season').toSorted((x, y) => Number(x.rec.first_day) - Number(y.rec.first_day)).map((s) => `- ${name(l, s)} (${es ? 'desde el día' : 'from day'} ${s.rec.first_day}): ${sayPlain(l, `season.${String(s.rec.id).split('.').pop()}.guide`)}`).join('\n')}\n`;
    default:
      return undefined;
  }
}
