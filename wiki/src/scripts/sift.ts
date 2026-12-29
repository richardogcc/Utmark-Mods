// Finds a thing in a long shelf by its name while it is written.
const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
for (const box of document.querySelectorAll<HTMLElement>('[data-sift]')) {
  const input = box.querySelector('input');
  const count = box.querySelector('[data-count]');
  const none = box.querySelector<HTMLElement>('.none');
  const rows = [...box.querySelectorAll<HTMLElement>('li[data-find]')].map((li) => ({ li, find: plain(li.dataset.find ?? '') }));
  input?.addEventListener('input', () => {
    const words = plain(input.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const r of rows) {
      r.li.hidden = !words.every((w) => r.find.includes(w));
      if (!r.li.hidden) shown++;
    }
    for (const s of box.querySelectorAll('section')) s.hidden = !s.querySelector('li[data-find]:not([hidden])');
    if (count) count.textContent = String(shown);
    if (none) none.hidden = shown > 0;
  });
  box.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault());
}

export {};
