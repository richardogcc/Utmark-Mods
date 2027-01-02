# Permissions

Generated from the engine's own tables. Do not edit by hand.

[SDK](README.md) · [Functions](API.en.md) · [Limits](Limits.en.md)

List in `lua.json` only what you call: the player reads these words before allowing your mod. A new version of your mod always waits for a new consent. Joining a server never gives it.

S runs with the world, C on each player's machine, B on both.

| Permission | The player reads | Functions | Since |
|---|---|---|---|
| none | Follow what happens in the game and use its own settings and timers. | `events.on` B, `time.after` B, `time.every` B, `time.cancel` B, `time.tick` B, `localization.language` C, `mods.context` B, `mods.setting` B, `log.info` B, `world.day` B, `world.season` S, `weather.rain` S, `players.name` B, `players.health` S, `items.exists` S, `inventory.count` S, `events.once` B, `events.off` B, `events.filter` B, `mods.api` B, `mods.supports` B, `random.integer` S, `random.unit` S, `random.chance` S, `random.pick` S, `random.weighted` S, `random.shuffle` S, `items.definition` S, `recipes.definition` S, `buildings.definition` S, `animals.species` S, `fishing.species` S, `farming.definition` S, `economy.ware` S, `time.calendar` S, `mods.list` S, `mods.version` S, `mods.dependencies` S, `localization.text` C, `localization.plural` C, `mods.budget` B, `marine.species` B, `marine.get_species` B, `marine.habitat` B, `marine.body` B, `flora.list` B, `flora.get` B, `flora.habitat` B, `flora.seasons` B, `content.types` B, `content.kind` B, `content.schema` B, `content.capabilities` B, `content.exists` B, `content.get` B, `content.field` B, `content.origin` B, `content.count` B, `content.list` B, `content.find` B, `content.references` B, `content.referenced_by` B, `content.related` B, `content.resolve` B, `content.packs` B, `content.pack` B, `content.original` B, `content.changes` B, `content.conflicts` B, `modify.points` S, `modify.last` S | 0.1.0 |
| `apparitions` | Make figures of its own appear near players, with their sounds, and take them away. | `apparitions.spawn_near` S, `apparitions.spawn` S, `apparitions.get` S, `apparitions.list` S, `apparitions.fade` S, `apparitions.dismiss` S, `apparitions.cooldown` S | 1.0.0-rc.5 |
| `audio` | Play the sounds it brings. | `audio.play` C, `audio.stop` C | 0.3.0 |
| `bags` | See what players carry and what they can make. | `inventory.summary` S, `inventory.slot` S, `recipes.available` S | 0.2.0 |
| `balance` | Change the game's numbers while you play: how much food feeds, how fast tools wear, how much plants and fishing give, how long effects last, and forbid a food or an effect. | `modify.scale` S, `modify.add` S, `modify.cancel` S | 1.0.0-rc.6 |
| `commands` | Answer the chat commands it adds and its own conversations. | `commands.reply` S, `dialogue.submit` C, `dialogue.offer` C | 0.2.0 |
| `construction` | Place and remove building pieces, and open or close doors. | `entities.place` S, `entities.remove` S, `entities.hinge` S | 1.0.0-rc.3 |
| `crafting` | Change how long making things takes. | `recipes.duration` S | 0.4.0 |
| `damage` | Hurt players. | `combat.damage` S | 0.4.0 |
| `economy` | See the prices and stock of the settlements. | `economy.market` S | 0.2.0 |
| `entities` | See the animals, objects and buildings near a place. | `entities.nearby` S, `entities.get` S, `marine.nearby` S | 0.2.0 |
| `fishing` | Change the odds and timing of fishing. | `fishing.bonus` S, `fishing.window` S | 0.1.0 |
| `foraging` | Inspect and gather nearby plants of this mod at your request. | `flora.nearby` S, `flora.harvest` S | 1.0.0-rc.8 |
| `gestures.cooperative` | Offer other players a gesture to make together with you; they still choose. | `gestures.together` C | 1.0.0-rc.7 |
| `gestures.play` | Make your own character begin and end gestures. | `gestures.play` C, `gestures.stop` C | 1.0.0-rc.7 |
| `gestures.read` | See the gestures you have and the one your character makes. | `gestures.list` C, `gestures.get` C, `gestures.current` C, `gestures.available` C, `gestures.is_playing` C | 1.0.0-rc.7 |
| `healing` | Heal players. | `players.heal` S | 0.4.0 |
| `inventory` | Give, take, wear out and mend what players carry, and cancel extra gathering finds. | `events.cancel` S, `inventory.give` S, `inventory.remove` S, `inventory.wear` S, `inventory.mend` S | 0.1.0 |
| `map` | Add marks to your map and remove them. | `map.mark` C, `map.remove` C | 0.3.0 |
| `marine.modify_own` | Choose surface displays and request seasonal crossings for this mod’s cetaceans. | `marine.start_migration` S, `marine.set_behavior` S | 1.0.0-rc.10 |
| `marine.observe` | Read your local marine journal and receive notices of new entries and visible cetacean movements. | `marine.discovered` C | 1.0.0-rc.10 |
| `marine.spawn` | Request and withdraw this mod’s marine patrols in a player’s region. | `marine.spawn_group` S, `marine.dismiss` S | 1.0.0-rc.10 |
| `messaging` | Exchange messages with the other mods it names. | `mods.publish` S, `mods.channel` S | 0.2.0 |
| `models` | Check the 3D models it brings. | `models.has` C | 0.3.0 |
| `npcs` | See the settlements, their people and who works for whom. | `npcs.profession` S, `npcs.nearby` S, `settlements.nearby` S, `npcs.hired` S, `npcs.hire_rules` S | 0.2.0 |
| `players` | See who is playing, where they are, and their health and effects. | `players.list` S, `players.get` S, `survival.get` S, `status.list` S, `combat.weapon` S, `fishing.record` S, `players.local_view` C, `players.handle` S, `combat.protection` S | 0.2.0 |
| `quests` | See players' tasks and journal. | `quests.definition` S, `quests.progress` S, `quests.journal` S, `quests.rewards` S, `quests.entry` S, `quests.links` S, `quests.discoveries` S, `flora.discovered` S | 0.2.0 |
| `sky.appearance` | Change discs, stars, the Milky Way and auroras of this mod’s automatic theme during this session. | `sky.set_profile` C, `sky.transition` C, `sky.set_component` C | 1.0.0-rc.11 |
| `sky.bodies` | Hide and restore extra celestial bodies belonging to this mod. | `sky.hide_body` C, `sky.show_body` C | 1.0.0-rc.11 |
| `sky.events.shared` | Start or stop a synchronised eclipse or comet from the server for players using this sky. | `sky.play_shared_event` S, `sky.stop_shared_event` S | 1.0.0-rc.11 |
| `sky.events.visual` | Play or stop a local eclipse or comet from this mod without changing the world calendar. | `sky.play_event` C, `sky.stop_event` C | 1.0.0-rc.11 |
| `sky.read` | Observe your local sky, active sky themes, celestial bodies and events. | `sky.current` C, `sky.profile` C, `sky.sun` C, `sky.moon` C, `sky.moon_phase` C, `sky.sun_direction` C, `sky.moon_direction` C, `sky.celestial_bodies` C, `sky.constellations` C, `sky.aurora` C, `sky.active_events` C, `sky.profiles` C | 1.0.0-rc.11 |
| `storage` | Keep its own data, with a size limit. | `storage.get` B, `storage.set` B, `storage.remove` B, `storage.patch` B, `storage.keys` B | 0.1.0 |
| `survival` | Apply and remove effects, tire players and see what they wear. | `status.apply` S, `survival.exert` S, `status.remove` S, `survival.clothing` S | 0.1.0 |
| `terrain` | See the shape of the ground, the water and the vegetation. | `world.at` S, `ocean.at` S, `ocean.is_navigable` S | 0.2.0 |
| `trade` | Exchange goods and money for players. | `economy.exchange` S, `inventory.swap` S | 0.1.0 |
| `ui` | Show notices, stories and panels on screen. | `ui.notify` B, `ui.indicator` C, `ui.panel` C, `ui.clear` C, `dialogue.show` C, `players.notify` S, `ui.table` C, `ui.story` S | 0.1.0 |
| `ui.radial` | See your radial wheels, open and close them, and add wheels of its own. | `radial.list` C, `radial.get` C, `radial.current` C, `radial.open` C, `radial.close` C, `radial.register` C, `radial.remove` C, `radial.add_entry` C, `radial.remove_entry` C | 1.0.0-rc.7 |
| `ui.read` | See how your interface is laid out, the theme in use and the values your HUD shows. | `ui.components` C, `ui.component` C, `ui.bindings` C, `ui.theme` C, `ui.screen` C | 1.0.0-rc.7 |
| `weather` | See the weather, the fog and the light. | `weather.at` S, `weather.player` S, `world.air` S | 0.2.0 |

No script can read your files, use the network, or start programs. The game limits the work and memory of each, and of all together.
