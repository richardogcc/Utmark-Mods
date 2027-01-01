import type { Fields, KindRule } from '../../lib/check/types.ts';
import { cell, cellIndex, colonyPlot, side } from '../../lib/check/colony-plot.ts';
import { floraNumbers } from '../../lib/check/flora.ts';
import { el, num, previewOnly, previewRange, say } from './kit.ts';

export function plot(panel: HTMLElement, kind: KindRule, rec: Fields) {
  const n = floraNumbers(kind, rec);
  const local = panel.dataset;
  const controls = el('div', 'site-bands');
  const start = (n('canopy_min_milli') + n('canopy_max_milli')) / 20;
  const cover = previewRange(controls)(say('Tree cover', 'Cobertura de copas'), 0, 100,
    Number(local.cover ?? Math.round(start)), '%');
  function toggle(label: string, checked: boolean) {
    const input = el('input');
    input.type = 'checkbox';
    input.checked = checked;
    controls.append(el('label', 'tick', input, el('span', '', label)));
    return input;
  }
  const dense = toggle(say('Maximum density', 'Densidad máxima'), local.dense === '1');
  const hosted = Array.isArray(rec.colony_near) && rec.colony_near.length > 0;
  const hosts = hosted && toggle(say('Include hosts', 'Incluir anfitriones'), local.hosts !== '0');
  const area = el('select', 'field');
  area.append(new Option(say('All cells', 'Todas las celdas'), '-1'));
  const cells = Array.from({ length: side * side }, (_, i) => new Option('', String(i)));
  area.append(...cells);
  area.value = local.cell ?? '-1';
  controls.append(el('label', '', say('Enlarge a cell', 'Ampliar una celda'), area));
  const map = el('canvas');
  map.width = map.height = 640;
  map.setAttribute('aria-hidden', 'true');
  const result = el('p', 'small');
  result.setAttribute('aria-live', 'polite');
  const key = hosted ? say(' Squares mark example hosts.', ' Los cuadrados indican anfitriones de ejemplo.') : '';
  const domain = num(side * cell / 1000);
  panel.append(el('p', 'small', el('b', '', say('Example plot', 'Parcela de ejemplo')), ' · ' + domain + ' × ' + domain + ' m'),
    controls, el('div', 'colony-plot', map, el('div', '', result,
      el('p', 'hint', say('Each square covers 16 m per side. Dots show candidates on suitable ground.',
        'Cada celda mide 16 m de lado. Los puntos representan candidatos en terreno apto.') + key),
      el('p', 'hint', say('Only tree cover, density and colony rules are varied here. The game also checks terrain, patch noise, obstacles and competing species.',
        'Aquí solo varían la cobertura de copas, la densidad y las reglas de colonia. El juego también comprueba el terreno, las manchas de vegetación, los obstáculos y las demás especies.')))));
  previewOnly(controls, () => {
    local.cover = String(cover());
    local.dense = dense.checked ? '1' : '0';
    if (hosts) local.hosts = hosts.checked ? '1' : '0';
    local.cell = area.value;
    const selected = Number(area.value);
    const sample = colonyPlot(kind, rec, { cover: cover() * 10, dense: dense.checked, hosts: !!hosts && hosts.checked });
    const counts = cells.map(() => 0);
    for (const p of sample.plants) {
      const index = cellIndex(p);
      counts[index] = counts[index]! + 1;
    }
    cells.forEach((option, i) => {
      option.text = String.fromCharCode(65 + i % side) + (1 + Math.floor(i / side)) + ' · ' + counts[i];
    });
    result.textContent = say(`Plot · colonies ${sample.groups} · candidates ${sample.plants.length}`,
      `Parcela · colonias ${sample.groups} · candidatos ${sample.plants.length}`);
    if (selected >= 0) result.textContent += say(' · in cell ', ' · en la celda ') + cells[selected]!.text;
    if (hosts && !hosts.checked) result.textContent += say('. A host is required.', '. Se necesita un anfitrión.');
    else if (!sample.fit) result.textContent += say('. Try another tree cover.', '. Prueba otra cobertura de copas.');
    const ctx = map.getContext('2d');
    if (!ctx) return;
    const across = selected < 0 ? side : 1;
    const w = map.width / across, scale = w / cell;
    ctx.resetTransform();
    ctx.fillStyle = '#163d37';
    ctx.fillRect(0, 0, map.width, map.height);
    ctx.fillStyle = '#53766a';
    for (let i = 1; i < across; ++i) {
      ctx.fillRect(i * w, 0, 2, map.height);
      ctx.fillRect(0, i * w, map.width, 2);
    }
    if (selected >= 0) ctx.translate(-(selected % side) * w, -Math.floor(selected / side) * w);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#a4dddb';
    const radius = selected < 0 ? 11 : 22;
    for (const { x, z } of sample.hosts) ctx.strokeRect(x * scale - radius, z * scale - radius, 2 * radius, 2 * radius);
    ctx.fillStyle = '#ffe09c';
    for (const p of sample.plants) {
      if (selected >= 0 && cellIndex(p) !== selected) continue;
      ctx.beginPath();
      ctx.arc(p.x * scale, p.z * scale, selected < 0 ? 4 : 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}
