import type { Fields } from '../../lib/check/types.ts';
import { familyMember, shelfPass, visitBands } from '../../lib/check/marine.ts';
import { el, num, say } from './kit.ts';

// This fieldset lives in the record form. Keep preview inputs out of the editor and its exported JSON.
export function marinePreview(panel: HTMLElement, kind: string, r: Fields): void {
  const result = el('p', 'small');
  result.setAttribute('aria-live', 'polite');
  const controls = el('div', 'site-bands');
  const range = (label: string, low: number, high: number, start: number, unit: string, parent = controls) => {
    const x = el('input');
    x.type = 'range';
    x.min = String(low);
    x.max = String(high);
    x.valueAsNumber = start;
    x.disabled = low === high;
    const value = el('b');
    const sync = () => {
      value.textContent = num(x.valueAsNumber) + unit;
      x.setAttribute('aria-valuetext', value.textContent);
    };
    sync();
    x.addEventListener('input', sync);
    parent.append(el('label', '', label, value, x));
    return () => x.valueAsNumber;
  };
  function previewOnly(group: HTMLElement, update: () => void): void {
    group.addEventListener('input', e => { e.stopPropagation(); update(); });
    group.addEventListener('change', e => e.stopPropagation());
    update();
  }
  function present(title: string, explain: string, read: () => string): void {
    panel.append(el('legend', '', title), controls, result, el('p', 'hint', explain));
    previewOnly(controls, () => { result.textContent = read(); });
  }
  if (kind === 'core:marine_body') {
    // CharacterConfig::height (ADR 0156) and BoatSpec::length_m in boat_motion.cpp.
    const options: [string, number][] = JSON.parse(panel.dataset.lengths ?? '[]');
    const chosen = Number(r.length_mm);
    const sizes: [string, number][] = [[say('Your swimmer', 'Tu animal'), chosen],
      [say('Standing player', 'Personaje de pie'), 1800], ['Færing', 5000], ['Karve', 10000],
      ...options.sort((a, b) => a[1] - b[1])];
    const max = Math.max(...sizes.map(([, mm]) => mm));
    const chart = el('div', 'sea-scale');
    for (const [label, mm] of sizes) {
      const bar = el('span');
      bar.style.width = mm / max * 100 + '%';
      const track = el('div', 'site-track', bar);
      track.setAttribute('aria-hidden', 'true');
      chart.append(el('div', '', label, el('b', '', num(mm / 1000) + ' m'), track));
    }
    const width = num(Number(r.half_span_mm) * 2 / 1000);
    const height = num((Number(r.above_mm) + Number(r.below_mm)) / 1000);
    panel.append(el('legend', '', say('Compare lengths', 'Compara las longitudes')),
      el('p', 'small', say(`Your swimmer needs a width of ${width} m and a height of ${height} m, including moving fins.`,
        `Tu animal necesita ${width} m de ancho y ${height} m de alto, incluidas las aletas en movimiento.`)),
      chart, el('p', 'hint', say('Swimming envelopes, hull lengths and standing height share a scale.',
        'El espacio de nado, la eslora del casco y la estatura se muestran a la misma escala.')));
  } else if (kind === 'core:marine_habitat') {
    const warmth = range(say('Cold to mild', 'De frío a templado'), 0, 100, 50, '%');
    const roll = range(say('Visitor roll', 'Tirada de visita'), 0, 999, 100, '');
    const every = Number(r.resident_every);
    const resident = every ? say(`Residents at one in ${every} candidate sites.`, `Residentes en uno de cada ${every} lugares candidatos.`)
      : say('No residents.', 'Sin residentes.');
    present(say('Seasonal visitors', 'Visitantes estacionales'),
      resident + say(' Both thresholds use the same roll. The route still needs open water and enough depth.',
        ' Ambos umbrales usan la misma tirada. La ruta aún necesita mar abierto y profundidad suficiente.'), () => {
        const { regular, withSchool } = visitBands(r, warmth() * 10);
        const outcome = roll() < regular ? say('Passes the visitor roll without a school.', 'Supera la tirada de visita sin banco de peces.')
          : roll() < withSchool ? say('Only visits with a seasonal school.', 'Solo hay visita con un banco estacional.')
          : say('No visit.', 'Sin visita.');
        const a = num(regular / 10), b = num(withSchool / 10);
        return say(`Without fish ${a}%. With a school ${b}%. `, `Sin peces ${a} %. Con banco ${b} %. `) + outcome;
      });
    const shelf = el('div', 'site-bands');
    const draw = range(say('Route roll', 'Tirada de ruta'), 0, 999, 349, '', shelf);
    const cold = range(say('Winter factor', 'Factor invernal'), 0, 100, 50, '%', shelf);
    const route = el('div', 'sea-scale');
    route.setAttribute('aria-live', 'polite');
    const cases = (['dolphin', 'humpback'] as const).map(profile => {
      const label = profile === 'dolphin' ? say('Dolphin', 'Delfín') : say('Humpback', 'Yubarta');
      const marker = el('span');
      const track = el('div', 'site-track', marker);
      track.setAttribute('aria-hidden', 'true');
      const readout = el('b');
      route.append(el('div', '', label, readout, track));
      return () => {
        const { share, eligible, south, moving } = shelfPass(r, profile, draw(), cold() * 10);
        marker.hidden = south === 0;
        marker.style.width = south / 5 + '%';
        const where = !eligible ? say('No crossing', 'Sin travesía')
          : moving ? say(`${num(south)} m south`, `${num(south)} m al sur`)
          : south ? say('South end · 500 m', 'Extremo sur · 500 m') : say('North end · 0 m', 'Extremo norte · 0 m');
        const chance = num(share / 10);
        readout.textContent = say(`${chance}% selected · ${where}`, `${chance} % de selección · ${where}`);
      };
    });
    const updateRoute = () => cases.forEach(refresh => refresh());
    const allResident = Number(r.resident_every) === 1;
    const hint = allResident ? say('All sites have residents. Only visitors can cross.',
      'Todos los lugares tienen residentes. Solo pueden migrar los visitantes.')
      : say('Compare the same habitat on two patrols. Assume a visitor, a free destination and a clear route. Winter moves the centre up to 500 m south.',
        'Compara el mismo hábitat en dos patrullas. Suponemos un grupo visitante, un destino libre y el paso despejado. El invierno desplaza el centro hasta 500 m al sur.');
    panel.append(el('h3', '', say('Seasonal crossing', 'Travesía estacional')), el('p', 'hint', hint));
    if (!allResident) {
      panel.append(shelf, route);
      previewOnly(shelf, updateRoute);
    }
  } else if (kind === 'core:marine_species') {
    const count = range(say('Group size', 'Tamaño del grupo'), Number(r.group_min), Number(r.group_max), Number(r.group_min), '');
    const minimum = Number(r.min_depth_mm) / 1000;
    const depth = range(say('Depth', 'Profundidad'), 0, Math.max(50, Math.ceil(minimum * 2)), Math.ceil(minimum), ' m');
    const seconds = range(say('At cruising speed', 'A velocidad de crucero'), 1, 120, 10, ' s');
    present(say('Test a crossing', 'Prueba de travesía'),
      say(`Minimum depth ${num(minimum)} m. Straight course, no obstacles. Sliders only affect this preview.`,
        `Profundidad mínima de ${num(minimum)} m. Trayecto recto sin obstáculos. Los controles solo afectan a esta vista previa.`), () => {
        if (depth() < minimum) return say('Too shallow to enter.', 'No hay profundidad suficiente.');
        const distance = num(seconds() * Number(r.cruise_mms) / 1000);
        return say(`Group of ${count()}. Each travels ${distance} m.`, `Grupo de ${count()}. Cada animal recorre ${distance} m.`);
      });
    const family = el('div', 'site-bands sea-family');
    const names = {
      female: say('Female', 'Hembra'), male: say('Male', 'Macho'),
      juvenile: say('Juvenile', 'Juvenil'), calf: say('Calf', 'Cría'),
    };
    // Keep the controls mounted so a change of size preserves rolls and keyboard focus.
    const rolls = [12, 38, 84, 55, 6, 73, 24];
    const slots = Array.from({ length: Number(r.group_max) }, (_, i) => {
      const title = el('strong'), body = el('code');
      const card = el('div', '', title, body);
      const roll = i ? range(say(`Roll ${i + 1}`, `Tirada ${i + 1}`), 0, 99, rolls[(i - 1) % rolls.length], '', card) : () => 0;
      family.append(card);
      return { title, body, card, roll };
    });
    function updateFamily() {
      let last: ReturnType<typeof familyMember>['role'] | undefined;
      const n = count();
      for (const [i, slot] of slots.entries()) {
        slot.card.hidden = i >= n;
        if (slot.card.hidden) continue;
        const { role, body } = familyMember(r, last, slot.roll());
        const mother = role === 'calf' ? say(` · mother ${i}`, ` · madre ${i}`) : '';
        last = role;
        if (role === slot.card.dataset.role) continue;
        slot.card.dataset.role = role;
        slot.title.textContent = `${i + 1}. ${names[role]}${mother}`;
        slot.body.textContent = body;
      }
    }
    controls.addEventListener('input', updateFamily);
    previewOnly(family, updateFamily);
    panel.append(el('h3', '', say('Build a family', 'Forma una familia')),
      el('p', 'hint', say('A female leads. Change a roll to see how it affects the next animal. Only the game chooses the actual family.',
        'Una hembra guía al grupo. Cambia una tirada y observa cómo afecta al siguiente animal. El juego elige la familia real.')), family);
  }
}
