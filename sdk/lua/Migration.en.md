# Moving to a newer version

[SDK](README.md) · [Compatibility](Compatibility.en.md) · [Advanced](Advanced.en.md)

## Your mod does not have to move

A mod keeps the functions of the `api` in its `lua.json`, and later games go on running it. Change that number only to use
something newer. There are no deprecated functions today. The API is a candidate: a later one may still change a function
before 1.0.0, and this page will then say how to follow.

## From one API to a later one

1. Write the new `api` and raise `version` in `pack.json`.
2. Run `validate`. It names each permission that is missing.
3. Read what the new version changes, below.
4. Run `test`, `try` and `compare OLD NEW`. Allow the new file: its digest is another.

| To | What to look at |
|---|---|
| 0.2.0 | `random`, `events.filter` and the readings of the world. `weather.at` replaces the coarse `weather.rain`, which stays |
| 0.3.0 | Panels, sounds and texts belong to the player's side: scope `client` or `shared`, with `utmark.mods.context()` |
| 0.4.0 | Healing, damage and wear count only inside an event of the player who acts, 30 ticks apart |
| 1.0.0-rc.1 | Nothing: the functions of 0.4.0 |
| 1.0.0-rc.2 | `dialogue.offer` sends an answer to a declared command, instead of a number to read |
| 1.0.0-rc.3 | Placing pieces needs a `server` script and a command of the player |
| 1.0.0-rc.4 | Nothing: it adds the reading of hired hands |
| 1.0.0-rc.5 | Nothing: it adds apparitions, stories, the air and `mods.budget`. Its permission is new and is never given to an older mod |

**In 0.2.0-alpha.27 and later, for every API:** what a script may spend is counted and no longer timed. A mod that fitted
still fits. Past half of the tick's budget an ordinary event is passed over, and `missed` in the report counts it. If your
mod counts things by events, compare with the real state now and then.

## Your saved data

Raise `revision` when what you store changes shape. `storage.migrate` comes once for each record, before anything else
reads it:

```lua
utmark.events.on("storage.migrate", function(e)
    if e.from < 2 then
        utmark.storage.set("victories", utmark.storage.get("wins", e.scope) or 0, e.scope)
        utmark.storage.remove("wins", e.scope)
    end
end)
```

Take every step in order, for whoever skips a version. If it fails, the old record stays. A lower `revision` than the saved
one is refused. New keys alone need no migration: `storage.get` returns `nil` until you write them.

## Worlds

Apparitions, stories, achievements, effects and presentation can be added to a world, updated or given up in *Games*,
*Mods of this world*, on a copy and with a backup. A mod with items, pieces or creatures stays with the version its world
was made with. Do not rename a published id: the old records would belong to nobody.
