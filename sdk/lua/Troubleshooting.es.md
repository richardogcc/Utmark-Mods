# Cuando algo va mal

[SDK](README.md) · [Guía](Guide.es.md) · [Límites](Limits.es.md) · [Permisos](Permissions.es.md)

Empieza por estas cuatro órdenes. Cada una detecta cosas distintas:

| Orden | Qué encuentra |
|---|---|
| `utmark-mod validate CARPETA --game CARPETA_JUEGO` | archivos, campos, referencias, modelos, sonidos y sintaxis, y dice qué escribir |
| `utmark-mod test CARPETA` | un script que se rompe al arrancar |
| `utmark-mod try CARPETA --game CARPETA_JUEGO` | una figura sin lugar, un relato que no se cuenta, un script que gasta demasiado |
| `utmark-mod inspect CARPETA` | lo cerca que está de cada límite y el primer juego que lo ejecuta |

## Lo que dice la herramienta

Los mensajes están en inglés.

| Dice | Haz |
|---|---|
| `note: utmark.X needs the permission "Y"` | Añádelo a `permissions` en `lua.json`. Una nota no detiene el paquete, pero la llamada detiene el script |
| `API 1.0.0-rc.4 … has no such permission` | Sube `api` a una versión que lo tenga: [compatibilidad](Compatibility.es.md) |
| `this game has no such Lua API` | El juego es anterior a tu mod o la versión está mal escrita |
| `it does not agree with "affects" in pack.json` | `server` y `shared` necesitan `"simulation"` en `affects`; `client` no debe llevarlo |
| `')' expected … near 'local'` | La línea es donde Lua perdió el hilo; mira justo encima |
| `the pack holds no model 'models/…'` | La ruta del registro parte de la carpeta del mod, en minúsculas y con `/` |
| `has no clip 'walk' (it has idle, appear)` | Usa uno de los nombres entre paréntesis o cambia el de la acción en Blender |
| `i18n key '…' has no English text` | Añádelo a `i18n/en.json`. El inglés es el recurso de todos los idiomas |
| `a mod cannot hold this file` | Solo viajan los tipos de archivo de la guía. Deja las fuentes artísticas fuera de la carpeta |
| No encuentra `core/pack.json` o hay muchos identificadores desconocidos | `--game` debe ser la carpeta que contiene `content`, o el propio `content` |

## En el juego

**No pasa nada.** En este orden: el mod está activo en el perfil con el que juegas; has autorizado este archivo exacto
(cada cambio pide otra autorización); el mundo se creó con él o se añadió en *Mods de la partida*; su página del Launcher
no muestra un último error.

**Funcionaba y se paró.** Un error detiene ese script hasta la sesión siguiente; los demás continúan. El Launcher muestra
el error y lo que el juego le rechazó. Lo habitual es un valor `nil` que no se comprobó, un permiso que falta o demasiado
trabajo en un solo aviso.

**La figura no viene.** `apparition.rejected` da el motivo:

| Motivo | Significado |
|---|---|
| `unknown` | Tu paquete no tiene ese registro |
| `player` | Ese jugador acaba de irse |
| `cooldown` | No ha pasado `cooldown_hours`; la espera se guarda con el mundo |
| `limit` | Ya hay dos tuyas, o seis en el mundo |
| `no_place` | Agua, pendiente, edificios, árboles o falta de visión: baja `clear_m` o amplía las distancias |
| `busy` | Demasiadas peticiones seguidas: pídelo más tarde |

**Se ve pero no se oye, o al revés.** Revisa `sound_range_m` y que el archivo sea mono. Quien no ha autorizado el script
juega igual, pero ni ve ni oye sus figuras.

**Alguien no puede entrar.** Todos necesitan el mismo archivo con la misma huella. El juego nombra el mod que no coincide.

**El mundo no se abre.** Recupera la versión del mod con la que se guardó. Sus datos esperan en el mundo mientras el mod no
está. Para dejar un mod usa *Mods de la partida*, que trabaja sobre una copia.

**El Launcher dice que el mod necesita un juego posterior.** Usa funciones que tu juego no tiene. Actualiza el juego.

Si el juego no arranca con un mod, `--no-lua` conserva los paquetes y detiene sus scripts, y `--no-mods` arranca sin
ninguno. Al pedir ayuda, adjunta lo que dicen `validate` e `inspect` y el error de la página del mod. No envíes la carpeta
de partidas ni la de ajustes.
