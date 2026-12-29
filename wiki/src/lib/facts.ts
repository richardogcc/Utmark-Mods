// The few facts worth reading first about each kind of record, with a plain label. The rest is in the table of fields.
import { type Entry, type FieldDecl, type Json, type Lang, kindDecl, kindOf, name, withId } from './data.ts';
import { num } from './units.ts';

const labels: Record<string, readonly (readonly [field: string, en: string, es: string])[]> = {
  item: [['category', 'Category', 'Categoría'], ['weight_g', 'Weight', 'Peso'], ['stack_max', 'In one stack', 'En una pila'], ['durability', 'Durability', 'Durabilidad'], ['fresh_hours', 'Stays fresh', 'Se conserva'], ['tags', 'Tags', 'Etiquetas'], ['salvage_station', 'Taken apart at', 'Se deshace en']],
  weapon: [['damage', 'Damage', 'Daño'], ['reach_mm', 'Reach', 'Alcance'], ['cooldown_ticks', 'Between blows', 'Entre golpes'], ['stamina', 'Effort of a blow', 'Esfuerzo de un golpe'], ['sweep_deg', 'Sweep', 'Barrido'], ['guard_milli', 'Stopped by the guard', 'Detiene la guardia'], ['knockback_mm', 'Pushes back', 'Empuja'], ['iron', 'Iron', 'De hierro']],
  bow: [['damage_min', 'Damage, short draw', 'Daño, tensado corto'], ['damage_max', 'Damage, full draw', 'Daño, tensado completo'], ['draw_ticks', 'Full draw', 'Tensado completo'], ['speed_max_mms', 'Speed of the arrow', 'Velocidad de la flecha'], ['stamina', 'Effort of a shot', 'Esfuerzo de un disparo'], ['arrow', 'Arrow', 'Flecha']],
  tool: [['chop', 'Woodcutting', 'Tala'], ['mine', 'Mining', 'Minería'], ['dig', 'Digging', 'Cavado'], ['cut', 'Cutting', 'Corte'], ['swing_ticks', 'Each swing', 'Cada golpe'], ['stamina', 'Effort of a swing', 'Esfuerzo de un golpe'], ['reach_mm', 'Reach', 'Alcance']],
  food: [['satiety', 'Food', 'Alimento'], ['health', 'Health', 'Salud'], ['hydration', 'Drink', 'Hidratación'], ['effect', 'Effect', 'Efecto']],
  wearable: [['slot', 'Worn on', 'Se lleva en'], ['insulation_mc', 'Warmth', 'Abrigo'], ['wet_insulation_pct', 'Warmth when wet', 'Abrigo mojado'], ['protection_pct', 'Protection', 'Protección'], ['burden_g', 'Burden', 'Lastre'], ['footing_pct', 'Footing', 'Agarre']],
  vessel: [['sips', 'Sips', 'Tragos'], ['sip', 'Each sip', 'Cada trago'], ['starter', 'Carried from the start', 'Se lleva al empezar']],
  rod: [['min_cast_mm', 'Shortest cast', 'Lance más corto'], ['max_cast_mm', 'Longest cast', 'Lance más largo'], ['cast_stamina', 'Effort of a cast', 'Esfuerzo de un lance'], ['snap_wear', 'Wear when the line snaps', 'Desgaste si se parte el sedal']],
  bait: [['speed_milli', 'Pace of the bites', 'Ritmo de las picadas'], ['automatic', 'Used by itself', 'Se usa solo'], ['favours', 'Chance by fish', 'Probabilidad por pez']],
  recipe: [['station', 'Made at', 'Se hace en'], ['ticks', 'Takes', 'Tarda'], ['stand_in', 'Without a station, with', 'Sin puesto, con']],
  dish: [['utensil', 'Cooked on', 'Se cocina en'], ['seconds', 'Ready in', 'Listo en'], ['burn_s', 'Burns after', 'Se quema después de'], ['water', 'Sips of water', 'Tragos de agua'], ['sea', 'Sea water serves', 'Sirve agua de mar']],
  producer: [['piece', 'Made in', 'Se hace en'], ['minutes', 'Each batch', 'Cada tanda'], ['capacity', 'Batches at a time', 'Tandas a la vez'], ['water', 'Water', 'Agua']],
  piece: [['category', 'In the catalogue', 'En el catálogo'], ['station', 'Works as', 'Funciona como'], ['size_x_mm', 'Width', 'Ancho'], ['size_y_mm', 'Height', 'Alto'], ['size_z_mm', 'Depth', 'Fondo'], ['refund_milli', 'Returned when taken down', 'Se recupera al desmontar'], ['storage_slots', 'Room for', 'Huecos'], ['comfort', 'Comfort', 'Comodidad']],
  flora: [['kind', 'Is a', 'Es'], ['height_mm', 'Height', 'Altura'], ['strike_work', 'Work to break it', 'Trabajo para romperla'], ['strike_tools', 'Broken with', 'Se rompe con'], ['regrow_days', 'Grows back in', 'Rebrota en'], ['alt_min_cm', 'From', 'Desde'], ['alt_max_cm', 'Up to', 'Hasta']],
  fauna: [['behaviour', 'Behaviour', 'Comportamiento'], ['health', 'Health', 'Salud'], ['walk_mms', 'Walks at', 'Camina a'], ['run_mms', 'Runs at', 'Corre a'], ['length_mm', 'Length', 'Largo'], ['sight_mm', 'Sees up to', 'Ve hasta'], ['bite_damage', 'Bite', 'Mordisco'], ['group_max', 'Largest group', 'Grupo mayor'], ['spawn_weight', 'Share of the wildlife', 'Peso en la fauna']],
  livestock: [['species', 'Animal', 'Animal'], ['product', 'Gives', 'Da'], ['product_days', 'Every', 'Cada'], ['tame_feeds', 'Tamed after feeding', 'Se amansa tras alimentarlo'], ['breed_days', 'Breeds after', 'Cría tras'], ['grow_days', 'Grown in', 'Crece en']],
  fish: [['active', 'Bites', 'Pica'], ['waters', 'Waters', 'Aguas'], ['grams_min', 'Lightest', 'El menor'], ['grams_max', 'Heaviest', 'El mayor'], ['min_depth_mm', 'From a depth of', 'Desde una profundidad de'], ['max_depth_mm', 'Down to', 'Hasta'], ['strength_milli', 'Strength on the line', 'Fuerza en el sedal']],
  region: [['biome', 'Biome', 'Bioma'], ['air_mc', 'Air', 'Aire'], ['wind_milli', 'Wind', 'Viento'], ['damp_milli', 'Damp', 'Humedad'], ['mist_milli', 'Mist', 'Niebla'], ['squall', 'Sudden weather', 'Tiempo repentino'], ['find_item', 'Only found here', 'Solo se encuentra aquí']],
  ground: [['material', 'Material', 'Material'], ['biome', 'Biome', 'Bioma'], ['speed_milli', 'Pace', 'Paso'], ['rain_speed_milli', 'Pace in the rain', 'Paso con lluvia'], ['priority', 'Priority', 'Prioridad']],
  water: [['source', 'Source', 'Fuente'], ['drinkable', 'Drinkable', 'Potable'], ['gulp', 'Each gulp', 'Cada trago'], ['effect', 'Effect', 'Efecto']],
  calendar: [['year_days', 'The year lasts', 'El año dura'], ['solstice_day', 'Solstice', 'Solsticio'], ['latitude_deg', 'Latitude', 'Latitud'], ['winter_cooling_mc', 'Winter is colder by', 'El invierno enfría']],
  season: [['first_day', 'Begins on day', 'Empieza el día']],
  festival: [['from_day', 'From day', 'Desde el día'], ['from', 'At', 'Al'], ['to_day', 'To day', 'Hasta el día'], ['to', 'At', 'Al']],
  profession: [['yard', 'Lives', 'Vive en'], ['work', 'Seen', 'Se le ve'], ['from', 'From, hour', 'Desde, hora'], ['to', 'To, hour', 'Hasta, hora'], ['deals', 'Trades a day', 'Trueques al día'], ['need', 'Their house needs', 'Su casa necesita'], ['mends', 'Mends tools of', 'Repara herramientas de']],
  errand: [['yard', 'Asked in', 'Se pide en'], ['need', 'When they need', 'Cuando necesitan']],
  promise: [['who', 'Asked by', 'Lo pide'], ['days', 'Time to keep it', 'Plazo'], ['place', 'Place', 'Lugar'], ['standing', 'Favour needed', 'Favor necesario']],
  ware: [['count', 'For a piece of silver', 'Por una pieza de plata'], ['silver', 'Silver', 'Plata'], ['price', 'In fish', 'En pescado'], ['need', 'Bought for', 'Se compra por'], ['made', 'Made in', 'Se hace en'], ['cargo', 'Travelling merchant', 'Mercader ambulante']],
  effect: [['duration_s', 'Lasts', 'Dura'], ['stacking', 'When repeated', 'Al repetirse'], ['max_stacks', 'Stacks up to', 'Se acumula hasta'], ['harmful', 'Harmful', 'Perjudicial'], ['health_regen', 'Health each second', 'Salud por segundo'], ['stamina_max', 'Stamina', 'Aguante'], ['warmth_mc', 'Warmth', 'Calor'], ['group', 'Group', 'Grupo']],
  achievement: [['group', 'Group', 'Grupo'], ['hidden', 'Hidden', 'Oculto']],
  vitals: [['start_satiety', 'Food at the start', 'Alimento al empezar'], ['start_hydration', 'Drink at the start', 'Hidratación al empezar'], ['carry_g', 'Carries', 'Carga'], ['fall_safe_mm', 'Falls without harm', 'Cae sin daño'], ['fall_lethal_mm', 'Dies from a fall of', 'Muere al caer']],
  gait: [['walk_mms', 'Walks at', 'Camina a'], ['jog_mms', 'Jogs at', 'Trota a'], ['sprint_mms', 'Sprints at', 'Corre a'], ['crouch_mms', 'Crouched, at', 'Agachado, a'], ['dodge_mms', 'Dodges at', 'Esquiva a']],
  wilds: [['spawn_every_ticks', 'Looks for room every', 'Busca sitio cada'], ['spawn_min_mm', 'Nearest', 'Lo más cerca'], ['spawn_max_mm', 'Farthest', 'Lo más lejos'], ['max_near', 'Animals nearby', 'Animales cerca'], ['fist_damage', 'Damage of a fist', 'Daño de un puño']],
  build_category: [['order', 'Order', 'Orden']],
  notice_kind: [['on', 'Appears with', 'Aparece con'], ['look', 'Look', 'Aspecto'], ['duration_ms', 'Lasts', 'Dura']],
};
// A nought in these says something; in the rest it only says that the field is not used.
export const NOUGHT = new Set(['priority', 'from', 'to', 'first_day', 'from_day', 'to_day', 'solstice_day', 'order', 'alt_min_cm', 'min_depth_mm', 'air_mc']);

export interface Fact {
  field: FieldDecl;
  label: string;
  value: Json;
}
for (const [k, list] of Object.entries(labels)) {
  const known = new Set(kindDecl(`core:${k}`).fields.map((f) => f.name));
  for (const [f] of list) if (!known.has(f)) throw new Error(`facts: ${k} has no field ${f}`);
}
export function facts(l: Lang, e: Entry): Fact[] {
  const out: Fact[] = [];
  for (const [field, en, es] of labels[e.kind.slice(5)] ?? []) {
    const decl = kindDecl(e.kind).fields.find((f) => f.name === field);
    const value = e.rec[field];
    if (!decl || value === undefined || value === '' || value === 'none' || value === false) continue;
    if (Array.isArray(value) && !value.length) continue;
    if (value === 0 && !NOUGHT.has(field)) continue;
    out.push({ field: decl, label: l === 'es' ? es : en, value });
  }
  return out;
}
export const factTitle = (l: Lang, kind: string): string => kindOf(kind)[l].one;
/** The columns that a list of this kind can show and sort by. */
export const columns = (l: Lang, kind: string): { field: string; label: string }[] =>
  (labels[kind.slice(5)] ?? []).map(([field, en, es]) => ({ field, label: l === 'es' ? es : en }));
/** What a bait does to each fish, the most drawn first: `Cod ×2.2, herring ×0.2`. One hundred is the usual chance. */
export const drawn = (l: Lang, v: object): string =>
  Object.entries(v as Record<string, number>)
    .toSorted((a, b) => b[1] - a[1])
    .map(([id, pct]) => {
      const e = withId(id)[0];
      return `${e ? name(l, e) : id} ×${num(l, pct / 100)}`;
    })
    .join(', ');
