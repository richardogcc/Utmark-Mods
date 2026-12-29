# 3. A sound

Short sounds of the player's side are 16-bit mono `.wav` files of up to five seconds in `sounds/`. Start with the one of
an SDK example. `SDK` is this SDK's folder.

```sh
mkdir -p first_steps/sounds
cp SDK/examples/sound_effects/sounds/knock.wav first_steps/sounds/knock.wav
```

A sound is one more permission:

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

The name is the file's, without folder or ending. 40 is the loudness, out of 100, below the player's own volume. `true`
places the sound at the player's feet instead of in both ears.

```sh
utmark-mod validate first_steps --game GAME_FOLDER
utmark-mod inspect first_steps
```

`inspect` shows what the mod weighs beside each [limit](../../Limits.en.md). Longer sounds, with a place in the world,
belong to an apparition: [page 6](06-an-apparition.md). Use only sounds you made or may redistribute, and note where they
come from.

[Contents](README.md) · [← 2. Add something to the world](02-add-a-resource.md) · [4. A model in the hand →](04-model.md)
