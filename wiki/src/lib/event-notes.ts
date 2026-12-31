// What is particular to an event: what can only be done in it, what never works in it, and a short example.
import { type Both, type EventText, type Lang, engine, eventText } from './data.ts';

export const sideOf = (name: string): 'S' | 'C' | 'B' => {
  const s = engine.events.find((e) => e.name === name)?.side;
  return s === 'client' ? 'C' : s === 'server' ? 'S' : 'B';
};
export const eventNamed = (name: string): EventText => {
  const e = eventText[name];
  if (!e) throw new Error(`nothing written about the event ${name}`);
  return e;
};

const BODY = ['players.heal', 'survival.exert', 'inventory.wear', 'inventory.mend', 'status.remove'];
const ONLY: Record<string, string[]> = {
  'gather.before_bonus': ['events.cancel'],
  'fish.before_bite': ['fishing.window', 'fishing.bonus'],
  'recipes.timing': ['recipes.duration'],
  'core:settlement.traded': ['economy.exchange', 'inventory.swap', ...BODY],
  'commands.run': ['commands.reply', 'flora.nearby', 'flora.harvest', 'entities.place', 'entities.remove', 'entities.hinge'],
  'ui.choice': ['dialogue.submit'],
  'gather.reward': [...BODY, 'combat.damage'],
  'core:craft.completed': [...BODY, 'combat.damage'],
  'core:item.consumed': BODY,
  'core:fish.caught': BODY,
};
// The points where a number is adjusted: the game tells which they are, and what each of them takes.
for (const p of engine.points) ONLY[p.event] = [...new Set([...(ONLY[p.event] ?? []), ...(p.value ? ['modify.scale', 'modify.add'] : []), ...(p.cancel ? ['modify.cancel'] : [])])];
/** Functions that need this event, or one of a few like it. */
export const onlyHere = (name: string): string[] => ONLY[name] ?? [];
/** The same from the other side: the events inside which a function works, or none if it is not tied to any. */
export const onlyIn = (name: string): string[] => Object.keys(ONLY).filter((e) => ONLY[e]?.includes(name));

const QUIET: Both = {
  en: 'On the server only log.info works here. Any other function that needs a live world stops the script.',
  es: 'En el servidor aquí solo funciona log.info. Cualquier otra función que necesite un mundo vivo detiene el script.',
};
const EARLY: Both = {
  en: 'The world is not ready yet: only events, time and mods answer. Everything else waits for world.start.',
  es: 'El mundo aún no está listo: solo responden events, time y mods. Lo demás espera a world.start.',
};
const WARN: Record<string, Both> = {
  'mod.load': EARLY,
  'mod.init': EARLY,
  'world.save': QUIET,
  'session.end': QUIET,
  'mod.unload': QUIET,
  'storage.migrate': {
    en: 'Only the storage functions work here. An error leaves the old data as it was.',
    es: 'Aquí solo funcionan las funciones storage. Un error deja los datos antiguos como estaban.',
  },
  'recipes.timing': { en: 'Nothing can be stored here, and only recipes of your own pack raise it.', es: 'Aquí no se puede guardar nada, y solo lo lanzan las recetas de tu propio paquete.' },
  'core:effect.applied': {
    en: 'An effect applied from here is refused, so that a mod cannot call itself for ever.',
    es: 'Un efecto aplicado desde aquí se rechaza, para que un mod no se llame a sí mismo sin fin.',
  },
};
export const warning = (name: string): Both | undefined => WARN[name];

/** Lifecycle, in the order in which it happens. The middle one stands for all the other events. */
export const LIFE: readonly (readonly [event: string, en: string, es: string])[] = [
  ['mod.load', 'your file has been read', 'se ha leído tu archivo'],
  ['mod.init', 'prepare your tables', 'prepara tus tablas'],
  ['storage.migrate', 'only with a new revision', 'solo con una revisión nueva'],
  ['world.load', 'only in a saved world', 'solo en un mundo guardado'],
  ['world.start', 'from here on, everything works', 'desde aquí todo funciona'],
  ['', 'everything else happens', 'ocurre todo lo demás'],
  ['world.save', 'as many times as it is saved', 'cada vez que se guarda'],
  ['session.end', 'the world closes', 'el mundo se cierra'],
  ['mod.unload', 'the last call', 'la última llamada'],
];

const pickField = (e: EventText): string | undefined => e.fields.find((f) => !/^(player|issuer|actor)$/.test(f.name) && /^(id|string|integer|number)/.test(f.type))?.name;

/** The shortest script that shows the event at work. It is made from its fields, so it always agrees with them. */
export function sample(lang: Lang, name: string): string {
  const e = eventNamed(name);
  const es = lang === 'es';
  const field = pickField(e);
  const who = e.fields.find((f) => /^(player|issuer)$/.test(f.name))?.name;
  const flag = e.fields.find((f) => f.type === 'boolean')?.name;
  const word = name.slice(name.lastIndexOf('.') + 1).replaceAll('_', ' ');
  if (name === 'storage.migrate')
    return `utmark.events.on("storage.migrate", function(e)\n    if e.from < 2 then  -- ${es ? 'la revisión 1 guardaba los puntos con otro nombre' : 'revision 1 kept the points under another name'}\n        utmark.storage.set("points", utmark.storage.get("score", e.scope) or 0, e.scope)\n        utmark.storage.remove("score", e.scope)\n    end\nend)`;
  if (/^mod\.(load|init)$/.test(name)) return `local seen = {}\nutmark.events.on("${name}", function()\n    seen = {}\nend)`;
  if (/^(mod\.unload|session\.end|world\.save)$/.test(name) || !e.fields.length)
    return `utmark.events.on("${name}", function()\n    utmark.log.info("${es ? 'ha ocurrido' : 'it happened'}: ${word}")\nend)`;
  const lines = [`utmark.events.on("${name}", function(e)`];
  const told = field ? `"${word}: " .. e.${field}` : `"${word}"`;
  if (flag) lines.push(`    if e.${flag} then`, `        utmark.log.info(${told})`, '    end');
  else if (who && sideOf(name) === 'S' && !WARN[name]) lines.push(`    utmark.log.info(utmark.players.name(e.${who}) .. ", " .. ${told})`);
  else lines.push(`    utmark.log.info(${told})`);
  lines.push('end)');
  return lines.join('\n');
}
