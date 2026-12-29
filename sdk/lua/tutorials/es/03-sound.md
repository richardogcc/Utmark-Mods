# 3. Un sonido

Los sonidos breves del lado del jugador son archivos `.wav` mono de 16 bits, de cinco segundos como mucho, en `sounds/`.
Empieza con el de un ejemplo del SDK. `SDK` es la carpeta de este SDK.

```sh
mkdir -p first_steps/sounds
cp SDK/examples/sound_effects/sounds/knock.wav first_steps/sounds/knock.wav
```

Un sonido es un permiso más:

**`first_steps/lua.json`**

```json
{
  "api": "0.3.0",
  "scope": "shared",
  "revision": 1,
  "entries": ["scripts/main.lua"],
  "permissions": ["ui", "audio"]
}
```

**`first_steps/scripts/main.lua`**

```lua
local u = utmark

if u.mods.context() == "client" then
    u.events.once("core:player.joined", function(e)
        u.ui.notify(u.localization.text("first_steps:hello", { name = u.players.name(e.player) }))
        u.audio.play("knock", 40, true)
    end)
end
```

El nombre es el del archivo, sin carpeta ni extensión. 40 es la fuerza, sobre 100, por debajo del volumen que elija el
jugador. `true` coloca el sonido a los pies del jugador en vez de en los dos oídos.

```sh
utmark-mod validate first_steps --game GAME_FOLDER
utmark-mod inspect first_steps
```

`inspect` muestra lo que pesa el mod al lado de cada [límite](../../Limits.es.md). Los sonidos más largos, con un lugar en
el mundo, son de las apariciones: [página 6](06-an-apparition.md). Usa solo sonidos hechos por ti o que puedas
redistribuir y anota de dónde vienen.

[Índice](README.md) · [← 2. Añadir algo al mundo](02-add-a-resource.md) · [4. Un modelo en la mano →](04-model.md)
