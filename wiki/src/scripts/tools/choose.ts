// Shows one panel out of several. The page brings them all written, one after another, with a link to each: without scripts
// it reads from top to bottom. What is chosen stays in the address.
for (const root of document.querySelectorAll<HTMLElement>('[data-choose]')) {
  const name = root.dataset.choose || 'show';
  const picks = [...root.querySelectorAll<HTMLAnchorElement>('a[data-pick]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-panel]')].filter((p) => p.closest('[data-choose]') === root);
  const show = (id: string | undefined, keep = true): void => {
    if (!panels.some((p) => p.dataset.panel === id)) return;
    for (const p of panels) p.hidden = p.dataset.panel !== id;
    for (const a of picks) {
      if (a.dataset.pick === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
    if (!keep) return;
    const url = new URL(location.href);
    url.searchParams.set(name, id ?? '');
    url.hash = '';
    history.replaceState(null, '', url);
  };
  for (const a of picks)
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      show(a.dataset.pick);
      root.dispatchEvent(new CustomEvent('chosen', { detail: a.dataset.pick }));
    });
  root.dataset.on = '';
  const asked = new URLSearchParams(location.search).get(name) ?? undefined;
  show(panels[0]?.dataset.panel, false);
  show(asked, false);
}
