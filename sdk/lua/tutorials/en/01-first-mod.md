# 1. Your first mod

You need the game and its `utmark-mod` tool. The [guide](../../Guide.en.md) says where the tool is. `GAME_FOLDER` is the
folder with the game's `content`. Nothing is compiled and no engine source is needed.

```sh
utmark-mod create first_steps --with lua
```

Four files matter. `pack.json` is what the game reads, `mod.json` what people read, `lua.json` what the script asks for,
and `scripts/main.lua` is the script. Say who you are and what it is:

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

Ask only for what you use. A greeting needs `ui`. The oldest API that has every function used here is 0.3.0, so the mod
runs on more games ([compatibility](../../Compatibility.en.md)):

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

Texts live apart from the script, one file for each language:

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

`shared` means that the script runs twice: once with the world and once on each player's machine. The screen belongs to
the player's side, `client`.

```sh
utmark-mod validate first_steps --game GAME_FOLDER
utmark-mod test first_steps
```

`validate` names the file and field of anything wrong and says what to write. `test` starts the script alone and counts
its callbacks. To see the greeting, follow [page 10](10-package-and-share.md): package, open it in the Launcher, allow
it and enter a new world.

[Contents](README.md) · [2. Add something to the world →](02-add-a-resource.md)
