# Utmark Lua 0.1.0 reference

B means both sides, C the client and S the authoritative host or server. All functions entered in 0.1.0. Nothing persists unless stated. Calls require a callback except registration, timers and mod queries. An invalid type, permission, scope, argument or player ID stops that instance. Player IDs are session integers.

| Function | Return | Side | Permission | Behaviour and errors |
|---|---|---|---|---|
| `utmark.events.on(name:UtEventName,callback:fun(event: UtEvent),priority?:integer)` | — | B | — | Subscribe at registration. Priority −10…10, default 0. Unknown or private event stops the script. |
| `utmark.events.cancel()` | `boolean` | S | inventory | Veto the optional gathering bonus during gather.before_bonus only. Base yield remains. |
| `utmark.time.after(ticks:integer,callback:fun(id: integer))` | `integer` | B | — | Schedule once in 1…2592000 ticks. Returns a timer ID. |
| `utmark.time.every(ticks:integer,callback:fun(id: integer))` | `integer` | B | — | Repeat after the same interval. Missed intervals coalesce. |
| `utmark.time.cancel(timer:integer)` | `boolean` | B | — | Remove a timer. False if already gone. |
| `utmark.time.tick()` | `integer` | B | — | Ticks since this instance started, including restored sessions. |
| `utmark.localization.language()` | `string` | C | — | Selected language code for local text. |
| `utmark.mods.context()` | `'client'\|'server'` | B | — | Current side. A shared package runs separately on each side. |
| `utmark.mods.setting(key:string)` | `UtScalar` | B | — | Read a declared setting. Unknown key is an error. |
| `utmark.log.info(text:string)` | `boolean` | B | — | Write a short tagged log line. False when throttled. Do not log secrets. |
| `utmark.ui.notify(text:string)` | `boolean` | B | ui | Local notice or a tagged host announcement to all peers. Throttled. Host notices require a networked session. |
| `utmark.ui.indicator(text:string)` | `boolean` | C | ui | Replace one clipped HUD label. Empty text hides it. |
| `utmark.storage.get(key:string,scope?:UtScope)` | `UtScalar\|nil` | B | storage | Read only your own scalar. Missing keys return nil. |
| `utmark.storage.set(key:string,value:UtScalar,scope?:UtScope)` | `boolean` | B | storage | Persist a scalar. Quota, version or scope errors stop the script. |
| `utmark.storage.remove(key:string,scope?:UtScope)` | `boolean` | B | storage | Remove a key. Idempotent. Persisted. |
| `utmark.world.day()` | `integer` | B | — | Current game day starting at zero. Add one for display. |
| `utmark.world.season()` | `string` | S | — | Calendar season ID, for example core:season.vetr. |
| `utmark.weather.rain()` | `integer` | S | — | Precipitation at the world origin, 0…1000. |
| `utmark.players.name(player:integer)` | `string` | B | — | Current display name. Client can query only itself. Never use as a key. |
| `utmark.players.health(player:integer)` | `integer\|nil` | S | — | Health in native units, 100000 at full. Nil if vitals are unavailable. |
| `utmark.items.exists(item:string)` | `boolean` | S | — | Check a namespaced item ID. |
| `utmark.inventory.count(player:integer,item:string)` | `integer` | S | — | Units in the bag. Unknown item is an error. |
| `utmark.inventory.give(player:integer,item:string,count:integer)` | `boolean` | S | inventory | Give 1…16 units through the inventory. False if full or throttled. Saved. |
| `utmark.status.apply(player:integer,effect:string)` | `boolean` | S | survival | Apply a declared timed effect. False if unknown, unavailable or throttled. Normal save rules. |
| `utmark.economy.exchange(player:integer,paid:string,received:string)` | `boolean` | S | trade | Exchange one unit for one in the trading player's bag during core:settlement.traded only. Atomic and saved. False on refusal. |
| `utmark.fishing.bonus(player:integer)` | `boolean` | S | fishing | Only during fish.before_bite for that player. Adds six ticks to this bite window, total bonus capped at 15. |

## Events

Handlers receive a data table or nil for signals without fields. Timers receive their ID. Core events are informational after the action. The engine passes a bounded copy of public fields. Optional fields can be absent.

### Both

`mod.load`, `mod.init`, `world.start`, `session.end`, `mod.unload`, `storage.migrate`, `core:player.joined`, `player.renamed`.

### Server signals

`world.load`, `world.save`, `player.leaving`, `player.respawn`, `player.day`, `player.damage`, `player.heal`, `player.hunger`, `player.thirst`, `player.warmth`, `world.day`, `world.dawn`, `world.night`, `world.season`, `gather.before_bonus`, `gather.reward`, `fish.before_bite`.

### Server native events

`core:player.spawned`, `core:player.left`, `core:player.died`, `core:region.entered`, `core:item.consumed`, `core:clothing.changed`, `core:effect.applied`, `core:effect.ended`, `core:bed.claimed`, `core:bed.slept`, `core:bed.morning`, `core:inventory.changed`, `core:craft.started`, `core:craft.completed`, `core:craft.cancelled`, `core:craft.blocked`, `core:flora.gathered`, `core:flora.struck`, `core:pile.taken`, `core:item.repaired`, `core:item.dropped`, `core:combat.equipped`, `core:combat.struck`, `core:combat.assisted`, `core:build.placed`, `core:build.removed`, `core:build.repaired`, `core:build.hinge_changed`, `core:build.fueled`, `core:fauna.spawned`, `core:fauna.bit`, `core:fauna.butchered`, `core:livestock.tended`, `core:settlement.traded`, `core:settlement.errand_done`, `core:favour.changed`, `core:promise.changed`, `core:achievement.changed`, `core:fish.cast_out`, `core:fish.reeled`, `core:fish.bite`, `core:fish.caught`, `core:fish.lost`, `core:fish.speared`, `core:weather.changed`, `core:weather.lightning`, `core:time.jumped`, `core:producer.taken`, `core:cook.started`, `core:cook.taken`, `core:arrow.taken`.

Player events use player, or issuer for native gathering. player.day fires for each present player when the day changes. Health changes and hunger, thirst and warmth threshold crossings at tenths carry before and after. Catches carry fish and grams, crafting carries recipe and trade carries got. gather.reward carries player, item and count. A veto at gather.before_bonus suppresses only that bonus. fish.before_bite opens the bounded extension. storage.migrate has from, to and scope. Authority save and shutdown handlers can only log and perform internal operations.

## Examples

1. [Hello Utmark](examples/hello_utmark/scripts/main.lua) · client
2. [Welcome Player](examples/welcome_player/scripts/main.lua) · client
3. [Better Fishing](examples/better_fishing/scripts/main.lua) · server
4. [Double Resources](examples/double_resources/scripts/main.lua) · server
5. [Daily Reward](examples/daily_reward/scripts/main.lua) · server
6. [Winter Survival](examples/winter_survival/scripts/main.lua) · server
7. [Custom Recipe](examples/custom_recipe/scripts/main.lua) · server
8. [Custom Quest](examples/custom_quest/scripts/main.lua) · server
9. [Merchant](examples/merchant/scripts/main.lua) · server
10. [Custom HUD](examples/custom_hud/scripts/main.lua) · client
11. [Server Welcome](examples/server_welcome/scripts/main.lua) · server
12. [Seasonal Fishing](examples/seasonal_fishing/scripts/main.lua) · server
13. [Player Statistics](examples/player_statistics/scripts/main.lua) · server
14. [World Events](examples/world_events/scripts/main.lua) · server
15. [Hardcore Rules](examples/hardcore_rules/scripts/main.lua) · server
