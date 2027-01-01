// Finds a thing in a long shelf by its name while it is written.
const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
for (const box of document.querySelectorAll<HTMLElement>('[data-sift]')) {
  const input = box.querySelector('input');
  const season = box.querySelector<HTMLSelectElement>('select[name=season]');
  const activity = box.querySelector<HTMLSelectElement>('select[name=activity]');
  const colour = box.querySelector<HTMLSelectElement>('select[name=colour]');
  const view = box.querySelector<HTMLSelectElement>('select[name=view]');
  const sites = [...box.querySelectorAll<HTMLSelectElement>('select[data-site]')];
  const count = box.querySelector('[data-count]');
  const none = box.querySelector<HTMLElement>('.none');
  const rows = [...box.querySelectorAll<HTMLElement>('li[data-find]')].map((li) => ({ li, sites: li.dataset.sites?.split(' '), tags: li.dataset.activity?.split(' '), find: plain(li.dataset.find ?? '') }));
  function filter() {
    const suffix = '/' + (activity?.value ?? 'present');
    const when = season?.value;
    const tint = colour?.value;
    const gallery = view?.value === 'photos';
    // Even an image hidden by CSS can start a request before the stylesheet arrives.
    if (gallery) for (const template of box.querySelectorAll<HTMLTemplateElement>('template[data-field-photo]')) {
      template.replaceWith(template.content);
    }
    box.classList.toggle('field-gallery', gallery);
    const filters = sites.map((s) => s.value).filter(Boolean);
    const words = plain(input?.value ?? '').split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const r of rows) {
      // Without a date, a spring flower must never match the colour of the autumn fruit.
      // In the gallery all filters refer to the date of the actual photograph.
      const photo = r.li.dataset.photo;
      const match = !activity || (!gallery && !when && !tint && suffix === '/present') ||
        r.tags?.some((tag) => {
          if (!tag.endsWith(suffix)) return false;
          const date = tag.slice(0, -suffix.length);
          return (!gallery || date === photo) && (!when || date === when) && (!tint || r.tags?.includes(date + '/colour-' + tint));
        });
      r.li.hidden = !match || !filters.every((key) => r.sites?.includes(key)) || !words.every((w) => r.find.includes(w));
      if (!r.li.hidden) shown++;
    }
    for (const s of box.querySelectorAll('section')) s.hidden = !s.querySelector('li[data-find]:not([hidden])');
    if (count) count.textContent = String(shown);
    if (none) none.hidden = shown > 0;
  }
  input?.addEventListener('input', filter);
  // Field routes link to the same shelf in both languages. Keep free text local.
  const choices = [...sites, season, activity, colour, view].filter((s): s is HTMLSelectElement => !!s);
  const query = new URLSearchParams(location.search);
  for (const s of choices) {
    const value = query.get(s.name);
    if (value && [...s.options].some(o => o.value === value)) s.value = value;
    s.addEventListener('change', () => {
      const url = new URL(location.href);
      for (const option of choices) {
        if (option.selectedIndex > 0) url.searchParams.set(option.name, option.value);
        else url.searchParams.delete(option.name);
      }
      filter();
      history.replaceState(history.state, '', url);
    });
  }
  window.addEventListener('pageshow', filter);
  if (choices.length) filter();
  box.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault());
}

export {};
