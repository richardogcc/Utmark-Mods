# 7. When it comes

So far only an administrator calls the figure. Now the script decides, once every 600 ticks: there are 30 in a second.

**`night_lantern/lua.json`**

```json
{
  "api": "1.0.0-rc.5",
  "scope": "server",
  "revision": 1,
  "entries": ["scripts/main.lua"],
  "permissions": ["apparitions", "commands", "players", "terrain", "weather"],
  "settings": {
    "chance": {
      "default": 100, "min": 1, "max": 1000,
      "description": { "en": "Chance that it comes, per thousand, every 20 s at night", "es": "Probabilidad de que venga, por mil, cada 20 s de noche" }
    }
  },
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

local turn = 0
u.time.every(600, function()
    if u.apparitions.cooldown("visitor") ~= 0 then return end
    local here = u.players.list()
    if #here == 0 then return end
    turn = turn % #here + 1
    local p = u.players.get(here[turn])
    if not p or p.resting then return end
    if not around(p).night then return end
    if not u.random.chance("come:" .. u.time.calendar().ms, u.mods.setting("chance")) then return end
    u.apparitions.spawn_near(p.id, "visitor", 14, 30)
end)

u.events.filter("commands.run", "name", "here", function(e)
    local p = u.players.get(e.player)
    if not p then return end
    local air, ground = around(p)
    local when = air.night and "night" or "day"
    u.commands.reply(when .. ", " .. (air.visibility_m // 1 | 0) .. " m of sight, " .. ground.biome)
end)
```

- The cheap questions come first. While the wait lasts, nothing else is asked.
- `random.chance` takes a name for the draw. The same world, moment and name always give the same answer, so a recorded
  session plays back alike. Put something that changes, such as the time, in the name.
- `spawn_near` asks; it does not order. It returns `nil` when there is no fit place, and `apparition.rejected` tells why.
  The right answer is to do nothing and look again later.
- `chance` is a setting: players change it in Mods, your mod, Settings. Set it to 1000 while you try.

```sh
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod try night_lantern --game GAME_FOLDER --time 23:30
```

[Contents](README.md) · [← 6. An apparition](06-an-apparition.md) · [8. Something that lasts →](08-consequences.md)
