// What bites here and now: the choice of water, hour, season and bait, and the share of each fish.
import { type Period, type Species, bites } from '../../lib/players/bites.ts';
import { el, must, num, say } from './kit.ts';

interface Bait {
  id: string;
  n: string;
  speed: number;
  favours: Record<string, number>;
}
const box = must('[data-bites]');
const out = must('[data-out]', box);
const { species, baits } = JSON.parse(must('[data-fish]', box).textContent ?? '') as { species: Species[]; baits: Bait[] };
const selects = [...box.querySelectorAll('select')];
const of = (name: string): string => selects.find((s) => s.name === name)?.value ?? '';
const panel = (id: string): HTMLElement | null => document.querySelector(`[data-panel][data-id="${id}"]`);
/** How long the hook waits: 5 to 15 seconds by day and without bait. Twilight and bait shorten it, and the night does not. */
const HOUR: Record<Period, number> = { dawn: 0.8, day: 1, dusk: 0.8, night: 1.15 };

function show(): void {
  const period = of('hour') as Period;
  const bait = baits.find((b) => b.id === of('bait'));
  const list = bites(species, { water: of('water'), depth: Number(of('depth')), period, season: of('season'), ...(bait && { favours: bait.favours }) });
  const wait = (s: number): string => num(Math.round((s * HOUR[period] * 1000) / (bait?.speed ?? 1000)));
  const url = new URL(location.href);
  for (const s of selects) url.searchParams.set(s.name, s.value);
  history.replaceState(null, '', url);
  if (!list.length) {
    out.replaceChildren(el('p', '', say('Nothing lives in water this shallow. Look for a deeper spot.', 'En un agua tan baja no vive nada. Busca un sitio más hondo.')));
    return;
  }
  out.replaceChildren(
    ...list.map(({ id, share }) => {
      const slug = panel(id)?.dataset.panel ?? '';
      const a = el('a', '', panel(id)?.querySelector('h3')?.textContent ?? id);
      a.href = `#${slug}`;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelector<HTMLElement>(`a[data-pick="${slug}"]`)?.click();
        panel(id)?.scrollIntoView({ block: 'center' });
      });
      const bar = el('span');
      bar.style.setProperty('--part', String(share));
      return el('div', 'meter', el('span', '', a), bar, el('span', 'num', share < 0.01 ? '< 1 %' : `${num(Math.round(share * 100))} %`));
    }),
    el('p', 'soft', say(`Out of every hundred bites, that is what each one takes. The first comes in about ${wait(5)} to ${wait(15)} seconds; rain shortens the wait and the cold makes it longer. Beside a shoal, its own kind bites much more.`, `De cada cien picadas, esas son las de cada uno. La primera llega en unos ${wait(5)} a ${wait(15)} segundos; la lluvia acorta la espera y el frío la alarga. Junto a un banco de peces, pica mucho más su especie.`)),
  );
}
const given = new URLSearchParams(location.search);
for (const s of selects) {
  const v = given.get(s.name);
  if (v !== null && [...s.options].some((o) => o.value === v)) s.value = v;
  s.addEventListener('change', show);
}
box.hidden = false;
show();
