import validate from 'virtual:sky-validator';
import type { Fields } from '../../lib/check/types.ts';
import { bytes, example, firstBody, group, maxBytes, number, original, parseSky, print } from '../../lib/playground/sky.ts';
import { el, lang, load, must, num, save, say } from './kit.ts';
import { skyView } from './sky-view.ts';

const out = must('[data-out]');
const text = must<HTMLTextAreaElement>('[data-json]');
const controls = must<HTMLFieldSetElement>('[data-controls]');
const start = must<HTMLSelectElement>('[data-start]');
const download = must<HTMLButtonElement>('[data-save]');
const planet = must<HTMLButtonElement>('[data-planet]');
const compare = must<HTMLButtonElement>('[data-compare]');
const clock = must<HTMLInputElement>('[data-hour]');
const cycle = must<HTMLInputElement>('[data-phase]');
const canvas = must<HTMLCanvasElement>('.sky-lab canvas');
let render: ReturnType<typeof skyView> | undefined;
let file = original();
let initial = structuredClone(file);
let lastValid = print(file);
const importError = must('[data-import-error]');
let before = false;
let pending = 0;

function draw() {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    const mins = clock.valueAsNumber, phase = cycle.valueAsNumber / 100;
    must('[data-time]').textContent = [Math.floor(mins / 60), mins % 60].map(n => String(n).padStart(2, '0')).join(':');
    must('[data-lit]').textContent = num(phase * 100) + '%';
    compare.setAttribute('aria-pressed', String(before));
    compare.textContent = before ? say('Show edits', 'Ver cambios') : say('Show starting sky', 'Ver cielo de partida');
    must('[data-view]').textContent = !render ? say('Preview needs WebGL 2', 'La vista previa requiere WebGL 2')
      : before ? say('Starting sky', 'Cielo de partida') : String(file.id);
    render?.(before ? initial : file, mins / 60, phase);
  });
}
function prepare() {
  try { render = skyView(canvas); } catch { render = undefined; }
  draw();
}
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); render = undefined; draw(); });
canvas.addEventListener('webglcontextrestored', prepare);
clock.oninput = cycle.oninput = draw;
compare.onclick = () => { before = !before; draw(); };

function lock(dirty: boolean) {
  controls.disabled = download.disabled = dirty;
  // A local list would replace the inherited layer and orphan its adjustments.
  planet.disabled = dirty || (!!file.body_adjustments && !(Array.isArray(file.bodies) && file.bodies.length));
}
function display(checked = false) {
  importError.textContent = '';
  text.value = print(file);
  before = false;
  lock(false);
  try {
    if (!checked) parseSky(text.value, lang, validate);
    lastValid = text.value;
    out.textContent = say('Valid sky schema', 'Esquema de cielo válido') + ' · ' + bytes(text.value) + ' B';
  } catch (error) {
    download.disabled = true;
    out.textContent = error instanceof Error ? error.message : String(error);
  }
  draw();
}

function fields() {
  controls.querySelectorAll('h3,label').forEach(node => node.remove());
  let obj: Fields = {};
  let section = '';
  function block(name: string, label: string) {
    section = name;
    obj = group(file[name]);
    controls.append(el('h3', '', label));
  }
  function change(input: HTMLInputElement, update: (o: Fields) => void) {
    const key = section, target = key ? obj : firstBody(file).target;
    input.oninput = () => {
      if (key) file[key] = target;
      update(target);
      display();
    };
  }
  function range(key: string, label: string, min: number, max: number, fallback = 1, step = .01) {
    const input = el('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(number(obj[key], fallback));
    const value = el('output', '', num(input.valueAsNumber));
    change(input, target => {
      target[key] = input.valueAsNumber;
      value.textContent = num(input.valueAsNumber);
    });
    controls.append(el('label', '', label, value, input));
  }
  function tint() {
    const input = el('input');
    input.type = 'color';
    const keys = ['tint_r', 'tint_g', 'tint_b'];
    input.value = '#' + keys.map(k => Math.round(Math.pow(number(obj[k]), 1 / 2.2) * 255).toString(16).padStart(2, '0')).join('');
    change(input, target => keys.forEach((k,i) => {
      const component = parseInt(input.value.slice(1+i*2, 3+i*2), 16) / 255;
      target[k] = Number(Math.pow(component, 2.2).toFixed(5));
    }));
    controls.append(el('label', '', say('Colour', 'Color'), input));
  }
  for (const solar of [true, false]) {
    block(solar ? 'sun' : 'moon', solar ? say('Sun', 'Sol') : say('Moon', 'Luna'));
    range('size_multiplier', say('Size ×', 'Tamaño ×'), .25, solar ? 10 : 20, 1, .00025);
    range('brightness', say('Brightness', 'Brillo'), .1, 2);
    tint();
  }
  block('stars', say('Stars', 'Estrellas'));
  range('density', say('Density', 'Densidad'), 0, 6);
  range('brightness', say('Brightness', 'Brillo'), 0, 4);
  block('aurora', 'Aurora');
  range('intensity', say('Intensity', 'Intensidad'), 0, 3);
  range('body_hue_deg', say('Hue (°)', 'Tono (°)'), 0, 360, 155, 1);
  const bodies = Array.isArray(file.bodies) ? file.bodies : [];
  planet.textContent = bodies.length ? say('Remove first body', 'Quitar el primer astro') : say('Add a ringed planet', 'Añadir un planeta con anillos');
  if (bodies.length) {
    section = '';
    obj = firstBody(file).view;
    controls.append(el('h3', '', String(group(obj.name)[lang])));
    range('radius_deg', say('Radius (°)', 'Radio (°)'), .15, 12);
    range('ring_opening_deg', say('Ring opening (°)', 'Apertura (°)'), -85, 85, 18, 1);
    range('ring_extent', say('Ring extent', 'Extensión del anillo'), 1.3, 2.4, 2);
    range('ring_opacity', say('Ring opacity', 'Opacidad del anillo'), 0, 1, obj.type === 'ringed' ? .8 : 0);
    tint();
  }
  planet.onclick = () => {
    if (bodies.length) {
      const changes = group(file.body_adjustments);
      delete changes[String(group(bodies.shift()).id)];
      if (!Object.keys(changes).length) delete file.body_adjustments;
    } else bodies.push({ id: String(file.id).split(':')[0] + ':winter', type:'ringed', name:{en:'Winter',es:'Invierno'},
      radius_deg:6, tilt_deg:14, ring_opening_deg:24, tint_g:.85, tint_b:.59 });
    file.bodies = bodies;
    fields();
    display();
  };
}

function apply(source: string, reset: boolean, errorAt = out) {
  try {
    file = parseSky(source, lang, validate);
    if (reset) initial = structuredClone(file);
    fields();
    display(true);
    return true;
  } catch (error) {
    errorAt.textContent = error instanceof Error ? error.message : String(error);
    return false;
  }
}
const open = must<HTMLInputElement>('[data-open]');
open.onchange = async () => {
  const local = open.files?.[0];
  if (!local) return;
  open.value = '';
  if (local.size > maxBytes) { importError.textContent = say('Maximum 32 KiB', 'Máximo 32 KiB'); return; }
  try {
    const source = await local.text();
    if (apply(source, true, importError)) start.value = 'local';
  } catch { importError.textContent = say('Cannot read this file.', 'No se puede leer el archivo.'); }
};
text.oninput = () => { importError.textContent = ''; lock(true); out.textContent = say('Validate your edits before downloading.', 'Valida los cambios antes de descargar.'); };
must('[data-apply]').onclick = () => apply(text.value, false);
must('[data-revert]').onclick = () => apply(lastValid, false);
must('[data-reset]').onclick = () => apply(print(initial), false);
download.onclick = () => save('sky.json', print(file));
prepare();
const examples = await load<Record<string, Fields>>('/data/sky.json', out);
if (examples) {
  for (const id of Object.keys(examples)) {
    const label = id === 'ragnarok' ? 'Ragnarök' : id.split('_').map(w => w[0]?.toUpperCase() + w.slice(1)).join(' ');
    start.add(new Option(label, id));
    if (id === 'nine_realms') start.value = id;
  }
}
const own = new Option(say('Local file', 'Archivo local'), 'local');
own.disabled = true;
start.add(own);
start.onchange = () => {
  const selected = examples?.[start.value];
  apply(print(selected ? example(selected) : original()), true);
};
start.dispatchEvent(new Event('change'));
