# The interface, gestures and wheels from a script · utmark.ui, utmark.gestures, utmark.radial

[SDK](README.md) · [Castellano](Interface.es.md) · [Functions and events](API.en.md) · [Permissions](Permissions.en.md)

From API 1.0.0-rc.7 (game 0.2.0-alpha.40) a script on the player's own machine can read the interface, ask for a gesture
as the player's wheel does and keep radial wheels of its own. All of it is **client side**: `lua.json` has
`"scope": "client"` (or the client half of a shared pack), nothing here reaches the server, and a server script that
calls one of these is refused. Working example: [quick_gestures](examples/quick_gestures/README.md).

```lua
local u = utmark
u.events.on("world.start", function()
  u.radial.register({ id = "my_mod:quick", name = "my_mod:title", icon = "wave",
    pages = { { sectors = { { action = "core:gesture.wave" }, { action = "core:gesture.nod" } } } } })
end)
u.events.on("radial.selected", function(e) u.log.info(e.name .. " -> " .. e.value) end)
u.events.on("ui.screen_opened", function(e)
  if e.name == "core:screen.inventory" and u.gestures.is_playing() then u.gestures.stop() end
end)
```

## What each permission opens

| Permission | Functions | Events |
|---|---|---|
| `ui.read` | `ui.components`, `ui.component`, `ui.bindings`, `ui.theme`, `ui.screen` | `ui.theme_changed`, `ui.screen_opened`, `ui.screen_closed` |
| `gestures.read` | `gestures.list`, `gestures.get`, `gestures.current`, `gestures.available`, `gestures.is_playing` | `gesture.started`, `gesture.finished`, `gesture.cancelled` |
| `gestures.play` | `gestures.play`, `gestures.stop` | |
| `gestures.cooperative` | `gestures.together`; also needed for `gestures.play` of a gesture for two | |
| `ui.radial` | `radial.list`, `radial.get`, `radial.current`, `radial.open`, `radial.close`, `radial.register`, `radial.remove`, `radial.add_entry`, `radial.remove_entry` | `radial.opened`, `radial.selected`, `radial.closed` |

A function called without its permission stops the script with "authority, version or permission denied", and
`utmark-mod validate` says so before the game does.

## Reading the interface

`ui.theme()` gives `{id, plain}` of the theme in use. `ui.components()` lists the ids of the HUD parts and
`ui.component(id)` gives where one is and how it looks (`visible`, `anchor`, `x`, `y`, `scale`, `width`, `height`,
`opacity`, `gauge`, `binding`, and `own` when a mod brought it). `ui.bindings()` gives the values a theme can show, by
name. `ui.screen()` names the full screen that is open, or nil. A script reads these; it does not move, hide or restyle a
part. The look of the interface stays data in `ui/theme.json` ([themes](https://utmark-wiki.vercel.app/en/creators/)),
which the player chooses and can always leave.

## Gestures

`gestures.play(id)` asks exactly what a pick on the player's wheel asks: the game checks the same conditions and may say
no, and the server decides as ever. It returns false when the gesture cannot be made now (`gestures.get(id).reason` says
why), when a full screen other than the gesture wheel is open, or when the script asked less than 15 ticks ago. It only
ever moves the player's own character. A gesture for two is offered to the other player, who accepts or not; a script
cannot accept for anybody. `gestures.stop()` ends the player's gesture. `gesture.cancelled` is told when a gesture with
a length of its own ended early; a held one ends with `gesture.finished`.

## Wheels

`radial.register(table)` takes one wheel written as in `ui/wheels.json`, checked by the same reader. Its `id` begins with
the mod's id; an id of the game or of another mod stops the script. `key` and `add` are not taken: the player gives the
wheel a key, and pages for somebody else's wheel belong in the file. A wheel with a fault is refused whole (false, and
the fault in the log). `radial.add_entry(id, action)` adds a sector to the last page of a wheel of the script,
`radial.remove_entry` takes it out, `radial.remove(id)` withdraws the wheel. What a script registered goes when the
script stops or the world is left. `radial.open(id)` opens any wheel when none is up and no full screen is open;
`radial.close()` closes the one that is up. Opening a wheel is also told as `ui.screen_opened`.

## Limits

| | At most |
|---|---|
| Wheels a script keeps | 4 |
| Changes to its wheels in one tick | 8 |
| Sectors of a page | 48 |
| `gestures.play`, `gestures.stop`, `radial.open`, `radial.close` | one every 15 ticks, all together |
| Gestures listed by `gestures.list` | 128 |
| Numbers inside a registered wheel | whole numbers |

Not in this version: registering HUD parts or panels from a script, changing a part's place, look or value, animating
it, and the events `ui.profile_changed` and `ui.component_changed`. Panels of a script are `ui.panel`, `ui.table` and
`ui.indicator`, as before.
