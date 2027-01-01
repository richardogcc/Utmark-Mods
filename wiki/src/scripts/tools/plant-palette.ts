import type { Control } from './fields.ts';
import type { FieldRule, Fields, KindRule, Rules } from '../../lib/check/types.ts';
import { pigment, rgb, seasonalLook, withLookDefaults } from '../../lib/plant-look.ts';
import { el, say } from './kit.ts';

// The text box also accepts seasons added by mods. Toggling a core
// season must leave those ids intact, including their relative order.
export function calendarField(c: Control, f: FieldRule, panel: HTMLElement, rules: Rules) {
  const field = c.at;
  if (!(field instanceof HTMLInputElement)) return field;
  const ids = () => {
    const list = c.value() ?? f.default;
    return Array.isArray(list) ? list : [];
  };
  const group = el('div', 'plant-calendar');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', f.name);
  for (const id of panel.dataset.habitat!.split(' ')) {
    const box = el('input');
    box.type = 'checkbox';
    box.value = id;
    const reflect = () => { box.checked = ids().includes(id); };
    reflect();
    field.addEventListener('input', reflect);
    box.addEventListener('input', () => {
      const current = ids();
      const next = box.checked ? [...current, id] : current.filter(x => x !== id);
      field.value = next.length ? next.join(', ') : '[]';
    });
    group.append(el('label', 'tick', box, rules.ids['core:season']?.find(([key]) => key === id)?.[1] ?? id));
  }
  return el('div', '', field, group);
}

// Keep the hex field as the sole source of exported values. An absent
// optional tone must stay absent until the author actually picks one.
export function colourField(kind: KindRule, name: string, field: HTMLElement) {
  if (kind.id !== 'core:plant_look' || !pigment(name) || !(field instanceof HTMLInputElement)) return field;
  const pick = el('input');
  pick.type = 'color';
  pick.setAttribute('aria-label', say('Pick a colour for ', 'Elige un color para ') + name);
  const reflect = () => {
    const value = field.value.trim() || field.placeholder;
    pick.value = rgb(value) ? value : '#000000';
    pick.classList.toggle('unset', !rgb(value));
  };
  reflect();
  field.addEventListener('input', reflect);
  pick.addEventListener('input', () => {
    field.value = pick.value;
    reflect();
  });
  return el('div', 'plant-pigment', field, pick);
}

export function plantPalette(panel: HTMLElement, kind: KindRule, rec: Fields, rules: Rules) {
  const look = withLookDefaults(kind, rec);
  const calendar = el('dl', 'site-seasons');
  for (const id of panel.dataset.habitat!.split(' ')) {
    const season = rules.ids['core:season']?.find(([key]) => key === id)?.[1] ?? id;
    const state = seasonalLook(look, id);
    const row = el('dd', 'plant-tones');
    function tone(key: string) {
      const colour = look[key];
      if (!rgb(colour)) return;
      const chip = el('span');
      chip.style.backgroundColor = colour;
      row.append(el('span', '', chip, el('code', '', key + ' ' + colour)));
    }
    const shelf = look.habit === 'cap' && look.cap === 'shelf';
    const litter = look.habit === 'litter';
    const wood = litter && (look.piece === 'cone' || look.piece === 'twig');
    if (!shelf && (!litter || wood)) tone('stem_colour');
    if (look.habit === 'cap' || (litter && !wood) || look.habit === 'cushion' || look.habit === 'floating') {
      tone('leaf_colour');
      tone('leaf_colour_2');
      if (look.habit === 'cap' && !shelf && Number(look.cap_spots) > 0) tone('flower_colour');
    } else if (!litter && look.leaf !== 'none') {
      if (state.foliage === 'bare') row.append(el('span', '', say('Bare stems', 'Tallos sin hojas')));
      else if (state.foliage === 'brown') row.append(el('span', '', say('Dry leaves', 'Hojas secas')));
      else if (state.foliage === 'autumn') tone('autumn_colour');
      else {
        tone('leaf_colour');
        tone('leaf_colour_2');
      }
    }
    if (!litter && look.habit !== 'cap') {
      if (state.adorned) {
        tone('fruit_colour');
        tone('fruit_colour_2');
      } else if (state.bloom) {
        tone('flower_colour');
        tone('flower_centre');
      } else if (state.green) tone('unripe_colour');
    }
    calendar.append(el('dt', '', season), row);
  }
  panel.append(el('legend', '', say('Seasonal palette', 'Paleta estacional')), calendar,
    el('p', 'hint', say('Base colours for a decorative plant. The species controls presence and harvest. Lighting, snow and variation change the result in game.',
      'Colores base de una planta decorativa. La especie determina la presencia y la cosecha. La luz, la nieve y las variaciones cambian el resultado en el juego.')));
}
