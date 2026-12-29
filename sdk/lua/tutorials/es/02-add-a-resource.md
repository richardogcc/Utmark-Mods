# 2. Añadir algo al mundo

Las cosas son datos, no script. Un archivo puede llevar varios tipos de registro. El hacha necesita tres: el objeto que
se lleva, el trabajo que hace y la receta con la que se fabrica.

**`first_steps/data/hatchet.json`**

```json
{
  "core:item": [
    {
      "id": "first_steps:hatchet",
      "name": "first_steps:hatchet.name",
      "description": "first_steps:hatchet.info",
      "stack_max": 1,
      "weight_g": 900,
      "category": "tool",
      "tags": ["tool", "axe"],
      "durability": 120
    }
  ],
  "core:tool": [
    { "id": "first_steps:edge", "item": "first_steps:hatchet", "chop": 85, "swing_ticks": 24, "stamina": 5000, "reach_mm": 2300 }
  ],
  "core:recipe": [
    {
      "id": "first_steps:hatchet",
      "name": "first_steps:hatchet.name",
      "inputs": [ { "item": "core:stick", "count": 2 }, { "item": "core:stone", "count": 1 } ],
      "outputs": [ { "item": "first_steps:hatchet", "count": 1 } ],
      "ticks": 90
    }
  ]
}
```

Todos los identificadores empiezan por el de tu mod. `name` no es un texto, sino la clave de uno:

**`first_steps/i18n/en.json`**

```json
{
  "first_steps:hello": "Good day, {name}. Mind the ice.",
  "first_steps:hatchet.name": "Stream hatchet",
  "first_steps:hatchet.info": "A short haft and a stone from the stream."
}
```

**`first_steps/i18n/es.json`**

```json
{
  "first_steps:hello": "Buen día, {name}. Cuidado con el hielo.",
  "first_steps:hatchet.name": "Hacha del arroyo",
  "first_steps:hatchet.info": "Un mango corto y una piedra del arroyo."
}
```

```sh
utmark-mod fields core:tool
utmark-mod validate first_steps --game GAME_FOLDER
```

`fields` dice cada campo de un tipo, su unidad y su intervalo. `validate` también comprueba las referencias: un
ingrediente que no existe es un error. El hacha aparece entre las recetas normales.

Un mod con objetos, piezas o criaturas necesita un mundo nuevo. Desde entonces sus partidas dependen de él.

[Índice](README.md) · [← 1. Tu primer mod](01-first-mod.md) · [3. Un sonido →](03-sound.md)
