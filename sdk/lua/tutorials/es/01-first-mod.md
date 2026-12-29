# 1. Tu primer mod

Necesitas el juego y su herramienta `utmark-mod`. La [guía](../../Guide.es.md) dice dónde está. `GAME_FOLDER` es la
carpeta que contiene el `content` del juego. No se compila nada ni hace falta el código del motor.

```sh
utmark-mod create first_steps --with lua
```

Importan cuatro archivos. `pack.json` es lo que lee el juego, `mod.json` lo que leen las personas, `lua.json` lo que pide
el script y `scripts/main.lua` es el script. Di quién eres y qué es:

**`first_steps/mod.json`**

```json
{
  "format": 1,
  "name": { "en": "First steps", "es": "Primeros pasos" },
  "summary": { "en": "A greeting, and later a hatchet.", "es": "Un saludo y, más adelante, un hacha." },
  "author": "Your name",
  "category": "other",
  "gameVersion": ">=0.2.0",
  "multiplayer": "required",
  "license": "CC0-1.0"
}
```

Pide solo lo que uses. Un saludo necesita `ui`. La API más antigua que tiene todas las funciones de esta página es la
0.3.0, y así el mod funciona en más juegos ([compatibilidad](../../Compatibility.es.md)):

**`first_steps/lua.json`**

```json
{
  "api": "0.3.0",
  "scope": "shared",
  "revision": 1,
  "entries": ["scripts/main.lua"],
  "permissions": ["ui"]
}
```

Los textos van fuera del script, en un archivo por idioma:

**`first_steps/i18n/en.json`**

```json
{
  "first_steps:hello": "Good day, {name}. Mind the ice."
}
```

**`first_steps/i18n/es.json`**

```json
{
  "first_steps:hello": "Buen día, {name}. Cuidado con el hielo."
}
```

**`first_steps/scripts/main.lua`**

```lua
local u = utmark

if u.mods.context() == "client" then
    u.events.once("core:player.joined", function(e)
        u.ui.notify(u.localization.text("first_steps:hello", { name = u.players.name(e.player) }))
    end)
end
```

`shared` significa que el script se ejecuta dos veces: una con el mundo y otra en el equipo de cada jugador. La pantalla
pertenece al lado del jugador, `client`.

```sh
utmark-mod validate first_steps --game GAME_FOLDER
utmark-mod test first_steps
```

`validate` nombra el archivo y el campo de cada error y dice qué escribir. `test` arranca el script solo y cuenta sus
avisos. Para ver el saludo sigue la [página 10](10-package-and-share.md): empaqueta, abre el archivo en el Launcher,
autorízalo y entra en un mundo nuevo.

[Índice](README.md) · [2. Añadir algo al mundo →](02-add-a-resource.md)
