# 4. Un modelo en la mano

Una herramienta se ve como la normal del juego hasta que le das un modelo con el mismo nombre que el objeto:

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

La primera línea de `inspect` dice cuánto trae el mod; el resto, lo cerca que está de cada límite.

Para hacer el tuyo en Blender: metros, la empuñadura en el origen, el mango a lo largo de +Z en Blender (+Y en el
archivo), una sola malla, sin esqueleto y con texturas de hasta 512 píxeles dentro del archivo. Exporta glTF binario
(`.glb`) con *+Y Up*. Los bordes gastados y el color irregular encajan mejor en este mundo que los limpios. En
[recursos](../../Advanced.es.md) están todas las reglas.

El modelo es solo lo que se ve. Si el juego de alguien no puede cargarlo, lleva un hacha normal que corta igual.

[Índice](README.md) · [← 3. Un sonido](03-sound.md) · [5. Preguntar al mundo →](05-ask-the-world.md)
