import { previewBytes, readPlant } from '../../lib/plant-preview.ts';
import { studio } from './plant-studio.ts';
import { el, must, num, say } from './kit.ts';

const panel = must<HTMLDetailsElement>('[data-plant-preview]');
const canvas = must<HTMLCanvasElement>('canvas', panel);
const input = must<HTMLInputElement>('input[type=file]', panel);
const level = must<HTMLSelectElement>('select:not([data-model])', panel);
const focus = must<HTMLSelectElement>('[data-model]', panel);
const yaw = must<HTMLInputElement>('[data-yaw]', panel);
const pitch = must<HTMLInputElement>('[data-pitch]', panel);
const report = must('[role=status]', panel);
const scene = must('[data-scene]', panel);
const labels = must('ol', panel);
const radians = Math.PI / 180;
type Model = ReturnType<typeof readPlant> & { name: string; image?: ImageBitmap };
let models: Model[] = [];
let renderer: ReturnType<typeof studio> | undefined;
let draws: (() => void)[] = [];
let middle = 0, half = 0, radius = 0;
function paint() {
  if (!renderer || !draws.length || !panel.open) return;
  const chosen = draws[focus.selectedIndex - 1];
  renderer.draw(chosen ? [chosen] : draws, middle, radius, half, yaw.valueAsNumber * radians, pitch.valueAsNumber * radians);
}
function display() {
  if (!models.length || !panel.open) return;
  if (!renderer) {
    const gl = canvas.getContext('webgl2');
    if (!gl || gl.isContextLost()) {
      report.textContent = say('This viewer needs WebGL 2.', 'Este visor necesita WebGL 2.');
      return;
    }
    renderer = studio(gl);
  }
  renderer.clear();
  const levels = models.map(m => m.levels.find(l => l.name === level.value)!);
  draws = levels.map((l, i) => renderer!.load(l, models[i]!.image));
  labels.replaceChildren(...levels.map((l, i) => el('li', '', models[i]!.name + ' · ' +
    num((l.high - l.low) * 100) + ' cm · ' + num(l.triangles) + say(' triangles', ' triángulos'))));
  scene.hidden = false;
  mark();
  paint();
}
function release() {
  for (const model of models) model.image?.close();
  models = [];
  draws = [];
  renderer?.dispose();
  renderer = undefined;
  scene.hidden = true;
  labels.replaceChildren();
}
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  release();
  report.textContent = say('Graphics context lost. Reopen the files.', 'Se perdió el contexto gráfico. Abre de nuevo los archivos.');
});
input.addEventListener('change', async () => {
  const files = Array.from(input.files ?? []);
  input.value = '';
  if (!files.length) return;
  input.disabled = true;
  release();
  report.textContent = '';
  try {
    if (files.length > 3 || files.some(f => f.size > previewBytes)) throw Error('size');
    for (const file of files) {
      const model = readPlant(await file.arrayBuffer());
      const image = model.png && await createImageBitmap(model.png);
      models.push({ ...model, name: file.name, image });
    }
    const names = models[0]!.levels.map(l => l.name).filter(n => models.every(m => m.levels.some(l => l.name === n)));
    if (!names.length) throw Error('LOD');
    level.replaceChildren(...names.map(n => new Option(n, n)));
    focus.replaceChildren(new Option(say('Together', 'Juntos'), ''), ...models.map((m, i) => new Option(m.name, String(i))));
    focus.disabled = models.length === 1;
    const all = models.flatMap(m => m.levels);
    const high = Math.max(...all.map(l => l.high)), low = Math.min(...all.map(l => l.low));
    middle = (high + low) / 2;
    half = Math.max(.001, (high - low) / 2);
    radius = Math.max(.001, ...all.map(l => l.radius));
    display();
  } catch {
    release();
    report.textContent = say('Could not display this selection. Choose up to three SDK previews sharing a LOD, at most 8 MiB each.',
      'No se pudo mostrar la selección. Elige hasta tres vistas del SDK con algún LOD común, de hasta 8 MiB cada una.');
  } finally {
    input.disabled = false;
  }
});
panel.addEventListener('toggle', () => {
  if (panel.open) display();
  else {
    renderer?.dispose();
    renderer = undefined;
    draws = [];
  }
});
function mark() {
  for (const [i, label] of [...labels.children].entries()) label.classList.toggle('picked', i === focus.selectedIndex - 1);
}
focus.addEventListener('change', () => {
  mark();
  paint();
});
level.addEventListener('change', display);
yaw.addEventListener('input', paint);
pitch.addEventListener('input', paint);
