# 7. Cuándo viene

Hasta ahora solo un administrador llama a la figura. Ahora decide el script, una vez cada 600 ticks: hay 30 por segundo.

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

- Las preguntas baratas van primero. Mientras dura la espera no se pregunta nada más.
- `random.chance` recibe un nombre para el sorteo. El mismo mundo, momento y nombre dan siempre la misma respuesta, y así
  una sesión grabada se repite igual. Pon en el nombre algo que cambie, como la hora.
- `spawn_near` pide, no ordena. Devuelve `nil` si no hay un lugar adecuado y `apparition.rejected` dice por qué. Lo
  correcto es no hacer nada y volver a mirar más tarde.
- `chance` es un ajuste: se cambia en Mods, tu mod, Ajustes. Ponlo a 1000 mientras pruebas.

```sh
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod try night_lantern --game GAME_FOLDER --time 23:30
```

[Índice](README.md) · [← 6. Una aparición](06-an-apparition.md) · [8. Algo que queda →](08-consequences.md)
