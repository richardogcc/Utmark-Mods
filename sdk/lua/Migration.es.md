# Pasar a una versión más nueva

[SDK](README.md) · [Compatibilidad](Compatibility.es.md) · [Avanzado](Advanced.es.md)

## Tu mod no está obligado a cambiar

Un mod conserva las funciones de la `api` que pone en su `lua.json`, y los juegos posteriores lo siguen ejecutando. Cambia
ese número solo para usar algo más nuevo. Hoy no hay funciones obsoletas. La API es una candidata: una posterior todavía
puede cambiar una función antes de la 1.0.0, y esta página dirá entonces cómo adaptarse.

## De una API a otra posterior

1. Escribe la `api` nueva y sube `version` en `pack.json`.
2. Ejecuta `validate`. Nombra cada permiso que falta.
3. Lee abajo lo que cambia en la versión nueva.
4. Ejecuta `test`, `try` y `compare ANTERIOR NUEVO`. Autoriza el archivo nuevo: su huella es otra.

| A | Qué mirar |
|---|---|
| 0.2.0 | `random`, `events.filter` y las consultas del mundo. `weather.at` sustituye a la aproximada `weather.rain`, que se mantiene |
| 0.3.0 | Paneles, sonidos y textos son del lado del jugador: ámbito `client` o `shared`, con `utmark.mods.context()` |
| 0.4.0 | Curación, daño y desgaste solo valen dentro de un aviso del jugador que actúa, con 30 ticks entre uno y otro |
| 1.0.0-rc.1 | Nada: las funciones de 0.4.0 |
| 1.0.0-rc.2 | `dialogue.offer` manda la respuesta a una orden declarada, en vez de un número que interpretar |
| 1.0.0-rc.3 | Colocar piezas exige un script `server` y una orden del jugador |
| 1.0.0-rc.4 | Nada: añade la consulta de trabajadores contratados |
| 1.0.0-rc.5 | Nada: añade apariciones, relatos, el aire y `mods.budget`. Su permiso es nuevo y nunca se concede a un mod antiguo |

**En 0.2.0-alpha.27 y posteriores, con cualquier API:** lo que gasta un script se cuenta y ya no se cronometra. Un mod que
cabía sigue cabiendo. Pasada la mitad del presupuesto del tick, un aviso corriente se omite y `missed` lo cuenta en el
informe. Si tu mod lleva cuentas a partir de avisos, compáralas de vez en cuando con el estado real.

## Tus datos guardados

Sube `revision` cuando cambie la forma de lo que guardas. `storage.migrate` llega una vez por cada ficha, antes de que nada
la lea:

```lua
utmark.events.on("storage.migrate", function(e)
    if e.from < 2 then
        utmark.storage.set("victories", utmark.storage.get("wins", e.scope) or 0, e.scope)
        utmark.storage.remove("wins", e.scope)
    end
end)
```

Da todos los pasos en orden, por si alguien se salta una versión. Si falla, queda la ficha anterior. Se rechaza una
`revision` menor que la guardada. Las claves nuevas no necesitan migración: `storage.get` devuelve `nil` hasta que las
escribes.

## Mundos

Apariciones, relatos, logros, efectos y presentación se pueden añadir a un mundo, actualizar o quitar en *Partidas*, *Mods de
la partida*, sobre una copia y con respaldo. Un mod con objetos, piezas o criaturas se queda con la versión con la que se
creó su mundo. No cambies un identificador ya publicado: los registros antiguos no serían de nadie.
