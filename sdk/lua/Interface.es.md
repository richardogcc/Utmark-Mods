# La interfaz, los gestos y las ruedas desde un script · utmark.ui, utmark.gestures, utmark.radial

[SDK](README.md) · [English](Interface.en.md) · [Funciones y eventos](API.es.md) · [Permisos](Permissions.es.md)

Desde la API 1.0.0-rc.7 (juego 0.2.0-alpha.40) un script en la máquina del propio jugador puede leer la interfaz, pedir
un gesto como lo pide la rueda del jugador y mantener ruedas radiales propias. Todo es **del cliente**: `lua.json` lleva
`"scope": "client"` (o la mitad cliente de un paquete compartido), nada de esto llega al servidor y un script de servidor
que llame a una de estas funciones es rechazado. Ejemplo que funciona: [quick_gestures](examples/quick_gestures/README.md).

```lua
local u = utmark
u.events.on("world.start", function()
  u.radial.register({ id = "mi_mod:rapida", name = "mi_mod:titulo", icon = "wave",
    pages = { { sectors = { { action = "core:gesture.wave" }, { action = "core:gesture.nod" } } } } })
end)
u.events.on("radial.selected", function(e) u.log.info(e.name .. " -> " .. e.value) end)
u.events.on("ui.screen_opened", function(e)
  if e.name == "core:screen.inventory" and u.gestures.is_playing() then u.gestures.stop() end
end)
```

## Qué abre cada permiso

| Permiso | Funciones | Eventos |
|---|---|---|
| `ui.read` | `ui.components`, `ui.component`, `ui.bindings`, `ui.theme`, `ui.screen` | `ui.theme_changed`, `ui.screen_opened`, `ui.screen_closed` |
| `gestures.read` | `gestures.list`, `gestures.get`, `gestures.current`, `gestures.available`, `gestures.is_playing` | `gesture.started`, `gesture.finished`, `gesture.cancelled` |
| `gestures.play` | `gestures.play`, `gestures.stop` | |
| `gestures.cooperative` | `gestures.together`; también hace falta para `gestures.play` de un gesto entre dos | |
| `ui.radial` | `radial.list`, `radial.get`, `radial.current`, `radial.open`, `radial.close`, `radial.register`, `radial.remove`, `radial.add_entry`, `radial.remove_entry` | `radial.opened`, `radial.selected`, `radial.closed` |

Una función llamada sin su permiso detiene el script con "authority, version or permission denied", y
`utmark-mod validate` lo dice antes que el juego.

## Leer la interfaz

`ui.theme()` da `{id, plain}` del tema en uso. `ui.components()` lista los identificadores de las partes del HUD y
`ui.component(id)` dice dónde está una y cómo se ve (`visible`, `anchor`, `x`, `y`, `scale`, `width`, `height`,
`opacity`, `gauge`, `binding`, y `own` cuando la trajo un mod). `ui.bindings()` da por nombre los valores que un tema
puede mostrar. `ui.screen()` nombra la pantalla completa abierta, o nil. Un script lee esto; no mueve, oculta ni cambia
el aspecto de una parte. El aspecto de la interfaz sigue siendo datos en `ui/theme.json`
([temas](https://utmark-wiki.vercel.app/es/creadores/)), que el jugador elige y siempre puede dejar.

## Gestos

`gestures.play(id)` pide exactamente lo que pide una elección en la rueda del jugador: el juego comprueba las mismas
condiciones y puede decir que no, y el servidor decide como siempre. Devuelve false cuando el gesto no puede hacerse
ahora (`gestures.get(id).reason` dice por qué), cuando hay abierta una pantalla completa que no sea la rueda de gestos o
cuando el script pidió hace menos de 15 ticks. Solo mueve al personaje del propio jugador. Un gesto entre dos se ofrece
al otro jugador, que acepta o no; un script no puede aceptar por nadie. `gestures.stop()` termina el gesto del jugador.
`gesture.cancelled` se avisa cuando un gesto con duración propia terminó antes; uno mantenido termina con
`gesture.finished`.

## Ruedas

`radial.register(tabla)` recibe una rueda escrita como en `ui/wheels.json`, comprobada por el mismo lector. Su `id`
empieza por el identificador del mod; uno del juego o de otro mod detiene el script. No se aceptan `key` ni `add`: la
tecla se la da el jugador, y las páginas para la rueda de otro van en el archivo. Una rueda con un fallo se rechaza
entera (false, y el fallo en el registro). `radial.add_entry(id, acción)` añade un sector a la última página de una rueda
del script, `radial.remove_entry` lo quita, `radial.remove(id)` retira la rueda. Lo que un script registró desaparece
cuando el script se detiene o se sale del mundo. `radial.open(id)` abre cualquier rueda cuando no hay ninguna abierta ni
una pantalla completa; `radial.close()` cierra la que esté abierta. Abrir una rueda también se avisa como
`ui.screen_opened`.

## Límites

| | Como máximo |
|---|---|
| Ruedas que mantiene un script | 4 |
| Cambios en sus ruedas en un tick | 8 |
| Sectores de una página | 48 |
| `gestures.play`, `gestures.stop`, `radial.open`, `radial.close` | una cada 15 ticks, entre todas |
| Gestos que lista `gestures.list` | 128 |
| Números dentro de una rueda registrada | enteros |

No está en esta versión: registrar partes del HUD o paneles desde un script, cambiar el lugar, el aspecto o el valor de
una parte, animarla, y los eventos `ui.profile_changed` y `ui.component_changed`. Los paneles de un script son
`ui.panel`, `ui.table` e `ui.indicator`, como antes.
