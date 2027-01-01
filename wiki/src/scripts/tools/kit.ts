// What every tool needs: building elements, choosing a thing from a long list, saving a file.
export const lang: 'en' | 'es' = document.body.dataset.lang === 'es' ? 'es' : 'en';
export const say = (en: string, es: string): string => (lang === 'es' ? es : en);
export const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const nf = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', { maximumFractionDigits: 2 });
export const num = (n: number): string => nf.format(n);
export const weight = (g: number): string => (g >= 1000 ? `${num(g / 1000)} kg` : `${num(g)} g`);

type Child = Node | string | false | undefined;
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', ...children: Child[]): HTMLElementTagNameMap[K] {
  const x = document.createElement(tag);
  if (cls) x.className = cls;
  x.append(...children.filter((c): c is Node | string => !!c));
  return x;
}
export function link(href: string, cls = '', ...children: Child[]): HTMLAnchorElement {
  const a = el('a', cls, ...children);
  a.href = href;
  return a;
}
export function button(text: string, act: () => void, cls = 'button'): HTMLButtonElement {
  const b = el('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', act);
  return b;
}
export function image(src: string | undefined, size: number): HTMLElement {
  if (!src) {
    const s = el('span', 'blank');
    s.style.width = s.style.height = `${size}px`;
    return s;
  }
  const i = el('img');
  i.src = src;
  i.alt = '';
  i.width = i.height = size;
  i.loading = 'lazy';
  return i;
}
export const must = <T extends HTMLElement>(selector: string, at: ParentNode = document): T => {
  const x = at.querySelector<T>(selector);
  if (!x) throw new Error(`nothing is ${selector}`);
  return x;
};
/** The data of a tool. When it cannot be fetched the page says so where the answer would be. */
export async function load<T>(url: string, out: HTMLElement): Promise<T | undefined> {
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json()) as T;
  } catch {
    out.replaceChildren(el('p', 'note warn', say('The data could not be loaded. Check your connection and reload the page.', 'No se han podido cargar los datos. Comprueba la conexión y recarga la página.')));
    return undefined;
  }
}
export function save(name: string, data: Uint8Array | string, type = 'application/json'): void {
  const a = link(URL.createObjectURL(new Blob([data as BlobPart], { type })));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
/** Keeps what was chosen in the address, so that it can be sent to somebody. */
export function address(values: Record<string, string | undefined>): void {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(values)) if (v) p.set(k, v);
  history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
}

export interface Option {
  id: string;
  n: string;
  p?: string;
  /** What it is, told at its side. */
  k?: string;
}
let pickers = 0;
/** A field that filters a list while somebody types and answers to the arrows, Enter and Escape. */
export function picker(input: HTMLInputElement, options: Option[], pick: (o: Option) => void): { show(id: string): void; fill(options: Option[]): void } {
  const known = (list: Option[]) => list.map((o) => ({ o, name: plain(o.n), find: plain(`${o.n} ${o.id}`) }));
  let all = known(options);
  const list = el('ul', 'options');
  list.id = `options-${++pickers}`;
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  const box = el('div', 'picker');
  input.replaceWith(box);
  box.append(input, list);
  for (const [k, v] of Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': list.id, autocomplete: 'off' })) input.setAttribute(k, v);
  let shown: Option[] = [];
  let at = -1;
  let last = '';
  const open = (yes: boolean): void => {
    list.hidden = !yes;
    input.setAttribute('aria-expanded', String(yes));
    if (!yes) input.removeAttribute('aria-activedescendant');
  };
  const point = (i: number): void => {
    list.children[at]?.setAttribute('aria-selected', 'false');
    at = shown.length ? (i + shown.length) % shown.length : -1;
    const x = list.children[at];
    x?.setAttribute('aria-selected', 'true');
    x?.scrollIntoView({ block: 'nearest' });
    if (x) input.setAttribute('aria-activedescendant', x.id);
  };
  const take = (o: Option): void => {
    last = input.value = o.n;
    open(false);
    pick(o);
  };
  const fill = (text: string): void => {
    const words = plain(text).split(/\s+/).filter(Boolean);
    const first = plain(text);
    shown = all
      .filter((x) => words.every((w) => x.find.includes(w)))
      .toSorted((a, b) => Number(b.name.startsWith(first)) - Number(a.name.startsWith(first)))
      .slice(0, 80)
      .map((x) => x.o);
    list.replaceChildren(
      ...shown.map((o, i) => {
        const li = el('li', '', image(o.p, 28), el('span', '', el('b', '', o.n), o.k ? el('small', '', o.k) : undefined));
        li.id = `${list.id}-${i}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        li.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          take(o);
        });
        return li;
      }),
      ...(shown.length ? [] : [el('li', 'faint', say('Nothing is called that.', 'Nada se llama así.'))]),
    );
    at = -1;
    open(true);
    if (text) point(0);
  };
  input.addEventListener('focus', () => {
    input.select();
    fill('');
  });
  input.addEventListener('input', () => fill(input.value));
  input.addEventListener('blur', () => {
    open(false);
    input.value = last;
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (list.hidden) fill('');
      point(at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const o = shown[at];
      if (o && !list.hidden) take(o);
    } else if (e.key === 'Escape' && !list.hidden) {
      e.stopPropagation();
      open(false);
    }
  });
  return {
    show: (id) => {
      last = input.value = all.find((x) => x.o.id === id)?.o.n ?? '';
    },
    /** Another list to choose from. */
    fill: (list) => void (all = known(list)),
  };
}

// Trial settings never reach the record form or exported JSON.
export const previewRange = (controls: HTMLElement) => (label: string, low: number, high: number, start: number, unit: string, parent = controls, step = 1) => {
  const x = el('input');
  x.type = 'range';
  x.min = String(low);
  x.max = String(high);
  x.step = String(step);
  x.valueAsNumber = start;
  x.disabled = low === high;
  const value = el('b');
  const sync = () => {
    value.textContent = num(x.valueAsNumber) + unit;
    x.setAttribute('aria-valuetext', value.textContent);
  };
  sync();
  x.addEventListener('input', sync);
  parent.append(el('label', '', label, value, x));
  return () => x.valueAsNumber;
};
export function previewOnly(group: HTMLElement, update: () => void): void {
  group.addEventListener('input', e => { e.stopPropagation(); update(); });
  group.addEventListener('change', e => e.stopPropagation());
  update();
}
