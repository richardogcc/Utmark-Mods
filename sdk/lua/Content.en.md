# Reading the content · utmark.content

[SDK](README.md) · [Castellano](Content.es.md) · [API](API.en.md)

Since Lua API 1.0.0-rc.6 a script can ask about everything the session has loaded: the game's records and those of every
pack in use. It needs no permission. The answers are the same for every player and on every machine of a session.

## Kinds, records and fields

The content is made of **kinds** (`core:item`, `core:food`, `core:recipe`...). Each kind has **records** with an id, and each
record has the **fields** its kind declares.

```lua
local c = utmark.content

local meat = c.get("core:food", "core:food.raw_meat")
-- meat.item == "core:raw_meat", meat.satiety == 7000, meat.effect == "core:queasy"

local grams = c.field("core:item", "core:raw_meat", "weight_g")
if c.exists("core:item", "othermod:cheese") then ... end
```

`get` gives nil when there is no such record. A field the kind does not have is a mistake in the script and stops it, so
ask `c.schema(kind)` when you do not know the names:

```lua
local fields = c.schema("core:food")
for i = 1, #fields do
  local f = fields[i]   -- f.name, f.type, f.required, f.min, f.max, f.one_of, f.default, f.names, f.side
end
```

`c.types()` lists the kinds and `c.kind(id)` tells one: how many records, how many fields and what may be done with it.

## One thing, several records

An item that can be eaten is two records: the `core:item` and a `core:food` that names it. `resolve` brings them together,
whichever of them you start from:

```lua
local meat = c.resolve("core:item", "core:raw_meat")
-- meat.item.weight_g, meat.food.satiety, meat.bait.speed_milli
```

The relations come from what each kind declares, never from how an id is spelled:

```lua
local uses = c.referenced_by("core:item", "core:raw_meat", { kind = "core:recipe" })
for i = 1, #uses.rows do
  local row = uses.rows[i]   -- row.kind, row.id, row.field ("inputs")
end
local names = c.references("core:food", "core:food.raw_meat")   -- the item and the effect
```

## Ground colonies

```lua
local c = utmark.content
local plant = c.get("core:flora", "core:chanterelle")
if plant then
  local look = c.get("core:plant_look", plant.look)
  local hosts = c.references("core:flora", plant.id, { kind = "core:flora" })
end
```

A pack can set `density_milli` to 0 and `colony_per_cell_milli` to 500 for one attempt every two 16 m
cells on average at normal density. Choose `colony_size_min` and `colony_size_max` from 1 to 24 and
`colony_spread_mm` from 50 to 3500. `colony_near` accepts flora ids or a category such as `tree`.
Only ids appear as links. Use `colony_on_host` for growth that disappears with the host. The server
checks gathering, season and regrowth. The lookup describes a species, not live locations.

## Wet valley colonies

Alpha 58 introduces `colony_marsh_damp_milli` (1–1000). Try 680 on a
small ground species with `moisture_min_milli` 450 and
`colony_per_cell_milli` 690. When a colony centre has too little drainage,
it can still grow on exposed soil in `wetland_valley` with at least 68%
climate moisture. Each member needs the same damp ground. Other site
limits still apply. Only spare colony slots are available. Both rates
must be positive and `colony_on_host` must be false. Read the optional
threshold with `utmark.flora.habitat(id).colony_marsh_damp_milli` for a
known species. Omit the field for the original drainage rule.

## Banks and floating plants

For a bank colony, use `shore_wetness_min` (0–15). This is contact with inland water.
Compare `core:common_reed` (`flower = "panicle"`) and `core:cattail` (`fruit = "spadix"`).

For floating leaves, declare a `core:plant_look` with `habit = "floating"` and give its
namespaced id to the species in `look`. Start with `core:water_lily`. Use a small ground
species, zero `density_milli`, zero `colony_per_cell_milli` and no harvest, strike or regrowth.
The client places up to six patches per 16 m cell on shallow still lakes. Allow gravel among
the materials. Altitude applies to the water surface. The entire patch must fit on water of
the same level. Keep `radius_mm × scale_max_milli / 1000` below 3000 mm to fit the bed sampler.
Ice, moving water or an edit can hide a patch. Its local leaves have no saved or pickable id.

```lua
local c = utmark.content
local lily = c.get("core:flora", "core:water_lily")
if lily then
  local shape = c.get("core:plant_look", lily.look)
  if shape and shape.habit == "floating" then
    local seasons = shape.flower_in
  end
end
```

## Harvest after rain

From Alpha 44 a `core:flora` definition or patch can set `bonus_rain_milli`
to 1–1000. Supply `yields`, a `gather_bonus` item and a positive
`gather_bonus_milli`. For example, `core:bolete` uses 500 for the fixed
chance and 250 for the rain threshold. A qualifying plant gives the extra
item only when it has a regular harvest and the local mean liquid rain
over the preceding two game hours reaches 250 thousandths. Snow does
not count. The server samples every half hour, starting 15 minutes back.
Omit the field to leave the existing bonus independent of rain.

## Hired foragers

From Alpha 45, a `core:flora` definition or patch can set `hand_priority`
to an integer from 0 to 4. Set 0 to reserve a species for player harvest.
Omit it for normal priority (1). Larger values win among plants that fit
the same storage preference. A dedicated chest has priority over general
storage. The entire yield must fit a single chest category. The server
still enforces seasons, gathering zones, available stock and inventory room.

For example, to leave boletes for players, add this entry to `patches`
in a pack that depends on core.

```json
{
  "target_kind": "core:flora",
  "target_id": "core:bolete",
  "operations": [{"op": "set", "field": "hand_priority", "value": 0}]
}
```

## Lists come in pages

Nothing gives a whole kind at once. A page is `{ rows, total, next }`; pass `next` as `cursor` for the following one. A page
has 32 rows unless `limit` says otherwise, 64 at most.

```lua
local cursor
repeat
  local page = c.list("core:item", { limit = 64, cursor = cursor })
  for i = 1, #page.rows do local id = page.rows[i] end
  cursor = page.next
until not cursor
```

## Finding without a list of ids

```lua
local light = c.find("core:item", {
  where = { category = "food", weight_g = { max = 500 }, tags = { has = "meat" } },
  fields = { "weight_g", "fresh_hours" },
  sort = "weight_g",
  limit = 16,
})
```

A condition is a value (the field equals it) or a table of `is`, `not`, `min`, `max`, `any` (one of a list), `has` (a list
holds it) and `present`. `pack` and `namespace` keep the records of one pack, which is how a mod finds what another mod
added. `fields = "all"` gives whole records. Rows are ordered by id, or by `sort` with ties by id. `c.count(kind, query)`
only counts.

## Where a record is from

`c.origin(kind, id)` gives `{ pack, version, namespace, replaced }`. `c.packs()` lists the packs of the session and
`c.pack(id)` tells how many records of each kind one of them gives.

## Limits

- 32 questions a tick for a script and 800 for all the scripts of a session together; `utmark.mods.budget().lookups_left`
  tells what is left. Past it the script stops, as with any other limit. Ask once when the script loads or on `world.start`
  and keep what you need.
- At most 8 conditions and 16 chosen fields in a query.
- A record the game keeps hidden until a player finds it (some deeds) is not told, listed or counted.
- A script reads; it does not change a record. A mod changes records as data: [New content, variants and changes](Changing.en.md).

## From a terminal

`utmark-mod content` asks the same questions without a script, over the game alone or with your mod (`--mod FOLDER`):

    utmark-mod content types
    utmark-mod content get core:food core:food.raw_meat
    utmark-mod content resolve core:item core:raw_meat --json
    utmark-mod content referenced_by core:item core:raw_meat
    utmark-mod content find core:item --query '{"where":{"tags":{"has":"meat"}},"fields":["weight_g"],"sort":"weight_g"}'
    utmark-mod content coverage

## Planting stock and pollination

For a summer-only source, set `core:flora.gather_bonus` to your seed
item and `gather_bonus_milli` to 350 for a 35% chance per plant site.
Set `keeps_plant` and use `season_times` to suppress the primary yield
outside summer. A bearing plant with no primary crop gives no bonus.
Use a garden producer with one seed as input, edible produce first
in `outputs` and one replacement seed second. For example, the core
strawberry recipe takes one `core:strawberry_runner` and gives five
`core:wild_strawberries` and a runner.

Include `pollinator_crop` in the primary item's tags for one extra unit
when collected within 12 horizontal metres of a hive. The crop must
be ready and its growth rate today must be positive. Multiple hives
give the same bonus as one. Secondary outputs stay unchanged.

## Kept animals and wild fruit

The optional `browse` list on `core:livestock` takes up to eight flora
IDs in order of preference. For instance, set it to
`["core:wild_strawberry", "core:lingonberry"]` on `core:livestock.hen`.
Choose ground plants with positive `density_milli` and `keeps_plant`.
An empty list disables browsing. At dawn up to four hungry animals take
turns looking within 1.2 m after normal feeding. A ripe plant loses
its crop until regrowth. Nobody receives items or gathering credit.
This changes gameplay and all participants need the same pack.

## Settlement gardens

Set `yard_crop` on a `core:producer` garden recipe to `food` or `cloth`
to include it in settlement planting. For example, core flax supplies
cloth. Use `none` to exclude a derived recipe. Choose a garden piece
with sowing inputs and no water, festival or chance requirement.
Settlements rotate by recipe ID, bed and day. They skip crops that
would stop growing before the harvest. Sowing costs one food unit.
