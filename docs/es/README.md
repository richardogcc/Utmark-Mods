# Tu primera receta

Más, con todos los campos e ids: [tu primera hora](https://utmark-wiki.vercel.app/es/creadores/primeros-pasos/), [objetos](https://utmark-wiki.vercel.app/es/creadores/referencia/items/), [recetas](https://utmark-wiki.vercel.app/es/creadores/referencia/recipes/) · [comprobador](https://utmark-wiki.vercel.app/es/creadores/herramientas/).

Instala [Utmark 0.2.0-alpha.27](https://github.com/richardogcc/Utmark/releases/tag/game-v0.2.0-alpha.27) con [Launcher 1.6.0](https://github.com/richardogcc/Utmark/releases/tag/launcher-v1.6.0) y elige Alfa para el juego.
Usa utmark-mod.exe junto al juego en Windows o Utmark.app/Contents/MacOS/utmark-mod en macOS.
Añade esa carpeta a PATH o indica la ruta completa. Sustituye GAME_FOLDER por la carpeta que contiene
content, que en macOS es Utmark.app/Contents/Resources. Ejecuta los comandos en una carpeta nueva. Antes de empaquetar, edita los nombres, autor, resumen y licencia en mod.json. Usa un identificador propio y sube la versión en cada cambio publicado.

```sh
utmark-mod create my_cord --with recipe
utmark-mod validate my_cord --game GAME_FOLDER
utmark-mod package my_cord my_cord.utmod
utmark-mod inspect my_cord.utmod
```

Abre Mods → Instalación manual → Desde un archivo. Revisa la procedencia, versión y dependencias. Instala el paquete, actívalo en un perfil nuevo y selecciona ese perfil. Crea una partida de prueba y busca la receta de cordaje de corteza en fabricación. Conserva los paquetes de las partidas antiguas. También puedes importar directamente la carpeta que contiene pack.json.

## Reglas del paquete

pack.json indica un ID único en minúsculas, versión semántica, api 1, affects y dependencies. Usa simulation para mecánicas, generation para terreno y presentation para texto. Cada dependencia asocia un ID a un rango como ^0.1.0. Los ciclos, conflictos y requisitos ausentes impiden la carga. Pon los registros en data/ con ID del tipo my_cord:objeto y textos en i18n/en.json e i18n/es.json. Consulta los ejemplos. utmark-mod fields y utmark-mod schema DIR describen los campos.

Usa mod.json de formato 1 para nombres, descripción, autor, licencia, categoría (por ejemplo survival, building, farming o items), rango gameVersion y cambios. Deja permissions vacío. Para comportamientos en Lua sigue los [tutoriales](../../sdk/lua/tutorials/es/README.md): sus permisos van en lua.json. No se admiten extensiones nativas. Evita ejecutables, enlaces y datos privados. Límites de 4096 archivos, 256 MiB comprimidos y 512 MiB extraídos.

## Cooperativo y revisión

Usa multiplayer required para las mecánicas. Todos necesitan las mismas versiones y archivos del contenido compartido. Un paquete independiente de presentación puede ser opcional. Exporta un perfil .utprofile e impórtalo desde Mods. Contiene referencias: el Launcher ofrece descargar del catálogo lo que falte. Los paquetes que no están en él hay que pasarlos a mano.

Envía una propuesta con datos editables, licencia, derechos de redistribución, dependencias, versión del juego, pasos de prueba y cambios. Se revisan rutas, tipos de archivo, manifiestos, compatibilidad y procedencia. La aceptación no garantiza la publicación. Las versiones publicadas son inmutables. La firma y publicación son manuales. Informa de fallos en Issues con versiones y pasos. Omite rutas, credenciales, partidas y datos personales.
