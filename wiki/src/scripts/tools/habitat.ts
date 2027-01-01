import { colonyBudget, floraNumbers } from '../../lib/check/flora.ts';
import type { Fields, KindRule, Rules } from '../../lib/check/types.ts';
import { handPicked, seasonalCrop, yieldCounts } from '../../lib/plant-crop.ts';
import { treeStage } from '../../lib/tree-return.ts';
import { plantPalette } from './plant-palette.ts';
import { plot } from './colony-plot.ts';
import { marinePreview } from './marine.ts';
import { el, num, previewOnly, previewRange, say } from './kit.ts';

function regrowth(panel: HTMLElement, rec: Fields) {
  const stages = {
    stump: say('Stump', 'Tocón'), canopy: say('Full canopy', 'Copa adulta'),
    shoot: say('Shoot on stump', 'Brote en el tocón'), seedling: say('Seedling beside stump', 'Plantón junto al tocón'),
    sapling: say('Sapling', 'Árbol joven'), established: say('Established', 'Árbol arraigado'),
  };
  const controls = el('div', 'site-bands');
  const elapsed = previewRange(controls)(say('Years since harvest', 'Años desde la tala'), 0, 5,
    Number(panel.dataset.elapsed ?? 2), '', controls, 0.5);
  const results = el('dl', 'site-seasons');
  results.setAttribute('aria-live', 'polite');
  previewOnly(controls, () => {
    const years = elapsed();
    panel.dataset.elapsed = String(years);
    results.replaceChildren();
    for (const due of [4, 5] as const) {
      results.append(el('dt', '', say(due + '-year site', 'Ciclo de ' + due + ' años')),
        el('dd', '', stages[treeStage(rec, years, due)]));
    }
  });
  panel.append(el('p', 'small', el('b', '', say('After harvest', 'Tras la tala'))), controls, results,
    el('p', 'hint', say('Earliest stages on suitable ground. Nearby players delay the full canopy.',
      'Primeras etapas posibles en suelo apto. Si hay jugadores cerca, se retrasa la vuelta de la copa adulta.')));
}

export function habitat(panel: HTMLElement, kind: KindRule, rec: Fields, valid: boolean, rules: Rules): void {
  panel.hidden = !valid || !['core:flora', 'core:plant_look', 'core:marine_body', 'core:marine_species', 'core:marine_habitat'].includes(kind.id);
  panel.replaceChildren();
  if (panel.hidden) return;
  if (kind.id === 'core:plant_look') return plantPalette(panel, kind, rec, rules);
  if (kind.id !== 'core:flora') return marinePreview(panel, kind.id, rec);
  const n = floraNumbers(kind, rec);
  const title = el('legend', '', say('Habitat preview', 'Vista previa del hábitat'));
  const rows = el('div', 'site-bands');
  function band(label: string, low: number, high: number, unit: string, limit: number) {
    const fill = el('span');
    fill.style.left = low === limit ? 'calc(100% - 2px)' : low / limit * 100 + '%';
    fill.style.width = (high - low) / limit * 100 + '%';
    const track = el('div', 'site-track', fill);
    track.setAttribute('aria-hidden', 'true');
    rows.append(el('div', '', el('span', '', label), el('b', '', num(low) + '–' + num(high) + unit), track));
  }
  const degrees = (v: number) => Math.atan(v / 1000) * 180 / Math.PI;
  band(say('Slope', 'Pendiente'), degrees(n('slope_min_milli')), degrees(n('slope_max_milli')), '°', 90);
  band(say('Drainage', 'Drenaje'), n('moisture_min_milli') / 10, n('moisture_max_milli') / 10, '%', 100);
  band(say('Soil moisture', 'Humedad del suelo'), n('damp_min_milli') / 10, n('damp_max_milli') / 10, '%', 100);
  const marsh = n('colony_marsh_damp_milli');
  if (marsh > 0) band(say('Wet valley fallback moisture', 'Humedad alternativa del humedal'), marsh / 10, 100, '%', 100);
  const rate = n('colony_per_cell_milli');
  if (rate) band(say('Tree cover', 'Cobertura de copas'), n('canopy_min_milli') / 10, n('canopy_max_milli') / 10, '%', 100);
  const alt = num(n('alt_min_cm') / 100) + '–' + num(n('alt_max_cm') / 100) + ' m';
  panel.append(title, el('p', 'small', say('Altitude ', 'Altitud '), el('b', '', alt)), rows);
  if (rec.kind === 'tree') regrowth(panel, rec);
  const goods = yieldCounts(rec);
  if ((goods.size && handPicked(rec)) || (Array.isArray(rec.stands_in) && rec.stands_in.length)) {
    const calendar = el('dl', 'site-seasons');
    const name = (k: string, id: string) => rules.ids[k]?.find(([key]) => key === id)?.[1] ?? id;
    for (const season of panel.dataset.habitat!.split(' ')) {
      const { present, crop } = seasonalCrop(rec, season, goods);
      const note = !present ? say('Out of season', 'Fuera de temporada')
        : crop.length ? crop.map(({ id, units }) => num(units) + ' × ' + name('core:item', id)).join(', ')
        : say('Present without a hand harvest', 'Presente sin cosecha manual');
      calendar.append(el('dt', '', name('core:season', season)), el('dd', '', note));
    }
    panel.append(el('p', 'small', say('Hand harvest before bonuses', 'Cosecha manual sin bonificaciones')), calendar);
  }
  if (!rate) {
    panel.append(el('p', 'hint', say('No colonies. Single plants follow their own density setting.', 'Sin colonias. Las plantas sueltas tienen su propio ajuste de densidad.')));
    return;
  }
  const { default_peak: normal, dense_peak: dense, shared_slots: slots } = colonyBudget(rate, n('colony_size_max'));
  panel.append(
    el('p', 'small', say('Peak candidates per 16 × 16 m cell', 'Máximo de candidatos por celda de 16 × 16 m')),
    el('div', 'site-peaks',
      el('span', '', say('Default density ', 'Densidad normal '), el('b', '', num(normal))),
      el('span', '', say('Maximum density ', 'Densidad máxima '), el('b', '', num(dense)))),
    el('p', 'hint', say('All species share ' + slots + ' colony slots. Terrain and hosts can reduce the actual count. Check in game.', 'Todas las especies comparten ' + slots + ' plazas de colonia. El terreno y los anfitriones pueden reducir la cifra real. Compruébala en el juego.')),
  );
  plot(panel, kind, rec);
  if (dense > slots) panel.append(el('p', 'hint wrong', normal > slots
    ? say('This species alone can exceed the limit at default density.', 'Esta especie por sí sola puede superar el límite con densidad normal.')
    : say('This species alone can exceed the limit at maximum density.', 'Esta especie por sí sola puede superar el límite con densidad máxima.')));
}
