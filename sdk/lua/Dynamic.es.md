# Cambiar números mientras se juega · utmark.modify

[SDK](README.md) · [English](Dynamic.en.md) · [Contenido nuevo, variantes y cambios](Changing.es.md)

Un parche cambia un valor para toda la sesión. Cuando la respuesta depende del momento (quién come, qué, en qué estación),
un script responde en uno de los **puntos** del juego: eventos durante los que puede escalar un número, sumarle o rechazar lo
que va a ocurrir. Necesita el permiso `balance` en `lua.json` y el juego 0.2.0-alpha.31.

```lua
local m = utmark

-- La carne alimenta un cuarto más en invierno.
m.events.on("food.modify_nutrition", function(e)
  if e.field == "satiety" and m.world.season() == "core:season.vetr" then m.modify.scale(125) end
end)

-- Las herramientas duran el doble: la mitad de los usos no cuestan nada.
m.events.on("item.modify_durability_loss", function(e) m.modify.scale(50) end)

-- En este mundo nadie come carne cruda.
m.events.on("food.before_consume", function(e)
  if e.item == "core:raw_meat" then m.modify.cancel() end
end)
```

## Los puntos

| Evento | Qué recibe | Escala | Suma | Resultado | Se puede rechazar |
|---|---|---|---|---|---|
| `food.before_consume` | `player`, `item` | — | — | — | sí: la comida no se come |
| `food.modify_nutrition` | `player`, `item`, `field` (`satiety`, `health` o `hydration`), `value` | 0 a 300 % | -20000 a 20000 | 0 a 100000 (100 puntos) | no |
| `item.modify_durability_loss` | `player`, `item`, `value` (1: un uso) | 0 a 400 % | 0 a 3 | 0 a 8 usos; una parte de un uso es una probabilidad de uno | no |
| `recipes.timing` | `player`, `recipe`, `ticks` | 50 a 200 % | — | al menos 1 tic | no |
| `gather.modify_yield` | `player`, `species`, `item`, `count` (una vez por cada cosa que da la planta) | 0 a 300 % | -4 a 4 | 0 a 64 | no |
| `fishing.modify_reward` | `player`, `fish`, `grams` | 50 a 200 % | -2000 a 2000 | 1 a 200000 g | no |
| `effect.before_apply` | `player`, `effect`, `duration_ms` (cuando el efecto es nuevo en el jugador) | 25 a 400 % | — | hasta un día | sí: el efecto no se da |
| `flora.modify_regrowth` | `species`, `delay_ms` (cuando se recoge una planta) | 25 a 400 % | — | al menos 1 ms | no |

`utmark.modify.points()` da esta tabla a un script, y `utmark.content.kind(tipo).points` los puntos de un tipo.

## Cómo se suman varios mods

El juego calcula `(base + todas las sumas) x todas las escalas`, redondea una vez y mantiene el resultado dentro de los límites
del punto. Sumar y multiplicar dan lo mismo vaya primero el mod que vaya, así que no hay prioridad por la que pelear: dos mods
que escalan una comida al 200 % y al 50 % la dejan como estaba. Cada mod puede llamar a `scale`, `add` y `cancel` una vez por
evento; una segunda llamada responde false y queda anotada en las incidencias del mod. El rechazo de cualquier mod se mantiene.

`base` es el valor del contenido después de los parches de los paquetes. Se distinguen tres valores:

```lua
utmark.content.original("core:food", "core:food.raw_meat").satiety  -- como lo escribió el paquete del juego
utmark.content.get("core:food", "core:food.raw_meat").satiety       -- tras los parches: la base del evento
utmark.modify.last("food.modify_nutrition")  -- { base, value, cancelled, mods }: lo que el juego usó la última vez
```

## Límites

- Solo durante el evento, en la máquina que lleva el mundo. Fuera de un punto las tres funciones responden false.
- A un mod sin `balance` que escucha un punto no se le llama.
- Lo que causa el propio script (un efecto que aplica con `status.apply`) no se vuelve a ofrecer a los puntos.
- `modify.last` es el último número que el juego preguntó: una comida pregunta una vez por saciedad, salud y agua, así que
  guarda en tu manejador el que te interese.
- Cada llamada a un manejador cuenta en el presupuesto del mod como cualquier otro evento.
- `recipes.timing` alcanza todas las recetas con `balance`; solo con `crafting` sigue como antes, para las recetas del propio
  mod y `recipes.duration`.
- Aún no ajustable, y por eso `utmark.content.kind` dice `dynamic = false`: lo que se calcula cada tic (frío, hambre y sed),
  precios, daño y los tipos sin punto. Un parche cambia sus valores para toda la sesión.

## Ejemplos

[winter_appetite](examples/winter_appetite/README.md) ajusta las comidas según la estación y prohíbe un alimento;
[gentle_tools](examples/gentle_tools/README.md) encuentra las hachas por etiqueta y reduce su desgaste a la mitad.
