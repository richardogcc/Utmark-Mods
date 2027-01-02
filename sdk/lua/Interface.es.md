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

## Comparte un perfil del editor

En la Alpha 67 pulsa **Copiar** en el editor de cielo. Guarda ese único
perfil en `fjord.json` en UTF-8. Evita seleccionar el archivo de ajustes
de usuario. La herramienta exporta un mod visual sin el nombre del perfil,
preferencias personales, imágenes ni Lua. El nombre del archivo nuevo
indica el identificador del paquete en minúsculas.

```sh
utmark-mod sky export fjord.json --out shared_fjord.utmod --beside mythic_skies.utmod
utmark-mod sky validate shared_fjord.utmod --beside mythic_skies.utmod
```

En un perfil con nombre, el selector Cielo nocturno permite modificar
los valores numéricos de `aurora`, `stars` y `milky_way`. Un tono de
cortina de 215° sustituye el color estacional sin cambiar la corona,
el borde ni la actividad. Restablece ese campo para recuperar el color
de cada estación. La hora, el tiempo y la actividad forzada de la vista
previa se quedan en el editor.

El ejemplo usa Cielos míticos. Repite `--beside` por cada cielo necesario
u omítelo si el tema es independiente. La selección automática toma el
último tema indicado. Activa las versiones exactas que indica el exportador
antes del nuevo mod. Desde la Alpha 68 el juego resuelve las dependencias
antes de elegir el último tema. Usa la selección automática sin otros temas activos.

En `ui/sky.json`, `extends` elige el tema general. En `sources` puedes
indicar un tema distinto para cada uno de los campos `sun`, `moon` y
`red_moon`. Por ejemplo, `"sources":{"moon":"mythic_skies:celestial"}`
toma esa Luna y le aplica los ajustes de tu tema. `texture_sources` usa
las mismas claves para elegir solo la superficie. Usa `core:original`
para recuperar la superficie procedural. No declares una textura y su
origen a la vez. Cada ruta admite hasta ocho capas. Comprueba los temas
y las imágenes con el lector del juego.

Solo `sources` admite además `stars`, `milky_way`, `aurora`, `atmosphere`,
`constellations`, `bodies`, `comet`, `solar_eclipse`, `lunar_eclipse`
y `omens`. Elige Capa y Tema de capa en un perfil con nombre. El tema
elegido sustituye ese grupo antes de aplicar tus ajustes. La aurora incluye
los colores de cada estación y la atmósfera conserva las condiciones
meteorológicas y los eventos. Usa `core:original` para recuperar un grupo.
Por ejemplo, combina `"stars":"realistic_astronomy:northern_sky"` y
`"aurora":"nine_realms:bridge"` en `sources` con ambos mods activos.

Desde la Alpha 68, añade `"body_adjustments":{"nine_realms:asgard":{"tilt_deg":28}}`
a un tema que herede de `nine_realms:bridge`. Usa las claves numéricas y
los límites de `bodies`. Cada astro debe existir en la capa resultante.
En un perfil con nombre puedes editar hasta cuatro en Otros astros.
Exporta con Nueve reinos como dependencia. Las texturas y los nombres
se conservan en el paquete original.

## Consultar el cielo

Usa un script de cliente con `1.0.0-rc.11` y el permiso `sky.read`.
Registra las funciones al cargar y consulta el cielo al recibir un evento.
Sin cielo físico las consultas devuelven nil. Los datos son locales incluso
en cooperativo. Evita usarlos para decidir resultados compartidos. Para
mostrar el indicador de este ejemplo, pide también `ui`.

```lua
local function mostrar()
    local luna = utmark.sky.moon()
    if not luna then return end
    local porcentaje = (luna.illuminated * 100) // 1
    utmark.ui.indicator("Luna " .. porcentaje .. "%")
end
utmark.events.on("world.start", mostrar)
utmark.events.on("sky.phase_changed", mostrar)
```

- `current()` devuelve `world_ms`, el identificador de estación `season`,
  `daylight` de cero a uno y `moon_phase`. `profile()` indica los temas de
  los tres discos en `sun`, `moon` y `red_moon`. Los nombres y archivos
  personales son privados.
- `sun()` y `moon()` ofrecen `direction` (x, y, z con y hacia arriba),
  `elevation_deg` y el diámetro aparente `diameter_deg`. La Luna también
  ofrece `phase` e `illuminated`. La fase vale cero en luna nueva y 0,5
  en luna llena. Usa solo valores enteros para las funciones que los requieran.
- `celestial_bodies()` devuelve hasta cuatro astros con `id`, `type`,
  `direction` e `in_season`. `constellations()` devuelve hasta dieciséis
  figuras con `id`, `name` traducido e `in_season`. Incluyen los objetos
  bajo el horizonte. La vista del editor mantiene su propio cielo.
- `aurora()` devuelve `activity`, `visibility` e `intensity`. Los indicadores
  de `active_events()` son `solar_eclipse`, `lunar_eclipse`, `comet`, `red_moon`,
  `aurora` y `meteor_shower`. Las nubes y el terreno pueden ocultarlos.
- Los [eventos de cliente](API.es.md#eventos) también requieren `sky.read`.
  Las salidas y puestas comparan el centro del astro con el horizonte
  geométrico. Los eclipses indican `body` (sun o moon). El campo `phase` de
  `sky.phase_changed` indica el octavo más próximo, de 0 a 7, con 4 en
  luna llena. Los demás avisos no llevan campos. Al entrar se registra
  el estado inicial. Si salta el reloj solo se comparan los extremos.
  Aprovecha los avisos para reducir consultas. Se aplican los límites
  habituales de llamadas y eventos.

## Cambios temporales del cielo

En la candidata 11, solo el mod que aporta el tema automático activo puede
hacer estos cambios a partir de `world.start`. Solicita `sky.appearance` para
`set_component` y `sky.bodies` para `hide_body` o `show_body`. Las consultas
requieren su propio permiso. Cada mod tiene cuatro intentos por intervalo
de 30 ticks. Si se rechaza el cambio, la función devuelve false. Consulta
el resultado a partir del siguiente fotograma.

```lua
utmark.events.on("world.start", function()
    if utmark.sky.set_component("moon", {size_multiplier=2500, tint_r=800}) then
        utmark.time.after(150, function() utmark.sky.set_component("moon") end)
    end
end)
```

Este ejemplo multiplica el tamaño por 2,5 y el canal rojo por 0,8 durante
cinco segundos a 30 ticks por segundo. Usa los campos numéricos del esquema
de `sun`, `moon` o `red_moon` en milésimas enteras. Cada llamada sustituye
todos los ajustes temporales del disco. Omite la tabla para restaurarlo.
No se admiten rutas de texturas. `utmark.sky.hide_body("mist:frost")`
retira el astro de la lista local hasta llamar a
`utmark.sky.show_body("mist:frost")` o restablecer el cielo. Solo puede
hacerlo `mist`. Se mantienen la estacionalidad y el horizonte.

Los ajustes personales tienen prioridad. Los perfiles guardados, el cielo
original restaurado, los temas forzados y el modo seguro impiden los cambios.
Los cambios temporales se borran al guardar una edición del cielo, detener
el script o salir de la sesión.

### Perfiles de sesión

Con `sky.appearance`, el proveedor puede cambiar de aspecto al instante
o hacer una transición de 1 a 1800 ticks de presentación (30 por segundo).
En `mist/ui/sky.json` usa valores numéricos normales. En el script de
cliente autorizado usa los mismos identificadores.

```json
{"schema":1,"id":"mist:base","profiles":{"mist:blue":{"moon":{"size_multiplier":3,"tint_r":0.6}}}}
```

```lua
utmark.events.on("world.start", function()
    if utmark.sky.transition("mist:blue", 90) then
        utmark.time.after(180, function() utmark.sky.set_profile("mist:base") end)
    end
end)
```

El perfil sustituye los ajustes temporales de los discos. Durante la
transición, `set_component` devuelve false. Una nueva transición parte
del aspecto actual. La visibilidad de los astros es independiente.
Con `sky.read`, `sky.profiles()` enumera el tema automático seguido de sus
variantes públicas. La lista queda vacía si no hay un tema de mod.
`sky.profile().variant` identifica la variante desde el primer fotograma
de la transición. Para el tema base vale nil. Ninguna consulta revela
los nombres de los perfiles guardados.

### Eclipse o cometa local

Solicita `sky.events.visual` en el script de cliente autorizado. El
proveedor automático puede reproducir una capa propia de tipo
`solar_eclipse`, `lunar_eclipse` o `comet`. Declara `peak_day` con valor
cero en el tema. En este ejemplo, `mist` interrumpe antes de tiempo un
eclipse de diez segundos.

```json
{"schema":1,"id":"mist:base","lunar_eclipse":{"peak_day":0,"radius":0.84}}
```

```lua
utmark.events.on("world.start", function()
    if utmark.sky.play_event("mist:lunar_eclipse", 300) then
        utmark.time.after(240, function() utmark.sky.stop_event("mist:lunar_eclipse") end)
    end
end)
```

El segundo argumento es opcional (900 ticks por defecto, de 30 a 1800).
El tiempo cuenta desde el primer fotograma aunque el reloj del mundo
esté detenido. El Sol o la Luna pueden quedar bajo el horizonte y el
cometa necesita oscuridad. Una segunda petición durante la reproducción
devuelve false. Solo se puede detener el efecto con su identificador.
Se respetan los fenómenos programados y el cielo de los demás jugadores.

### Sincroniza un eclipse con el servidor

Para otro mundo de prueba, reutiliza el archivo `mist/ui/sky.json`
anterior. Un mod compartido cambia la lista de paquetes obligatorios
del mundo. Declara simulation y presentation en `affects`, indica
required en multiplayer y usa este manifiesto y este script. Autoriza
el paquete exacto en el servidor y en cada cliente que quiera verlo.

```json
{"api":"1.0.0-rc.11","scope":"shared","revision":1,"entries":["scripts/main.lua"],"permissions":["sky.events.shared"]}
```

```lua
local u = utmark
if u.mods.context() == "server" then
    u.events.on("world.start", function()
        u.sky.play_shared_event("mist:lunar_eclipse", 900)
    end)
end
```

El script se inicia una vez por sesión del servidor. El eclipse dura
30 segundos medidos en ticks del servidor. Quien se incorpore más
tarde verá la fase actual. El servidor puede terminarlo con
`u.sky.stop_shared_event("mist:lunar_eclipse")`. Solo se admite un
fenómeno compartido a la vez. Deben pasar al menos 30 ticks entre
inicios. Un fenómeno compartido del mismo tema sustituye la reproducción
local. El cliente debe usar este mod como cielo automático. Otro tema,
un perfil guardado, el modo seguro, un script desactivado o la falta
de autorización impiden el cambio. Entrar en el mundo nunca autoriza
scripts automáticamente. El fenómeno es temporal. Si quieres evitar
que vuelva a iniciarse al cargar, usa tu propio desencadenante en lugar
de `world.start`.
