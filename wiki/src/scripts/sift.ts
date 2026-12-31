// Finds a thing in a long shelf by its name while it is written.
const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
for (const box of document.querySelectorAll<HTMLElement>('[data-sift]')) {
  const input = box.querySelector('input');
  const season = box.querySelector<HTMLSelectElement>('select[name=season]');
  const activity = box.querySelector<HTMLSelectElement>('select[name=activity]');
  const sites = [...box.querySelectorAll<HTMLSelectElement>('select[data-site]')];
  const count = box.querySelector('[data-count]');
  const none = box.querySelector<HTMLElement>('.none');
  const rows = [...box.querySelectorAll<HTMLElement>('li[data-find]')].map((li) => ({ li, sites: li.dataset.sites?.split(' '), tags: li.dataset.activity?.split(' '), find: plain(li.dataset.find ?? '') }));
  function filter() {
    const suffix = '/' + (activity?.value ?? 'present');
    const when = season?.value;
    const filters = sites.map((s) => s.value).filter(Boolean);
    const words = plain(input?.value ?? '').split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const r of rows) {
      const match = !activity || (!when && suffix === '/present') ||
        r.tags?.some((tag) => when ? tag === when + suffix : tag.endsWith(suffix));
      r.li.hidden = !match || !filters.every((key) => r.sites?.includes(key)) || !words.every((w) => r.find.includes(w));
      if (!r.li.hidden) shown++;
    }
    for (const s of box.querySelectorAll('section')) s.hidden = !s.querySelector('li[data-find]:not([hidden])');
    if (count) count.textContent = String(shown);
    if (none) none.hidden = shown > 0;
  }
  input?.addEventListener('input', filter);
  season?.addEventListener('change', filter);
  for (const site of sites) site.addEventListener('change', filter);
  activity?.addEventListener('change', filter);
  box.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault());
}

export {};
