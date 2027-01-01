// Which functions and events have to do with each kind of record, and what usually goes wrong with it.
import { type Both, type Entry, engine, entries, find, lua, read } from './data.ts';

const F: Record<string, string[]> = {
  item: ['items.definition', 'items.exists', 'inventory.count', 'inventory.give', 'inventory.remove', 'inventory.swap', 'inventory.summary', 'inventory.slot', 'economy.exchange'],
  tool: ['inventory.slot', 'inventory.wear', 'inventory.mend', 'models.has'],
  weapon: ['combat.weapon', 'inventory.wear', 'models.has'],
  bow: ['combat.weapon', 'inventory.wear'],
  wearable: ['survival.clothing', 'combat.protection'],
  food: ['survival.get', 'status.list'],
  vessel: ['survival.get', 'inventory.slot'],
  rod: ['fishing.window', 'fishing.bonus'],
  bait: ['fishing.window'],
  recipe: ['recipes.definition', 'recipes.available', 'recipes.duration'],
  dish: ['time.calendar'],
  producer: ['farming.definition', 'entities.nearby'],
  piece: ['buildings.definition', 'entities.nearby', 'entities.get', 'entities.place', 'entities.remove', 'entities.hinge'],
  build_category: ['buildings.definition'],
  flora: ['flora.list', 'flora.get', 'flora.habitat', 'flora.seasons', 'flora.discovered', 'flora.nearby', 'flora.harvest'],
  marine_species: ['marine.species', 'marine.get_species', 'marine.discovered', 'marine.set_behavior', 'marine.start_migration', 'marine.spawn_group', 'marine.dismiss', 'ocean.is_navigable'],
  marine_body: ['marine.body', 'marine.nearby'],
  marine_habitat: ['marine.habitat'],
  fauna: ['animals.species', 'entities.nearby', 'entities.get'],
  livestock: ['animals.species', 'entities.nearby'],
  fish: ['fishing.species', 'fishing.record', 'fishing.window', 'fishing.bonus'],
  region: ['world.at', 'world.air', 'weather.at'],
  ground: ['world.at'],
  water: ['world.at', 'survival.get'],
  wilds: ['entities.nearby'],
  calendar: ['time.calendar', 'world.day', 'world.season'],
  season: ['world.season', 'time.calendar'],
  festival: ['time.calendar'],
  profession: ['npcs.profession', 'npcs.nearby', 'npcs.hired', 'npcs.hire_rules', 'settlements.nearby'],
  errand: ['settlements.nearby', 'npcs.nearby'],
  promise: ['npcs.nearby', 'settlements.nearby'],
  ware: ['economy.ware', 'economy.market', 'economy.exchange', 'inventory.swap'],
  effect: ['status.apply', 'status.remove', 'status.list'],
  vitals: ['survival.get', 'survival.exert', 'players.heal', 'players.health'],
  gait: ['players.get', 'survival.exert'],
  achievement: ['quests.definition', 'quests.progress', 'quests.entry', 'quests.links', 'quests.journal', 'quests.discoveries', 'quests.rewards'],
  apparition: ['apparitions.spawn_near', 'apparitions.spawn', 'apparitions.get', 'apparitions.list', 'apparitions.fade', 'apparitions.dismiss', 'apparitions.cooldown'],
  story: ['ui.story'],
  notice_kind: ['events.on'],
};
const E: Record<string, string[]> = {
  item: ['core:inventory.changed', 'core:craft.completed', 'core:item.consumed', 'core:item.repaired', 'core:item.dropped', 'core:settlement.traded'],
  tool: ['gather.before_bonus', 'gather.reward', 'core:flora.struck', 'core:item.repaired'],
  weapon: ['core:combat.equipped', 'core:combat.struck', 'core:combat.assisted'],
  bow: ['core:combat.equipped', 'core:combat.struck', 'core:arrow.taken'],
  wearable: ['core:clothing.changed'],
  food: ['core:item.consumed', 'player.hunger', 'core:effect.applied'],
  vessel: ['core:flask.filled', 'core:water.drunk', 'player.thirst'],
  rod: ['core:fish.cast_out', 'fish.before_bite', 'core:fish.bite', 'core:fish.reeled'],
  bait: ['core:fish.cast_out', 'core:fish.bite'],
  recipe: ['recipes.timing', 'core:craft.started', 'core:craft.completed', 'core:craft.cancelled', 'core:craft.blocked'],
  dish: ['core:cook.started', 'core:cook.taken'],
  producer: ['core:producer.put_in', 'core:producer.taken'],
  piece: ['core:build.placed', 'core:build.removed', 'core:build.repaired', 'core:build.hinge_changed', 'core:build.fueled'],
  build_category: ['core:build.placed'],
  flora: ['core:flora.gathered', 'flora.regrown', 'core:flora.struck', 'gather.before_bonus', 'gather.reward', 'core:pile.taken'],
  marine_species: ['marine.discovered'],
  marine_body: ['marine.surfaced', 'marine.dived', 'marine.breached', 'marine.approached_boat', 'marine.left_boat', 'marine.group_seen',
    'marine.hunt_started', 'marine.hunt_finished', 'marine.migration_started', 'marine.migration_finished'],
  fauna: ['core:fauna.spawned', 'core:fauna.bit', 'core:fauna.butchered', 'core:combat.struck'],
  livestock: ['core:livestock.tended'],
  fish: ['core:fish.bite', 'core:fish.caught', 'core:fish.lost', 'core:fish.speared'],
  region: ['core:region.entered'],
  ground: ['player.moved'],
  water: ['core:water.drunk', 'core:flask.filled'],
  wilds: ['core:fauna.spawned'],
  calendar: ['world.day', 'world.dawn', 'world.night', 'world.season', 'core:time.jumped'],
  season: ['world.season'],
  festival: ['world.day'],
  profession: ['core:settlement.traded', 'core:favour.changed'],
  errand: ['core:settlement.errand_done', 'core:favour.changed'],
  promise: ['core:promise.changed', 'core:favour.changed'],
  ware: ['core:settlement.traded'],
  effect: ['core:effect.applied', 'core:effect.ended'],
  vitals: ['player.hunger', 'player.thirst', 'player.warmth', 'player.damage', 'player.heal', 'core:player.died'],
  gait: ['player.moved'],
  achievement: ['core:achievement.changed', 'core:achievement.unlocked', 'core:achievement.rewarded'],
  apparition: ['apparition.spawned', 'apparition.visible', 'apparition.approached', 'apparition.fading', 'apparition.expired', 'apparition.rejected'],
  story: ['core:achievement.unlocked'],
  notice_kind: [],
};
const events = new Set(engine.events.map((e) => e.name));
const functions = new Set(lua.functions.map((f) => f.name));
for (const [k, list] of Object.entries(F)) for (const f of list) if (!functions.has(f)) throw new Error(`${k}: no function ${f}`);
for (const [k, list] of Object.entries(E)) for (const x of list) if (!events.has(x)) throw new Error(`${k}: no event ${x}`);

/** What else an item is: a tool, a food, a garment… */
export const FACETS = ['tool', 'weapon', 'bow', 'wearable', 'food', 'vessel', 'rod', 'bait', 'fish'] as const;
export const facets = (e: Entry): Entry[] =>
  e.kind !== 'core:item' ? [] : FACETS.flatMap((f) => entries(`core:${f}`).filter((x) => x.rec.item === e.rec.id));

const union = (map: Record<string, string[]>, e: Entry): string[] => [
  ...new Set([...(map[e.kind.slice(5)] ?? []), ...facets(e).flatMap((x) => map[x.kind.slice(5)] ?? [])]),
];
export const functionsFor = (e: Entry): string[] => union(F, e);
export const eventsFor = (e: Entry): string[] => union(E, e);
export const kindFunctions = (kind: string): string[] => F[kind.slice(5)] ?? [];
export const kindEvents = (kind: string): string[] => E[kind.slice(5)] ?? [];

const m = (en: string, es: string): Both => ({ en, es });
const NAMESPACE = m(
  'Declaring an id that starts with core: without naming it in overrides. The pack is refused: new records take the id of your pack.',
  'Declarar un id que empieza por core: sin nombrarlo en overrides. El paquete se rechaza: los registros nuevos llevan el id de tu paquete.',
);
const WHOLE = m(
  'Overriding with only the changed field. The new record takes the place of the old one whole, so every missing field goes back to its default.',
  'Sustituir escribiendo solo el campo que cambia. El registro nuevo ocupa el lugar del antiguo entero, así que cada campo que falte vuelve a su valor por defecto.',
);
const M: Record<string, Both[]> = {
  item: [
    m('Expecting the item to do something by itself. A tool, a weapon, a food or a garment is a second record that points at it.',
      'Esperar que el objeto haga algo por sí solo. Una herramienta, un arma, un alimento o una prenda es un segundo registro que apunta a él.'),
    m('Forgetting how the player gets it. Without a recipe, a trade, a reward or a script, it never appears in the game.',
      'Olvidar cómo llega al jugador. Sin una receta, un trueque, una recompensa o un script, nunca aparece en el juego.'),
  ],
  tool: [m('Leaving durability at 0 in the item: it will never wear out, and inventory.wear will have nothing to change.', 'Dejar durability a 0 en el objeto: nunca se desgastará, e inventory.wear no tendrá nada que cambiar.')],
  weapon: [m('Reading damage as points. It is written in thousandths: 32000 are 32 points.', 'Leer damage como puntos. Se escribe en milésimas: 32000 son 32 puntos.')],
  bow: [m('Naming an arrow that does not exist as an item. The bow could never be loaded, so the pack is refused.', 'Nombrar una flecha que no existe como objeto. El arco nunca podría cargarse, así que el paquete se rechaza.')],
  food: [m('Writing satiety as points. It is written in thousandths, as every vital value.', 'Escribir satiety como puntos. Se escribe en milésimas, como todos los valores vitales.')],
  recipe: [
    m('Writing ticks as seconds. The simulation runs at 30 ticks per second: 90 are three seconds.', 'Escribir ticks como si fueran segundos. La simulación va a 30 ticks por segundo: 90 son tres segundos.'),
    m('Asking for an item that no pack declares. The whole pack is refused with the name of the missing id.', 'Pedir un objeto que ningún paquete declara. Se rechaza el paquete entero, con el nombre del id que falta.'),
  ],
  dish: [m('Leaving burn_s at 0 by accident: the dish never burns and can be forgotten on the fire.', 'Dejar burn_s a 0 sin querer: el plato no se quema nunca y se puede olvidar en el fuego.')],
  producer: [m('Thinking in real minutes. A whole day of the world lasts 40 minutes of play.', 'Pensar en minutos reales. Un día entero del mundo dura 40 minutos de juego.')],
  piece: [
    m('Expecting a model of your own. A piece takes a shape and a look that the game already has.', 'Esperar un modelo propio. Una pieza toma una forma y un aspecto que el juego ya tiene.'),
  ],
  effect: [m('Applying it from core:effect.applied. The call is refused, so that an effect cannot call itself for ever.', 'Aplicarlo desde core:effect.applied. La llamada se rechaza, para que un efecto no se llame a sí mismo sin fin.')],
  achievement: [
    m('Using a match key that the event does not bring: the step can never be completed. The page of each event lists its fields.', 'Usar en match una clave que el evento no trae: el paso no se puede completar nunca. La página de cada evento lista sus campos.'),
    m('Asking for a hidden achievement from Lua. It returns nil until the player has unlocked it.', 'Consultar desde Lua un logro oculto. Devuelve nil hasta que el jugador lo ha desbloqueado.'),
  ],
  fauna: [m('Raising spawn_weight without looking at max_near of the wildlife rules: the total does not grow, only the share of each species.', 'Subir spawn_weight sin mirar max_near en las reglas de fauna: el total no crece, solo el reparto entre especies.')],
  flora: [m('Trying it in an old world. Plants are part of the terrain, so new ones only grow in worlds made with the pack.', 'Probarla en un mundo viejo. Las plantas son parte del terreno, así que las nuevas solo crecen en mundos creados con el paquete.')],
  region: [m('Trying to add an eighth land. The generator knows seven.', 'Intentar añadir una octava tierra. El generador conoce siete.')],
  apparition: [
    m('Forgetting vanish_beyond_m and max_seconds: together they decide when the figure leaves if nobody comes near.', 'Olvidar vanish_beyond_m y max_seconds: juntos deciden cuándo se va la figura si nadie se acerca.'),
    m('Calling it again at once. While cooldown_hours lasts, spawn_near returns nil.', 'Volver a llamarla enseguida. Mientras dura cooldown_hours, spawn_near devuelve nil.'),
  ],
  story: [m('Telling two cards in a row. A player admits one every three seconds and the second is lost.', 'Contar dos tarjetas seguidas. Un jugador admite una cada tres segundos y la segunda se pierde.')],
};
export function mistakes(kind: string, e?: Entry): Both[] {
  const own = [...(M[kind.slice(5)] ?? []), ...(e ? facets(e).flatMap((x) => M[x.kind.slice(5)] ?? []) : [])];
  return [...new Set(own), NAMESPACE, ...(entries(kind).length ? [WHOLE] : [])];
}
export const itemOf = (id: string): Entry | undefined => find('core:item', id);
/** How a thing reaches the player when no record gives it: a rule of the engine. */
export const engineSource = read<Record<string, Both>>('editorial/sources.json');
