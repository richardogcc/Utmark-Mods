// A field and its answers, for the dialog of every page and for the page of the search.
import { address } from '../lib/address.ts';
import { AUDIENCES, type Audience, type Found, type Hit, type Prepared, grouped, plain, prepare, search, typedWords } from '../lib/rank.ts';
import { choose, wish } from './spoilers.ts';

type Lang = 'en' | 'es';
const KEY = 'utmark-searches';
const say = {
  en: { none: 'Nothing found. Try another word, or fewer.', recent: 'Recent searches', clear: 'Forget them', text: 'In the text of the guides', failed: 'The index could not be loaded. Check your connection and try again.', more: (n: number) => `${n} more`, all: 'See every answer', loading: 'Opening the index…', answers: (n: number) => (n === 1 ? '1 answer' : `${n} answers`), scope: 'Search in', all_: 'Everything', players: 'Players', creators: 'Creators', for: { players: 'For players', creators: 'For creators' }, unsaid: 'Something to discover', closed: (n: number) => (n === 1 ? '1 answer is hidden by your spoiler setting. ' : `${n} answers are hidden by your spoiler setting. `), tell: 'Show them' },
  es: { none: 'Sin resultados. Prueba con otra palabra, o con menos.', recent: 'Búsquedas recientes', clear: 'Olvidarlas', text: 'En el texto de las guías', failed: 'No se ha podido cargar el índice. Comprueba la conexión y vuelve a intentarlo.', more: (n: number) => `${n} más`, all: 'Ver todas las respuestas', loading: 'Abriendo el índice…', answers: (n: number) => (n === 1 ? '1 respuesta' : `${n} respuestas`), scope: 'Buscar en', all_: 'Todo', players: 'Jugadores', creators: 'Creadores', for: { players: 'Para jugadores', creators: 'Para creadores' }, unsaid: 'Algo por descubrir', closed: (n: number) => (n === 1 ? 'Hay 1 respuesta oculta por tus ajustes de spoilers. ' : `Hay ${n} respuestas ocultas por tus ajustes de spoilers. `), tell: 'Mostrarlas' },
};
export type Scope = 'all' | Audience;
type Books = Record<Audience, Prepared>;
const cache = new Map<Lang, Promise<Books>>();
const load = (lang: Lang): Promise<Books> => {
  let p = cache.get(lang);
  if (!p) {
    p = fetch(`/search/${lang}.json`).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      const index = await r.json();
      return { players: prepare(index, 'players'), creators: prepare(index, 'creators') };
    });
    p.catch(() => cache.delete(lang));
    cache.set(lang, p);
  }
  return p;
};

interface Page {
  url: string;
  excerpt: string;
  meta: { title?: string };
}
interface Pagefind {
  options(o: object): Promise<void>;
  search(q: string): Promise<{ results: { data(): Promise<Page> }[] }>;
}
let deep: Promise<Pagefind> | undefined;
const texts = async (q: string): Promise<Page[]> => {
  const at = '/pagefind/pagefind.js';
  deep ??= import(/* @vite-ignore */ at) as Promise<Pagefind>;
  const found = await (await deep).search(q);
  return Promise.all(found.results.slice(0, 8).map((r) => r.data()));
};

const recent = (): string[] => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
};
const keep = (q: string): void => {
  const v = q.trim();
  if (v.length < 2) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([v, ...recent().filter((x) => x !== v)].slice(0, 6)));
  } catch {
    /* private windows may refuse */
  }
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const x = document.createElement(tag);
  if (cls) x.className = cls;
  if (text) x.textContent = text;
  return x;
};
/** Writes a text with the words that were typed marked in it. */
function marked(into: HTMLElement, text: string, words: string[]): void {
  const flat = [...text].map((c) => plain(c) || c).join('');
  let at = 0;
  while (at < text.length) {
    let first = -1;
    let long = 0;
    if (flat.length === text.length)
      for (const w of words) {
        let i = flat.indexOf(w, at);
        // A short word only counts where a word begins.
        while (i > 0 && w.length < 4 && /[\p{L}\p{N}]/u.test(flat[i - 1] ?? '')) i = flat.indexOf(w, i + 1);
        if (i >= 0 && (first < 0 || i < first || (i === first && w.length > long))) [first, long] = [i, w.length];
      }
    if (first < 0) break;
    into.append(text.slice(at, first), el('mark', '', text.slice(first, first + long)));
    at = first + long;
  }
  into.append(text.slice(at));
}

/** The audience of a page, by its address. */
const audienceOf = (url: string): Audience => (/^\/(en|es)\/(creators|creadores)\//.test(url) ? 'creators' : 'players');

export interface Setting {
  lang: Lang;
  /** The page of the search, with every answer, or the dialog, with the first ones. */
  wide: boolean;
  /** The area where it was opened: its answers come first. */
  own: Audience;
  scope?: Scope;
  scoped?: (s: Scope) => void;
}
export function finder(input: HTMLInputElement, out: HTMLElement, { lang, wide, own, scope = 'all', scoped }: Setting): { show(): void } {
  const s = say[lang];
  const status = el('p', 'hidden-text');
  status.setAttribute('role', 'status');
  out.before(status);
  const choice = el('fieldset', 'scope');
  choice.append(el('legend', 'hidden-text', s.scope));
  for (const [value, name] of [['all', s.all_], ['players', s.players], ['creators', s.creators]] as const) {
    const label = el('label');
    const i = el('input');
    i.type = 'radio';
    i.name = 'scope';
    i.value = value;
    i.checked = value === scope;
    i.addEventListener('change', () => {
      scope = value;
      scoped?.(value);
      void show();
    });
    label.append(i, el('span', '', name));
    choice.append(label);
  }
  status.before(choice);
  let options: HTMLElement[] = [];
  let at = -1;
  let turn = 0;
  const point = (i: number): void => {
    options[at]?.removeAttribute('data-on');
    options[at]?.setAttribute('aria-selected', 'false');
    at = options.length ? (i + options.length) % options.length : -1;
    const o = options[at];
    o?.setAttribute('data-on', '');
    o?.setAttribute('aria-selected', 'true');
    o?.scrollIntoView({ block: 'nearest' });
    if (o) input.setAttribute('aria-activedescendant', o.id);
    else input.removeAttribute('aria-activedescendant');
  };
  const line = (href: string, e: Pick<Found, 't' | 'i' | 'n' | 'p'>, words: string[]): HTMLElement => {
    const a = el('a', 'answer');
    a.href = href;
    a.setAttribute('role', 'option');
    a.setAttribute('aria-selected', 'false');
    a.id = `answer-${options.length}`;
    if (e.p && !e.p.startsWith('field/')) {
      const img = el('img');
      img.src = `/media/${e.p}`;
      img.width = img.height = 28;
      img.alt = '';
      a.append(img);
    } else a.append(el('span', 'blank'));
    const box = el('span');
    const title = el('b');
    marked(title, e.t, words);
    box.append(title);
    if (e.i && e.i !== e.t) {
      const id = el('code');
      marked(id, e.i, words);
      box.append(' ', id);
    }
    if (e.n) {
      const n = el('small');
      marked(n, e.n, words);
      box.append(n);
    }
    a.append(box);
    a.addEventListener('click', () => keep(input.value));
    options.push(a);
    return a;
  };
  const section = (title: string): HTMLElement => {
    const g = el('div', 'answers');
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', title);
    g.append(el('p', 'head', title));
    return g;
  };
  const rest = (): void => {
    options = [];
    point(-1);
    const list = recent();
    if (!list.length) return out.replaceChildren();
    const g = section(s.recent);
    for (const q of list) {
      const b = el('button', 'again', q);
      b.type = 'button';
      b.addEventListener('click', () => {
        input.value = q;
        input.focus();
        void show();
      });
      g.append(b);
    }
    const c = el('button', 'quiet', s.clear);
    c.type = 'button';
    c.addEventListener('click', () => {
      localStorage.removeItem(KEY);
      out.replaceChildren();
      input.focus();
    });
    g.append(c);
    out.replaceChildren(g);
  };
  /** What can be named now. The creators' area tells everything to whoever works in it. */
  const said = (a: Audience, hits: Hit[]): { hits: Hit[]; closed: number } => {
    const w = wish();
    if (w === 'all' || (a === 'creators' && own === 'creators')) return { hits, closed: 0 };
    if (w === 'none') return { hits: hits.filter((h) => !h.e.h), closed: hits.filter((h) => h.e.h).length };
    return { hits: hits.map((h) => (h.e.h ? { ...h, e: { u: h.e.u, g: h.e.g, t: s.unsaid, n: h.e.h } } : h)), closed: 0 };
  };
  const answers = (p: Prepared, hits: Hit[], most: number, words: string[]): HTMLElement[] => {
    const each = wide ? 12 : 4;
    return grouped(hits, each).slice(0, most).map(({ g, hits: list, more }) => {
      const box = section(p.index.groups[g] ?? '');
      box.append(...list.map((h) => line(`/${lang}/${h.e.u}`, h.e, words)));
      if (more && wide) {
        const b = el('button', 'quiet', s.more(more));
        b.type = 'button';
        b.addEventListener('click', () => b.replaceWith(...hits.filter((h) => h.e.g === g).slice(each).map((h) => line(`/${lang}/${h.e.u}`, h.e, words))));
        box.append(b);
      } else if (more) box.append(el('p', 'faint', s.more(more)));
      return box;
    });
  };
  const show = async (): Promise<void> => {
    const mine = ++turn;
    const q = input.value.trim();
    if (!q) return rest();
    let books: Books;
    try {
      if (!out.children.length) out.replaceChildren(el('p', 'faint', s.loading));
      books = await load(lang);
    } catch {
      if (mine === turn) out.replaceChildren(el('p', 'faint', s.failed));
      return;
    }
    if (mine !== turn) return;
    const words = typedWords(q);
    options = [];
    at = -1;
    let many = 0;
    let closed = 0;
    const seen = new Set<string>();
    const parts = new Map<Audience, HTMLElement>();
    for (const a of scope === 'all' ? AUDIENCES.toSorted((x, y) => Number(y === own) - Number(x === own)) : [scope]) {
      const found = said(a, search(books[a], q, wide ? 400 : 60));
      closed += found.closed;
      many += found.hits.length;
      for (const h of found.hits.slice(0, 40)) seen.add(`/${lang}/${h.e.u}`);
      const part = el('div', 'part');
      if (scope === 'all') part.append(el('p', 'who', s.for[a]));
      part.append(...answers(books[a], found.hits, wide ? 99 : scope !== 'all' ? 8 : a === own ? 5 : 4, words));
      part.hidden = !found.hits.length;
      parts.set(a, part);
    }
    const tail: HTMLElement[] = [];
    const note = closed ? el('p', 'faint', s.closed(closed)) : undefined;
    if (note) {
      const b = el('button', 'quiet', s.tell);
      b.type = 'button';
      b.addEventListener('click', () => {
        choose('all');
        input.focus();
      });
      note.append(b);
    }
    if (!wide && many > 6) {
      const a = el('a', 'every', s.all);
      a.href = `${address(lang, 'search')}?${new URLSearchParams({ q, in: scope, from: own })}`;
      a.addEventListener('click', () => keep(q));
      tail.push(a);
    }
    const none = el('p', 'faint', s.none);
    none.hidden = many + closed > 0;
    out.replaceChildren(...(note ? [note] : []), ...parts.values(), none, ...tail);
    status.textContent = [many ? s.answers(many) : s.none, closed ? s.closed(closed) : ''].join(' ');
    if (many && !wide) point(0);
    if (q.length < 3) return;
    try {
      const fresh = (await texts(q)).filter((x) => !seen.has(x.url));
      if (mine !== turn) return;
      for (const [a, part] of parts) {
        const pages = fresh.filter((x) => audienceOf(x.url) === a).slice(0, 5);
        if (!pages.length) continue;
        const box = section(s.text);
        for (const x of pages) {
          const text = new DOMParser().parseFromString(x.excerpt, 'text/html').body.textContent ?? '';
          box.append(line(x.url, { t: (x.meta.title ?? x.url).split(' · ')[0] ?? '', n: text }, words));
        }
        part.append(box);
        part.hidden = false;
        none.hidden = true;
        many += pages.length;
      }
      status.textContent = many ? s.answers(many) : s.none;
      // The arrows go down the page: the texts of the first part stand before the second.
      const on = options[at];
      options = [...out.querySelectorAll<HTMLElement>('.answer')];
      at = on ? options.indexOf(on) : -1;
    } catch {
      /* the index of texts is an extra */
    }
  };
  document.addEventListener('spoilers', () => {
    if (input.value.trim()) void show();
  });
  input.addEventListener('input', () => void show());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      point(at + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter' && options[at]) {
      e.preventDefault();
      options[at]?.click();
    }
  });
  return { show: () => void show() };
}
