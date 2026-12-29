// The reader's own lists, kept in this browser and nowhere else, and the buttons that write in them.
import { type Kept, type List, type Lists, type Mark, type Marks, clean, empty } from '../../lib/players/kept.ts';
import { button, el, link, say } from './kit.ts';

const KEY = 'utmark-guide';
export function kept(): Kept {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? 'null')) ?? empty();
  } catch {
    return empty();
  }
}
/** Changes the book. Says whether the browser could keep it. */
export function keep(change: (k: Kept) => void): boolean {
  const k = kept();
  change(k);
  try {
    localStorage.setItem(KEY, JSON.stringify(k));
    return true;
  } catch {
    return false;
  }
}
export const forget = (): void => localStorage.removeItem(KEY);
export const toggle = (where: Marks, m: Mark): boolean =>
  keep((k) => {
    const i = k[where].findIndex((x) => x.id === m.id);
    if (i >= 0) k[where].splice(i, 1);
    else k[where].push(m);
  });
const refused = (): string => say('This browser does not let the page keep anything', 'Este navegador no deja que la página guarde nada');
/** Where the page of the lists stands: the layout writes it, since the browser does not carry the table of addresses. */
export const listsPage = (): string => document.body.dataset.mine ?? '';

/** The button that writes a plan down, and the way to the lists beside it. */
export function keepPlan(where: Lists, make: () => List, label = where === 'builds' ? say('Save this building', 'Guardar esta construcción') : say('Save these materials', 'Guardar estos materiales')): HTMLElement {
  const note = el('span', 'soft small');
  note.setAttribute('role', 'status');
  const b = button(label, () => {
    const l = make();
    const ok = keep((k) => {
      // What was already gathered of the same plan is not forgotten.
      const old = k[where].find((x) => x.id === l.id);
      const had = new Map(old?.list.map((x) => [x.id, x.h]));
      const list = l.list.map((x) => ({ ...x, ...(had.get(x.id) && { h: had.get(x.id) as number }) }));
      k[where] = [...k[where].filter((x) => x.id !== l.id), { ...l, list }];
    });
    note.replaceChildren(ok ? say('Saved in ', 'Guardado en ') : refused(), ...(ok ? [link(listsPage(), '', say('My lists', 'Mis listas'))] : []));
  });
  return el('span', 'keep', b, ' ', note);
}
/** The buttons that a page already brings: `<button data-keep="saved" data-id data-name>`. */
export function dressButtons(): void {
  for (const b of document.querySelectorAll<HTMLButtonElement>('button[data-keep]')) {
    const where = b.dataset.keep as Marks;
    const id = b.dataset.id ?? '';
    const show = (): void => {
      const on = kept()[where].some((x) => x.id === id);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = (on ? b.dataset.on : b.dataset.off) ?? '';
    };
    b.hidden = false;
    b.addEventListener('click', () => {
      if (toggle(where, { id, n: b.dataset.name ?? id, u: location.pathname })) show();
      else b.textContent = refused();
    });
    show();
  }
}
