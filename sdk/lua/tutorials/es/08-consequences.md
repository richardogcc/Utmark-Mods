# 8. Algo que queda

Quien se acerca a la figura se lleva algo de calor. El efecto, el relato y la página del diario son registros, como la
figura:

**`night_lantern/data/scene.json`**

```json
{
  "core:apparition": [
    {
      "id": "night_lantern:visitor",
      "model": "models/visitor.glb",
      "max_seconds": 40,
      "fade_in_ms": 2500, "fade_out_ms": 3000,
      "clip_appear": "appear", "clip_idle": "idle",
      "facing": "nearest",
      "vanish_within_m": 5, "vanish_beyond_m": 90,
      "clear_m": 4,
      "cooldown_hours": 24,
      "sound_loop": "sounds/hum.wav", "sound_gain_milli": 400, "sound_range_m": 30,
      "light_range_m": 7, "light_color": "#ffb066", "light_milli": 1200, "light_height_dm": 10, "light_flicker_milli": 200
    }
  ],
  "core:effect": [
    {
      "id": "night_lantern:warmed", "name": "night_lantern:warmed.name", "description": "night_lantern:warmed.info",
      "duration_s": 1800, "stacking": "refresh",
      "warmth_mc": 2000, "stamina_regen_milli": 1100,
      "icon": "icons/effects/warmed.png"
    }
  ],
  "core:story": [
    { "id": "night_lantern:met", "title": "night_lantern:met.title", "text": "night_lantern:met.text", "tone": "blessing", "rune": "ᚲ", "seconds": 10 }
  ],
  "core:achievement": [
    {
      "id": "night_lantern:journal.met", "title": "night_lantern:met.title", "description": "night_lantern:journal.met",
      "icon": "ᚲ", "group": "journal_night_lantern", "hidden": true,
      "condition": { "type": "count", "event": "core:story.told", "match": { "story": "night_lantern:met" } }
    }
  ]
}
```

**`night_lantern/i18n/en.json`**

```json
{
  "night_lantern:warmed.name": "Lantern warmth",
  "night_lantern:warmed.info": "The cold bites less and your breath comes back sooner.",
  "night_lantern:met.title": "Somebody with a light",
  "night_lantern:met.text": "It held the lantern out until you had stopped shivering. Then there was only the smell of tallow.",
  "night_lantern:journal.met": "A stranger lent you the warmth of a lantern.",
  "night_lantern:achievement.group.journal_night_lantern": "Lights at night"
}
```

**`night_lantern/i18n/es.json`**

```json
{
  "night_lantern:warmed.name": "Calor del farol",
  "night_lantern:warmed.info": "El frío muerde menos y recuperas antes el aliento.",
  "night_lantern:met.title": "Alguien con una luz",
  "night_lantern:met.text": "Tendió el farol hasta que dejaste de tiritar. Después solo quedaba el olor a sebo.",
  "night_lantern:journal.met": "Alguien te prestó el calor de un farol.",
  "night_lantern:achievement.group.journal_night_lantern": "Luces de noche"
}
```

**`night_lantern/lua.json`**

```json
{
  "api": "1.0.0-rc.5",
  "scope": "server",
  "revision": 1,
  "entries": ["scripts/main.lua"],
  "permissions": ["apparitions", "commands", "players", "storage", "survival", "terrain", "ui", "weather"],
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

local DAY_MS = 86400000

local function warm(player)
    local now = u.time.calendar().ms
    if now < (u.storage.get("next_ms", player) or 0) then return end
    u.storage.set("next_ms", now + 3 * DAY_MS, player)
    u.status.apply(player, "night_lantern:warmed")
    u.ui.story(player, "met")
end

u.events.on("apparition.approached", function(e)
    warm(e.player)
end)

u.events.filter("commands.run", "name", "here", function(e)
    local p = u.players.get(e.player)
    if not p then return end
    local air, ground = around(p)
    local when = air.night and "night" or "day"
    u.commands.reply(when .. ", " .. (air.visibility_m // 1 | 0) .. " m of sight, " .. ground.biome)
end)
```

- `storage` con un jugador guarda la nota en la ficha de ese personaje, junto con el mundo. No uses nunca el número de un
  jugador como clave propia: dura una sesión.
- **Primero se escribe la espera y después se da el regalo.** Si algo se corta a medias, nadie lo recibe dos veces.
- Cuenta el tiempo del mundo, no el del reloj de pared: 86 400 000 es un día del mundo.
- La página del diario se escribe sola cuando se cuenta el relato. No hay ninguna línea de script para eso.

```sh
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod try night_lantern --game GAME_FOLDER --time 23:30
```

Para dar un objeto en vez de un efecto usa `inventory.give`, que devuelve `false` si la bolsa está llena: en ese caso
escribe la espera solo cuando devuelva `true`, en el mismo aviso.

[Índice](README.md) · [← 7. Cuándo viene](07-behaviour.md) · [9. Con más gente →](09-cooperative.md)
