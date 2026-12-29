# Contenido nuevo, variantes y cambios

[SDK](README.md) · [English](Changing.en.md) · [Leer el contenido](Content.es.md)

Un mod añade contenido, hace variantes de lo que existe y cambia los valores del juego **como datos**, en los archivos JSON de
su carpeta `data`. El juego los aplica al cargar los paquetes, antes de que empiece ningún script y de la misma manera en todas
las máquinas. Necesita el juego 0.2.0-alpha.31 o posterior; escribe `"gameVersion": ">=0.2.0"` en `mod.json` y
`utmark-mod validate` dice lo demás.

## Una definición nueva

Una definición de cualquier tipo que las admita (`utmark-mod content capabilities TIPO` dice `define`), con un id en tu espacio
de nombres:

```json
{ "core:item": [ { "id": "pantry:stew", "name": "pantry:item.stew", "weight_g": 640, "tags": ["meat"] } ],
  "core:food": [ { "id": "pantry:food.stew", "item": "pantry:stew", "satiety": 9000 } ] }
```

Una cosa con varias caras (un hacha es objeto, herramienta y arma) es una definición de cada tipo, y cada una nombra el objeto.

## Una variante

`"derive"` parte de otra definición del mismo tipo y escribe tus campos encima. `null` quita un campo opcional.

```json
{ "core:item": [ { "id": "pantry:broth", "derive": "pantry:stew", "weight_g": 300 } ] }
```

La variante es una definición propia: toma lo que la base tenga en la versión del juego que la carga y después nada las une.
La base puede ser del juego o de otro mod (nómbralo en `dependencies`). Un anillo, o una base que no está, deja el paquete
fuera con el motivo.

## Un cambio

La clave `"patches"` cambia definiciones del juego o de otros mods sin copiarlas:

```json
{ "patches": [
  { "target_kind": "core:food", "target_id": "core:food.raw_meat",
    "operations": [ { "op": "add", "field": "satiety", "value": 500 } ] },
  { "target_kind": "core:item", "target_id": "core:stone_axe",
    "operations": [ { "op": "multiply", "field": "durability", "value": 1.5 },
                    { "op": "add_tag", "value": "sturdy" } ] } ] }
```

| Operación | Qué hace | `value` |
|---|---|---|
| `set` | escribe el campo; `null` quita uno opcional | el valor nuevo |
| `add`, `subtract`, `multiply` | aritmética sobre un número; un entero sigue entero, redondeado al más cercano | un número |
| `clamp` | mantiene un número entre dos límites | `{ "min": 1, "max": 10 }`, uno o los dos |
| `append` | añade una entrada a una lista | la entrada |
| `remove` | quita entradas de una lista; una tabla coincide con las entradas que tienen sus campos | la entrada o una parte |
| `replace` | cambia una entrada de una lista por otra | `{ "old": ..., "new": ... }` |
| `add_tag`, `remove_tag` | lo mismo para `tags` (o la lista que nombre `field`) | la etiqueta |

Como mucho 32 operaciones por parche. Después de tus parches la definición tiene que seguir siendo correcta para su tipo, o el
paquete se queda fuera con el motivo. Un parche sobre una definición que no está cargada se deja fuera con un aviso, así un
paquete puede ajustar un mod que puede estar o no.

No todos los campos se pueden cambiar. `utmark-mod content capabilities TIPO` (y `utmark.content.capabilities(tipo)`) dice de
cada uno `free` (libre), `extend` (solo se le añade) o `fixed` (fijo). Son fijos el id, el campo que une una comida o un arma a
su objeto, y los tipos de los que el juego guarda una sola definición (calendario, constantes vitales, agua...).

## Cuando dos mods cambian lo mismo

El orden es siempre el mismo: un mod va después de aquellos de los que depende, y luego por id. Sumar y restar, multiplicar,
añadir entradas y etiquetas dan el mismo resultado en cualquier orden, así que dos mods de ese tipo simplemente se suman.
Cualquier otra cosa sobre el mismo campo es un **conflicto**: el mod posterior tiene la última palabra, y el juego, el launcher
y `utmark-mod content conflicts` dicen qué mods, qué campo, los dos valores y el que queda. Para resolverlo, nombra el otro mod
en tus `dependencies` (el tuyo va entonces el último a propósito) o quita uno de los dos.

## Ver lo que ha pasado

    utmark-mod content diff --mod CARPETA             lo que tu mod añade, sustituye y cambia, y sus conflictos
    utmark-mod content explain core:item core:stone_axe --mod CARPETA
    utmark-mod content conflicts --mod CARPETA --beside OTRO

Desde un script: `c.original(tipo, id)` es la definición antes de cualquier cambio, `c.changes(tipo, id)` los cambios uno a uno
(`pack, field, op, value, before, after`), `c.conflicts()` los de la sesión y `c.origin(tipo, id).changed_by` los mods que la
tocaron. `c.get` da siempre el valor que usa el juego.

## Lo que un script no puede hacer

Un script no puede crear ni cambiar una definición mientras el juego corre: no hay `define`. Las definiciones se fijan y se
comparan entre las máquinas de una sesión antes de que empiecen los scripts, para que todos jueguen con los mismos valores.
Escribe la definición como datos; para responder a lo que pasa en la partida (comer, fabricar, desgaste), mira [utmark.modify](Dynamic.es.md).

Quitar el mod devuelve todos los valores: no se escribe nada en el juego ni en el mundo guardado.

## Ejemplos

[hearty_stew](examples/hearty_stew/README.md): un alimento nuevo con su objeto, efecto, receta y nombres.
[food_rebalance](examples/food_rebalance/README.md): tres alimentos cambiados sin copiarlos.
[food_guide](examples/food_guide/README.md): encuentra los alimentos que añaden otros mods.
[salted_meat](examples/salted_meat/README.md) y [lean_meat](examples/lean_meat/README.md): dos mods que fijan el mismo
valor, para ver cómo se cuenta un conflicto.
