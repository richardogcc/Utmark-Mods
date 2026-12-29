// Filters and sorts a list that is already complete in the page. What is chosen is kept in the address.
const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
for (const box of document.querySelectorAll<HTMLElement>('[data-explorer]')) {
  const body = box.querySelector('tbody');
  const form = box.querySelector<HTMLFormElement>('[data-controls]');
  if (!body) continue;
  const rows = [...body.rows].map((row) => ({ row, find: plain(row.dataset.find ?? '') }));
  const count = box.querySelector('[data-count]');
  const none = box.querySelector<HTMLElement>('.none');
  const fields = form ? [...form.querySelectorAll<HTMLSelectElement>('select')] : [];
  const input = form?.querySelector('input');
  // What a row says of itself: one word, or several apart when it can be more than one thing.
  const says = (row: HTMLElement, f: string): string[] => (row.getAttribute(`data-f-${f.replaceAll('_', '-')}`) ?? '').split(' ');
  const apply = (): void => {
    const words = plain(input?.value ?? '').split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const { row, find } of rows) {
      const ok = words.every((w) => find.includes(w)) && fields.every((f) => !f.value || says(row, f.name).includes(f.value));
      row.hidden = !ok;
      if (ok) shown++;
    }
    if (count) count.textContent = String(shown);
    if (none) none.hidden = shown > 0;
    const p = new URLSearchParams();
    if (input?.value) p.set('q', input.value);
    for (const f of fields) if (f.value) p.set(f.name, f.value);
    history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
  };
  if (form) {
    form.hidden = false;
    const p = new URLSearchParams(location.search);
    if (input && p.get('q')) input.value = p.get('q') ?? '';
    for (const f of fields) if (p.get(f.name)) f.value = p.get(f.name) ?? '';
    form.addEventListener('input', apply);
    form.addEventListener('submit', (e) => e.preventDefault());
    if (p.size) apply();
    const plates = form.querySelector('[data-plates]');
    plates?.addEventListener('click', () => plates.setAttribute('aria-pressed', String(box.classList.toggle('plates'))));
  }
  const heads = [...box.querySelectorAll<HTMLButtonElement>('[data-sort]')];
  for (const b of heads)
    b.addEventListener('click', () => {
      const th = b.closest('th');
      const down = th?.getAttribute('aria-sort') === 'ascending';
      for (const h of heads) h.closest('th')?.removeAttribute('aria-sort');
      th?.setAttribute('aria-sort', down ? 'descending' : 'ascending');
      const at = Number(b.dataset.sort);
      const key = (r: HTMLTableRowElement): string => r.cells[at]?.dataset.v ?? '';
      const lang = document.documentElement.lang;
      rows.sort((x, y) => {
        const a = key(x.row);
        const c = key(y.row);
        if (!a || !c) return a ? -1 : c ? 1 : 0;
        const d = Number(a) - Number(c);
        return (Number.isNaN(d) ? a.localeCompare(c, lang) : d) * (down ? -1 : 1);
      });
      body.append(...rows.map((r) => r.row));
    });
}

export {};
