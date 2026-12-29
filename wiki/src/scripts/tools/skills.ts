// The skills at the level that the reader says. The levels are kept with the rest of their book.
import { must, num, say } from './kit.ts';
import { keep, kept } from './lists.ts';

const root = must('[data-skills]');
const curve = JSON.parse(root.dataset.curve ?? '[]') as number[];
const last = curve.length - 1;
const levels = kept().levels;
for (const panel of root.querySelectorAll<HTMLElement>('[data-panel]')) {
  const id = panel.dataset.panel ?? '';
  const input = must<HTMLInputElement>('input[type=range]', panel);
  const out = must('output', panel);
  const points = must('[data-points]', panel);
  const table = must('table', panel);
  const gains = JSON.parse(table.dataset.gains ?? '[]') as string[][];
  const badge = root.querySelector<HTMLElement>(`a[data-pick="${id}"] [data-badge]`);
  must('[data-level]', panel).hidden = false;
  const show = (): void => {
    const n = Number(input.value);
    out.textContent = String(n);
    for (const x of table.querySelectorAll<HTMLElement>('[data-now], [data-next]')) x.hidden = x.dataset.next !== undefined && n === last;
    [...table.querySelectorAll('tbody tr')].forEach((tr, i) => {
      must('[data-now]', tr).textContent = n ? (gains[i]?.[n] ?? '') : say('nothing yet', 'nada todavía');
      must('[data-next]', tr).textContent = gains[i]?.[n + 1] ?? '';
    });
    const need = (curve[n + 1] ?? 0) - (curve[n] ?? 0);
    points.textContent =
      n === last
        ? say('It is mastered: there is nothing more to learn here.', 'La dominas: aquí no queda nada por aprender.')
        : say(`Level ${n + 1} takes ${num(need)} points more, and level ${last}, ${num((curve[last] ?? 0) - (curve[n] ?? 0))}.`, `El nivel ${n + 1} pide ${num(need)} puntos más, y el ${last}, ${num((curve[last] ?? 0) - (curve[n] ?? 0))}.`);
    for (const u of panel.querySelectorAll<HTMLElement>('[data-at]')) u.classList.toggle('had', Number(u.dataset.at) <= n);
    if (badge) {
      badge.hidden = n === 0;
      badge.textContent = String(n);
    }
  };
  input.value = String(levels[id] ?? 0);
  input.addEventListener('input', show);
  input.addEventListener('change', () =>
    keep((k) => {
      const n = Number(input.value);
      if (n) k.levels[id] = n;
      else delete k.levels[id];
    }),
  );
  show();
}
must('[data-kept]').hidden = false;
