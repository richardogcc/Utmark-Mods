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

## Share an editor profile

In Alpha 67 use **Copy** in the sky editor. Save that single profile as
`fjord.json` in UTF-8. Do not select your user settings file. The tool
exports a cosmetic mod without the profile name, local preferences,
images or Lua. A new filename supplies the lowercase pack ID.

```sh
utmark-mod sky export fjord.json --out shared_fjord.utmod --beside mythic_skies.utmod
utmark-mod sky validate shared_fjord.utmod --beside mythic_skies.utmod
```

The Night sky selector on a named profile exposes numeric `aurora`,
`stars` and `milky_way` settings. A curtain hue of 215° overrides the
theme's seasonal body colours without changing the crown, rim or activity.
Reset that field to follow seasonal colours again. The preview's time,
weather and forced activity stay in the editor.

This example uses Mythic Skies. Repeat `--beside` for every required sky,
or omit it for an independent theme. Automatic selection follows the last
supplied theme. Enable the exact versions listed by the exporter before
the new mod. From Alpha 68 the game resolves dependencies before picking
the last theme. Use automatic selection with no other themes enabled.

In `ui/sky.json`, `extends` selects the general theme. `sources` can
select a different theme ID for each of `sun`, `moon` and `red_moon`.
For example, `"sources":{"moon":"mythic_skies:celestial"}` uses that
Moon, then applies this theme's adjustments. `texture_sources` uses
the same keys to select just a face. Use `core:original` for a procedural
face. Do not set both a texture and its source. Each path is limited to
eight layers. Check the providers and images with the game’s reader.

Only `sources` also accepts `stars`, `milky_way`, `aurora`, `atmosphere`,
`constellations`, `bodies`, `comet`, `solar_eclipse`, `lunar_eclipse`
and `omens`. Use Layer and Layer theme in a named profile. An explicit
provider replaces the full group before local edits. Aurora includes
seasonal colours and atmosphere includes weather and event conditions.
Use `core:original` to restore one group. For example, combine
`"stars":"realistic_astronomy:northern_sky"` and
`"aurora":"nine_realms:bridge"` in `sources` with both mods enabled.

From Alpha 68, add `"body_adjustments":{"nine_realms:asgard":{"tilt_deg":28}}`
to a theme extending `nine_realms:bridge`. Use the same numeric keys and
limits as `bodies`. Every target must exist in the resolved layer. A named
profile can edit up to four bodies in Other bodies. Export with Nine Realms
as a dependency. Its textures and captions stay in the original pack.

## Reading the sky

Use a client script targeting `1.0.0-rc.11` with `sky.read`. Register
callbacks during loading and query from a callback. Every query returns
nil without a physical sky. The readings are local, including in co-op.
Do not use them to decide shared outcomes. To display the line in this
example, request `ui` too.

```lua
local function show()
    local moon = utmark.sky.moon()
    if not moon then return end
    local pct = (moon.illuminated * 100) // 1
    utmark.ui.indicator("Moon " .. pct .. "%")
end
utmark.events.on("world.start", show)
utmark.events.on("sky.phase_changed", show)
```

- `current()` gives `world_ms`, the `season` ID, `daylight` from zero to one
  and `moon_phase`. `profile()` reports the three disc theme IDs under
  `sun`, `moon` and `red_moon`. Personal names and files stay private.
- `sun()` and `moon()` give `direction` (x, y, z with y up), `elevation_deg`
  and apparent `diameter_deg`. The Moon also has `phase` and `illuminated`.
  Phase runs from zero at new Moon through 0.5 at full Moon. Numeric
  readings may be fractional. Use only integer values for integer-only inputs.
- `celestial_bodies()` gives up to four entries with `id`, `type`,
  `direction` and `in_season`. `constellations()` gives up to sixteen with
  `id`, translated `name` and `in_season`. These lists include objects below
  the horizon. The editor preview never replaces the sky of a session.
- `aurora()` gives `activity`, `visibility` and `intensity`. The flags from
  `active_events()` are `solar_eclipse`, `lunar_eclipse`, `comet`, `red_moon`,
  `aurora` and `meteor_shower`. Clouds and terrain can obscure them.
- [Client events](API.en.md#events) also require `sky.read`. Rise and set
  compare the centre to the geometric horizon. Eclipse notices carry
  `body` (sun or moon). The `phase` of `sky.phase_changed` is the nearest
  eighth, 0 to 7, with 4 for full Moon. Other notices have no fields.
  Joining sets a baseline. A time jump compares its endpoints once.
  Prefer notices over polling. Calls and callbacks share the normal budgets.

## Temporary sky changes

In candidate 11, only the automatic sky provider can apply these changes,
starting at `world.start`. Request `sky.appearance` for `set_component`
and `sky.bodies` for `hide_body` or `show_body`. Reading needs its own
permission. There are four change attempts per mod per 30-tick window.
A rejected change returns false. Read the result on a later frame.

```lua
utmark.events.on("world.start", function()
    if utmark.sky.set_component("moon", {size_multiplier=2500, tint_r=800}) then
        utmark.time.after(150, function() utmark.sky.set_component("moon") end)
    end
end)
```

This applies size ×2.5 and red ×0.8 for five seconds at 30 ticks/s.
Use numeric fields from the sky schema for `sun`, `moon` or `red_moon`,
as integers in thousandths. Each call replaces the whole temporary patch
for that disc. Omit the table to clear it. Texture paths are forbidden.
`utmark.sky.hide_body("mist:frost")` removes the extra body from the local
list until `utmark.sky.show_body("mist:frost")` or reset. Only `mist`
can do this. Season and horizon still apply.

Player overrides take priority. Selecting a saved profile, restoring the
original, forcing a theme or using safe sky blocks changes. Saving a sky
edit, stopping the script or leaving the session clears temporary changes.

### Session profiles

With `sky.appearance`, the provider can switch immediately or ease into a
variant over 1–1800 presentation ticks (30 per second). In `mist/ui/sky.json`
use normal numeric values. In the approved client script use the same IDs.

```json
{"schema":1,"id":"mist:base","profiles":{"mist:blue":{"moon":{"size_multiplier":3,"tint_r":0.6}}}}
```

```lua
utmark.events.on("world.start", function()
    if utmark.sky.transition("mist:blue", 90) then
        utmark.time.after(180, function() utmark.sky.set_profile("mist:base") end)
    end
end)
```

The new profile replaces temporary disc adjustments. During a fade,
`set_component` returns false. Retargeting starts from the current look.
Body visibility is independent. With `sky.read`, `sky.profiles()` lists
the automatic theme first and its public variants next, or nothing if
there is no mod theme. `sky.profile().variant` identifies the requested
variant from the first displayed frame of the transition. It is nil for
the base. These calls cannot read saved profile names.

### Local eclipse or comet

Request `sky.events.visual` in the approved client script. An automatic
provider can play one of its own `solar_eclipse`, `lunar_eclipse` or
`comet` layers. Explicitly set `peak_day` to zero in that theme. For
example, give `mist` this sky and stop its ten-second eclipse early.

```json
{"schema":1,"id":"mist:base","lunar_eclipse":{"peak_day":0,"radius":0.84}}
```

```lua
utmark.events.on("world.start", function()
    if utmark.sky.play_event("mist:lunar_eclipse", 300) then
        utmark.time.after(240, function() utmark.sky.stop_event("mist:lunar_eclipse") end)
    end
end)
```

The second argument is optional (900 ticks, range 30–1800). Time starts
on the first rendered frame. The world clock can stand still. The Sun or
Moon may be below the horizon and the comet still needs darkness.
A second call during playback returns false. Only the matching ID can
stop the effect. Scheduled layers and other players are unaffected.

### Synchronise an eclipse with the host

For a separate test world, use the same `mist/ui/sky.json` above. A
shared mod changes the world's required pack list. Declare simulation
and presentation in `affects`, set multiplayer to required and use
this manifest and script. Approve the exact package on the host and
each viewing client.

```json
{"api":"1.0.0-rc.11","scope":"shared","revision":1,"entries":["scripts/main.lua"],"permissions":["sky.events.shared"]}
```

```lua
local u = utmark
if u.mods.context() == "server" then
    u.events.on("world.start", function()
        u.sky.play_shared_event("mist:lunar_eclipse", 900)
    end)
end
```

The script runs once per host session. The eclipse lasts 30 seconds
of host ticks. A late viewer sees the current phase. The server can
end it with `u.sky.stop_shared_event("mist:lunar_eclipse")`. At most
one shared event can run. Starts must be at least 30 ticks apart.
A matching shared event replaces local playback. The client must use
this mod as its automatic sky. A different theme, saved selection,
safe sky, a disabled script or a missing grant prevents the override.
Joining the world never enables scripts automatically. The event is
temporary. To avoid a new event on load, use your own trigger instead
of `world.start`.
