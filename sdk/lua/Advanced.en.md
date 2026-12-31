# Building a gameplay pack

[SDK](README.md) · [Guide](Guide.en.md) · [Function and event matrix](API.en.md) · [Examples](Examples.md) · [Español](Advanced.es.md)

## A first complete project

Use Python 3.10+ and the matching game tools. From the SDK directory run
`python3 project.py complete my_guild --out WORK`. Replace WORK with an empty location.
Set the author and translated title in mod.json. Keep the licence appropriate to all assets.
Follow the [validation and installation steps](Guide.en.md) with WORK/my_guild. A mod id is a
namespace. Renaming a published one creates separate storage and changes references.
The same command accepts basic, item, recipe, quest, npc, interface, economy, server, multiplayer,
graphics, audio, building, farm, dialogue and apparition. Each starts from a tested example. Existing folders are refused.

In River Guild, gather plants, then craft the axe in the standard crafting UI using two sticks and one
stone. Equip it in first person. Check the saga journal and your silver. The merchant appears through
the native yard allocation pool, during working hours, in worlds with an eligible yard. This does
not guarantee a particular yard or stable named NPC. The shared UI presents a trail choice.
The authoritative handler validates its range and stores the player's route. The map shows a
temporary marker once the player moves over explored land. In co-op use `/mod river_guild:standing`.

## Game rules

- Register static data under data/*.json before world creation. Use `utmark-mod fields KIND` for
  allowed fields, types and bounds. See the working packs for core:item, core:tool, core:recipe,
  core:piece, core:fauna, core:profession, core:producer and core:achievement. The loader owns
  reference checks. settlements.nearby includes standing, guest status if applicable, and store_food,
  store_fuel, store_materials, store_cloth and store_tools within 12 m. The native simulation owns pathfinding, collision, construction, hit tests and trades.
- Hired hands are read only (1.0.0-rc.4, permission npcs). npcs.hired(player) lists that player's hands with
  id, name key, job or nil, waits, jobs_left, owed, done, goods and share; it gives no place or target.
  npcs.hire_rules() tells the host's rules: per_player, works_away, resting and world_limit. A script cannot
  hire, order, move or dismiss a hand, steer the player's character or change those rules.
- Apparitions (1.0.0-rc.5, permission apparitions, server). Declare a core:apparition record in data/*.json
  (`utmark-mod fields core:apparition`): its model, how long it stays, its fades, how it faces, where it may
  stand and its wait in world hours. apparitions.spawn_near(player, name, min_m, max_m) asks the host for a
  place (your own records may be named with or without your pack's name before them) the world allows, out of the water, off buildings and in sight; it returns an opaque id, or nil and an
  apparition.rejected event with reason unknown, player, cooldown, limit, no_place or busy. The host owns the
  state: apparition.spawned, visible, approached, fading and expired tell the pack that owns it. fade and
  dismiss end it early; cooldown(name) tells the seconds left. Two at once a pack, six a world. Nothing of a
  live apparition is saved, only its wait. world.air(x, z) (permission weather) tells the host's fog,
  fog_top, visibility_m, light and night. Every client that has approved the pack's exact bytes draws and
  sounds them; one that has not still plays, and neither sees nor hears them.
- An apparition's model is a self-contained .glb in metres: feet at height 0, front towards +Z (in Blender the
  front view looks it in the face), one armature or none, no cameras or shape keys, and no extension
  but KHR_materials_emissive_strength (0 to 50: Blender's Emission Strength), for what must shine at night. In a skinned file
  every mesh hangs from the armature; clips need an armature and take their names from Blender's actions. Bind
  sounds in the record: sound_loop while it is there, sound_appear and sound_vanish once, companion_sound now
  and then. companion_other gives every second companion another model with the same clip. Limits of a model: 8 MiB, 60000 vertices and 180000 indices as drawn (a mesh used by two nodes counts
  twice, a double-sided one without armature too), 64 nodes, 64 bones, 8 meshes, materials, clips and images of up to
  1024 px, 20000 keys, 1024 buffer views and accessors, clips of 30 s. One UV map, at most one colour. Sounds are mono .ogg or 16-bit .wav, 60 s and
  4 MiB at most; a pack brings 16 such files, 32 MiB together. The host's admin panel summons a record to try it.
  light_range_m, light_color (#rrggbb), light_milli, light_height_dm and light_flicker_milli make the figure light what is
  round it; it is only seen, and fades with the figure.
- Stories (1.0.0-rc.5, permission ui, server). Declare a core:story record: title and text keys, tone (tale, omen or
  blessing), a rune in `rune` or an item id in `icon`, and 3 to 20 seconds. ui.story(player, name) shows it to that player among the
  game's notices, in their language, signed with your pack's id. It returns false when the player is away, or within
  3 s of any card and 10 s of yours, so keep a story for a moment that matters. It is not modal and is not repeated
  after a reload. For a journal entry add a hidden core:achievement in a group journal_YOURPACK whose condition counts
  core:story.told with match {"story": "yourpack:name"}, and name the group with the key
  yourpack:achievement.group.journal_YOURPACK. For an omen or blessing that lasts use a core:effect and status.apply.
- For a herbarium record use a hidden core:achievement in journal_plants. Count core:flora.gathered
  (core:flora.chopped for a tree) with player issuer and a single species match, for example
  `{"species":"yourpack:marigold"}`. Add yourpack:marigold.latin in both languages for a scientific name.
  The UI uses your plant look, seasons and recipe inputs. Local sightings and study grant no progress
  to quests. Only the server records gathering.
- A quest is a core:achievement with group saga. Set title, description, icon, condition and reward.
  Count events by name, match fields and set the player field to issuer for gathering or * for a
  communal objective. Use after, after_any, fresh and closes for branches. The journal stores progress
  and unpaid rewards. Observe core:achievement.unlocked. core:achievement.rewarded covers later claims.
  Never grant the same item from both handlers. Check quests.progress fields have, need, open, done and pending.
- events.on, once and filter return a local id for events.off. Higher priority runs first within a pack.
  A filter matches one scalar. Native events are observations. Only gather.before_bonus accepts events.cancel
  to suppress the optional gather.reward. fish.before_bite accepts fishing.window, capped at 15 ticks total.
  recipes.timing accepts recipes.duration for the pack's own recipes after native skill scaling.
- inventory.swap accepts two nonempty arrays of up to eight {item,count} rows, 1–16 units each.
  Only stackable core or own goods on the actor of an accepted settlement trade. inventory.remove
  accepts own stackable goods. Wear and mending apply to an own, unloaned tool, slots start at 1.
  Candidate grants, applied effects and exchanges accept core and own keys. Exchanges use the
  same scratch inventory as swaps. A rejected operation leaves the original bag intact.
  New health, stamina, wear and removal of own effects require an active event actor on gathering,
  crafting, eating, fishing or settlement trade. Damage is further restricted to gathering and crafting.
  Vitals adjustments share a 30-tick cooldown. Units are thousandths of a point. Pressing a command
  cannot bypass those gates. Use health, stamina, satiety, hydration, warmth and wetness in survival.get.
- Server positions are metres. Entity queries take building or animal, radius 1–24, up to 16 results.
  Recheck ids every time. Never use a transient player id as a storage key. players.handle is scoped
  to the pack, character and world seed. It is not a credential. Weather samples give temperature in
  Celsius, rain and snow as fractions, wind_x and wind_z. The older weather.rain samples the origin in
  thousandths. time.calendar uses minutes for sunrise and sunset. Key random draws with a saved counter.

## Channels, commands and dialogue

Declare in lua.json on an authority pack. The key on the left of the colon is the publishing pack id.
Both ends need messaging. A matching listen entry opts into a public service. Compatible channels
can be tested with mods.channel. Payloads are integer, boolean or text up to 96 bytes. Include a
version in the channel name when changing semantics.

```json
{
  "channels": {"score_v1": "integer"},
  "listen": {"neighbour:score_v1": "integer"},
  "commands": {"score": {"role":"player","type":"none","help":"Show score"}}
}
```

Include the commands permission for commands. Use mods.publish on the local channel. mods.message
receives channel, type, value and version on the following tick. Up to 16 messages per tick in the
session. Direct republication from this event is refused. Messages are ephemeral and stay on the host.
Use `/mod` or `/mod prefix` for matching commands and `/mod pack:name ?` for help. One none, text,
integer or boolean argument. Roles player, moderator (admin.players) and admin (admin.world) belong
to the server. commands.run receives player, name and value. commands.reply sends one private reply.
In a shared pack dialogue.submit may forward the selected integer once from ui.choice to a declared
player command of the same pack. Always validate on the host even when the choice is visible.
No function receives arbitrary chat traffic or executes a string as code.

## Presentation and resources

- ui.panel takes a title, up to five strings or {label,percent} rows and left or right. Use ui.clear
  to remove the card. Text is plain, at most 80 bytes. dialogue.show takes one to four labels.
  Alt+1 through Alt+4 choose, Alt+5 dismisses. The host can reject a request independently.
  map.mark takes an id, label, integer metres and a lifetime in ticks. Eight marks per pack, 32 per
  session. The player chart filters discovery. It never writes these marks into permanent pins.
- Use pack-prefixed i18n/en.json and i18n/es.json. localization.text replaces {name} with a text
  or integer field. plural uses .one at 1 and .other otherwise with {count}. Refresh on
  localization.changed. The normal fallback is English and then the key itself.
- Use `models/NAME.glb` for an axe, mining tool, digging tool or melee weapon in the hand.
  Match item pack:NAME and declare models with client or shared scope. The native tool or weapon
  record selects the grip, work or attack. A melee-only item uses the club grip.
  See custom_object for the three recipes. It is drawn in first person and in the hand of every
  player who holds the item, up to 16 at once. A client without the model shows stock geometry.
  Units are metres around the hand, local +Y along the haft. One scene, node, mesh and buffer. At most
  four primitives, materials and embedded PNG images up to 512×512, 2 MiB per file, 8192 vertices,
  4096 triangles, bounds ±1 m. Supply positions and normals. Use the existing static renderer's
  material, colour texture, metallicity and roughness. No external files, custom shaders, skins or
  custom clips. Native swing and grip move the cosmetic model. Stock geometry covers failed loads.
- Put canonical PCM16 little-endian mono WAV in sounds/NAME.wav. Use audio permission, 8–48 kHz,
  up to five seconds and a simple 44-byte header. audio.play takes 1–100 gain and optionally places
  the source at the player's feet. The effects mixer respects player volume. One current voice per mod,
  four overall, at least 15 ticks apart. audio.stop ends the active voice. No indefinite loops.
  Four such GLB/WAV files per package (the 16 of an apparition are counted apart). A worker checks approved bytes and decodes once per session under
  a 48 MiB admission allowance. The dedicated host validates files without allocating graphics.
  media.py rebuilds the two original CC0 assets. Do not redistribute private game resources.

## Data and compatibility

Use settings with scalar defaults or objects containing default, min, max, choices, group, description,
and optional kind color (#RRGGBB) or key (a setting value only). Settings apply on session restart and are local to the package digest. On the candidate, group
and description also accept translations with an en fallback. Set requires to the key of an
independent boolean to use the declared default while it is off. See custom_hud. The player
and world scopes belong to storage. There is no per-world settings editor.
A blank choice is not a permission grant. storage.patch applies a map together. Tables have up to
32 fields or dense 1-based slots, four levels, 128 nodes, plain scalars and lowercase identifier keys.
No floating point persistence. A migration receives from, to and scope. Apply each intermediate step
in order inside one callback. A failed migration retains the old row. Keep backups before changing
packs. The saved version and native simulation fingerprint still govern world admission.

For upgrades run `utmark-mod compare OLD NEW` on source folders. It compares content and permission
changes without executing the sources. Versions 0.1.0 through 0.4.0 retain their pinned functions.
Keep older packages for rollback. Future incompatible behaviour requires a new major after stability,
a migration note and, where safe, a deprecated alias for at least one minor release. No current aliases
are scheduled for removal. Pin 1.0.0-rc.5 for candidate features. Stable 1.0.0 is deliberately rejected.

### What lasts and what passes

Figures, cards, Lua variables and timers end with the session. The wait of an apparition, storage, goods, effects and
the journal are saved together. A world saved while a figure stands loads without it and with its wait begun.
apparition.visible comes once for each player and figure, and again for a player who left and returned. Note what you
gave under that player and in the same handler:

```lua
utmark.events.on("apparition.visible", function(e)
  if utmark.storage.get("gift", e.player) then return end
  if utmark.inventory.give(e.player, "core:mead", 1) then utmark.storage.set("gift", true, e.player) end
end)
```

apparition.approached names one player, the nearest. To give to all who are there, note them on visible.
A saved world can take in, update or give up a mod whose data has only apparitions, stories, achievements, effects and
presentation: Games, Mods of this world. The change is made on a copy with a backup. Your storage waits in the world
while the mod is away. A mod with items, pieces or creatures needs a new world.

## Review and troubleshooting

Review provenance and licences, compare digests and capabilities, run validate with the correct game,
test in isolation and try the relevant [example](Examples.md) in a disposable profile. Then save, load and look again: no tool can tell
whether it looks right or is fun.
Use Control Center's Lua section to compare memory, mean and maximum callback time and the last
128 callback samples. Keep handlers short.
What a script may spend is counted, never timed. In a tick: 40000 instructions, 64 calls, 64 reads of the
world around a place, 64 callbacks, 8 actions, 32 MiB taken; and 16 timers and 1 MiB held. Many scripts share
the session's totals (640000 instructions, 1600 calls, 400 reads, 3200 callbacks, 200 actions, 800 timers), so
ask `mods.budget()` (1.0.0-rc.5) instead of assuming. When half a tick's budget is gone an ordinary event is
passed over and a due timer waits a tick; loading, saving and ending never are. One callback past the whole
budget stops the script. The report counts `missed`, `slow` and names what was refused in `incidents`.
The heap limit excludes engine allocations. Only reviewed sources belong in this process.

Why no downloads? The production catalogue has no trusted key. Manual files require review.
Why no HUD? Check consent on this device, scope, profile, HUD visibility and diagnostics.
Why does a world refuse a change? Restore its saved versions and use the backed pack editor only
for compatible changes. If a package must be withdrawn, revoke consent, mark its listing withdrawn,
issue a newer signed index, retain its hash and rollback copy for owners, and document recovery.
Publishing an SDK or game release is always a separate manual decision.

## Second candidate

Pin rc.2 for the additions below. A manifest pinned to rc.1 retains its earlier surface.
On the client, ui.table(title, rows, side) accepts one to five pairs of short strings.
Use left or right. Each cell wraps to three lines. Keep labels short for narrow screens.

In a shared pack with ui and commands, dialogue.offer takes a title, a declared player
command and one to four records such as `{label="River",value=2}`. Use one argument type
matching the command. Integers and booleans are supported. Text is restricted to a pack
identifier of up to 32 bytes. In ui.choice call dialogue.submit with that command name
once. This queues the value for server validation. Check the reply for the outcome.
Alt+1 through Alt+4 choose and Alt+5 dismisses. On a controller use D-pad up or down
before the south button. East dismisses. See River Guild.

On the server with quests, call quests.journal(player,1) and follow next until zero.
Each step examines eight native definitions and skips hidden entries, so rows may be
empty before the last page. quests.rewards(player,id) shows up to 32 item, count and
owed records. With survival, survival.clothing(player) gives worn slot, item and wear
plus effective insulation_mc. With players, combat.protection(player,damage) reports
percent and remaining for 1 to 100000 damage before armour. It never deals the hit.

## Third candidate

Read quests.entry and quests.links for the current character. Use quests.discoveries
for unlocked notes. Continue from next until zero, including pages with no visible rows.
The River Guild example adds a hidden native note and a separate, rewarded saga.

See [Birch blind](examples/custom_building/README.md) for controlled entities.
Declare server scope, commands and construction, and the typed commands you use.
Call entities.place only from place with a text local id. Use remove, open or close
with the exact integer piece id for entities.remove or entities.hinge. The player
must issue the command. A true result stages one operation. The host applies its
normal rules after the handler returns. Check the reply or the native event for success.
Ownership follows your piece namespace. Other players still have ordinary building rights.
