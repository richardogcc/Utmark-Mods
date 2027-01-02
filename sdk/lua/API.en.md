# Utmark Lua API 1.0.0-rc.11

MP shows where a call runs in multiplayer. B means both, C client and S listen host or dedicated server. The server decides in multiplayer. Invalid arguments, scope or permissions stop that instance. Numeric player IDs last one session.

| Function | Result | Client | Host | Dedicated | MP | Permission | Since | Saved | Usage |
|---|---|---|---|---|---|---|---|---|---|
| `utmark.events.on(name:UtEventName,callback:fun(event: UtEvent),priority?:integer)` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Subscribe at registration. Priority −10…10, default 0. Unknown or private event stops the script. |
| `utmark.events.cancel()` | `boolean` | — | ✓ | ✓ | S | inventory | 0.1.0 | — | Veto the optional gathering bonus during gather.before_bonus only. Base yield remains. |
| `utmark.time.after(ticks:integer,callback:fun(id: integer))` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Schedule once in 1…2592000 ticks. Returns a timer ID. |
| `utmark.time.every(ticks:integer,callback:fun(id: integer))` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Repeat after the same interval. Missed intervals coalesce. |
| `utmark.time.cancel(timer:integer)` | `boolean` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Remove a timer. False if already gone. |
| `utmark.time.tick()` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Ticks since this instance started, including restored sessions. |
| `utmark.localization.language()` | `string` | ✓ | — | — | C | — | 0.1.0 | — | Selected language code for local text. |
| `utmark.mods.context()` | `'client'\|'server'` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Current side. A shared package runs separately on each side. |
| `utmark.mods.setting(key:string)` | `string\|number\|boolean` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Read a declared setting. Unknown key is an error. |
| `utmark.log.info(text:string)` | `boolean` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Write a short tagged log line. False when throttled. Do not log secrets. |
| `utmark.ui.notify(text:string)` | `boolean` | ✓ | ✓ | ✓ | B | ui | 0.1.0 | — | Local notice or a tagged host announcement to all peers. Throttled. Host notices require a networked session. |
| `utmark.ui.indicator(text:string)` | `boolean` | ✓ | — | — | C | ui | 0.1.0 | — | Replace one clipped HUD label. Empty text hides it. |
| `utmark.storage.get(key:string,scope?:UtScope)` | `UtScalar\|table\|nil` | ✓ | ✓ | ✓ | B | storage | 0.1.0 | — | Read only your own scalar or plain table. Missing keys return nil. |
| `utmark.storage.set(key:string,value:UtScalar\|table,scope?:UtScope)` | `boolean` | ✓ | ✓ | ✓ | B | storage | 0.1.0 | ✓ | Persist a scalar or plain table. A player who has left is an error too: ask players.get first. Quota, version or scope errors stop the script. |
| `utmark.storage.remove(key:string,scope?:UtScope)` | `boolean` | ✓ | ✓ | ✓ | B | storage | 0.1.0 | ✓ | Remove a key. Idempotent. Persisted. |
| `utmark.world.day()` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Current game day starting at zero. Add one for display. |
| `utmark.world.season()` | `string` | — | ✓ | ✓ | S | — | 0.1.0 | — | Calendar season ID, for example core:season.vetr. |
| `utmark.weather.rain()` | `integer` | — | ✓ | ✓ | S | — | 0.1.0 | — | Precipitation at the world origin, 0…1000. |
| `utmark.players.name(player:integer)` | `string` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Current display name. Client can query only itself. Never use as a key. |
| `utmark.players.health(player:integer)` | `integer\|nil` | — | ✓ | ✓ | S | — | 0.1.0 | — | Health in native units, 100000 at full. Nil if vitals are unavailable. |
| `utmark.items.exists(item:string)` | `boolean` | — | ✓ | ✓ | S | — | 0.1.0 | — | Check a namespaced item ID. |
| `utmark.inventory.count(player:integer,item:string)` | `integer` | — | ✓ | ✓ | S | — | 0.1.0 | — | Units in the bag. Unknown item is an error. |
| `utmark.inventory.give(player:integer,item:string,count:integer)` | `boolean` | — | ✓ | ✓ | S | inventory | 0.1.0 | ✓ | Give 1…16 units through the inventory. False if full or throttled. Saved. |
| `utmark.status.apply(player:integer,effect:string)` | `boolean` | — | ✓ | ✓ | S | survival | 0.1.0 | ✓ | Apply a declared timed effect. False if unknown, unavailable or throttled. Normal save rules. |
| `utmark.economy.exchange(player:integer,paid:string,received:string)` | `boolean` | — | ✓ | ✓ | S | trade | 0.1.0 | ✓ | Exchange one unit for one in the trading player's bag during core:settlement.traded only. Atomic and saved. False on refusal. |
| `utmark.fishing.bonus(player:integer)` | `boolean` | — | ✓ | ✓ | S | fishing | 0.1.0 | — | Only during fish.before_bite for that player. Adds six ticks to this bite window, total bonus capped at 15. |
| `utmark.events.once(name:UtEventName,callback:fun(event: UtEvent),priority?:integer)` | `integer` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Run once on first matching event. |
| `utmark.events.off(id:integer)` | `boolean` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Deactivate a subscription in this VM. |
| `utmark.events.filter(name:UtEventName,key:string,value:UtScalar,callback:fun(event: UtEvent),priority?:integer)` | `integer` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Match one scalar payload field. |
| `utmark.mods.api()` | `string` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Requested API version. |
| `utmark.mods.supports(name:string)` | `boolean` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Function available here with current permissions. |
| `utmark.random.integer(key:string,low:integer,high:integer)` | `integer` | — | ✓ | ✓ | S | — | 0.2.0 | — | Inclusive range within ±1000000000. |
| `utmark.random.unit(key:string)` | `number` | — | ✓ | ✓ | S | — | 0.2.0 | — | Keyed draw in [0,1). |
| `utmark.random.chance(key:string,permille:integer)` | `boolean` | — | ✓ | ✓ | S | — | 0.2.0 | — | Probability per thousand. |
| `utmark.random.pick(key:string,list:table)` | `any` | — | ✓ | ✓ | S | — | 0.2.0 | — | Select from a dense list of 1–32 values. |
| `utmark.random.weighted(key:string,weights:table)` | `integer` | — | ✓ | ✓ | S | — | 0.2.0 | — | Index for nonnegative weights up to 1000000. |
| `utmark.random.shuffle(key:string,list:table)` | `table` | — | ✓ | ✓ | S | — | 0.2.0 | — | Return a shuffled copy. |
| `utmark.storage.patch(values:table,scope?:UtScope)` | `boolean` | ✓ | ✓ | ✓ | B | storage | 0.2.0 | ✓ | Apply up to 32 key changes atomically. |
| `utmark.players.list()` | `table` | — | ✓ | ✓ | S | players | 0.2.0 | — | Up to 32 live session IDs in order. |
| `utmark.players.get(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | players | 0.2.0 | — | Position in metres, movement, look, region, hand and rest. |
| `utmark.survival.get(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | players | 0.2.0 | — | Vital signs in native units and felt temperature in millidegrees. |
| `utmark.status.list(player:integer)` | `table` | — | ✓ | ✓ | S | players | 0.2.0 | — | Active effects, stacks and remaining milliseconds at the usual pace (2400000: one world day). |
| `utmark.combat.weapon(player:integer)` | `table` | — | ✓ | ✓ | S | players | 0.2.0 | — | Current attack, guard and reach from the native weapon. |
| `utmark.inventory.summary(player:integer)` | `table` | — | ✓ | ✓ | S | bags | 0.2.0 | — | Weight, capacity and free slots. |
| `utmark.inventory.slot(player:integer,slot:integer)` | `table\|nil` | — | ✓ | ✓ | S | bags | 0.2.0 | — | Stack and wear by one-based slot. |
| `utmark.inventory.swap(player:integer,paid:table,received:table)` | `boolean` | — | ✓ | ✓ | S | trade | 0.2.0 | ✓ | Exchange plain stack lists at a real trade with the issuer. Each entry has item and count. |
| `utmark.inventory.remove(player:integer,item:string,count:integer)` | `boolean` | — | ✓ | ✓ | S | inventory | 0.2.0 | ✓ | Remove up to 16 ordinary units from the caller pack on its player's event. |
| `utmark.items.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Static item fields including weight, category, stack and durability. |
| `utmark.recipes.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Inputs, outputs, station and duration. |
| `utmark.recipes.available(player:integer,id:string)` | `boolean` | — | ✓ | ✓ | S | bags | 0.2.0 | — | Use native crafting availability including nearby stores. |
| `utmark.buildings.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Piece cost, geometry and station. |
| `utmark.animals.species(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Public species traits and yields. |
| `utmark.fishing.species(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Fish definition and habitat. |
| `utmark.fishing.record(player:integer,item:string)` | `table` | — | ✓ | ✓ | S | players | 0.2.0 | — | Catch count and best weight in grams. |
| `utmark.farming.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Producer inputs, outputs, seasons and timing. |
| `utmark.quests.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 0.2.0 | — | Visible achievement or Saga step, dependencies and rewards. |
| `utmark.quests.progress(player:integer,id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 0.2.0 | — | Native progress, opening, completion and pending reward. |
| `utmark.npcs.profession(id:string)` | `table\|nil` | — | ✓ | ✓ | S | npcs | 0.2.0 | — | Declared profession and goods. |
| `utmark.npcs.nearby(player:integer)` | `table` | — | ✓ | ✓ | S | npcs | 0.2.0 | — | People and seasonal offer masks at the nearest yard within 12 m. |
| `utmark.settlements.nearby(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | npcs | 0.2.0 | — | Nearest yard within 12 m. |
| `utmark.economy.market(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | economy | 0.2.0 | — | Local staple, base price, stock and purse. |
| `utmark.economy.ware(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Trade unit, base cost and demand category. |
| `utmark.world.at(x:integer,z:integer)` | `table` | — | ✓ | ✓ | S | terrain | 0.2.0 | — | Seed terrain at integer metres without streaming. Includes climate moisture and warmth (0 to 1) and surface material soil. |
| `utmark.weather.at(x:integer,z:integer)` | `table` | — | ✓ | ✓ | S | weather | 0.2.0 | — | Local weather at integer metres. |
| `utmark.weather.player(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | weather | 0.2.0 | — | Current weather at player position. |
| `utmark.time.calendar()` | `table` | — | ✓ | ✓ | S | — | 0.2.0 | — | World milliseconds, day, minute, year and pace. |
| `utmark.mods.list()` | `table` | — | ✓ | ✓ | S | — | 0.2.0 | — | Up to 32 approved authority scripts and their status. |
| `utmark.mods.version(id:string)` | `string\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Loaded content pack version. |
| `utmark.mods.dependencies()` | `table` | — | ✓ | ✓ | S | — | 0.2.0 | — | Requirements of this pack. |
| `utmark.entities.nearby(player:integer,category:string,radius:integer)` | `table` | — | ✓ | ✓ | S | entities | 0.2.0 | — | Up to 16 pieces or animals within 1–24 m. Categories building and animal. |
| `utmark.entities.get(player:integer,category:string,id:integer)` | `table\|nil` | — | ✓ | ✓ | S | entities | 0.2.0 | — | Look up a live nearby ID, nil if retired or out of range. |
| `utmark.commands.reply(text:string)` | `boolean` | — | ✓ | ✓ | S | commands | 0.2.0 | — | Reply privately to the current command once. |
| `utmark.mods.publish(channel:string,value:UtScalar)` | `boolean` | — | ✓ | ✓ | S | messaging | 0.2.0 | — | Send a declared scalar to explicit subscribers on the next tick. |
| `utmark.mods.channel(name:string)` | `string\|nil` | — | ✓ | ✓ | S | messaging | 0.2.0 | — | Get a compatible declared channel type by pack:name. |
| `utmark.fishing.window(player:integer,ticks:integer)` | `boolean` | — | ✓ | ✓ | S | fishing | 0.2.0 | — | Extend a bite by 0 to 15 ticks, capped across mods. |
| `utmark.ui.panel(title:string,rows:table,anchor?:string)` | `boolean` | ✓ | — | — | C | ui | 0.3.0 | — | Set a named HUD card of text rows and progress bars. |
| `utmark.ui.clear()` | `boolean` | ✓ | — | — | C | ui | 0.3.0 | — | Clear this script's HUD and dialogue. |
| `utmark.dialogue.show(title:string,options:table)` | `boolean` | ✓ | — | — | C | ui | 0.3.0 | — | Offer choices on the HUD without taking focus. |
| `utmark.localization.text(key:string,values?:table)` | `string` | ✓ | — | — | C | — | 0.3.0 | — | Resolve an own translation with named parameters. |
| `utmark.localization.plural(key:string,count:integer)` | `string` | ✓ | — | — | C | — | 0.3.0 | — | Resolve key.one or key.other with count. |
| `utmark.map.mark(name:string,label:string,x:integer,z:integer,ticks:integer)` | `boolean` | ✓ | — | — | C | map | 0.3.0 | — | Mark explored ground in metres for a limited time. |
| `utmark.map.remove(name:string)` | `boolean` | ✓ | — | — | C | map | 0.3.0 | — | Remove one of this script's map markers. |
| `utmark.players.local_view()` | `table` | ✓ | — | — | C | players | 0.3.0 | — | Read own position in metres and the local HUD vitals. |
| `utmark.audio.play(name:string,volume:integer,spatial?:boolean)` | `boolean` | ✓ | — | — | C | audio | 0.3.0 | — | Play a validated local mono effect at 1 to 100 percent. |
| `utmark.audio.stop()` | `boolean` | ✓ | — | — | C | audio | 0.3.0 | — | Stop this script's active voice. |
| `utmark.models.has(name:string)` | `boolean` | ✓ | — | — | C | models | 0.3.0 | — | Check a loaded own static tool model. |
| `utmark.players.handle(player:integer)` | `string\|nil` | — | ✓ | ✓ | S | players | 0.4.0 | — | Read a world and pack scoped handle for a keyed character. |
| `utmark.players.notify(player:integer,text:string)` | `boolean` | — | ✓ | ✓ | S | ui | 0.4.0 | — | Send a bounded notice to a single connected player. |
| `utmark.players.heal(player:integer,amount:integer)` | `boolean` | — | ✓ | ✓ | S | healing | 0.4.0 | — | Restore 1 to 5000 health units for the current actor. |
| `utmark.combat.damage(player:integer,amount:integer)` | `boolean` | — | ✓ | ✓ | S | damage | 0.4.0 | — | Request nonlethal native damage during gathering or crafting. |
| `utmark.survival.exert(player:integer,amount:integer)` | `integer` | — | ✓ | ✓ | S | survival | 0.4.0 | — | Spend up to 5000 stamina units for the current actor. |
| `utmark.status.remove(player:integer,effect:string)` | `boolean` | — | ✓ | ✓ | S | survival | 0.4.0 | — | Remove an own effect from this event actor. |
| `utmark.inventory.wear(player:integer,slot:integer,amount:integer)` | `boolean` | — | ✓ | ✓ | S | inventory | 0.4.0 | — | Apply up to 10 wear to a mod tool in a one-based slot. |
| `utmark.inventory.mend(player:integer,slot:integer,amount:integer)` | `boolean` | — | ✓ | ✓ | S | inventory | 0.4.0 | — | Mend up to 10 points on an own tool. |
| `utmark.recipes.duration(percent:integer)` | `boolean` | — | ✓ | ✓ | S | crafting | 0.4.0 | — | Set own craft duration to 75–150 percent during recipes.timing. |
| `utmark.storage.keys(scope?:UtScope)` | `table` | ✓ | ✓ | ✓ | B | storage | 0.4.0 | — | List the first 32 keys of one scope. |
| `utmark.dialogue.submit(command:string)` | `boolean` | ✓ | — | — | C | commands | 0.4.0 | — | Submit the visible choice once to a declared player command. Send the index for dialogue.show or the selected value for dialogue.offer. |
| `utmark.quests.journal(player:integer,start:integer)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.2 | — | Read up to eight visible native journal rows with done, open, closed and pending flags. Start at 1 and follow next until 0. |
| `utmark.quests.rewards(player:integer,id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.2 | — | Read declared item counts and the amounts still owed to this character for a visible step. |
| `utmark.survival.clothing(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | survival | 1.0.0-rc.2 | — | Worn items, slot indices, wear and wetness-adjusted insulation in thousandths of a degree. |
| `utmark.combat.protection(player:integer,damage:integer)` | `table\|nil` | — | ✓ | ✓ | S | players | 1.0.0-rc.2 | — | Preview armour percentage and damage after armour for a hit of 1 to 100000 units without dealing it. |
| `utmark.dialogue.offer(title:string,command:string,options:table)` | `boolean` | ✓ | — | — | C | commands | 1.0.0-rc.2 | — | Needs ui too and a shared script. Offers up to four labelled player command values. Only an explicit choice permits dialogue.submit for that command. |
| `utmark.ui.table(title:string,rows:table,side?:string)` | `boolean` | ✓ | — | — | C | ui | 1.0.0-rc.2 | — | Show up to five pairs of labels in a two-column overlay on the left or right. |
| `utmark.quests.entry(player:integer,id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.3 | — | Read a visible step or an unlocked discovery. Returns title and description keys, icon, group, done, closed, fresh and at_ms in world time. |
| `utmark.quests.links(player:integer,id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.3 | — | Visible prerequisites and alternatives for a step. Each of all, any, closes and closed_by holds at most 16 ids. |
| `utmark.quests.discoveries(player:integer,start:integer)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.3 | — | Page through unlocked field notes. Start at 1 and follow next even across empty pages. Zero ends the list. At most eight records per page. |
| `utmark.entities.place(player:integer,piece:string,x_mm:integer,y_mm:integer,z_mm:integer,yaw:integer)` | `boolean` | — | ✓ | ✓ | S | construction | 1.0.0-rc.3 | — | Propose your pack's piece in /mod pack:place local_id. Use millimetres and yaw 0–23. The host checks normal placement after the callback. |
| `utmark.entities.remove(player:integer,id:integer)` | `boolean` | — | ✓ | ✓ | S | construction | 1.0.0-rc.3 | — | Propose dismantling your pack's piece in /mod pack:remove id. Native support and refund rules apply. |
| `utmark.entities.hinge(player:integer,id:integer,open:boolean)` | `boolean` | — | ✓ | ✓ | S | construction | 1.0.0-rc.3 | — | Propose opening or closing your pack's hinged piece in /mod pack:open id or /mod pack:close id. |
| `utmark.npcs.hired(player:integer)` | `table` | — | ✓ | ✓ | S | npcs | 1.0.0-rc.4 | — | That player's hired hands, read only: id, name key, job or nil, waits (reason id), jobs_left, owed, done, goods, share. The engine alone gives them orders. |
| `utmark.npcs.hire_rules()` | `table` | — | ✓ | ✓ | S | npcs | 1.0.0-rc.4 | — | The host's rules for hired hands: per_player, works_away, resting and the world's limit. A mod cannot change them. |
| `utmark.apparitions.spawn_near(player:integer,name:string,min_m?:integer,max_m?:integer)` | `integer\|nil` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | ✓ | Ask the world to show your pack's core:apparition record `name` 4…200 m from that player (default 30…60), in sight and on fit ground. Returns the instance id, or nil and raises apparition.rejected with a reason: unknown, player, cooldown, limit, no_place or busy. |
| `utmark.apparitions.spawn(name:string,x:integer,z:integer,player:integer)` | `integer\|nil` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | ✓ | Ask for the record at whole metres x, z for that player, if the ground there fits. Returns the instance id, or nil and raises apparition.rejected. |
| `utmark.apparitions.get(id:integer)` | `table\|nil` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | One of your pack's instances: id, name, state (pending, appearing, active, fading), x, y, z, yaw, player, age_s. Nil once it is gone. |
| `utmark.apparitions.list()` | `table` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | Your pack's instances that are there now, as apparitions.get gives them, by ascending id. |
| `utmark.apparitions.fade(id:integer)` | `boolean` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | Send one of your instances away with its fade. False if it is not yours or already gone. |
| `utmark.apparitions.dismiss(id:integer)` | `boolean` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | Remove one of your instances at once, without a fade. |
| `utmark.apparitions.cooldown(name:string)` | `integer\|nil` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | World seconds before your record may appear again (0: now). The wait starts when it appears and is saved with the world. Nil for an unknown record. |
| `utmark.world.air(x:integer,z:integer)` | `table` | — | ✓ | ✓ | S | weather | 1.0.0-rc.5 | — | The air at whole metres as the simulation measures it: fog (extinction per metre), fog_top (height), visibility_m (20…20000, how far a figure is made out), light (0 night…1000 day), night (boolean). |
| `utmark.ui.story(player:integer,name:string)` | `boolean` | — | ✓ | ✓ | S | ui | 1.0.0-rc.5 | — | Tell one player a core:story record of your pack, by its name with or without the pack's before it, as a HUD card, in the player's language. False when the player is away or was told a story too recently (3 s for a player, 10 s for your pack to the same player). |
| `utmark.mods.budget()` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.5 | — | What your script may spend in a tick beside the scripts of this session: instructions, calls, queries (reads of the world around a place), events, actions, writes (to saved data), timers and memory in bytes, with calls_left, queries_left and events_left. It shrinks when many scripts share a session. |
| `utmark.ocean.at(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | terrain | 1.0.0-rc.10 | — | Water at a player's horizontal position. Returns body, marine, aboard (on a boat), depth_m (still), bed_m, still_m, surface_m, signed wave_m and flow_x, flow_z in m/s. Nil on dry land or for an absent player. |
| `utmark.ocean.is_navigable(player:integer,species:string)` | `boolean\|nil` | — | ✓ | ✓ | S | terrain | 1.0.0-rc.10 | — | Can this species' adult fit at some depth for one metre ahead under this player? Uses still sea depth and hulls. One check per host tick. Nil if busy, over budget, unknown species, or no active grounded or swimming observer with a heading. Does not prove a route to open sea. |
| `utmark.marine.spawn_group(species:string,player:integer)` | `boolean` | — | ✓ | ✓ | S | marine.spawn | 1.0.0-rc.10 | — | Ask for an on-request patrol of this pack in an active player's current sea region. One request per slot until dismissed. At least 30 simulation seconds between grants. Costs one action. Acceptance reveals nothing about the site or animals. |
| `utmark.marine.dismiss(species:string)` | `boolean` | — | ✓ | ✓ | S | marine.spawn | 1.0.0-rc.10 | — | Withdraw your own patrol request. Costs one action. A family already admitted stays until all observers leave its range. False if there is no request. |
| `utmark.marine.start_migration(species:string,route:string)` | `boolean` | — | ✓ | ✓ | S | marine.modify_own | 1.0.0-rc.10 | — | At world.start, request south_shelf for all eligible visiting groups of your dolphin or humpback patrol. One accepted request per slot. Costs one action. A true result neither locates a family nor guarantees a clear route. |
| `utmark.marine.set_behavior(species:string,mode:string)` | `boolean` | — | ✓ | ✓ | S | marine.modify_own | 1.0.0-rc.10 | — | Select natural or quiet for this pack's orca, dolphin or humpback patrol. Orca patrols also accept spyhop, tail_slap or breach. A preference for future opportunities only. Costs one action. |
| `utmark.marine.nearby(player:integer,radius:integer)` | `table\|nil` | — | ✓ | ✓ | S | entities | 1.0.0-rc.10 | — | Check up to four marine centres in front of this player within 1–12 m. Each visible row has body, behavior and group (first matching row in this result). Nil for a missing player. Uses one spatial query. |
| `utmark.marine.species(page?:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.10 | — | Public marine species IDs in content.list order. Pass limit and cursor. A record does not imply a sighting. |
| `utmark.marine.get_species(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.10 | — | Public species definition with body and habitat references. Unknown IDs return nil. No live animal positions. |
| `utmark.marine.habitat(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.10 | — | Public habitat by habitat ID. Returns nil if unknown. The rules describe potential visits, never active homes. |
| `utmark.marine.discovered(id:string)` | `boolean` | ✓ | — | — | C | marine.observe | 1.0.0-rc.10 | — | Check an entry in this local journal, e.g. core:marine.orca or core:orca. False for unknown entries. No locations or current presence. |
| `utmark.sky.current()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | World milliseconds, season ID, daylight and lunar phase from the last local frame. |
| `utmark.sky.profile()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Effective theme IDs for the Sun, Moon and red Moon, and optional session variant ID. Omits personal names. |
| `utmark.sky.sun()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Sun direction, elevation and apparent diameter in degrees. |
| `utmark.sky.moon()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Moon direction, elevation and apparent diameter in degrees, phase and lit fraction. |
| `utmark.sky.moon_phase()` | `number\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Fraction of one orbit from new Moon, 0.5 at full Moon. |
| `utmark.sky.sun_direction()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Unit vector towards the Sun in world axes, Y up. |
| `utmark.sky.moon_direction()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Unit vector towards the Moon in world axes, Y up. |
| `utmark.sky.celestial_bodies()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Up to four themed bodies, each with ID, kind, current direction and seasonal availability. |
| `utmark.sky.constellations()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Up to sixteen figures with ID, local name and seasonal availability. |
| `utmark.sky.aurora()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Activity, twilight visibility and current intensity of the northern lights. |
| `utmark.sky.active_events()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Local event flags including transits, comet and meteor shower. Clouds and terrain can obscure them. |
| `utmark.sky.profiles()` | `table\|nil` | ✓ | — | — | C | sky.read | 1.0.0-rc.11 | — | Enabled automatic theme ID followed by its public session profiles. Never lists the player’s saved profiles. |
| `utmark.sky.set_profile(id:string)` | `boolean` | ✓ | — | — | C | sky.appearance | 1.0.0-rc.11 | — | Select a session profile of this automatic theme immediately. Pass the theme ID to return to its defaults. |
| `utmark.sky.transition(id:string,ticks:integer)` | `boolean` | ✓ | — | — | C | sky.appearance | 1.0.0-rc.11 | — | Ease into a session profile of this automatic theme over 1–1800 presentation ticks. |
| `utmark.sky.set_component(id:string,properties?:table)` | `boolean` | ✓ | — | — | C | sky.appearance | 1.0.0-rc.11 | — | Replace the active automatic theme’s Sun, Moon or red Moon patch for this session. Values are thousandths. Omit properties to clear. |
| `utmark.sky.hide_body(id:string)` | `boolean` | ✓ | — | — | C | sky.bodies | 1.0.0-rc.11 | — | Hide one of this theme’s extra bodies for this session. |
| `utmark.sky.show_body(id:string)` | `boolean` | ✓ | — | — | C | sky.bodies | 1.0.0-rc.11 | — | Restore a hidden body of this theme. Visibility still depends on season and position. |
| `utmark.sky.play_event(id:string,ticks?:integer)` | `boolean` | ✓ | — | — | C | sky.events.visual | 1.0.0-rc.11 | — | Play one unscheduled eclipse or comet declared by this theme for 30–1800 presentation ticks (default 900). |
| `utmark.sky.stop_event(id:string)` | `boolean` | ✓ | — | — | C | sky.events.visual | 1.0.0-rc.11 | — | Stop this theme’s matching local playback. Scheduled events are unaffected. |
| `utmark.sky.play_shared_event(id:string,ticks?:integer)` | `boolean` | — | ✓ | ✓ | S | sky.events.shared | 1.0.0-rc.11 | — | Start one declared visual transit on the host tick for clients using this theme. 30–1800 ticks, default 900. |
| `utmark.sky.stop_shared_event(id:string)` | `boolean` | — | ✓ | ✓ | S | sky.events.shared | 1.0.0-rc.11 | — | Stop this pack’s matching shared transit. Local calendars are unaffected. |
| `utmark.marine.body(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.10 | — | Public body by body ID, including its swimming envelope in millimetres. Returns nil if unknown. |
| `utmark.flora.list(page?:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.8 | — | Public species ids by page. Uses the same limit and cursor as content.list and shares its lookup budget. |
| `utmark.flora.get(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.8 | — | Public core:flora record, including its look and yields. Nil if unknown. No locations or harvested state. |
| `utmark.flora.habitat(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.8 | — | Placement rules including materials, climate, canopy and colony requirements. Nil if unknown. |
| `utmark.flora.seasons(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.8 | — | Seasonal rules including stands_in, yields, season_times and regrow_days. The optional appearance table describes visual seasons. Nil if unknown. |
| `utmark.flora.nearby(player:integer,radius:integer)` | `table` | — | ✓ | ✓ | S | foraging | 1.0.0-rc.8 | — | Only during the player's plants command. Up to eight of this pack's standing crops within 1 or 2 metres, nearest first. Rows give species, distance_mm, stage and harvestable. No coordinates. Empty outside the request. |
| `utmark.flora.harvest(player:integer,id:string)` | `boolean` | — | ✓ | ✓ | S | foraging | 1.0.0-rc.8 | — | Only during harvest LOCAL_ID by this player. Propose gathering the nearest ready plant of that exact pack species within 2 m. Supply the full species id. True means queued. The server checks gathering after a successful callback. |
| `utmark.flora.discovered(player:integer,id:string)` | `boolean\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.8 | — | Whether this player has unlocked the species in the herbarium. False for an unknown plant, nil for an absent player. Requires quests. |
| `utmark.content.types()` | `string[]` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | The ids of every kind of content of the session, in order. |
| `utmark.content.kind(kind:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | One kind: id, class, count of records, number of fields, closed, and levels (read, list, define, replace, patch, dynamic). Nil when there is no such kind. |
| `utmark.content.schema(kind:string)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | The fields of a kind: name, type, required, min, max, one_of, default, names (the kind a field refers to), names_by and side. |
| `utmark.content.capabilities(kind:string)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | What may be done with a kind and with each of its fields: the row of content.kind with fields as {name, read, patch}. |
| `utmark.content.exists(kind:string,id:string)` | `boolean` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Whether the session has that record. False for a kind that does not exist, so content of another mod can be probed. |
| `utmark.content.get(kind:string,id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | A record with all its public fields and its id, as the session has it. Nil when there is none or the game keeps it hidden until a player finds it. |
| `utmark.content.field(kind:string,id:string,name:string)` | `any` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | One field of a record; nil when the record has no value for it. A name the kind does not have is an error. |
| `utmark.content.origin(kind:string,id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Where a record is from: pack, version, namespace, and replaced when another pack redefined it. |
| `utmark.content.count(kind:string,query?:table)` | `integer` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | How many records a kind has, or how many a query of content.find keeps. |
| `utmark.content.list(kind:string,page?:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | The ids of a kind in order, a page at a time: page is {limit (1 to 64, 32 by default), cursor}. A page is {rows, total, next}: pass next as cursor for the following one. |
| `utmark.content.find(kind:string,query:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Records kept by typed filters. query: where = {field = value or {is, not, min, max, any, has, present}} with up to 8 fields, pack, namespace, fields (up to 16 names, or "all"), sort, descending, limit, cursor. Each row has id and the fields asked for. A page is {rows, total, next}: pass next as cursor for the following one. |
| `utmark.content.references(kind:string,id:string,page?:table)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | The records a record names, as rows {kind, id, field}; page may keep one kind. A page is {rows, total, next}: pass next as cursor for the following one. |
| `utmark.content.referenced_by(kind:string,id:string,page?:table)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | The records that name a record, as rows {kind, id, field}: the recipes that use an item, the food it is. page may keep one kind. A page is {rows, total, next}: pass next as cursor for the following one. |
| `utmark.content.related(kind:string,id:string,page?:table)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Both of the above in one page, each row with direction "out" or "in". |
| `utmark.content.resolve(kind:string,id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | A record with the records that tell its other sides, by kind: {item = {...}, food = {...}, weapon = {...}}. Given a side it finds the item first. |
| `utmark.content.packs()` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | The packs of the session in load order, as {id, version}. |
| `utmark.content.pack(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | One pack of the session: id, version, dependencies, kinds (how many records of each it gives), records, overrides and alters_world. |
| `utmark.content.original(kind:string,id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | A record as it was before any pack patched it; the same as content.get when none did. |
| `utmark.content.changes(kind:string,id:string,page?:table)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | What the patches of the packs did to a record, in order, as rows {pack, field, op, value, before, after}. A page is {rows, total, next}: pass next as cursor for the following one. |
| `utmark.content.conflicts(page?:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | The patches of different packs that change one field in ways whose order matters, as rows {kind, id, field, first, second, result, text}. A page is {rows, total, next}: pass next as cursor for the following one. |
| `utmark.modify.scale(percent:integer)` | `boolean` | — | ✓ | ✓ | S | balance | 1.0.0-rc.6 | — | Only during one of the events modify.points lists. Multiplies the number the game is about to use by percent/100, within that event's limits. Once per event for a mod; the scales of all mods multiply, whatever their order. |
| `utmark.modify.add(amount:integer)` | `boolean` | — | ✓ | ✓ | S | balance | 1.0.0-rc.6 | — | Only during one of the events modify.points lists. Adds to the number before any scale, within that event's limits. Once per event for a mod. |
| `utmark.modify.cancel()` | `boolean` | — | ✓ | ✓ | S | balance | 1.0.0-rc.6 | — | Only during food.before_consume or effect.before_apply. Refuses what is about to happen: the food is not eaten, the effect is not given. |
| `utmark.modify.points()` | `table` | — | ✓ | ✓ | S | — | 1.0.0-rc.6 | — | The events during which the game lets scripts adjust a number, as rows {event, kind, value, scale_min, scale_max, add_min, add_max, min, max, cancel}. |
| `utmark.modify.last(event:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 1.0.0-rc.6 | — | The last answer at one of those events: {base, value, cancelled, mods}, base as the content gives it, value as the game used it, mods those that spoke. |
| `utmark.ui.components()` | `string[]` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | Ids of the parts of the interface as they stand now: the game's and those a theme brought. |
| `utmark.ui.component(id:string)` | `table\|nil` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | One part as the layers leave it: {id, own, visible, anchor, x, y, scale, width, height, opacity, gauge, binding}, in dp. Nil if there is none. |
| `utmark.ui.bindings()` | `table` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | The values a theme may show, by name, as the player's own HUD has them now. |
| `utmark.ui.theme()` | `table\|nil` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | The look in use: {id, plain}; plain when it is the game's own. |
| `utmark.ui.screen()` | `string\|nil` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | The screen that is open, by the id themes name it with, or nil. |
| `utmark.gestures.list()` | `string[]` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | Ids of the gestures the player has: the game's and those of the mods in use. 128 at most. |
| `utmark.gestures.get(id:string)` | `table\|nil` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | One gesture: {id, name, pack, part, loop, seconds, together, playing} and, while it cannot be made, reason as a text key. |
| `utmark.gestures.current()` | `string\|nil` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | The gesture the player's own body makes now, or nil. |
| `utmark.gestures.available(id:string)` | `boolean` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | Whether the player could make it at this moment. |
| `utmark.gestures.is_playing(id?:string)` | `boolean` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | Whether the player makes that gesture, or any when none is named. |
| `utmark.gestures.play(id:string)` | `boolean` | ✓ | — | — | C | gestures.play | 1.0.0-rc.7 | — | Ask for a gesture of the player's own body, as its wheel does: the rules and the server decide. One made together needs gestures.cooperative too, and the other player still chooses. Throttled. |
| `utmark.gestures.stop()` | `boolean` | ✓ | — | — | C | gestures.play | 1.0.0-rc.7 | — | End the gesture the player makes. Throttled. |
| `utmark.gestures.together()` | `boolean` | ✓ | — | — | C | gestures.cooperative | 1.0.0-rc.7 | — | Whether the player has a gesture offered to, or made with, another player now. |
| `utmark.radial.list()` | `string[]` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Ids of the wheels within reach: the game's, the mods' and the player's. |
| `utmark.radial.get(id:string)` | `table\|nil` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | One wheel: {id, name, pack, icon, off, pages}, each page {name, sectors} and each sector {action}, {wheel} or {from}. |
| `utmark.radial.current()` | `string\|nil` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | The wheel that is up, or nil. |
| `utmark.radial.open(id:string)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Open a wheel as its key does: only in play, with no other screen up. Throttled. |
| `utmark.radial.close()` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Close the wheel that is up. |
| `utmark.radial.register(wheel:table)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Make or replace a wheel of this mod, written as in ui/wheels.json, without a key. Four at most; it lasts while the script runs. |
| `utmark.radial.remove(id:string)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Take away a wheel this script made. |
| `utmark.radial.add_entry(id:string,action:string)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Add a sector for an action to the last page of a wheel this script made. |
| `utmark.radial.remove_entry(id:string,action:string)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Take the sectors of that action out of a wheel this script made. |

## Events

B · `mod.load`, `mod.init`, `mod.unload`, `world.start`, `session.end`, `storage.migrate`, `player.renamed`, `core:player.joined`

S · `world.load`, `world.save`, `player.leaving`, `player.respawn`, `player.day`, `player.damage`, `player.heal`, `player.hunger`, `player.thirst`, `player.warmth`, `world.day`, `world.dawn`, `world.night`, `world.season`, `gather.before_bonus`, `gather.reward`, `fish.before_bite`, `food.before_consume`, `food.modify_nutrition`, `item.modify_durability_loss`, `gather.modify_yield`, `fishing.modify_reward`, `effect.before_apply`, `flora.modify_regrowth`, `flora.regrown`, `core:player.spawned`, `core:player.left`, `core:player.died`, `core:region.entered`, `core:item.consumed`, `core:clothing.changed`, `core:effect.applied`, `core:effect.ended`, `core:bed.claimed`, `core:bed.slept`, `core:bed.morning`, `core:inventory.changed`, `core:craft.started`, `core:craft.completed`, `core:craft.cancelled`, `core:craft.blocked`, `core:flora.gathered`, `core:flora.struck`, `core:pile.taken`, `core:item.repaired`, `core:item.dropped`, `core:combat.equipped`, `core:combat.struck`, `core:combat.assisted`, `core:build.placed`, `core:build.removed`, `core:build.repaired`, `core:build.hinge_changed`, `core:build.fueled`, `core:fauna.spawned`, `core:fauna.bit`, `core:fauna.butchered`, `core:livestock.tended`, `core:settlement.traded`, `core:settlement.errand_done`, `core:favour.changed`, `core:promise.changed`, `core:achievement.changed`, `core:fish.cast_out`, `core:fish.reeled`, `core:fish.bite`, `core:fish.caught`, `core:fish.lost`, `core:fish.speared`, `core:weather.changed`, `core:weather.lightning`, `core:time.jumped`, `core:producer.taken`, `core:cook.started`, `core:cook.taken`, `core:arrow.taken`, `core:water.drunk`, `core:flask.filled`, `core:producer.put_in`, `core:achievement.unlocked`, `core:achievement.rewarded`, `commands.run`, `mods.message`, `recipes.timing`, `apparition.spawned`, `apparition.visible`, `apparition.approached`, `apparition.fading`, `apparition.expired`, `apparition.rejected`

C · `ui.choice`, `localization.changed`, `player.moved`, `ui.theme_changed`, `marine.discovered`, `marine.surfaced`, `marine.dived`, `marine.breached`, `marine.approached_boat`, `marine.left_boat`, `marine.group_seen`, `marine.hunt_started`, `marine.hunt_finished`, `marine.migration_started`, `marine.migration_finished`, `ui.screen_opened`, `ui.screen_closed`, `radial.opened`, `radial.selected`, `radial.closed`, `gesture.started`, `gesture.finished`, `gesture.cancelled`, `sky.sunrise`, `sky.sunset`, `sky.moonrise`, `sky.moonset`, `sky.phase_changed`, `sky.red_moon_started`, `sky.red_moon_ended`, `sky.aurora_started`, `sky.aurora_ended`, `sky.eclipse_started`, `sky.eclipse_ended`, `sky.meteor_shower`, `sky.profile_changed`

[Guide](Guide.en.md) · [SDK](README.md)
