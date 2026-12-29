# Changing numbers while the game is played · utmark.modify

[SDK](README.md) · [Castellano](Dynamic.es.md) · [New content, variants and changes](Changing.en.md)

A patch changes a value for the whole session. When the answer depends on the moment (who eats, what, in which season),
a script answers at one of the game's **points**: events during which it may scale a number, add to it or refuse what is
about to happen. Needs the permission `balance` in `lua.json` and game 0.2.0-alpha.31.

```lua
local m = utmark

-- Meat feeds a quarter more in winter.
m.events.on("food.modify_nutrition", function(e)
  if e.field == "satiety" and m.world.season() == "core:season.vetr" then m.modify.scale(125) end
end)

-- Tools last twice as long: half the uses cost nothing.
m.events.on("item.modify_durability_loss", function(e) m.modify.scale(50) end)

-- Nobody eats raw meat in this world.
m.events.on("food.before_consume", function(e)
  if e.item == "core:raw_meat" then m.modify.cancel() end
end)
```

## The points

| Event | It is told | Scale | Add | Result | Cancel |
|---|---|---|---|---|---|
| `food.before_consume` | `player`, `item` | — | — | — | yes: the food is not eaten |
| `food.modify_nutrition` | `player`, `item`, `field` (`satiety`, `health` or `hydration`), `value` | 0 to 300 % | -20000 to 20000 | 0 to 100000 (100 points) | no |
| `item.modify_durability_loss` | `player`, `item`, `value` (1: one use) | 0 to 400 % | 0 to 3 | 0 to 8 uses; a part of a use is a chance of one | no |
| `recipes.timing` | `player`, `recipe`, `ticks` | 50 to 200 % | — | at least 1 tick | no |
| `gather.modify_yield` | `player`, `species`, `item`, `count` (once for each thing the plant gives) | 0 to 300 % | -4 to 4 | 0 to 64 | no |
| `fishing.modify_reward` | `player`, `fish`, `grams` | 50 to 200 % | -2000 to 2000 | 1 to 200000 g | no |
| `effect.before_apply` | `player`, `effect`, `duration_ms` (when the effect is new on the player) | 25 to 400 % | — | up to a day | yes: the effect is not given |
| `flora.modify_regrowth` | `species`, `delay_ms` (when a plant is picked) | 25 to 400 % | — | at least 1 ms | no |

`utmark.modify.points()` gives this table to a script, and `utmark.content.kind(kind).points` the points of a kind.

## How several mods add up

The game works out `(base + all the adds) x all the scales`, rounds once and keeps the result inside the point's limits.
Adding and multiplying give the same whichever mod goes first, so there is no priority to fight over: two mods that scale
a meal by 200 % and by 50 % leave it as it was. Each mod may call `scale`, `add` and `cancel` once in an event; a second
call answers false and is noted in the mod's incidents. A refusal by any mod stands.

`base` is the value of the content after the patches of the packs. Three values can be told apart:

```lua
utmark.content.original("core:food", "core:food.raw_meat").satiety  -- as the game's pack wrote it
utmark.content.get("core:food", "core:food.raw_meat").satiety       -- after patches: the base of the event
utmark.modify.last("food.modify_nutrition")  -- { base, value, cancelled, mods }: what the game used last time
```

## Limits

- Only during the event, on the machine that runs the world. Outside a point the three functions answer false.
- A mod without `balance` that listens to a point is not called.
- What a script itself causes (an effect it applies with `status.apply`) is not offered to the points again.
- `modify.last` is the last number the game asked: a meal asks once for satiety, health and water, so remember in your
  handler the one you care about.
- Each call of a handler counts in the mod's budget like any other event.
- `recipes.timing` reaches every recipe with `balance`; with `crafting` alone it stays as before, for the mod's own recipes
  and `recipes.duration`.
- Not adjustable yet, and so told as `dynamic = false` by `utmark.content.kind`: what is worked out every tick (cold, hunger
  and thirst draining), prices, damage, and the kinds without a point. A patch changes their values for the whole session.

## Examples

[winter_appetite](examples/winter_appetite/README.md) adjusts meals by the season and forbids a food;
[gentle_tools](examples/gentle_tools/README.md) finds the axes by tag and halves their wear.
