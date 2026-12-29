// What every page does on its own: theme, side index, copy buttons, pictures and the search shortcut.
import './spoilers.ts';
const root = document.documentElement;
const lang = document.body.dataset.lang === 'es' ? 'es' : 'en';
const say = (en: string, es: string): string => (lang === 'es' ? es : en);
const remember = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private windows may refuse */
  }
};
const recall = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const select = document.querySelector<HTMLSelectElement>('[data-theme-select]');
const system = matchMedia('(prefers-color-scheme: light)');
const dress = (wanted: string): void => {
  root.dataset.theme = wanted === 'light' || (wanted === 'auto' && system.matches) ? 'light' : 'dark';
};
if (select) {
  select.value = recall('utmark-theme') ?? 'dark';
  select.addEventListener('change', () => {
    remember('utmark-theme', select.value);
    dress(select.value);
  });
  system.addEventListener('change', () => dress(select.value));
}
document.querySelector('[data-lang-link]')?.addEventListener('click', () => remember('utmark-lang', lang === 'es' ? 'en' : 'es'));

const side = document.getElementById('side-index');
const opener = document.querySelector<HTMLButtonElement>('[data-menu]');
const drawer = (open: boolean): void => {
  side?.classList.toggle('open', open);
  opener?.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) side?.querySelector<HTMLElement>('button')?.focus();
  else opener?.focus();
};
opener?.addEventListener('click', () => drawer(true));
document.querySelector('[data-menu-close]')?.addEventListener('click', () => drawer(false));
document.addEventListener('click', (e) => {
  if (side?.classList.contains('open') && !side.contains(e.target as Node) && !opener?.contains(e.target as Node)) drawer(false);
});
const current = side?.querySelector<HTMLElement>('a[aria-current="page"], a[aria-current="true"]');
if (side && current && side.offsetParent) side.scrollTop = current.offsetTop - side.clientHeight / 3;

// Which part of the page is being read.
const marks = new Map([...document.querySelectorAll<HTMLAnchorElement>('.toc a')].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
if (marks.size) {
  const heads = [...marks.keys()].map((id) => document.getElementById(id)).filter((h) => h !== null);
  const mark = (): void => {
    const line = 140;
    let now = heads[0];
    for (const h of heads) if (h.getBoundingClientRect().top <= line) now = h;
    if (innerHeight + scrollY >= document.body.scrollHeight - 4) now = heads.at(-1);
    for (const [id, a] of marks) a.toggleAttribute('aria-current', id === now?.id);
  };
  let waiting = false;
  addEventListener('scroll', () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      mark();
    });
  }, { passive: true });
  mark();
}

document.addEventListener('click', async (e) => {
  const at = e.target as HTMLElement;
  const copy = at.closest<HTMLElement>('[data-copy]');
  if (copy) {
    const text = copy.dataset.copy || copy.closest('figure')?.querySelector('pre')?.innerText || '';
    const label = copy.querySelector<HTMLElement>('[data-label]') ?? copy;
    const before = label.dataset.before ?? label.textContent ?? '';
    label.dataset.before = before;
    try {
      await navigator.clipboard.writeText(text);
      label.textContent = say('Copied', 'Copiado');
      copy.classList.add('done');
    } catch {
      label.textContent = say('Select and copy by hand', 'Selecciónalo y cópialo a mano');
    }
    setTimeout(() => {
      label.textContent = before;
      copy.classList.remove('done');
    }, 1600);
    return;
  }
  const wrap = at.closest<HTMLElement>('[data-wrap]');
  if (wrap) {
    const on = wrap.closest('figure')?.classList.toggle('wrapped') ?? false;
    wrap.setAttribute('aria-pressed', String(on));
    return;
  }
  const big = at.closest<HTMLElement>('[data-enlarge]');
  if (big) {
    e.preventDefault();
    enlarge(big);
  }
});

function enlarge(from: HTMLElement): void {
  const box = document.createElement('dialog');
  box.className = 'enlarged';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'button';
  close.textContent = say('Close', 'Cerrar');
  close.addEventListener('click', () => box.close());
  const code = from.closest('figure')?.querySelector('pre');
  if (from instanceof HTMLAnchorElement) {
    const img = document.createElement('img');
    img.src = from.href;
    img.alt = from.querySelector('img')?.alt ?? '';
    box.append(close, img);
  } else if (code) box.append(close, code.cloneNode(true));
  box.addEventListener('click', (e) => {
    if (e.target === box) box.close();
  });
  box.addEventListener('close', () => {
    box.remove();
    from.focus();
  });
  document.body.append(box);
  box.showModal();
}

// The search is only fetched when somebody wants to search.
const search = async (): Promise<void> => (await import('./search.ts')).open(lang);
document.querySelectorAll('[data-search]').forEach((el) =>
  el.addEventListener('click', (e) => {
    if ((e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey) return;
    e.preventDefault();
    void search();
  }),
);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && side?.classList.contains('open')) drawer(false);
  const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]');
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
    e.preventDefault();
    void search();
  }
});

export {};
