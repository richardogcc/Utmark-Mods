// What the contract of a Lua function or event means for somebody who is going to write a script.
import { kindEvents, kindFunctions } from './context.ts';
import { onlyIn } from './event-notes.ts';
import { type Both, type Lang, type LuaFunction, type Structure, eventText, kinds, lua, read, structures } from './data.ts';

export interface Note {
  lead: string;
  none?: string;
  errors?: string[];
  params?: Record<string, string>;
}
export const notes = read<Record<string, Both<Note> & { code: string[] }>>('editorial/functions.json');
const common = read<Record<string, Both>>('editorial/params.json');

export const functionNamed = (name: string): LuaFunction => {
  const f = lua.functions.find((x) => x.name === name);
  if (!f) throw new Error(`no function ${name}`);
  return f;
};
export const space = (name: string): string => name.slice(0, name.lastIndexOf('.'));

export interface Param {
  name: string;
  type: string;
  optional: boolean;
  text: string;
}
/** "a:integer,b?:fun(x: T, y: U)" as a list. Commas inside brackets belong to the type. */
export function params(lang: Lang, f: LuaFunction): Param[] {
  const out: Param[] = [];
  let depth = 0;
  let from = 0;
  const add = (part: string): void => {
    const at = part.indexOf(':');
    if (at < 0) return;
    const raw = part.slice(0, at);
    const name = raw.replace('?', '');
    const text = notes[f.name]?.[lang].params?.[name] ?? common[name]?.[lang];
    if (!text) throw new Error(`${f.name}: nothing written about ${name}`);
    out.push({ name, type: part.slice(at + 1), optional: raw.endsWith('?'), text });
  };
  [...f.args].forEach((c, i) => {
    if ('({'.includes(c)) depth++;
    else if (')}'.includes(c)) depth--;
    else if (c === ',' && !depth) {
      add(f.args.slice(from, i));
      from = i + 1;
    }
  });
  if (f.args) add(f.args.slice(from));
  return out;
}

const ACTIONS = new Set(
  ('log.info inventory.give inventory.remove inventory.swap inventory.wear inventory.mend status.apply status.remove economy.exchange players.heal ' +
    'sky.play_shared_event sky.stop_shared_event ' +
    'marine.start_migration marine.spawn_group marine.dismiss marine.set_behavior combat.damage survival.exert mods.publish entities.place entities.remove entities.hinge flora.harvest').split(' '),
);
const WRITES = new Set(['storage.set', 'storage.remove', 'storage.patch']);
const QUERIES = new Set(
  'world.at world.air weather.at weather.player ocean.at ocean.is_navigable marine.nearby npcs.nearby settlements.nearby economy.market entities.nearby apparitions.spawn apparitions.spawn_near'.split(' '),
);
const TIMERS = new Set(['time.after', 'time.every']);
const SAYS = new Set(
  ('ui.notify players.notify ui.story ui.panel ui.table ui.indicator ui.clear dialogue.show dialogue.offer dialogue.submit map.mark map.remove audio.play audio.stop ' +
    'sky.set_component sky.set_profile sky.transition sky.hide_body sky.show_body sky.play_event sky.stop_event ' +
    'commands.reply apparitions.spawn apparitions.spawn_near apparitions.fade apparitions.dismiss events.cancel recipes.duration fishing.window fishing.bonus time.cancel modify.scale modify.add modify.cancel').split(' '),
);
const GUIDE = new Set(['flora.list', 'flora.get', 'flora.habitat', 'flora.seasons', 'marine.species', 'marine.get_species', 'marine.habitat', 'marine.body']);
const LOADING = /^(events|time)\.|^mods\.(api|supports|setting|context|budget)$/;

export type Way = 'read' | 'act' | 'keep' | 'listen';
export const way = (f: LuaFunction): Way =>
  /^events\.(on|once|filter|off)$/.test(f.name) || TIMERS.has(f.name) ? 'listen' : WRITES.has(f.name) ? 'keep' : ACTIONS.has(f.name) || SAYS.has(f.name) ? 'act' : 'read';
export const wayText: Record<Way, Both> = {
  read: { en: 'Reads', es: 'Lee' },
  act: { en: 'Acts', es: 'Actúa' },
  keep: { en: 'Stores', es: 'Guarda' },
  listen: { en: 'Listens', es: 'Escucha' },
};
export const sideText: Record<string, Both> = {
  S: { en: 'Server', es: 'Servidor' },
  C: { en: 'Client', es: 'Cliente' },
  B: { en: 'Both', es: 'Ambos' },
};

const s = lua.limits.script ?? {};
export function cost(lang: Lang, f: LuaFunction): string {
  const es = lang === 'es';
  const one = es ? `Una de las ${s.calls} llamadas de cada tick` : `One of the ${s.calls} calls of each tick`;
  const and = (en: string, sp: string): string => `${one} ${es ? `y ${sp}` : `and ${en}`}.`;
  if (WRITES.has(f.name)) return and(`one of the ${s.writes} writes`, `una de las ${s.writes} escrituras`);
  if (TIMERS.has(f.name)) return and(`one of the ${s.timers} timers that a script may keep`, `uno de los ${s.timers} temporizadores que puede tener un script`);
  if (GUIDE.has(f.name)) return and(`one of ${s.lookups} content lookups`, `una de las ${s.lookups} consultas de contenido`);
  if (f.name === 'flora.nearby' || f.name === 'flora.harvest')
    return and('one spatial query and one server action', 'una consulta espacial y una acción del servidor');
  if (QUERIES.has(f.name))
    return `${and(`one of the ${s.queries} queries about places`, `una de las ${s.queries} consultas sobre lugares`)} ${
      es ? 'Entre todos los mods hay 400 consultas por tick: guarda el resultado en vez de repetirlo.' : 'All mods share 400 queries in a tick: keep the answer instead of asking again.'
    }`;
  if (f.side === 'C' && f.name.startsWith('sky.') && way(f) === 'act')
    return and('one of four sky change attempts per script per 30 ticks', 'uno de los cuatro intentos de cambio del cielo por script cada 30 ticks');
  if (ACTIONS.has(f.name) && f.side !== 'C') return and(`one of the ${s.actions} actions on the server`, `una de las ${s.actions} acciones en el servidor`);
  return `${one}.`;
}

export function coop(lang: Lang, f: LuaFunction): string {
  const es = lang === 'es';
  if (f.permission === 'sky.events.shared')
    return es
      ? 'Usa un mod compartido. El anfitrión controla el tiempo del fenómeno. Solo lo ven los clientes que han autorizado el script y usan su cielo automático.'
      : 'Use a shared mod. The host sets the timing. Only clients that approve the script and use its automatic sky see the effect.';
  if (f.side === 'C')
    return es
      ? 'Se ejecuta en el ordenador de cada jugador, y solo lo nota ese jugador. En solitario es igual.'
      : 'It runs on the computer of each player, and only that player notices. It is the same when playing alone.';
  if (f.side === 'S')
    return es
      ? 'Se ejecuta una sola vez, en el equipo del anfitrión, para todos los jugadores. En solitario, tu propio equipo hace de anfitrión.'
      : 'It runs once, on the computer of the host, for all the players. When you play alone, your own computer is the host.';
  return es
    ? 'Funciona en los dos lados. Cada lado tiene su propia copia del script y sus propias variables.'
    : 'It works on both sides. Each side has its own copy of the script and its own variables.';
}

export function repeatable(lang: Lang, f: LuaFunction): string {
  const es = lang === 'es';
  if (f.name.startsWith('random.'))
    return es
      ? 'La misma semilla del mundo, el mismo mod y la misma clave dan siempre lo mismo. Pon en la clave algo que cambie, como el día.'
      : 'The same world seed, the same mod and the same key always give the same. Put something that changes in the key, such as the day.';
  if (/^(world\.at|weather\.|world\.(air|day|season))/.test(f.name))
    return es ? 'Sale de la semilla y de la hora del mundo: da lo mismo en todos los equipos.' : 'It comes from the seed and the time of the world: it is the same on every computer.';
  if (f.side === 'C')
    return es ? 'Es cosa de cada equipo. No decidas con ello nada que deba ser igual para todos.' : 'It belongs to each computer. Do not decide with it anything that must be the same for everybody.';
  return es ? 'Con el mismo mundo y los mismos sucesos da el mismo resultado.' : 'With the same world and the same events it gives the same result.';
}

export function moment(lang: Lang, f: LuaFunction): string {
  const es = lang === 'es';
  if (/^events\.(on|once|filter)$/.test(f.name))
    return es ? 'Solo mientras se carga el archivo, fuera de cualquier función.' : 'Only while the file loads, outside any function.';
  const inside = onlyIn(f.name);
  if (inside.length) {
    const [last, ...rest] = inside.toReversed();
    const list = rest.length ? `${rest.toReversed().join(', ')} ${es ? 'o' : 'or'} ${last}` : last;
    const who = f.args.startsWith('player') ? (es ? ', y para el jugador del evento' : ', and for the player of the event') : '';
    return es ? `Solo dentro de ${list}${who}.` : `Only inside ${list}${who}.`;
  }
  if (GUIDE.has(f.name) || (LOADING.test(f.name) && f.name !== 'events.cancel')) return es ? 'En cualquier momento, también mientras se carga el archivo.' : 'At any time, also while the file loads.';
  if (f.name === 'log.info') return es ? 'Dentro de un evento o un temporizador, incluso en world.save.' : 'Inside an event or a timer, even in world.save.';
  if (f.name.startsWith('storage.'))
    return es ? 'Dentro de un evento, desde world.start. También en storage.migrate.' : 'Inside an event, from world.start on. Also in storage.migrate.';
  return es
    ? 'Dentro de un evento o un temporizador. En el servidor, no en world.save, session.end ni mod.unload.'
    : 'Inside an event or a timer. On the server, not in world.save, session.end nor mod.unload.';
}

/** Structures that a function returns, and functions that return a structure. */
export const structuresOf = (name: string): Structure[] => structures.filter((x) => x.from.includes(name));
export const kindsWithFunction = (name: string): string[] => kinds.map((k) => k.id).filter((k) => kindFunctions(k).includes(name));
export const kindsWithEvent = (name: string): string[] => kinds.map((k) => k.id).filter((k) => kindEvents(k).includes(name));

export const groups: Record<string, Both> = {
  lifecycle: { en: 'Life of a script', es: 'Vida de un script' },
  sky: { en: 'Changes in the sky', es: 'Cambios en el cielo' },
  world: { en: 'World and time', es: 'Mundo y tiempo' },
  players: { en: 'Players', es: 'Jugadores' },
  survival: { en: 'Survival', es: 'Supervivencia' },
  gathering: { en: 'Gathering', es: 'Recolección' },
  inventory: { en: 'Things', es: 'Objetos' },
  crafting: { en: 'Crafting', es: 'Fabricación' },
  cooking: { en: 'Cooking', es: 'Cocina' },
  farming: { en: 'Farming', es: 'Agricultura' },
  building: { en: 'Building', es: 'Construcción' },
  combat: { en: 'Combat', es: 'Combate' },
  animals: { en: 'Animals', es: 'Animales' },
  fishing: { en: 'Fishing', es: 'Pesca' },
  people: { en: 'People', es: 'Gente' },
  achievements: { en: 'Achievements', es: 'Logros' },
  apparitions: { en: 'Apparitions', es: 'Apariciones' },
  mods: { en: 'Between mods', es: 'Entre mods' },
  interface: { en: 'Interface', es: 'Interfaz' },
};
for (const [name, e] of Object.entries(eventText)) if (!groups[e.group]) throw new Error(`${name}: no group ${e.group}`);
export const oftenText: Record<string, Both> = {
  once: { en: 'Once in each session', es: 'Una vez por sesión' },
  rare: { en: 'Now and then', es: 'De vez en cuando' },
  daily: { en: 'Once in each world day', es: 'Una vez en cada día del mundo' },
  sometimes: { en: 'Every few minutes, or less', es: 'Cada varios minutos, o menos' },
  often: { en: 'Often: keep what you do in it short', es: 'A menudo: haz poco en él' },
};
export const spaces: Record<string, Both> = {
  events: { en: 'Subscribe to what happens', es: 'Suscribirse a lo que ocurre' },
  time: { en: 'Timers and the calendar', es: 'Temporizadores y calendario' },
  mods: { en: 'Your mod and the others', es: 'Tu mod y los demás' },
  log: { en: 'Notes for you while you develop', es: 'Notas para ti mientras desarrollas' },
  random: { en: 'Repeatable chance', es: 'Azar repetible' },
  storage: { en: 'Data that lasts', es: 'Datos que permanecen' },
  commands: { en: 'Orders written in the chat', es: 'Órdenes escritas en el chat' },
  players: { en: 'The players', es: 'Los jugadores' },
  survival: { en: 'Body, clothing and effort', es: 'Cuerpo, ropa y esfuerzo' },
  status: { en: 'Effects', es: 'Efectos' },
  combat: { en: 'Weapons and harm', es: 'Armas y daño' },
  items: { en: 'What an item is', es: 'Qué es un objeto' },
  inventory: { en: 'The bag', es: 'La bolsa' },
  economy: { en: 'Wares and trade', es: 'Mercancías y trueque' },
  recipes: { en: 'Recipes', es: 'Recetas' },
  buildings: { en: 'Building pieces', es: 'Piezas de construcción' },
  animals: { en: 'Species', es: 'Especies' },
  farming: { en: 'Producers', es: 'Producciones' },
  fishing: { en: 'Fish and bites', es: 'Peces y picadas' },
  world: { en: 'Land, air and days', es: 'Tierra, aire y días' },
  weather: { en: 'Weather', es: 'Tiempo atmosférico' },
  sky: { en: 'Sky and celestial events', es: 'Cielo y fenómenos celestes' },
  ocean: { en: 'Water at the player', es: 'Agua bajo el jugador' },
  marine: { en: 'Marine field guide', es: 'Guía de fauna marina' },
  flora: { en: 'Field guide and foraging', es: 'Guía de campo y recolección' },
  entities: { en: 'Pieces and animals nearby', es: 'Piezas y animales cercanos' },
  npcs: { en: 'People and hired hands', es: 'Gente y jornaleros' },
  settlements: { en: 'Settlements', es: 'Poblados' },
  quests: { en: 'Saga, achievements and journal', es: 'Saga, logros y diario' },
  apparitions: { en: 'Figures that come and go', es: 'Figuras que vienen y van' },
  ui: { en: 'Notices, cards, stories and the interface as it is', es: 'Avisos, tarjetas, historias y la interfaz tal como está' },
  gestures: { en: 'Gestures of the character', es: 'Gestos del personaje' },
  radial: { en: 'Radial wheels', es: 'Ruedas radiales' },
  dialogue: { en: 'Questions to the player', es: 'Preguntas al jugador' },
  localization: { en: 'Texts in two languages', es: 'Textos en dos idiomas' },
  map: { en: 'Marks on the map', es: 'Marcas en el mapa' },
  audio: { en: 'Sounds of your pack', es: 'Sonidos de tu paquete' },
  models: { en: 'Models for the hand', es: 'Modelos para la mano' },
  content: { en: 'Everything the session has loaded', es: 'Todo lo que ha cargado la sesión' },
  modify: { en: 'Numbers adjusted while playing', es: 'Números que se ajustan al jugar' },
};
for (const f of lua.functions) if (!spaces[space(f.name)]) throw new Error(`no words for ${space(f.name)}`);
