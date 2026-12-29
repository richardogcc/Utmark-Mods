// A field and its answers, for the dialog of every page and for the page of the search.
import { type Found, type Hit, type Prepared, grouped, plain, prepare, search, typedWords } from '../lib/rank.ts';

type Lang = 'en' | 'es';
const KEY = 'utmark-searches';
const say = {
  en: { none: 'Nothing found. Try another word, or fewer.', recent: 'Recent searches', clear: 'Forget them', text: 'In the text of the guides', failed: 'The index could not be loaded. Check your connection and try again.', more: (n: number) => `${n} more`, all: 'See every answer', loading: 'Opening the index…', answers: (n: number) => (n === 1 ? '1 answer' : `${n} answers`) },
  es: { none: 'Sin resultados. Prueba con otra palabra, o con menos.', recent: 'Búsquedas recientes', clear: 'Olvidarlas', text: 'En el texto de las guías', failed: 'No se ha podido cargar el índice. Comprueba la conexión y vuelve a intentarlo.', more: (n: number) => `${n} más`, all: 'Ver todas las respuestas', loading: 'Abriendo el índice…', answers: (n: number) => (n === 1 ? '1 respuesta' : `${n} respuestas`) },
};
const cache = new Map<Lang, Promise<Prepared>>();
const load = (lang: Lang): Promise<Prepared> => {
  let p = cache.get(lang);
  if (!p) {
    p = fetch(`/search/${lang}.json`).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      return prepare(await r.json());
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
  return Promise.all(found.results.slice(0, 5).map((r) => r.data()));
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

export function finder(input: HTMLInputElement, out: HTMLElement, lang: Lang, wide: boolean): { show(): void } {
  const s = say[lang];
  const status = el('p', 'hidden-text');
  status.setAttribute('role', 'status');
  out.before(status);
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
  const show = async (): Promise<void> => {
    const mine = ++turn;
    const q = input.value.trim();
    if (!q) return rest();
    let p: Prepared;
    try {
      if (!out.children.length) out.replaceChildren(el('p', 'faint', s.loading));
      p = await load(lang);
    } catch {
      if (mine === turn) out.replaceChildren(el('p', 'faint', s.failed));
      return;
    }
    if (mine !== turn) return;
    const words = typedWords(q);
    const hits: Hit[] = search(p, q, wide ? 400 : 60);
    options = [];
    at = -1;
    const parts: HTMLElement[] = [];
    for (const { g, hits: list, more } of grouped(hits, wide ? 12 : 4)) {
      const box = section(p.index.groups[g] ?? '');
      box.append(...list.map((h) => line(`/${lang}/${h.e.u}`, h.e, words)));
      if (more && wide) {
        const b = el('button', 'quiet', s.more(more));
        b.type = 'button';
        b.addEventListener('click', () => {
          const all = hits.filter((h) => h.e.g === g).slice(12);
          b.replaceWith(...all.map((h) => line(`/${lang}/${h.e.u}`, h.e, words)));
        });
        box.append(b);
      } else if (more) box.append(el('p', 'faint', s.more(more)));
      parts.push(box);
    }
    if (!wide && hits.length > 6) {
      const a = el('a', 'every', s.all);
      a.href = `/${lang}/search/?q=${encodeURIComponent(q)}`;
      a.addEventListener('click', () => keep(q));
      parts.push(a);
    }
    if (!parts.length) parts.push(el('p', 'faint', s.none));
    out.replaceChildren(...parts);
    status.textContent = hits.length ? s.answers(hits.length) : s.none;
    if (hits.length && !wide) point(0);
    if (q.length < 3) return;
    try {
      const pages = await texts(q);
      const seen = new Set(hits.slice(0, 40).map((h) => `/${lang}/${h.e.u}`));
      const fresh = pages.filter((x) => !seen.has(x.url));
      if (mine !== turn || !fresh.length) return;
      const box = section(s.text);
      for (const x of fresh) {
        const text = new DOMParser().parseFromString(x.excerpt, 'text/html').body.textContent ?? '';
        box.append(line(x.url, { t: (x.meta.title ?? x.url).replace(' · Utmark Wiki', ''), n: text }, words));
      }
      const last = out.querySelector('.every');
      if (last) last.before(box);
      else out.append(box);
      if (!hits.length) {
        out.querySelector(':scope > .faint')?.remove();
        status.textContent = s.answers(fresh.length);
      }
    } catch {
      /* the index of texts is an extra */
    }
  };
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
