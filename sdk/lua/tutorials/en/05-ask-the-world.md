# 5. Ask the world

A second mod starts here and grows until page 10. It is for the world's side alone: `server`, which also runs when you
play by yourself.

```sh
utmark-mod create night_lantern --with lua
```

**`night_lantern/mod.json`**

```json
{
  "format": 1,
  "name": { "en": "Night lantern", "es": "Farol nocturno" },
  "summary": { "en": "Somebody with a light, some nights.", "es": "Alguien con una luz, algunas noches." },
  "author": "Your name",
  "category": "creatures",
  "gameVersion": ">=0.2.0",
  "multiplayer": "required",
  "license": "CC0-1.0"
}
```

**`night_lantern/lua.json`**

```json
{
  "api": "1.0.0-rc.5",
  "scope": "server",
  "revision": 1,
  "entries": ["scripts/main.lua"],
  "permissions": ["commands", "players", "terrain", "weather"],
  "commands": {
    "here": { "role": "player", "type": "none", "help": "Tell the air and the ground here" }
  }
}
```

**`night_lantern/scripts/main.lua`**

```lua
local u = utmark

local function around(p)
    local x, z = p.x // 1 | 0, p.z // 1 | 0
    return u.world.air(x, z), u.world.at(x, z)
end

u.events.filter("commands.run", "name", "here", function(e)
    local p = u.players.get(e.player)
    if not p then return end
    local air, ground = around(p)
    local when = air.night and "night" or "day"
    u.commands.reply(when .. ", " .. (air.visibility_m // 1 | 0) .. " m of sight, " .. ground.biome)
end)
```

- `players.get` tells where somebody is. It returns `nil` if they have just left, so always look before using it.
- `world.air` is the air as the game measures it: fog, how far a figure is made out, light, and whether it is night.
- `world.at` is the ground: height, slope, water and kind of land.
- Both want whole metres: `x // 1 | 0` drops the decimals.

```sh
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod test night_lantern
```

In the game, write `/mod night_lantern:here`. Ask when something happens or every few seconds, never on every tick: each
reading counts against your [budget](../../Limits.en.md).

[Contents](README.md) · [← 4. A model in the hand](04-model.md) · [6. An apparition →](06-an-apparition.md)
