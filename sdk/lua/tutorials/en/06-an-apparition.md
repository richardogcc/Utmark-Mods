# 6. An apparition

An apparition is a figure of your own that stands somewhere for a while. You describe it; the game finds a fit place, moves
it, sounds it, lights it, takes it away and keeps the wait before the next.

```sh
mkdir -p night_lantern/models night_lantern/sounds
cp SDK/examples/custom_apparition/models/visitor.glb night_lantern/models/visitor.glb
cp SDK/examples/custom_apparition/sounds/hum.wav night_lantern/sounds/hum.wav
```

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
  ]
}
```

**`night_lantern/lua.json`**

```json
{
  "api": "1.0.0-rc.5",
  "scope": "server",
  "revision": 1,
  "entries": ["scripts/main.lua"],
  "permissions": ["apparitions", "commands", "players", "terrain", "weather"],
  "commands": {
    "here": { "role": "player", "type": "none", "help": "Tell the air and the ground here" }
  }
}
```

```sh
utmark-mod fields core:apparition
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod try night_lantern --game GAME_FOLDER --time 23:30 --weather fog
```

`try` plays each apparition twice in a world made for it and thrown away: once left alone and once walked up to. It needs
no window and touches no save. In the game, somebody with the admin panel can call the figure from the Events page.

For your own figure: metres, feet at height 0, front towards +Z in the file (Blender's front view looks it in the face).
The clips take the names of Blender's actions.

[Contents](README.md) · [← 5. Ask the world](05-ask-the-world.md) · [7. When it comes →](07-behaviour.md)
