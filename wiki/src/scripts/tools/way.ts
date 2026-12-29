// The first days, part by part: a button at each heading to tick what is done, and how many are.
import { el, link, say } from './kit.ts';
import { dressButtons, keep, kept, listsPage } from './lists.ts';

dressButtons();
for (const box of document.querySelectorAll<HTMLElement>('[data-way]')) {
  const way = box.dataset.way ?? '';
  const heads = [...box.querySelectorAll<HTMLElement>('h2[id]')];
  // By their order, so that a tick is the same part in the other language.
  const part = (h: HTMLElement): string => String(heads.indexOf(h) + 1);
  const said = el('p', 'soft');
  said.setAttribute('role', 'status');
  const tell = (): void => {
    const done = kept().progress[way] ?? [];
    const n = heads.filter((h) => done.includes(part(h))).length;
    said.replaceChildren(say(`You have done ${n} of ${heads.length} parts. `, `Llevas ${n} de ${heads.length} partes. `), link(listsPage(), '', say('See my progress', 'Ver mi progreso')));
  };
  for (const h of heads) {
    const i = el('input');
    i.type = 'checkbox';
    i.checked = (kept().progress[way] ?? []).includes(part(h));
    i.setAttribute('aria-label', say(`Done: ${h.textContent}`, `Hecho: ${h.textContent}`));
    i.addEventListener('change', () => {
      const ok = keep((k) => {
        const rest = (k.progress[way] ?? []).filter((x) => x !== part(h));
        k.progress[way] = i.checked ? [...rest, part(h)] : rest;
      });
      if (ok) tell();
      else said.textContent = say('This browser does not let the page keep anything.', 'Este navegador no deja que la página guarde nada.');
    });
    h.after(el('label', 'part-tick', i, say('Done', 'Hecho')));
  }
  box.append(said);
  tell();
}
