# Utmark Lua SDK · 1.0.0-rc.11

Everything needed to make a mod for Utmark: no engine source, no compiler. The tool, `utmark-mod`, comes with the game.

Todo lo necesario para hacer un mod de Utmark: sin código del motor ni compilador. La herramienta, `utmark-mod`, viene con
el juego.

| English | Castellano |
|---|---|
| [Quick start](Guide.en.md) | [Inicio rápido](Guide.es.md) |
| [**Tutorials**, from a greeting to a whole encounter](tutorials/en/README.md) | [**Tutoriales**, de un saludo a un encuentro completo](tutorials/es/README.md) |
| [Gameplay and resources](Advanced.en.md) | [Mecánicas y recursos](Advanced.es.md) |
| [Reading the content: utmark.content](Content.en.md) | [Leer el contenido: utmark.content](Content.es.md) |
| [New content, variants and changes](Changing.en.md) | [Contenido nuevo, variantes y cambios](Changing.es.md) |
| [Changing numbers while the game is played: utmark.modify](Dynamic.en.md) | [Cambiar números mientras se juega: utmark.modify](Dynamic.es.md) |
| [The interface, gestures and wheels from a script](Interface.en.md) | [La interfaz, los gestos y las ruedas desde un script](Interface.es.md) |
| [Functions and events](API.en.md) | [Funciones y eventos](API.es.md) |
| [Which game runs what](Compatibility.en.md) | [Qué juego ejecuta qué](Compatibility.es.md) |
| [Permissions](Permissions.en.md) | [Permisos](Permissions.es.md) |
| [Limits](Limits.en.md) | [Límites](Limits.es.md) |
| [Moving to a newer version](Migration.en.md) | [Pasar a una versión más nueva](Migration.es.md) |
| [When something goes wrong](Troubleshooting.en.md) | [Cuando algo va mal](Troubleshooting.es.md) |
| [Examples](Examples.md) | [Ejemplos](Examples.md) |
| [Utmark Wiki](https://utmark-wiki.vercel.app/en/creators/lua/): each function, event and record on its own page | [Utmark Wiki](https://utmark-wiki.vercel.app/es/creadores/lua/): cada función, evento y registro en su página |
| [Distribution and review](Distribution.md) | [Distribución y revisión](Distribution.md) |

For an editor: `types/utmark.lua` (Lua Language Server) and `schemas/` (`pack.json`, `mod.json`, `lua.json` and
`data/*.json`). `contract.json` is the source of the reference, the permissions and the compatibility table.

Para un editor: `types/utmark.lua` (Lua Language Server) y `schemas/` (`pack.json`, `mod.json`, `lua.json` y
`data/*.json`). `contract.json` es la fuente de la referencia, los permisos y la tabla de compatibilidad.

This API is a candidate: it can still change before 1.0.0. A mod keeps the version it names. The helper scripts are
optional and need Python 3.10 or later. The kit holds no game, credentials or signing keys.

Esta API es una candidata: todavía puede cambiar antes de la 1.0.0. Un mod conserva la versión que nombra. Los scripts
auxiliares son opcionales y necesitan Python 3.10 o posterior. El kit no contiene el juego, credenciales ni claves de firma.

The examples, tutorials, their data and the editor annotations are offered under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). This does not cover game assets or trademarks.

Los ejemplos, los tutoriales, sus datos y las anotaciones de editor se ofrecen con
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.es). No incluye los recursos ni las marcas del juego.
