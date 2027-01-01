import { botanicalBytes, type BotanicalFile, openPlants } from '../../lib/check/plant-file.ts';
import { JsonError } from '../../lib/check/json.ts';
import type { Rules } from '../../lib/check/types.ts';
import { lang, must, say } from './kit.ts';

export function plantFiles(rules: Rules, select: (doc?: BotanicalFile, index?: number) => void) {
  const panel = must('[data-plant-file]');
  const input = must<HTMLInputElement>('input', panel);
  const records = must<HTMLSelectElement>('select', panel);
  const result = must('[role=status]', panel);
  const finish = must('button', panel);
  const open = must<HTMLElement>('[data-local-rows]', panel);
  let current: BotanicalFile | undefined;

  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    input.disabled = true;
    input.value = '';
    try {
      if (file.size > botanicalBytes) throw new Error(say('Choose a file up to 64 KiB.', 'Elige un archivo de hasta 64 KiB.'));
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      current = openPlants(text, file.name, rules, lang);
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
