# 4. A model in the hand

A tool looks like the game's stock one until you give it a model with the same name as the item:

```sh
mkdir -p first_steps/models
cp SDK/examples/custom_object/models/adze.glb first_steps/models/hatchet.glb
```

**`first_steps/lua.json`**

```json
{
  "api": "0.3.0",
  "scope": "shared",
  "revision": 1,
  "entries": ["scripts/main.lua"],
  "permissions": ["ui", "audio", "models"]
}
```

```sh
utmark-mod validate first_steps --game GAME_FOLDER
utmark-mod package first_steps first_steps.utmod
utmark-mod inspect first_steps.utmod
```

The first line of `inspect` says how much the mod brings; the rest, how near it is to each limit.

To make your own in Blender: metres, the grip at the origin, the haft along +Z in Blender (+Y in the file), one mesh, no
armature, textures of up to 512 pixels packed in the file. Export glTF Binary (`.glb`) with *+Y Up*. Worn edges and uneven
colour sit better in this world than clean ones. [Resources](../../Advanced.en.md#presentation-and-resources) has every
rule.

The model is only what is seen. A player whose game cannot load it holds a stock axe that cuts just as well.

[Contents](README.md) · [← 3. A sound](03-sound.md) · [5. Ask the world →](05-ask-the-world.md)
