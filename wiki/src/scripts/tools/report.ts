// What the checker says, file by file, with the line it talks about.
import type { Report } from '../../lib/check/index.ts';
import type { Files, Problem } from '../../lib/check/types.ts';
import { el, lang, num, say } from './kit.ts';

const count = (n: number, one: string, many: string): string => `${num(n)} ${n === 1 ? one : many}`;
export function problemList(problems: Problem[], files?: Files): HTMLElement[] {
  const names = [...new Set(problems.map((p) => p.file))];
  return names.map((file) =>
    el(
      'section',
      'found',
      el('h3', '', el('code', '', file)),
      el(
        'ul',
        '',
        ...problems
          .filter((p) => p.file === file)
          .toSorted((a, b) => Number(b.level === 'no') - Number(a.level === 'no') || (a.line ?? 0) - (b.line ?? 0))
          .map((p) => {
            const source = p.line ? files?.get(file)?.split('\n')[p.line - 1]?.trim() : undefined;
            return el(
              'li',
              p.level,
              el('p', '', el('b', '', p.level === 'no' ? say('Wrong', 'Mal') : say('Look at it', 'Míralo')), p.line ? el('span', 'faint', ` · ${say('line', 'línea')} ${p.line}`) : false),
              el('p', '', p.text),
              source ? el('code', 'source', source.length > 160 ? `${source.slice(0, 160)}…` : source) : false,
            );
          }),
      ),
    ),
  );
}
export function told(r: Report, files: Files): HTMLElement[] {
  const wrong = r.problems.filter((p) => p.level === 'no').length;
  const look = r.problems.length - wrong;
  const what = [
    count(files.size, say('file', 'archivo'), say('files', 'archivos')),
    r.records ? count(r.records, say('record', 'registro'), say('records', 'registros')) : '',
    r.scripts ? count(r.scripts, 'script', 'scripts') : '',
    r.unread.length ? say(`${num(r.unread.length)} not read here (pictures, models, sounds or documents)`, `${num(r.unread.length)} que aquí no se leen (imágenes, modelos, sonidos o documentos)`) : '',
  ].filter(Boolean);
  const next = wrong
    ? say('The game would not load it as it is.', 'El juego no lo cargaría tal como está.')
    : say('It is well written, as far as this page can tell. That does not mean that it is ready to play.', 'Está bien escrito, hasta donde esta página puede saber. Eso no significa que esté listo para jugar.');
  const head = el(
    'div',
    'result',
    el('p', 'ref', wrong ? count(wrong, say('thing is wrong', 'cosa está mal'), say('things are wrong', 'cosas están mal')) : say('Nothing is wrong', 'No hay nada mal')),
    el('p', '', next, look ? ` ${count(look, say('thing deserves a look.', 'cosa merece una mirada.'), say('things deserve a look.', 'cosas merecen una mirada.'))}` : ''),
    el('p', 'faint small', `${what.join(' · ')}${lang === 'es' ? '. Comprobado en tu navegador: nada ha salido de él.' : '. Checked in your browser: nothing has left it.'}`),
  );
  return [head, ...problemList(r.problems, files)];
}
