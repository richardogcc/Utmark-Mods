// How much of the surprises the guide tells: nothing, a hint or everything. It is kept in this browser and nowhere else.
export type Wish = 'none' | 'hints' | 'all';
const KEY = 'utmark-spoilers';
const root = document.documentElement;
export const wish = (): Wish => (['hints', 'all'].includes(root.dataset.spoilers ?? '') ? (root.dataset.spoilers as Wish) : 'none');

/** Puts names in or takes them out, in the page or in a part of it that has just been written. */
export function dress(within: ParentNode = document): void {
  const w = wish();
  for (const el of within.querySelectorAll<HTMLElement>('[data-secret]')) {
    const word = el.querySelector<HTMLElement>('.word') ?? el;
    word.dataset.closed ??= word.textContent ?? '';
    word.textContent = w === 'all' ? (el.dataset.secret ?? '') : w === 'hints' ? (el.dataset.hint ?? word.dataset.closed) : word.dataset.closed;
    el.classList.toggle('shown', w === 'all');
  }
  for (const v of within.querySelectorAll<HTMLDetailsElement>('[data-veil]')) {
    v.open = w === 'all';
    const hint = v.querySelector<HTMLElement>(':scope > [data-hint]');
    // The hint stands outside what is folded, so that it can be read without opening it.
    if (hint) v.before(hint), (hint.dataset.out = '');
    const out = v.previousElementSibling as HTMLElement | null;
    if (out?.dataset.out !== undefined) out.hidden = w === 'none';
  }
}
export function choose(w: Wish): void {
  root.dataset.spoilers = w;
  try {
    localStorage.setItem(KEY, w);
  } catch {
    /* private windows may refuse */
  }
  for (const s of document.querySelectorAll<HTMLSelectElement>('[data-spoiler-select]')) s.value = w;
  dress();
  document.dispatchEvent(new CustomEvent('spoilers', { detail: w }));
}
for (const s of document.querySelectorAll<HTMLSelectElement>('[data-spoiler-select]')) {
  s.value = wish();
  s.addEventListener('change', () => choose(s.value as Wish));
}
dress();
