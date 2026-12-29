// Finds a state by what the screen says. A surprise is only found by whoever writes its whole name, or wants to know everything.
import { wish } from '../spoilers.ts';
import { must, plain } from './kit.ts';

const root = must('[data-states]');
const input = must<HTMLInputElement>('[name=q]', root);
const only = must<HTMLSelectElement>('[name=only]', root);
const none = must('[data-none]', root);
const count = must('[data-count]', root);
const rows = [...root.querySelectorAll<HTMLDetailsElement>('details.state')].map((d) => ({ d, name: plain(d.dataset.name ?? ''), find: plain(d.dataset.find ?? ''), hidden: d.dataset.hidden !== undefined }));
for (const x of root.querySelectorAll<HTMLElement>('[data-scripted]')) x.hidden = false;

function sift(): void {
  const asked = plain(input.value).trim();
  const words = asked.split(/\s+/).filter(Boolean);
  const all = wish() === 'all';
  let shown = 0;
  for (const r of rows) {
    const fits = r.hidden && !all ? !asked || r.name === asked : words.every((w) => r.find.includes(w));
    r.d.hidden = !fits || (only.value !== '' && r.d.dataset.tone !== only.value);
    if (!r.d.hidden) shown++;
  }
  for (const s of root.querySelectorAll('section')) s.hidden = !s.querySelector('details.state:not([hidden])');
  // What is called that comes open: it is what was asked.
  const exact = asked ? rows.filter((r) => !r.d.hidden && r.name === asked) : [];
  const one = shown === 1 ? rows.filter((r) => !r.d.hidden) : exact;
  if (asked) for (const r of one) r.d.open = true;
  count.textContent = String(shown);
  none.hidden = shown > 0;
  const url = new URL(location.href);
  if (asked) url.searchParams.set('q', input.value);
  else url.searchParams.delete('q');
  history.replaceState(null, '', url);
}
function here(): void {
  const d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (d instanceof HTMLDetailsElement) d.open = true;
}
input.value = new URLSearchParams(location.search).get('q') ?? '';
input.addEventListener('input', sift);
only.addEventListener('change', sift);
document.addEventListener('spoilers', sift);
addEventListener('hashchange', here);
sift();
here();
