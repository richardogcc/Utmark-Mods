// One sentence that says what a record is. The game's own words come first; the rest is told from its data.
import { type Entry, type Fields, type Json, type Lang, description, entries, find, isTable, kindOf, name, valueText } from './data.ts';
import { bedScenery, fieldKind } from './players/plant-kind.ts';
import { amounts } from './relations.ts';
import { human, num, seconds, worldMinutes } from './units.ts';

const list = (l: Lang, v: string[]): string =>
  v.length < 2 ? (v[0] ?? '') : `${v.slice(0, -1).join(', ')} ${l === 'es' ? (/^h?i/i.test(v.at(-1) ?? '') ? 'e' : 'y') : 'and'} ${v.at(-1)}`;
const goods = (l: Lang, v: Json | undefined): string =>
  list(l, amounts(v).map((a) => {
    const e = find('core:item', a.item);
    return `${num(l, a.count)} × ${e ? name(l, e) : a.item}`;
  }));
const word = (l: Lang, v: Json | undefined): string => (typeof v === 'string' ? (valueText[v]?.[l] ?? v) : String(v));
const n = (v: Json | undefined): number => (typeof v === 'number' ? v : 0);
const sentence = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1) + (/[.!?]$/.test(s) ? '' : '.');

export function summary(l: Lang, e: Entry): string {
  return description(l, e) ?? sentence(made(l, e));
}
function made(l: Lang, e: Entry): string {
  const es = l === 'es';
  const r = e.rec;
  const named = (kind: string, id: Json | undefined): string => {
    const x = find(kind, id);
    return x ? name(l, x) : String(id);
  };
  switch (e.kind) {
    case 'core:recipe': {
      const at = r.station === 'none' ? (es ? 'a mano' : 'by hand') : `${es ? 'en' : 'at'} ${word(l, r.station)}`;
      return es
        ? `${goods(l, r.inputs)}, ${at}, durante ${seconds(l, n(r.ticks) / 30)}: salen ${goods(l, r.outputs)}`
        : `${goods(l, r.inputs)}, ${at}, for ${seconds(l, n(r.ticks) / 30)}: it gives ${goods(l, r.outputs)}`;
    }
    case 'core:dish':
      return es
        ? `${goods(l, r.inputs) || 'Agua'} sobre el fuego (${word(l, r.utensil)}): ${goods(l, r.outputs) || 'agua lista para beber'} en ${seconds(l, n(r.seconds))}`
        : `${goods(l, r.inputs) || 'Water'} over the fire (${word(l, r.utensil)}): ${goods(l, r.outputs) || 'water fit to drink'} in ${seconds(l, n(r.seconds))}`;
    case 'core:producer': {
      const from = goods(l, r.inputs);
      const at = named('core:piece', r.piece);
      return es
        ? `${at}: ${from ? `con ${from} ` : ''}da ${goods(l, r.outputs)} en ${worldMinutes(l, n(r.minutes))}`
        : `${at}: ${from ? `from ${from} ` : ''}it gives ${goods(l, r.outputs)} in ${worldMinutes(l, n(r.minutes))}`;
    }
    case 'core:build_category': {
      const inside = entries('core:piece').filter((p) => p.rec.category === r.id).length;
      return es ? `Una sección del catálogo de construcción, con ${inside} piezas del juego` : `A section of the building catalogue, with ${inside} pieces of the game`;
    }
    case 'core:calendar':
      return es
        ? `Un año de ${n(r.year_days)} días, con el sol de una latitud de ${num(l, n(r.latitude_deg))}° y el solsticio el día ${n(r.solstice_day)}`
        : `A year of ${n(r.year_days)} days, with the sun of a latitude of ${num(l, n(r.latitude_deg))}° and the solstice on day ${n(r.solstice_day)}`;
    case 'core:season':
      return es ? `Una de las estaciones del año. Empieza el día ${n(r.first_day)}` : `One of the seasons of the year. It begins on day ${n(r.first_day)}`;
    case 'core:marine_body': {
      const length = num(l, n(r.length_mm) / 1000);
      const span = num(l, n(r.half_span_mm) * 2 / 1000);
      return es ? `Perfil de nado de ${length} m de longitud y ${span} m de envergadura`
        : `Swimming profile ${length} m long with a span of ${span} m`;
    }
    case 'core:marine_species': {
      const depth = num(l, n(r.min_depth_mm) / 1000);
      if (r.group_max === 1)
        return es ? `Nada en solitario en aguas de al menos ${depth} m de profundidad`
          : `Swims alone in water at least ${depth} m deep`;
      if (r.group_min === 1 && r.group_max === 2)
        return es ? `Nada en solitario o en pareja en aguas de al menos ${depth} m de profundidad`
          : `Swims alone or in pairs in water at least ${depth} m deep`;
      return es ? `Viaja en grupos de ${n(r.group_min)} a ${n(r.group_max)} en aguas de al menos ${depth} m de profundidad`
        : `Travels in groups of ${n(r.group_min)} to ${n(r.group_max)} in water at least ${depth} m deep`;
    }
    case 'core:fauna':
      return es
        ? `${word(l, r.behaviour) === 'huye' ? 'Un animal que huye' : 'Una criatura que ataca'}, con ${human(l, e.kind, 'health', r.health) ?? ''} de salud. Corre a ${human(l, e.kind, 'run_mms', r.run_mms) ?? ''}`
        : `${r.behaviour === 'prey' ? 'An animal that flees' : 'A creature that attacks'}, with ${human(l, e.kind, 'health', r.health) ?? ''} of health. It runs at ${human(l, e.kind, 'run_mms', r.run_mms) ?? ''}`;
    case 'core:flora': {
      const yields = [...new Set((!bedScenery(e) && Array.isArray(r.yields) ? r.yields : []).map((x) => named('core:item', x)))];
      const what = sentence(word(l, fieldKind(e))).replace('.', '');
      const tall = human(l, e.kind, 'height_mm', r.height_mm) ?? '';
      return es
        ? `${what} de ${tall} de alto${yields.length ? `. Da ${list(l, yields)}` : ''}`
        : `${what}, ${tall} tall${yields.length ? `. It gives ${list(l, yields)}` : ''}`;
    }
    case 'core:livestock':
      return es ? `Cómo se cría: ${named('core:fauna', r.species)}` : `How it is kept: ${named('core:fauna', r.species)}`;
    case 'core:piece':
      return es
        ? `La pone el mundo, no el jugador: no está en el catálogo de construcción. Mide ${size(l, r)}`
        : `The world places it, not the player: it is not in the building catalogue. It measures ${size(l, r)}`;
    case 'core:ground': {
      const pace = num(l, n(r.speed_milli) / 10);
      return es ? `Sobre este suelo se camina al ${pace} % del paso normal` : `On this ground people walk at ${pace} % of their pace`;
    }
    case 'core:profession': {
      const g = list(l, (Array.isArray(r.goods) ? r.goods : []).filter(isTable).map((x) => named('core:item', x.item)));
      return es
        ? `Se le encuentra de ${n(r.from)} a ${n(r.to)} h${g ? ` y ofrece ${g}` : ''}`
        : `Found from ${n(r.from)} to ${n(r.to)} h${g ? `, offering ${g}` : ''}`;
    }
    case 'core:promise': {
      const ends = (Array.isArray(r.ends) ? r.ends : []).filter(isTable) as Fields[];
      return es
        ? `La pide: ${named('core:profession', r.who)}. Se puede cumplir de ${ends.length === 1 ? 'una manera' : `${ends.length} maneras`}${r.days ? ` en ${n(r.days)} días` : ''}`
        : `Asked by: ${named('core:profession', r.who)}. It can be kept in ${ends.length === 1 ? 'one way' : `${ends.length} ways`}${r.days ? ` within ${n(r.days)} days` : ''}`;
    }
    case 'core:water':
      return es
        ? `${r.drinkable ? 'Se puede beber' : 'No quita la sed'}: cada trago ${n(r.gulp) >= 0 ? 'da' : 'quita'} ${num(l, Math.abs(n(r.gulp)) / 1000)} puntos de hidratación`
        : `${r.drinkable ? 'It can be drunk' : 'It does not quench thirst'}: each gulp ${n(r.gulp) >= 0 ? 'gives' : 'takes'} ${num(l, Math.abs(n(r.gulp)) / 1000)} points of drink`;
    default:
      return kindOf(e.kind)[l].intro;
  }
}
const size = (l: Lang, r: Fields): string => [r.size_x_mm, r.size_y_mm, r.size_z_mm].map((v) => num(l, n(v) / 1000)).join(' × ') + ' m';
