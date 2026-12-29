# 6. Una aparición

Una aparición es una figura tuya que está un rato en algún sitio. Tú la describes; el juego busca un lugar adecuado, la
mueve, la hace sonar, la ilumina, la retira y guarda la espera hasta la siguiente.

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

`try` representa cada aparición dos veces en un mundo hecho para eso, que luego se tira: una sin que nadie se acerque y
otra yendo hacia ella. No abre ventana ni toca ninguna partida. En el juego, quien tenga el panel de administración puede
llamar a la figura desde la página de Eventos.

Para tu propia figura: metros, los pies a altura 0 y el frente hacia +Z en el archivo (la vista frontal de Blender la mira
a la cara). Los clips toman el nombre de las acciones de Blender.

[Índice](README.md) · [← 5. Preguntar al mundo](05-ask-the-world.md) · [7. Cuándo viene →](07-behaviour.md)
