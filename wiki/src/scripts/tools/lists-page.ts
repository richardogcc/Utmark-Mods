// The page of the reader's lists: to tick, to count what is gathered, to take away and to carry in a file.
import { type Kept, type List, type Lists, type Mark, type Marks, clean, empty, merge } from '../../lib/players/kept.ts';
import { button, el, link, must, num, save, say } from './kit.ts';
import { forget, keep, kept } from './lists.ts';

const root = must('[data-lists]');
const out = must('[data-out]', root);
const status = must('[data-status]', root);
const NAMES: Record<Marks | Lists, string> = {
  todo: say('To do', 'Pendiente'),
  materials: say('Materials that I am gathering', 'Materiales que estoy reuniendo'),
  builds: say('Buildings that I am planning', 'Construcciones que planeo'),
  recipes: say('Recipes', 'Recetas'),
  saved: say('Saved', 'Guardado'),
  guides: say('Guides', 'Guías'),
};
let undo: Kept | undefined;

/** Changes the book, draws it again and leaves the focus where it was. */
function change(act: (k: Kept) => void, focus?: string): void {
  if (!keep(act)) status.textContent = say('This browser does not let the page keep anything.', 'Este navegador no deja que la página guarde nada.');
  draw();
  if (focus) out.querySelector<HTMLElement>(`[data-key="${CSS.escape(focus)}"]`)?.focus();
}
function away(where: Marks | Lists, m: Mark): HTMLElement {
  const b = button('×', () => {
    change((k) => {
      const i = k[where].findIndex((x) => x.id === m.id);
      if (i >= 0) k[where].splice(i, 1);
    });
    status.textContent = say(`Taken away: ${m.n}`, `Quitado: ${m.n}`);
  }, 'away');
  b.setAttribute('aria-label', say(`Take away ${m.n}`, `Quitar ${m.n}`));
  return b;
}
function tick(where: Marks | Lists, m: Mark): HTMLElement {
  const i = el('input');
  i.type = 'checkbox';
  i.checked = !!m.done;
  i.dataset.key = `${where} ${m.id}`;
  i.setAttribute('aria-label', say(`Done: ${m.n}`, `Hecho: ${m.n}`));
  i.addEventListener('change', () =>
    change((k) => {
      const x = k[where].find((y) => y.id === m.id);
      if (!x) return;
      if (i.checked) x.done = true;
      else delete x.done;
    }, i.dataset.key),
  );
  return i;
}
const marks = (where: Marks, list: Mark[]): HTMLElement =>
  el('ul', 'mine', ...list.map((m) => el('li', m.done ? 'done' : '', where === 'todo' && tick(where, m), link(m.u, '', m.n), away(where, m))));

function plan(where: Lists, l: List): HTMLElement {
  const lack = l.list.filter((x) => (x.h ?? 0) < x.c).length;
  const rows = l.list.map((x) => {
    const i = el('input', 'field num');
    i.type = 'number';
    i.min = '0';
    i.max = '9999999';
    i.inputMode = 'numeric';
    i.placeholder = '0';
    if (x.h) i.value = String(x.h);
    i.dataset.key = `${l.id} ${x.id}`;
    i.setAttribute('aria-label', say(`Gathered: ${x.n}`, `Reunido: ${x.n}`));
    i.addEventListener('change', () =>
      change((k) => {
        const y = k[where].find((z) => z.id === l.id)?.list.find((z) => z.id === x.id);
        if (!y) return;
        const n = Math.min(9_999_999, Math.max(0, Math.floor(Number(i.value) || 0)));
        if (n) y.h = n;
        else delete y.h;
      }, i.dataset.key),
    );
    return el('li', (x.h ?? 0) >= x.c ? 'done' : '', el('span', 'name', x.n), i, el('span', 'num', `/ ${num(x.c)}`));
  });
  return el(
    'section',
    'plan',
    el('h3', '', tick(where, l), link(l.u, '', l.n), away(where, l)),
    el('p', 'soft small', l.done ? say('Done', 'Hecho') : lack ? say(`${lack} of ${l.list.length} things still missing`, `Faltan ${lack} de ${l.list.length} cosas`) : say('You have everything', 'Lo tienes todo')),
    el('ul', 'gather', ...rows),
  );
}
function draw(): void {
  const k = kept();
  const parts: HTMLElement[] = [];
  for (const where of Object.keys(NAMES) as (Marks | Lists)[]) {
    const list = k[where];
    if (!list.length) continue;
    parts.push(el('section', '', el('h2', '', NAMES[where]), ...(where === 'materials' || where === 'builds' ? k[where].map((l) => plan(where, l)) : [marks(where, list)])));
  }
  out.replaceChildren(...parts);
  must('[data-empty]', root).hidden = parts.length > 0;
  for (const li of root.querySelectorAll<HTMLElement>('[data-way]')) {
    const all = (li.dataset.parts ?? '').split(' ');
    const n = (k.progress[li.dataset.way ?? ''] ?? []).filter((x) => all.includes(x)).length;
    must<HTMLProgressElement>('progress', li).value = n;
    must('[data-said]', li).textContent = `${n} / ${all.length}`;
  }
}

must('[data-save]', root).addEventListener('click', () => save('utmark-lists.json', `${JSON.stringify(kept(), null, 2)}\n`));
const file = must<HTMLInputElement>('[data-open]', root);
file.addEventListener('change', async () => {
  const f = file.files?.[0];
  file.value = '';
  if (!f) return;
  let read: Kept | undefined;
  try {
    read = f.size > 4_000_000 ? undefined : clean(JSON.parse(await f.text()));
  } catch {
    read = undefined;
  }
  if (!read) {
    status.textContent = say('That is not a file of these lists. Nothing has changed.', 'Ese archivo no es de estas listas. No ha cambiado nada.');
    return;
  }
  const add = read;
  change((k) => Object.assign(k, merge(k, add)));
  status.textContent = say(`Added what was in ${f.name}.`, `Se ha sumado lo que había en ${f.name}.`);
});
must('[data-forget]', root).addEventListener('click', () => {
  undo = kept();
  forget();
  draw();
  const back = undo;
  status.replaceChildren(
    say('Everything is deleted from this browser. ', 'Se ha borrado todo de este navegador. '),
    button(say('Undo', 'Deshacer'), () => {
      change((k) => Object.assign(k, empty(), back));
      status.textContent = say('Everything is back.', 'Todo vuelve a estar como estaba.');
    }, 'link'),
  );
});
root.hidden = false;
addEventListener('storage', draw);
draw();
