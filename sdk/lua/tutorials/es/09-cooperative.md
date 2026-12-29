# 9. Con más gente

El mundo decide y todos ven lo mismo. `apparition.approached` nombra a un jugador, el más cercano, así que con amigos solo
uno se calentaría. Apunta quién vio la figura y da a cada uno lo suyo cuando termine:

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

- `apparition.visible` llega una vez por cada jugador que tiene la figura delante. El anfitrión lo calcula según dónde
  están; ningún equipo de jugador lo comunica.
- `apparition.expired` llega una vez. Olvida ahí la figura: lo que guardas en una variable te toca limpiarlo a ti.
- Alguien puede haberse ido entretanto. `players.get` devuelve `nil` y no recibe nada.
- Cada jugador tiene su propia espera, así que un amigo que viene por primera vez se calienta aunque tú no.

```sh
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod try night_lantern --game GAME_FOLDER --time 23:30
```

`"multiplayer": "required"` significa que todos instalan el mismo archivo. Entrar en una partida nunca autoriza el script:
cada jugador lo hace en su Launcher. Quien no lo haya autorizado juega igual, pero allí la figura ni se dibuja ni suena.

[Índice](README.md) · [← 8. Algo que queda](08-consequences.md) · [10. Empaquetar y compartir →](10-package-and-share.md)
