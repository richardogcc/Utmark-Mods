# 5. Preguntar al mundo

Aquí empieza un segundo mod, que crece hasta la página 10. Es solo del lado del mundo: `server`, que también se ejecuta
cuando juegas sin compañía.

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

- `players.get` dice dónde está alguien. Devuelve `nil` si acaba de irse: míralo siempre antes de usarlo.
- `world.air` es el aire tal como lo mide el juego: niebla, hasta dónde se distingue una figura, luz y si es de noche.
- `world.at` es el suelo: altura, pendiente, agua y tipo de tierra.
- Las dos quieren metros enteros: `x // 1 | 0` quita los decimales.

```sh
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod test night_lantern
```

En el juego escribe `/mod night_lantern:here`. Pregunta cuando pase algo o cada pocos segundos, nunca en cada tick: cada
lectura cuenta en tu [presupuesto](../../Limits.es.md).

[Índice](README.md) · [← 4. Un modelo en la mano](04-model.md) · [6. Una aparición →](06-an-apparition.md)
