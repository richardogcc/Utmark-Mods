# Permisos

Generado a partir de las tablas del propio motor. No lo edites a mano.

[SDK](README.md) · [Funciones](API.es.md) · [Límites](Limits.es.md)

Pon en `lua.json` solo lo que uses: el jugador lee estas palabras antes de autorizar tu mod. Cada versión nueva espera otra autorización. Entrar en un servidor nunca la concede.

S se ejecuta con el mundo, C en el equipo de cada jugador y B en ambos.

| Permiso | El jugador lee | Funciones | Desde |
|---|---|---|---|
| ninguno | Seguir lo que ocurre en el juego y usar sus propios ajustes y temporizadores. | `events.on` B, `time.after` B, `time.every` B, `time.cancel` B, `time.tick` B, `localization.language` C, `mods.context` B, `mods.setting` B, `log.info` B, `world.day` B, `world.season` S, `weather.rain` S, `players.name` B, `players.health` S, `items.exists` S, `inventory.count` S, `events.once` B, `events.off` B, `events.filter` B, `mods.api` B, `mods.supports` B, `random.integer` S, `random.unit` S, `random.chance` S, `random.pick` S, `random.weighted` S, `random.shuffle` S, `items.definition` S, `recipes.definition` S, `buildings.definition` S, `animals.species` S, `fishing.species` S, `farming.definition` S, `economy.ware` S, `time.calendar` S, `mods.list` S, `mods.version` S, `mods.dependencies` S, `localization.text` C, `localization.plural` C, `mods.budget` B, `marine.species` B, `marine.get_species` B, `marine.habitat` B, `marine.body` B, `flora.list` B, `flora.get` B, `flora.habitat` B, `flora.seasons` B, `content.types` B, `content.kind` B, `content.schema` B, `content.capabilities` B, `content.exists` B, `content.get` B, `content.field` B, `content.origin` B, `content.count` B, `content.list` B, `content.find` B, `content.references` B, `content.referenced_by` B, `content.related` B, `content.resolve` B, `content.packs` B, `content.pack` B, `content.original` B, `content.changes` B, `content.conflicts` B, `modify.points` S, `modify.last` S | 0.1.0 |
| `apparitions` | Hacer aparecer figuras propias cerca de los jugadores, con sus sonidos, y retirarlas. | `apparitions.spawn_near` S, `apparitions.spawn` S, `apparitions.get` S, `apparitions.list` S, `apparitions.fade` S, `apparitions.dismiss` S, `apparitions.cooldown` S | 1.0.0-rc.5 |
| `audio` | Reproducir los sonidos que trae. | `audio.play` C, `audio.stop` C | 0.3.0 |
| `bags` | Ver lo que llevan los jugadores y lo que pueden fabricar. | `inventory.summary` S, `inventory.slot` S, `recipes.available` S | 0.2.0 |
| `balance` | Cambiar los números del juego mientras juegas: cuánto alimenta la comida, cuánto se gastan las herramientas, cuánto dan las plantas y la pesca, cuánto duran los efectos, y prohibir una comida o un efecto. | `modify.scale` S, `modify.add` S, `modify.cancel` S | 1.0.0-rc.6 |
| `commands` | Responder a las órdenes de chat que añade y a sus propias conversaciones. | `commands.reply` S, `dialogue.submit` C, `dialogue.offer` C | 0.2.0 |
| `construction` | Colocar y quitar piezas de construcción, y abrir o cerrar puertas. | `entities.place` S, `entities.remove` S, `entities.hinge` S | 1.0.0-rc.3 |
| `crafting` | Cambiar cuánto se tarda en fabricar. | `recipes.duration` S | 0.4.0 |
| `damage` | Herir a los jugadores. | `combat.damage` S | 0.4.0 |
| `economy` | Ver los precios y las existencias de los asentamientos. | `economy.market` S | 0.2.0 |
| `entities` | Ver los animales, objetos y construcciones cercanos a un lugar. | `entities.nearby` S, `entities.get` S, `marine.nearby` S | 0.2.0 |
| `fishing` | Cambiar la suerte y los tiempos de la pesca. | `fishing.bonus` S, `fishing.window` S | 0.1.0 |
| `foraging` | Consultar y recoger plantas cercanas de este mod cuando lo pidas. | `flora.nearby` S, `flora.harvest` S | 1.0.0-rc.8 |
| `gestures.cooperative` | Ofrecer a otros jugadores un gesto para hacerlo contigo; ellos siguen eligiendo. | `gestures.together` C | 1.0.0-rc.7 |
| `gestures.play` | Hacer que tu propio personaje empiece y termine gestos. | `gestures.play` C, `gestures.stop` C | 1.0.0-rc.7 |
| `gestures.read` | Ver los gestos que tienes y el que hace tu personaje. | `gestures.list` C, `gestures.get` C, `gestures.current` C, `gestures.available` C, `gestures.is_playing` C | 1.0.0-rc.7 |
| `healing` | Curar a los jugadores. | `players.heal` S | 0.4.0 |
| `inventory` | Dar, quitar, desgastar y reparar lo que llevan los jugadores, y anular hallazgos extra al recolectar. | `events.cancel` S, `inventory.give` S, `inventory.remove` S, `inventory.wear` S, `inventory.mend` S | 0.1.0 |
| `map` | Añadir marcas a tu mapa y quitarlas. | `map.mark` C, `map.remove` C | 0.3.0 |
| `marine.modify_own` | Elegir maniobras de superficie y solicitar migraciones estacionales para los cetáceos de este mod. | `marine.start_migration` S, `marine.set_behavior` S | 1.0.0-rc.10 |
| `marine.observe` | Consultar tu diario marino local y recibir avisos de fichas nuevas y movimientos visibles de cetáceos. | `marine.discovered` C | 1.0.0-rc.10 |
| `marine.spawn` | Solicitar y retirar patrullas marinas de este mod en la región de un jugador. | `marine.spawn_group` S, `marine.dismiss` S | 1.0.0-rc.10 |
| `messaging` | Intercambiar mensajes con los otros mods que nombra. | `mods.publish` S, `mods.channel` S | 0.2.0 |
| `models` | Comprobar los modelos 3D que trae. | `models.has` C | 0.3.0 |
| `npcs` | Ver los asentamientos, su gente y quién trabaja para quién. | `npcs.profession` S, `npcs.nearby` S, `settlements.nearby` S, `npcs.hired` S, `npcs.hire_rules` S | 0.2.0 |
| `players` | Ver quién juega, dónde está, su salud y sus efectos. | `players.list` S, `players.get` S, `survival.get` S, `status.list` S, `combat.weapon` S, `fishing.record` S, `players.local_view` C, `players.handle` S, `combat.protection` S | 0.2.0 |
| `quests` | Ver los encargos y el diario de los jugadores. | `quests.definition` S, `quests.progress` S, `quests.journal` S, `quests.rewards` S, `quests.entry` S, `quests.links` S, `quests.discoveries` S, `flora.discovered` S | 0.2.0 |
| `sky.appearance` | Cambiar los discos, las estrellas, la Vía Láctea y las auroras del tema automático de este mod durante la sesión. | `sky.set_profile` C, `sky.transition` C, `sky.set_component` C | 1.0.0-rc.11 |
| `sky.bodies` | Ocultar y volver a mostrar los astros adicionales de este mod. | `sky.hide_body` C, `sky.show_body` C | 1.0.0-rc.11 |
| `sky.events.shared` | Iniciar o detener desde el servidor un eclipse o cometa sincronizado para quienes usen este cielo. | `sky.play_shared_event` S, `sky.stop_shared_event` S | 1.0.0-rc.11 |
| `sky.events.visual` | Reproducir o detener un eclipse o cometa local de este mod sin cambiar el calendario del mundo. | `sky.play_event` C, `sky.stop_event` C | 1.0.0-rc.11 |
| `sky.read` | Consultar el cielo local, los temas celestes activos, los astros y los fenómenos celestes. | `sky.current` C, `sky.profile` C, `sky.sun` C, `sky.moon` C, `sky.moon_phase` C, `sky.sun_direction` C, `sky.moon_direction` C, `sky.celestial_bodies` C, `sky.constellations` C, `sky.aurora` C, `sky.active_events` C, `sky.profiles` C | 1.0.0-rc.11 |
| `storage` | Guardar sus propios datos, con un límite de tamaño. | `storage.get` B, `storage.set` B, `storage.remove` B, `storage.patch` B, `storage.keys` B | 0.1.0 |
| `survival` | Aplicar y quitar efectos, cansar a los jugadores y ver qué ropa llevan. | `status.apply` S, `survival.exert` S, `status.remove` S, `survival.clothing` S | 0.1.0 |
| `terrain` | Ver la forma del suelo, el agua y la vegetación. | `world.at` S, `ocean.at` S, `ocean.is_navigable` S | 0.2.0 |
| `trade` | Intercambiar bienes y dinero de los jugadores. | `economy.exchange` S, `inventory.swap` S | 0.1.0 |
| `ui` | Mostrar avisos, relatos y paneles en pantalla. | `ui.notify` B, `ui.indicator` C, `ui.panel` C, `ui.clear` C, `dialogue.show` C, `players.notify` S, `ui.table` C, `ui.story` S | 0.1.0 |
| `ui.radial` | Ver tus ruedas radiales, abrirlas y cerrarlas, y añadir ruedas propias. | `radial.list` C, `radial.get` C, `radial.current` C, `radial.open` C, `radial.close` C, `radial.register` C, `radial.remove` C, `radial.add_entry` C, `radial.remove_entry` C | 1.0.0-rc.7 |
| `ui.read` | Ver cómo está dispuesta tu interfaz, el tema en uso y los valores que muestra tu HUD. | `ui.components` C, `ui.component` C, `ui.bindings` C, `ui.theme` C, `ui.screen` C | 1.0.0-rc.7 |
| `weather` | Ver el tiempo, la niebla y la luz. | `weather.at` S, `weather.player` S, `world.air` S | 0.2.0 |

Ningún script puede leer tus archivos, usar la red ni abrir programas. El juego limita el trabajo y la memoria de cada uno y de todos juntos.
