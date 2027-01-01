import { compareSurveys, surveyBytes } from '../../lib/plant-survey.ts';
import { cell } from '../../lib/check/colony-plot.ts';
import { el, must, say } from './kit.ts';

const panel = must('[data-survey]');
const files = must<HTMLInputElement>('input', panel);
const select = must<HTMLSelectElement>('select', panel);
const status = must('[role=status]', panel);
const result = must('[data-result]', panel);
const charts = must('[data-plots]', panel);

function display({ plots, species, margin }: ReturnType<typeof compareSurveys>, names: string[]) {
  const { seed, cx, cz } = plots[0]!;
  status.textContent = say('Seed ', 'Semilla ') + seed + ' · ' + say('cell ', 'celda ') + cx + ', ' + cz;
  select.replaceChildren(new Option(say('All species', 'Todas las especies'), ''), ...species.map(id => new Option(id, id)));
  function paint() {
    charts.replaceChildren();
    plots.forEach(({ plants }, i) => {
      const map = el('canvas');
      map.width = map.height = 640;
      const ctx = map.getContext('2d');
      const scale = map.width / (cell + 2 * margin);
      const points = plants.filter(p => !select.value || select.value === p.id);
      const count = (type: string) => points.filter(p => p.source === type).length;
      const summary = names[i] + ' · ' + points.length + ' · ' + say('scatter ', 'dispersas ') + count('scatter') +
        ' · ' + say('understory ', 'sotobosque ') + count('understory') + ' · ' + say('in colonies ', 'en colonias ') + count('colony');
      const caption = el('figcaption', 'hint', summary);
      map.setAttribute('aria-hidden', 'true');
      charts.append(el('figure', '', map, caption));
      if (!ctx) return;
      ctx.fillStyle = '#163d37';
      ctx.fillRect(0, 0, map.width, map.height);
      ctx.translate(margin * scale, margin * scale);
      ctx.strokeStyle = '#a4dddb';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, cell * scale, cell * scale);
      for (const { x, z, source } of points) {
        ctx.save();
        ctx.translate(x * scale, z * scale);
        ctx.beginPath();
        if (source === 'colony') {
          ctx.fillStyle = '#ffe09c';
          ctx.rotate(Math.PI / 4);
          ctx.rect(-6, -6, 12, 12);
        } else if (source === 'understory') {
          ctx.fillStyle = '#87d4c7';
          ctx.moveTo(0, -9);
          ctx.lineTo(-8, 6);
          ctx.lineTo(8, 6);
        } else {
          ctx.fillStyle = '#faf4db';
          ctx.arc(0, 0, 6, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
    });
  }
  select.onchange = paint;
  result.hidden = false;
  paint();
}

files.addEventListener('change', async () => {
  const chosen = Array.from(files.files ?? []);
  result.hidden = true;
  select.onchange = null;
  charts.replaceChildren();
  status.textContent = '';
  if (!chosen.length) return;
  files.disabled = true;
  try {
    if (chosen.length > 2 || chosen.some(f => f.size > surveyBytes)) throw Error('size');
    const inputs = [];
    for (const file of chosen) inputs.push(await file.text());
    display(compareSurveys(inputs), chosen.map(f => f.name));
  } catch (error) {
    status.textContent = error instanceof Error && error.message === 'location'
      ? say('Use the same seed and cell for both files.', 'Usa la misma semilla y celda en ambos archivos.')
      : say('Choose one or two survey JSON files up to 1 MiB each.', 'Elige uno o dos JSON de parcelas de hasta 1 MiB cada uno.');
  } finally {
    files.disabled = false;
    files.value = '';
  }
});
