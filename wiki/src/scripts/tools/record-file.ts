import { recordBytes, type RecordFile, openRecords, resolveRecords } from '../../lib/check/record-file.ts';
import { JsonError } from '../../lib/check/json.ts';
import type { Rules } from '../../lib/check/types.ts';
import { lang, must, say } from './kit.ts';

export function recordFiles(rules: Rules, find: Parameters<typeof resolveRecords>[2], select: (doc?: RecordFile, index?: number) => void) {
  const panel = must('[data-record-file]');
  const input = must<HTMLInputElement>('input', panel);
  const records = must<HTMLSelectElement>('select', panel);
  const result = must('[role=status]', panel);
  const finish = must('button', panel);
  const open = must<HTMLElement>('[data-local-rows]', panel);
  let current: RecordFile | undefined;

  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    input.disabled = true;
    input.value = '';
    try {
      if (file.size > recordBytes) throw new Error(say('Choose a file up to 64 KiB.', 'Elige un archivo de hasta 64 KiB.'));
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      const doc = openRecords(text, file.name, rules, lang);
      await resolveRecords(doc, lang, find);
      current = doc;
    } catch (e) {
      input.disabled = false;
      const line = e instanceof JsonError ? say('Line ', 'Línea ') + e.line + ' · ' : '';
      result.textContent = line + (e instanceof Error && !(e instanceof TypeError) ? e.message :
        say('Cannot read this file as UTF-8.', 'No se puede leer este archivo como UTF-8.'));
      return;
    }
    records.replaceChildren(...current.rows.map((row, i) => new Option(row.kind.one + ' · ' + row.id, String(i))));
    result.textContent = current.file;
    open.hidden = false;
    select(current, 0);
  });
  records.addEventListener('change', () => select(current, records.selectedIndex));
  finish.addEventListener('click', () => {
    current = undefined;
    records.replaceChildren();
    open.hidden = true;
    input.disabled = false;
    result.textContent = '';
    select();
  });
  return records;
}
