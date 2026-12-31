// What a mod can do with a record. The rows about reading, listing, adding, changing and adjusting follow from what the
// game itself tells of each kind (its levels, the fields a patch may change, its points); the rest from a rule of the loader
// or from a function of the catalogue. A row that names a function the catalogue does not have stops the build.
import { type Both, type Entry, entries, kindDecl, lua, pointsOf, spoiler } from './data.ts';

export const STATES = [
  'yes', 'limits', 'read', 'declare', 'client', 'server', 'permission', 'engine', 'no', 'experimental', 'obsolete',
] as const;
export type State = (typeof STATES)[number];
export const stateText: Record<State, Both> = {
  yes: { en: 'Available', es: 'Disponible' },
  limits: { en: 'With limits', es: 'Con restricciones' },
  read: { en: 'Read only', es: 'Solo lectura' },
  declare: { en: 'Declared in data', es: 'Solo declarativo' },
  client: { en: 'Client only', es: 'Solo cliente' },
  server: { en: 'Server only', es: 'Solo servidor' },
  permission: { en: 'Needs permission', es: 'Requiere permiso' },
  engine: { en: 'Kept by the engine', es: 'Exclusivo del motor' },
  no: { en: 'Not available', es: 'No disponible' },
  experimental: { en: 'Experimental', es: 'Experimental' },
  obsolete: { en: 'Obsolete', es: 'Obsoleto' },
};
export interface Capability extends Both {
  id: string;
  title: Both;
  state: State;
  /** Functions that do it, as links. */
  uses: string[];
}

/** The older function that tells a script what a record of the kind says, for the kinds that have one. */
export const DEFINITION: Record<string, string> = {
  'core:item': 'items.definition',
  'core:recipe': 'recipes.definition',
  'core:achievement': 'quests.definition',
  'core:piece': 'buildings.definition',
  'core:flora': 'flora.get',
  'core:fauna': 'animals.species',
  'core:fish': 'fishing.species',
  'core:producer': 'farming.definition',
  'core:profession': 'npcs.profession',
  'core:ware': 'economy.ware',
};
/** How many fields of a kind a patch may change freely, only add to, or not touch. */
export const patchCount = (kind: string): Record<'free' | 'extend' | 'fixed', number> => {
  const n = { free: 0, extend: 0, fixed: 0 };
  for (const f of kindDecl(kind).fields) n[f.patch]++;
  return n;
};

const known = new Set(lua.functions.map((f) => f.name));
const row = (id: string, title: Both, state: State, en: string, es: string, ...uses: string[]): Capability => {
  for (const u of uses) if (!known.has(u)) throw new Error(`capability ${id} names ${u}, which does not exist`);
  return { id, title, state, en, es, uses };
};
const T = (en: string, es: string): Both => ({ en, es });

export function capabilities(kind: string, e?: Entry): Capability[] {
  const decl = kindDecl(kind);
  const { levels } = decl;
  const own = entries(kind).length === 0;
  const definition = DEFINITION[kind];
  const rows: Capability[] = [];
  const add = (...a: Parameters<typeof row>): void => void rows.push(row(...a));

  if (!own)
    add('reference', T('Refer to it by id', 'Referirse a él por su id'), 'yes',
      'Your records may name this id. Every pack depends on core, so nothing else is needed.',
      'Tus registros pueden nombrar este id. Todos los paquetes dependen de core, así que no hace falta nada más.');

  if (e && spoiler(e))
    add('query', T('Read it from Lua', 'Consultarlo desde Lua'), 'no',
      'It is hidden from players, so the function returns nil. Read its data on this page.',
      'Está oculto para los jugadores, así que la función devuelve nil. Lee sus datos en esta página.', 'content.get');
  else if (levels.read)
    add('query', T('Read it from Lua', 'Consultarlo desde Lua'), 'yes',
      'Every public field, as the session has it after the changes of the mods. No permission is needed, on the server and on the client.',
      'Todos los campos públicos, tal como los tiene la sesión después de los cambios de los mods. No necesita permiso, en el servidor y en el cliente.',
      'content.get', 'content.field', 'content.exists', ...(definition ? [definition] : []));
  if (levels.list)
    add('list', T('List and search them from Lua', 'Enumerarlos y buscarlos desde Lua'), 'yes',
      'In pages of up to 64, with filters by field, by pack and by namespace, so a script finds what other mods add.',
      'En páginas de hasta 64, con filtros por campo, por paquete y por espacio de nombres, de modo que un script encuentra lo que añaden otros mods.',
      'content.list', 'content.find', 'content.count');
  if (levels.read)
    add('relations', T('Follow what it names and what names it', 'Seguir lo que nombra y lo que lo nombra'), 'yes',
      'The relations come from what each kind declares, never from how an id is spelled.',
      'Las relaciones salen de lo que declara cada tipo, nunca de cómo se escribe un id.',
      'content.references', 'content.referenced_by', 'content.resolve');

  if (levels.define) {
    add('create', T('Create new ones', 'Crear nuevos'), 'declare',
      `Add a record to data/*.json with an id of your pack, and ${decl.class} to affects in pack.json.`,
      `Añade un registro a data/*.json con un id de tu paquete, y ${decl.class} a affects en pack.json.`);
    if (!own)
      add('variant', T('Create a variant', 'Crear una variante'), 'declare',
        'Write "derive" with the id of this record and only the fields that change. The variant is a record of its own.',
        'Escribe "derive" con el id de este registro y solo los campos que cambian. La variante es un registro propio.');
  } else {
    add('create', T('Create new ones', 'Crear nuevos'), 'engine',
      'The engine looks for the records it knows and ignores any other. Replace the existing one instead.',
      'El motor busca los registros que conoce e ignora los demás. Sustituye el que ya existe.');
  }
  if (!own) {
    const n = patchCount(kind);
    if (levels.patch)
      add('extend', T('Change a single field', 'Cambiar un solo campo'), 'declare',
        `Write a patch in data/*.json: set, add, multiply, clamp, or add to a list. Of its ${decl.fields.length} fields, ${n.free} can be changed freely, ${n.extend} only added to and ${n.fixed} not at all. Two mods that add or multiply simply add up.`,
        `Escribe un parche en data/*.json: set, add, multiply, clamp, o añadir a una lista. De sus ${decl.fields.length} campos, ${n.free} se cambian libremente, ${n.extend} solo admiten añadidos y ${n.fixed} no se tocan. Dos mods que suman o multiplican simplemente se acumulan.`,
        'content.capabilities', 'content.changes', 'content.conflicts');
    else
      add('extend', T('Change a single field', 'Cambiar un solo campo'), 'no',
        'The game keeps one record of this kind and a patch cannot touch it. Replace the whole record with a copy that has the change.',
        'El juego mantiene un único registro de este tipo y un parche no puede tocarlo. Sustituye el registro entero por una copia con ese cambio.');
    if (levels.replace)
      add('override', T('Replace the original', 'Sustituir el original'), 'limits',
        'Name its id in overrides of pack.json and write the whole record again. If several packs replace it, the last one wins. A new world is needed when it changes the simulation.',
        'Nombra su id en overrides de pack.json y escribe otra vez el registro entero. Si varios paquetes lo sustituyen, gana el último. Hace falta un mundo nuevo cuando cambia la simulación.',
        'content.origin', 'content.original');
    add('remove', T('Remove it from the game', 'Quitarlo del juego'), 'no',
      'A pack cannot delete records of another. Replace it with one that is not obtained or not used.',
      'Un paquete no puede borrar registros de otro. Sustitúyelo por uno que no se obtenga o no se use.');
  }
  const points = pointsOf(kind);
  if (levels.dynamic && points.length) {
    const names = points.map((p) => p.event).join(', ');
    add('dynamic', T('Adjust it while the game is played', 'Ajustarlo mientras se juega'), 'permission',
      `A script with the permission balance answers during ${names}, within the limits of each. It only works on the machine that runs the world.`,
      `Un script con el permiso balance responde durante ${names}, dentro de los límites de cada uno. Solo funciona en el equipo que lleva el mundo.`,
      'modify.scale', 'modify.add', ...(points.some((p) => p.cancel) ? ['modify.cancel'] : []), 'modify.points');
  } else
    add('dynamic', T('Adjust it while the game is played', 'Ajustarlo mientras se juega'), 'no',
      'The game does not ask scripts about this kind yet. A patch changes its values for the whole session.',
      'El juego aún no pregunta a los scripts por este tipo. Un parche cambia sus valores para toda la sesión.');

  switch (kind) {
    case 'core:item':
      add('ingredient', T('Use it as an ingredient', 'Usarlo como ingrediente'), 'declare',
        'Any recipe, dish, production or building cost of your pack can ask for it.',
        'Cualquier receta, plato, producción o coste de construcción de tu paquete puede pedirlo.');
      add('give', T('Give it to a player', 'Entregarlo a un jugador'), 'permission',
        'From 1 to 16 units in each call. It returns false when there is no room.',
        'De 1 a 16 unidades en cada llamada. Devuelve falso si no hay sitio.', 'inventory.give');
      add('take', T('Take it from a player', 'Quitárselo a un jugador'), 'limits',
        'Only items of your own pack can be taken away. Goods of the game change hands in a trade.',
        'Solo se pueden retirar objetos de tu propio paquete. Los del juego cambian de manos en un trueque.', 'inventory.remove', 'inventory.swap');
      add('count', T('Look for it in the bag', 'Buscarlo en la bolsa'), 'server',
        'It counts the units a player carries. No permission is needed.',
        'Cuenta las unidades que lleva un jugador. No necesita permiso.', 'inventory.count');
      add('model', T('Give it a model in the hand', 'Ponerle un modelo en la mano'), 'limits',
        'Only items of your own pack that are a tool or a weapon: models/NAME.glb is drawn in the hand.',
        'Solo objetos de tu propio paquete que sean herramienta o arma: models/NOMBRE.glb se dibuja en la mano.', 'models.has');
      add('attributes', T('Change the wear of one that is carried', 'Cambiar el desgaste de uno que se lleva'), 'limits',
        'Only tools of your own pack, up to 10 points, and in answer to something the player did.',
        'Solo herramientas de tu propio paquete, hasta 10 puntos, y como respuesta a algo que ha hecho el jugador.', 'inventory.wear', 'inventory.mend');
      break;
    case 'core:effect':
      add('apply', T('Apply it to a player', 'Aplicarlo a un jugador'), 'permission',
        'Effects of the game and of your pack. Not from core:effect.applied.',
        'Efectos del juego y de tu paquete. No desde core:effect.applied.', 'status.apply');
      add('clear', T('Remove it from a player', 'Quitárselo a un jugador'), 'limits',
        'Only effects of your own pack, and in answer to something the player did.',
        'Solo efectos de tu propio paquete, y como respuesta a algo que ha hecho el jugador.', 'status.remove');
      add('see', T('See who has it', 'Ver quién lo tiene'), 'permission',
        'The list of active effects tells the stacks and the time left.',
        'La lista de efectos activos dice cuántas veces está acumulado y el tiempo que queda.', 'status.list');
      break;
    case 'core:recipe':
      add('available', T('Know whether a player can make it', 'Saber si un jugador puede hacerla'), 'permission',
        'It looks at the bag, the chests nearby and the station.',
        'Mira la bolsa, los cofres cercanos y el puesto.', 'recipes.available');
      add('duration', T('Change how long it takes', 'Cambiar lo que tarda'), 'limits',
        'Only recipes of your own pack, from 75 to 150 %, during recipes.timing.',
        'Solo recetas de tu propio paquete, del 75 al 150 %, durante recipes.timing.', 'recipes.duration');
      break;
    case 'core:piece':
      add('place', T('Place it from Lua', 'Colocarla desde Lua'), 'limits',
        'Only pieces of your own pack, in answer to a command of the player. The rules of building still apply.',
        'Solo piezas de tu propio paquete, como respuesta a un comando del jugador. Se siguen aplicando las reglas de construcción.', 'entities.place');
      add('dismantle', T('Dismantle it from Lua', 'Desmontarla desde Lua'), 'limits',
        'Only pieces of your own pack, in answer to a command of the player.',
        'Solo piezas de tu propio paquete, como respuesta a un comando del jugador.', 'entities.remove');
      add('near', T('Find the ones near a player', 'Encontrar las que hay cerca de un jugador'), 'permission',
        'Up to 16, within 24 m, with their damage, their fire and their work.',
        'Hasta 16, a menos de 24 m, con su daño, su fuego y su trabajo.', 'entities.nearby');
      add('model', T('Give it a model of your own', 'Ponerle un modelo propio'), 'no',
        'A piece takes one of the looks of the game. Choose the closest in the look field.',
        'Una pieza toma uno de los aspectos del juego. Elige el más parecido en el campo look.');
      break;
    case 'core:flora':
      add('habitat', T('Check growing conditions', 'Consultar las condiciones de crecimiento'), 'read',
        'Both sides can read the habitat and seasonal rules of a species.',
        'Ambos lados pueden leer el hábitat y las reglas estacionales de cada especie.', 'flora.habitat', 'flora.seasons');
      add('collect', T('Gather on request', 'Recoger a petición del jugador'), 'limits',
        'Only your own crops within two metres, through the player’s command.',
        'Solo plantas de tu paquete a dos metros como máximo y por orden del jugador.', 'flora.nearby', 'flora.harvest');
      break;
    case 'core:fauna':
      add('near', T('Find the ones near a player', 'Encontrar los que hay cerca de un jugador'), 'permission',
        'Up to 16, within 24 m, with their species and their health.',
        'Hasta 16, a menos de 24 m, con su especie y su salud.', 'entities.nearby');
      add('spawn', T('Make one appear from Lua', 'Hacer aparecer uno desde Lua'), 'engine',
        'The world decides where animals live. For a figure that comes and goes, declare an apparition.',
        'El mundo decide dónde viven los animales. Para una figura que va y viene, declara una aparición.', 'apparitions.spawn_near');
      add('model', T('Give it a model of your own', 'Ponerle un modelo propio'), 'no',
        'An animal takes one of the looks of the game. Apparitions do admit a model of your own.',
        'Un animal toma uno de los aspectos del juego. Las apariciones sí admiten un modelo propio.');
      break;
    case 'core:fish':
      add('record', T('Know what a player has caught', 'Saber lo que ha pescado un jugador'), 'permission',
        'How many of the kind and the heaviest.', 'Cuántos de la especie y el más pesado.', 'fishing.record');
      break;
    case 'core:achievement':
      add('progress', T('Know how far a player has come', 'Saber hasta dónde ha llegado un jugador'), 'permission',
        'For the steps the player can see.', 'Para los pasos que el jugador puede ver.', 'quests.progress', 'quests.entry');
      add('unlock', T('Unlock it from Lua', 'Desbloquearlo desde Lua'), 'engine',
        'The game unlocks it when its condition is met. In your own steps, choose a condition that your mod can cause.',
        'El juego lo desbloquea cuando se cumple su condición. En tus propios pasos, elige una condición que tu mod pueda provocar.');
      break;
    case 'core:profession':
      add('near', T('Find the people near a player', 'Encontrar a la gente que hay cerca de un jugador'), 'permission',
        'The people of the settlement within 12 m and what they still offer today.',
        'La gente del poblado a menos de 12 m y lo que aún ofrece hoy.', 'npcs.nearby');
      break;
    case 'core:ware':
      add('market', T('Read the market', 'Leer el mercado'), 'permission',
        'What the settlement within 12 m sells now and at what price.',
        'Lo que vende ahora el poblado a menos de 12 m y a qué precio.', 'economy.market');
      break;
    case 'core:apparition':
      add('spawn', T('Make it appear', 'Hacerla aparecer'), 'permission',
        'Only the ones of your own pack. Two at a time for a pack and six in the world.',
        'Solo las de tu propio paquete. Dos a la vez por paquete y seis en el mundo.', 'apparitions.spawn_near', 'apparitions.spawn');
      add('clear', T('Send it away', 'Despedirla'), 'permission',
        'With its fade, or at once.', 'Con su desvanecimiento o al instante.', 'apparitions.fade', 'apparitions.dismiss');
      add('model', T('Give it a model, clips and sounds', 'Ponerle modelo, animaciones y sonidos'), 'declare',
        'The record names files of your pack. See the limits of a scene.',
        'El registro nombra archivos de tu paquete. Consulta los límites de una escena.');
      break;
    case 'core:story':
      add('tell', T('Tell it to a player', 'Contarla a un jugador'), 'permission',
        'Only the ones of your own pack. Three seconds between two cards for the same player.',
        'Solo las de tu propio paquete. Tres segundos entre dos tarjetas para el mismo jugador.', 'ui.story');
      break;
    case 'core:region':
      add('at', T('Know the region of a place', 'Saber la región de un lugar'), 'permission',
        'By metres, without loading the place.', 'Por metros, sin cargar el lugar.', 'world.at');
      break;
    case 'core:season':
    case 'core:calendar':
      add('now', T('Know the date', 'Saber la fecha'), 'server',
        'The day, the year, the season and the hours of the sun.',
        'El día, el año, la estación y las horas de sol.', 'time.calendar', 'world.season');
      break;
  }

  if (decl.class === 'presentation')
    add('coop', T('Play it with others', 'Jugarlo con otros'), 'client',
      'It only changes what each player sees. The others do not need the pack.',
      'Solo cambia lo que ve cada jugador. Los demás no necesitan el paquete.');
  else
    add('coop', T('Play it with others', 'Jugarlo con otros'), 'yes',
      'The host decides and every machine sees the same. All of them need the same version of the pack.',
      'El anfitrión decide y todos los equipos ven lo mismo. Todos necesitan la misma versión del paquete.');
  return rows;
}
