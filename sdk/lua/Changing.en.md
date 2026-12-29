# New content, variants and changes

[SDK](README.md) · [Castellano](Changing.es.md) · [Reading the content](Content.en.md)

A mod adds content, makes variants of what exists and changes the game's values **as data**, in the JSON files of its `data`
folder. The game applies them when it loads the packs, before any script starts, the same on every machine. Needs game
0.2.0-alpha.31 or later; write `"gameVersion": ">=0.2.0"` in `mod.json` and `utmark-mod validate` says the rest.

## A new record

A record of any kind that takes them (`utmark-mod content capabilities KIND` says `define`), with an id in your namespace:

```json
{ "core:item": [ { "id": "pantry:stew", "name": "pantry:item.stew", "weight_g": 640, "tags": ["meat"] } ],
  "core:food": [ { "id": "pantry:food.stew", "item": "pantry:stew", "satiety": 9000 } ] }
```

A thing with several sides (an axe is an item, a tool and a weapon) is one record of each kind, each naming the item.

## A variant

`"derive"` starts from another record of the same kind and writes your fields over it. `null` takes an optional field away.

```json
{ "core:item": [ { "id": "pantry:broth", "derive": "pantry:stew", "weight_g": 300 } ] }
```

The variant is a record of its own: it keeps what the base has in the version of the game that loads it, and nothing ties
them afterwards. The base may be the game's or another mod's (name that mod in `dependencies`). A ring, or a base that is not
there, leaves the pack out with the reason.

## A change

The key `"patches"` changes records of the game or of other mods without copying them:

```json
{ "patches": [
  { "target_kind": "core:food", "target_id": "core:food.raw_meat",
    "operations": [ { "op": "add", "field": "satiety", "value": 500 } ] },
  { "target_kind": "core:item", "target_id": "core:stone_axe",
    "operations": [ { "op": "multiply", "field": "durability", "value": 1.5 },
                    { "op": "add_tag", "value": "sturdy" } ] } ] }
```

| Operation | Does | `value` |
|---|---|---|
| `set` | writes the field; `null` takes an optional one away | the new value |
| `add`, `subtract`, `multiply` | arithmetic on a number; a whole number stays whole, rounded to the nearest | a number |
| `clamp` | keeps a number between two bounds | `{ "min": 1, "max": 10 }`, either or both |
| `append` | adds an entry to a list | the entry |
| `remove` | takes entries out of a list; a table matches the entries that have its fields | the entry or a part of it |
| `replace` | swaps an entry of a list | `{ "old": ..., "new": ... }` |
| `add_tag`, `remove_tag` | the same for `tags` (or the list `field` names) | the tag |

At most 32 operations in a patch. After your patches the record must still be right for its kind, or the pack is left out
with the reason. A patch on a record that is not loaded is left out with a note, so one pack can adjust a mod that may or
may not be there.

Not every field can be changed. `utmark-mod content capabilities KIND` (and `utmark.content.capabilities(kind)`) says for each
one `free`, `extend` (only added to) or `fixed`. Fixed are the id, the field that ties a food or a weapon to its item, and the
kinds the game keeps one record of (calendar, vitals, water...).

## When two mods change the same thing

The order is always the same: a mod after those it depends on, then by id. Adding and subtracting, multiplying, adding
entries and tags give the same result in any order, so two such mods simply add up. Anything else on the same field is a
**conflict**: the later mod has the last word and the game, the launcher and `utmark-mod content conflicts` say which mods,
which field, both values and the one kept. To settle it, name the other mod in your `dependencies` (yours then goes last on
purpose), or take one of the two out.

## Seeing what happened

    utmark-mod content diff --mod FOLDER              what your mod adds, replaces and changes, and its conflicts
    utmark-mod content explain core:item core:stone_axe --mod FOLDER
    utmark-mod content conflicts --mod FOLDER --beside OTHER

From a script: `c.original(kind, id)` is the record before any change, `c.changes(kind, id)` the changes one by one
(`pack, field, op, value, before, after`), `c.conflicts()` those of the session and `c.origin(kind, id).changed_by` the mods
that touched it. `c.get` always gives the value the game uses.

## What a script cannot do

A script cannot create or change a record while the game runs: there is no `define`. The records are fixed and compared
between the machines of a session before scripts start, so that everyone plays with the same values. Write the record as
data; to answer what happens in play (eating, crafting, wear), see [utmark.modify](Dynamic.en.md).

Taking the mod out gives every value back: nothing is written into the game or the saved world.

## Examples

[hearty_stew](examples/hearty_stew/README.md): a new food with its item, effect, recipe and names.
[food_rebalance](examples/food_rebalance/README.md): three foods changed without copying them.
[food_guide](examples/food_guide/README.md): finds the foods other mods add.
[salted_meat](examples/salted_meat/README.md) and [lean_meat](examples/lean_meat/README.md): two mods that set the same
value, to see how a conflict is told.
