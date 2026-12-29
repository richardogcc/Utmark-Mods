# 9. With other people

The world decides and everybody sees the same. `apparition.approached` names one player, the nearest, so with friends only
one would be warmed. Note who saw the figure, and give to each when it ends:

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

local DAY_MS = 86400000

local function warm(player)
    local now = u.time.calendar().ms
    if now < (u.storage.get("next_ms", player) or 0) then return end
    u.storage.set("next_ms", now + 3 * DAY_MS, player)
    u.status.apply(player, "night_lantern:warmed")
    u.ui.story(player, "met")
end

local seen = {}

u.events.on("apparition.spawned", function(e)
    seen[e.id] = {}
end)

u.events.on("apparition.visible", function(e)
    local who = seen[e.id]
    if who then who[#who + 1] = e.player end
end)

u.events.on("apparition.expired", function(e)
    local who = seen[e.id]
    seen[e.id] = nil
    if not who or e.reason ~= "approached" then return end
    for i = 1, #who do
        if u.players.get(who[i]) then warm(who[i]) end
    end
end)

u.events.filter("commands.run", "name", "here", function(e)
    local p = u.players.get(e.player)
    if not p then return end
    local air, ground = around(p)
    local when = air.night and "night" or "day"
    u.commands.reply(when .. ", " .. (air.visibility_m // 1 | 0) .. " m of sight, " .. ground.biome)
end)
```

- `apparition.visible` comes once for each player who has the figure in front of them. The host works it out from where
  they are; no player's machine reports it.
- `apparition.expired` comes once. Forget the figure there: what you keep in a variable is yours to clean.
- Somebody may have left in the meantime. `players.get` returns `nil` and they get nothing.
- Each player has their own wait, so a friend who comes for the first time is warmed while you are not.

```sh
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod try night_lantern --game GAME_FOLDER --time 23:30
```

`"multiplayer": "required"` means that everyone installs the same file. Joining never allows the script: each player
does that in their Launcher. Who has not allowed it still plays; the figure is neither drawn nor heard there.

[Contents](README.md) · [← 8. Something that lasts](08-consequences.md) · [10. Package and share →](10-package-and-share.md)
