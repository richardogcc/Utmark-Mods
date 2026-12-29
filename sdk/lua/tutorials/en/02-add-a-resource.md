# 2. Add something to the world

Things are data, not script. One file can hold several kinds of record. The hatchet needs three: the item that is
carried, the work it does and the recipe that makes it.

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

Every id starts with your mod's id. `name` is not a text but the key of one:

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

`fields` tells every field of a kind, its unit and its range. `validate` checks references as well: an ingredient that
does not exist is an error. The hatchet appears among the ordinary recipes.

A mod with items, pieces or creatures needs a new world. Its saves depend on it from then on.

[Contents](README.md) · [← 1. Your first mod](01-first-mod.md) · [3. A sound →](03-sound.md)
