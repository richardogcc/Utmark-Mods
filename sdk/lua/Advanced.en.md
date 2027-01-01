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

## Marine populations

With the development SDK, run `utmark-mod marine list --json` and
`utmark-mod marine habitats` against the installed game. Pass
`--game DIR` to select another installation. To read a patched group,
use `utmark-mod marine inspect core:orca --mod my_pack.utmod --json`.
Check the body envelopes in millimetres, the habitat and the host's
`group_limit`. A `problem` explains why a registered species cannot
enter a population. Run `utmark-mod marine validate my_pack.utmod`
to check affected species, including changes to shared bodies and habitats.
No world is opened. Verify appearance, water clearance and behaviour in
a separate test world. These SDK commands grant no Lua permissions.

### Checking a swimmer

Inspect an adult or a specific body with the next SDK. Pick a fresh
output name for each view.

```sh
utmark-mod marine preview core:orca --game content --out cow.html
utmark-mod marine preview core:orca.calf --game content --out calf.html
```

Open the file locally in a WebGL 2 browser. Drag or use the arrow keys
to turn. Pause and scrub the stroke, then switch LOD without moving the
camera. Check the flank in studio light, albedo and normal views. Vary
depth in water mode. Enable the person and færing to check scale. Uncheck
them to zoom in further. The rig ID identifies the underlying Core body.
For a custom skin, use the body or species ID from the owning pack and
supply `--mod` with that folder or archive. No script runs from the mod.

Keep the HTML local. It contains a copy of the geometry, poses and maps.
Textures use levels up to 1024 pixels per side. The waterline and lighting
are illustrative. Check turns, clearance, actual LOD switches and lighting
in the game before sharing the mod.

### Marine starters

The next SDK offers three marine starters under five names. Pick one
name per starter. `marine-group` and `cetacean` share slot 1. Check other
packs for conflicts, including Northern Seas. `marine-species` and
`sea-creature` share slot 2. In `data/deep.json` the new species borrows
the Greenland shark's body and solitary swim, in cold water at least
34 m deep. Both patrols come with a journal entry in English and Spanish.

`marine-event` writes the server side Shore watch example under your ID.
It tells each observer about a grey seal or a seasonal crossing once per
story line. Review the four permissions in `lua.json`. This starter owns
`scripts/main.lua`, so use a separate folder for another script starter.

```sh
utmark-mod create cold_water --template sea-creature
utmark-mod create headland --template marine-event
utmark-mod test headland --game content
utmark-mod marine validate cold_water --game content
utmark-mod package cold_water cold_water.utmod
utmark-mod validate cold_water.utmod --game content --beside headland
```

Replace `content` with your game content directory. Pass source folders
to `test` and `--beside`. Before sharing, set a licence and check the
packages together in a fresh test world.

Run `utmark-mod create soundings --template cetacean` to add a resident
pair. On an additional species set `patrol_like` to a Core open-water
profile and `patrol_slot` to a free number from 1 to 4 across all packs.
Keep its bodies and speeds, respect the minimum depth and group limit
and set `solitary_worlds_milli` to zero. A slot reserves a regional draw.
It still needs a suitable habitat and clear water. Requires Alpha 54.

Before packaging a GLB run
`utmark-mod marine validate-model core:dolphin.adult models/dolphin.glb --json`.
Use the body ID and two mesh nodes named `dolphin_adult` and
`dolphin_adult_lod1`. Embed textures, keep the vent UVs and the body,
head and flukes hierarchy. Export lower-case `swim`, `sprint` and
`glide` without specular extensions. This authoring check samples both
LODs and reports the estimated decoded bytes. No Lua permission is granted.

For a custom appearance, derive `soundings:dolphin.adult` from
`core:dolphin.adult` under `core:marine_body`. Keep the dimensions.
Set `model` to `models/marine_pair.glb` and use the new ID as
`adult_body` on `soundings:pair`. Request `models` with shared scope.
Without local approval of the pack digest, the Core body remains visible.

To vary the dorsal silhouette in one cetacean file, add
`dolphin_adult_swept` and `dolphin_adult_swept_lod1` on the same
skeleton. Keep a working vent and a lighter distant mesh for each
form. The validator reports `forms` and the highest triangle count
at each distance. Member identity selects a stable pair.

A named dolphin or orca model on an additional patrol can set
`"contact_sound": "sounds/bank_01.wav"` in its body record. Request
`audio` alongside `models`. Use a mono 16-bit PCM WAV at 8–48 kHz,
one second or less. The clip counts against the pack limit. It replaces
the opening contact call for that body. The game controls pitch, volume,
distance and timing. A neighbour answers in its usual voice.

Give some animals a second coat without changing their population.
Derive `soundings:grey_seal.adult` from `core:grey_seal.adult` and set
`model` to `models/marine_grey.glb` and `coat_milli` to 600. Leave
the species unchanged. About six in ten adults with the Core body
will use the coat locally after approval. Each individual keeps its
pattern across distances. Only one coat per Core body may be active.
Use a cetacean, a grey seal adult or pup, or an adult harbour seal.
An explicit patrol model takes precedence.

A dolphin habitat can set `school_prey` to `core:fish.herring`
and `school_min_fish` to 16. The leader approaches one edge and the
others follow on the opposite side. A group already crossing between
seasonal shelves skips this manoeuvre. `school_families_milli` limits
which groups can try. The fish remain available to anglers.

### Read the marine guide

In Alpha 54 use API `1.0.0-rc.10`. Both sides can read these public
definitions at registration. Each call spends one content lookup. Pass
`page.next` as `cursor` while present. Missing records return nil.
The guide contains no live coordinates.

```lua
local sea = utmark.marine
local page = sea.species({limit=8})
local dolphin = sea.get_species("core:dolphin")
if dolphin then
    local body = sea.body(dolphin.adult_body)
    local home = dolphin.habitat and sea.habitat(dolphin.habitat)
    if body and home then
        utmark.events.on("mod.init", function()
            utmark.log.info(body.length_mm .. " mm / " .. home.id)
        end)
    end
end
```

### A solitary whale

From Alpha 54 a shared pack can patch `core:marine_species` on
`core:humpback` without adding another population. Keep `solitary_body`,
`solitary_worlds_milli` and the single-adult group option. Each row
below is a separate `set` operation on the same record.

| Field | Example | Effect |
|---|---|---|
| `solitary_breach_milli` | 500 | Attempts per thousand first ascents of the marked adult, 0 to 1000 |
| `solitary_breach_season` | `core:season.sumar` | Restrict attempts to one season |
| `solitary_max_rain_milli` | 100 | Allow precipitation up to 0.1 at the home, including snow |
| `solitary_note` | `legend:oar.note` | First journal note |
| `solitary_return` | `legend:oar.return` | Additional text after seeing her on a later day |
| `solitary_rumour` | `legend:oar.rumour` | Fisher reply to the coastal watch report |

Both conditions require a breach rate. Without it the original one-in-16
draw applies. Traffic, the social window, speed and swell can still
prevent a launch. Supply the three optional translation keys in your
own namespace in both languages. These keys leave the discovery ID intact.
For a local coat derive `legend:humpback.white` from `core:humpback.white`
with `coat_milli` 1000 and a validated model. Keep the two crescents so
players who decline the model can identify the same whale.

### First marine sighting

In a client script using API `1.0.0-rc.10`, request `marine.observe` to
check the current local journal. Call `utmark.marine.discovered("core:orca")`
during a callback. Full entry IDs also work. The white individual has the
separate entry `core:marine.humpback.white`. A pod behind land cannot
unlock an entry through this API.

The cetacean starter gives `soundings:pair` its own page. Set the species
`name` to `soundings:marine.pair.name` and provide that key and
`soundings:marine.pair.note` in the pack's English and Spanish catalogues.
An optional `soundings:marine.pair.return` appears on a later day.
The species ID and `soundings:marine.pair` both address this page.
The illustration follows the parent profile. A patrol without its own
name and note still records the original species.

The event of the same name carries just `entry` on first observation.
It does not replay on load or on a later day. Check the journal again
if you miss an event. The [Sea notes example](examples/sea_notes/README.md)
also asks for `ui` to show a local notice.

```lua
utmark.events.on("marine.discovered", function(e)
    if not utmark.marine.discovered(e.entry) then return end
    local es = utmark.localization.language() == "es"
    local message = es and "Nueva ficha marina en tu diario." or "New marine entry in your journal."
    utmark.ui.notify(message)
end)
```

### Choose a surface display

A server pack with `marine.modify_own` can set a preference for a
species in its own patrol slot. Use `natural` to restore ordinary choices
or `quiet` to skip discretionary displays. Both work with orca, dolphin
and humpback templates. Orca variants also accept `spyhop`, `tail_slap`
and `breach`. One attempt costs one server action, even on refusal.

```lua
utmark.events.on("world.start", function()
    utmark.marine.set_behavior("pod", "spyhop")
end)
```

The example requires a registered orca variant named `pod`. See
[Fjord watch](examples/fjord_watch/README.md) for a complete pack.
A true result accepts the preference for this session. It gives no
evidence of a nearby animal. Future outings must still pass their
ordinary roll, habitat, route, traffic and wave checks. Feeding and
manoeuvres already in progress are unaffected. A stopped script loses
its preference. Reapply on world start, including after reload.

### Admit a patrol on request

Set `patrol_on_request` to true on a species with its own `patrol_like`
and `patrol_slot`. This changes the pack's simulation fingerprint.
Without this field ordinary patrols continue as before. Use the server
permission `marine.spawn`. [Tide call](examples/tide_call/README.md)
has the complete manifests and admin commands.

```lua
utmark.events.on("commands.run", function(e)
    if e.name == "visit" then
        utmark.marine.spawn_group("guests", e.player)
    elseif e.name == "end" then
        utmark.marine.dismiss("guests")
    end
end)
```

One action per attempt. A true result records the active player's current
500 m region. Commands may target only their caller. The request stays
in that region if the player moves. It reveals no coordinates or occupancy.
The usual one-in-64 slot draw, season, food, traffic and water checks still
apply. A solitary species can use the same call. It keeps its group limit.
Withdraw before asking again and leave 30 simulation seconds between grants.
Withdrawal or script failure cancels unproved visits. Once a home opens,
its current family remains under normal simulation until all observers
leave range. Requests are session-only. Ask again after a reload.

### Request a winter crossing

Use `marine.modify_own` on the server in `world.start`, including on reload.
[Shelf watch](examples/shelf_watch/README.md) registers `escort` in slot 3.
The host can also leave the species' usual migration share in place by
skipping the request.

```lua
utmark.events.on("world.start", function()
    utmark.marine.start_migration("escort", "south_shelf")
end)
```

Each call costs one action. Only one request per slot can succeed.
Your own dolphin or humpback variant must already allow visiting groups
and shelf migration. For a patrol derived from the core humpback, set
`solitary_worlds_milli` to 0 to keep the unique white whale in its own role.
The server samples approved requests before the first survey. A true
result extends the winter route to all eligible visitors. It reveals
nothing about local animals. The southern cell must be free and the
passage safe. Residents stay home. Once surveyed, routes stay fixed for
the session even if the script stops.

### Surface signs

Client scripts with `marine.observe` can listen for ten more events.
`marine.surfaced` follows a visible breath, `marine.dived` the vent
dipping back into the water with a landmark still visible, and
`marine.breached` the centre rising clear of the wave at speed.
From a seat, `marine.approached_boat` needs the same swimmer closing by
at least 35 cm within 15 m of the hull centre. `marine.left_boat` needs
a swimmer seen within 15 m to reach 18 m while still in view. It may
already be alongside on the first look. Ranges are horizontal.
Either the boat or the animal can move. A missed journal sample or a
different animal breaks contact without a departure event.
For `marine.group_seen`, centre two different members of one family in
successive journal looks up to three seconds apart. Try watching the
back of one animal, then another, or look at their bodies underwater.
Repeated looks at that family suppress repeats until a gap longer than
twelve seconds. Seeing a different family starts a new sequence.
The event reports a local observation, not the creation of a group.
When the swimmer you see is making a feeding strike you get
`marine.hunt_started`. A social tail slap cannot trigger it.
`marine.migration_started` marks a family in transit between its
seasonal shelves. Both can arrive when you first look partway through.
Keep watching to receive `marine.hunt_finished` for the same hunter
or `marine.migration_finished` for the same family. Losing sight of
them gives no ending. Looking again after more than three seconds can
start another observation.

Each sends only `body`, the displayed rig profile. The field journal
uses its own entry IDs. A custom patrol can share a rig with another
species.

Watch the fin or blowhole near the centre of your view. These local
cues can be missed between samples, at a distance or in menus. They
never replay on load. Use them for captions, never for a shared quest
counter. [Surface signs](examples/surface_signs/README.md) replaces
its previous caption and cancels the old timer on a new movement.

### Read a crew member's view

On the server with `entities` and API `1.0.0-rc.10`, call
`utmark.marine.nearby(player, 12)`. The integer radius is 1–12 metres.
A missing player gives nil. An inactive or flying observer or one with
no reported look gives an empty list. One spatial query checks at most
the four nearest body centres inside a 30° half-angle from the eye. A
centre must be on the observer's side of the water surface. Ground,
buildings, missing collision samples or dense construction can hide it.
This is a geometric estimate. It cannot test wave crests, darkness,
foliage or exactly which pixels another machine drew.

Read the returned rows in distance order. `body` names a swimming body,
not necessarily a unique species. `behavior` describes a visible state
(`surface`, `submerged`, `ashore`, `spyhop`, `tail_slap`). The one-based
`group` is the index of the first visible member in this answer. Compare
it only within this array. Reading one row gives its state without
another spatial query. No coordinates, persistent handles or group
sizes are available.

A visible row can also carry `activity`. The striker alone can have
`"hunt"`. Each passing family member can have `"migration"` between
the surveyed shelf endpoints. Otherwise the field is absent. A surfaced
animal can be in transit. A tail slap alone does not establish a hunt.
Neither value proves a catch or reveals an unseen animal.

See [Shore watch](examples/shore_watch/README.md) for a server timer
that shares its turns among players. A local journal entry still needs
the player's own sighting.

### Water at the player

On the server with `terrain` and API `1.0.0-rc.10`, call `utmark.ocean.at(player)`
inside a callback. It spends one spatial query. The column under the player
can be sea, lake or river. Check `w.marine and w.aboard` to distinguish a
crew member at sea from a swimmer. Dry ground and missing players
return nil. Add the signed wave displacement to the still surface for the
current height. Flow is positive east and south in metres per second.
A single column cannot certify a route for a hull.

With the same permission, `utmark.ocean.is_navigable(e.player, "core:humpback")`
checks whether the adult fits at any depth under the observer for one
metre along their heading. It checks every touched column against the
species minimum depth, still water, the bed and boat hulls. A positive
answer says nothing about sightings, sea access or future waves.

Each call spends a spatial query. The server allows one footprint across
all packs per tick. Treat `nil` as unknown and wait for a later event.
It also covers an unknown species, a missing heading, flight, an inactive
observer or an incomplete check. Only `false` means blocked.

```lua
utmark.events.on("player.day", function(e)
    local w = utmark.ocean.at(e.player)
    if w and w.marine then
        utmark.log.info(w.body .. " " .. w.depth_m .. " m")
    end
end)
```

## Botanical tools

Set GAME to your game content directory. Choose flora, flower, berry-bush, fungus or
aquatic-plant. Each template writes editable records, translations and a journal entry.
Review yields, habitat, wave, game version and licence. These packs change world content.

```sh
utmark-mod create field_notes --template flower --game "$GAME"
utmark-mod flora validate field_notes --game "$GAME"
utmark-mod flora inspect field_notes:sky_bell --mod field_notes --game "$GAME"
utmark-mod flora habitats field_notes:sky_bell --mod field_notes --game "$GAME"
utmark-mod flora preview field_notes:sky_bell core:season.sumar --mod field_notes --game "$GAME" --out bell.glb
utmark-mod flora sample field_notes:sky_bell 1 -42 -107 --mod field_notes --game "$GAME" --json
```

Compare the three levels of detail in a new GLB file. Check the first variant in different
seasons before trying it in a temporary game. The sample uses the seed and a 16 m cell
on an unedited island, searches up to four cells out and reports millimetres.
It cannot tell whether a plant is currently visible or has been picked.

Use `utmark-mod flora survey 1 93 81 --game "$GAME" --json` to inspect nearby plants
together. Add `--mod field_notes` to compare the same cell with your pack. Check each
entry in `plants` for its species, position in millimetres, variant and source.
A tree's understory can cross the edge of its cell. A sapling is decorative.
These commands are offline tools. Lua has no access to the survey.

On a plant kept after picking (`keeps_plant`), ripe fruit hides the flower. When adapting
a fruiting look for cut flowers, set `"fruit": "none"` and `"fruits": 0` in the look.
`flora validate` flags fruit masking all flowering seasons before picking.

The tool adds `preferred_biomes` and `habitat_traits` to `flora habitats --json`.
These are suggestions from the herbarium. Read the underlying placement fields with
`utmark.flora.habitat(id)`. A missing biome weight in a nonempty table is neutral.

The `colony_budget` in `flora inspect --json` shows peak candidates at default and
maximum density before habitat checks. Every species shares the cell's 96 slots.
Only plants from the initial scatter can satisfy `colony_near`.

### An authored flower

Available from Alpha 50. Start in an empty directory with the matching SDK.

```sh
utmark-mod create wild_bells --template model-flower --game "$GAME"
utmark-mod flora validate wild_bells --game "$GAME"
utmark-mod flora preview wild_bells:sky_bell core:season.sumar --mod wild_bells --game "$GAME" --out summer.glb --json
utmark-mod flora preview wild_bells:sky_bell core:season.var --mod wild_bells --game "$GAME" --out spring.glb --json
utmark-mod package wild_bells wild_bells.utmod
```

Look for `"authored":true`. The three bands show 184, 146 and 86 triangles
in summer and 94, 74 and 56 in spring. Replace `models/plant_sky_bell.glb`
and its `_mid.glb` and `_far.glb` companions in the source folder.
The fourth file, `plant_sky_bell_v1.glb`, gives some plants two blooms on
closer stems. Preview it with
`utmark-mod flora preview wild_bells:sky_bell core:season.sumar 1 --mod wild_bells --game "$GAME" --out young.glb`.
Validation counts every shape and every level before seasonal hiding.
The starter uses 57,216 bytes of mesh data and one 16,384-byte base image.
These figures exclude atlas packing, mips, instance lists and draw buffers.
Index 0 is the main shape. Compact alternatives use `_v1`, `_v2`, `_v3` in order
without gaps. Each keeps one mesh of at most 96 triangles across all bands.
With both distance companions there is room for one alternative. Share the
painted image and material roles across shapes. Remove the alternative file
if you only want the main shape. This changes presentation only.
The stem of the filename must match the local part of the look ID
`wild_bells:plant_sky_bell`. Use the prefix `plant_`, lowercase ASCII
letters, digits and underscores. Keep the small ground plant or shrub and
its procedural look in your own namespace.

Use one static mesh and node, metres, +Y up, the base centred at the origin,
height 0.005–5 m and up to four primitives. The game scales uniformly to
`height_mm`. Keep the resulting radius within `radius_mm`. Count both sides
of double-sided materials towards the 192 triangle and 576 vertex limits.
Either supply one compact mesh for all bands or provide both companions.
The latter must preserve the set of material roles and stay within 20% of the
near radius after scaling. Triangle counts cannot grow and the middle and far
limits are 160 and 96 respectively. All three files count against the usual
four model slots. Use opaque linear vertex colours and base factors.
For painted parts, embed one opaque sRGB PNG in each GLB. Use the same pixels
and painted roles at every distance. Choose a square power of two from 4 to
256 pixels. Keep UV0 within [0,1] and clamp both axes. The texture multiplies
the seasonal pigment. Normal, ORM and cutout maps are unsupported. The sample
paints only the bells, so the spring preview has no visible painted petals.
Name materials by the part they represent.

- `utmark_stem` remains visible. `utmark_leaf` follows the leaf calendar.
- `utmark_flower` and `utmark_fruit` follow bloom and crop state.
- `utmark_stalk` appears when the plant bears flowers or fruit.

The preview is a dressed three-band export. Keep the original single mesh.
Local approval of the exact client or shared package with the `models`
permission enables the mesh on island load. Without it the same plant uses
the procedural look. Test both cases and recheck approval after each edit.
A plant-only model does not use a hand-tool slot. `utmark.models.has` checks
hand tools. Use the preview's `authored` flag to check your plant offline.

### Reading the field guide

With Lua 1.0.0-rc.8, either side can read the same public definitions available through
`utmark.content`, including at registration. Use `utmark-mod test FOLDER --game "$GAME"`
when your script reads them. Each call uses one of the shared content lookups.
`flora.list({limit=32})` returns rows of ids. Pass next as cursor until next is absent.

```lua
local f = utmark.flora
local id = "core:oxeye_daisy"
local plant = f.get(id)
local habitat = f.habitat(id)
local calendar = f.seasons(id)
if plant and habitat and calendar then
    utmark.events.on("world.start", function()
        utmark.log.info(plant.id .. " " .. habitat.layer)
    end)
end
```

An empty stands_in covers all seasons. An unlisted season multiplier defaults to one.
The appearance table can be absent. For a plant that keeps its crop-bearing stems,
check yields and season_times for ripe fruit. The displayed crop also depends on picking.
Only the server with quests can ask `f.discovered(player,id)`. An unlocked entry counts
even if the player has never pressed Study. Listen for core:flora.gathered (issuer, species)
and core:achievement.unlocked (player, achievement) in play. Offline testing gives no
player, coordinates, storage or write access.

### Gathering on request

In the flower template above, add `lua.json` beside pack.json and create scripts/main.lua.
Use a fresh world and approve the script hash before playing. This example needs Alpha 48.

```json
{
  "api": "1.0.0-rc.8", "scope": "server", "revision": 1,
  "entries": ["scripts/main.lua"], "permissions": ["commands", "foraging"],
  "commands": {
    "plants": {"role": "player", "type": "none", "help": "plants"},
    "harvest": {"role": "player", "type": "text", "help": "sky_bell"}
  }
}
```

`scripts/main.lua`

```lua
local u = utmark
u.events.on("commands.run", function(e)
    if e.name == "plants" then
        local rows = u.flora.nearby(e.player, 2)
        u.commands.reply(rows[1] and rows[1].stage or "-")
    elseif e.name == "harvest" then
        if not u.flora.harvest(e.player, "field_notes:" .. e.value) then
            u.commands.reply("-")
        end
    end
end)
```

Press / in a modded solo world or co-op. Enter `/mod` for help, then
`/mod field_notes:plants` at a sky bell. This reads up to eight of the pack's own
crops within 1 or 2 metres, nearest first. Rows contain species, distance_mm,
stage (ready, picked or resting) and harvestable. A dash means no match.
`/mod field_notes:harvest sky_bell` requests the nearest ready bell within 2 m.
Use the player's exact local id after the colon in the script. True queues a request.
The server checks the player's rights, reach, crop and inventory after the callback
succeeds. Observe core:flora.gathered to confirm collection. Both calls consume
spatial and action budgets. They cannot run from a timer or for a different player.

### Natural regrowth

In the field_notes example, set the server manifest API to `1.0.0-rc.9` and add
this handler. A successful scheduled return of your own plant or crop supplies its
species id. No coordinates or player identity are included. A nearby player can
delay the return. Editing the soil can cancel it. Admin restores do not trigger it.
The normal callback budget applies, so use this for feedback and check the actual
plant again before gathering.

```lua
utmark.events.filter("flora.regrown", "species", "field_notes:sky_bell", function(e)
    utmark.log.info(e.species)
end)
```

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
- At sea (Alpha 54), add `"needs_dry":false,"ocean_depth_m":12,"clear_m":8`
  to a figure. The host checks for 12 m of sea at the centre, corners and
  side midpoints of a square extending 8 m each way. A zero clearance
  tests just the centre. Set an integer depth from 1 to 100. The host
  applies `lift_mm` from still water and ignores seabed slope. Without the
  depth field, a wet site still places the figure on the bed.
- Apparitions (1.0.0-rc.5, permission apparitions, server). Declare a core:apparition record in data/*.json
  (`utmark-mod fields core:apparition`): its model, how long it stays, its fades, how it faces, where it may
  stand and its wait in world hours. apparitions.spawn_near(player, name, min_m, max_m) asks the host for a
  place (your own records may be named with or without your pack's name before them) the world allows, dry by default, off buildings and in sight; it returns an opaque id, or nil and an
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
- From Alpha 54 a skinned apparition can use two levels of detail.
  Export exactly two single-primitive mesh nodes named `utmark_lod0`
  and `utmark_lod1` on the same armature. Use the same silhouette,
  origin, weights along the joints and material. Keep the second mesh
  simpler. Both count towards the limits above. Only one draws at a time,
  including in shadows. The far mesh starts beyond 64 m plus a quarter
  of the rest bounding box diagonal, multiplied by model scale. Ordinary
  multi-part figures draw all their pieces. See The Kraken and Jörmungandr.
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
  Through candidate 9 these models and sounds share four slots. From candidate 10
  allow four GLBs and four WAVs, at most 2 MiB each and 8 MiB together.
  Check the counts with `utmark-mod inspect`. Scene packs keep their own 16-file limit.
  A worker checks approved bytes and decodes once per session under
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
