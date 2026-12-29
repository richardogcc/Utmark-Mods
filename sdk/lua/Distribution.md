# Distribution · Distribución

[SDK](README.md) · [Examples](Examples.md)

## Preparing a local distribution

From the SDK, after reviewing the sources, run

```sh
python3 prepare.py examples/river_guild --tool PATH_TO_UTMARK_MOD --game GAME_FOLDER --out REVIEW_FOLDER
```

Choose a new folder. Supply --before OLD_FOLDER for changes and repeat --beside DEP_FOLDER for
dependencies. The tool runs validation, a registration test, packaging and inspection. It compares
the tested and packaged file digests and writes the .utmod, manifest.txt and review.json. The latter
includes archive SHA-256, byte length, permissions and advisory warnings about direct calls. Indirect
calls, multiline strings and comments can defeat the hints. There are no current deprecated names.
Runtime permission checks remain authoritative. Review all source and media separately.

To have it in the catalogue of the Launcher, send the folder as a pull request:
[publishing your mod](https://github.com/richardogcc/Utmark-Mods/blob/main/docs/en/PUBLISHING.md). A person reviews it, packages it again and compares. Published versions never change. The
keys that sign the catalogue are not in this kit, and accepting a mod neither signs nor publishes it.

## Preparar una distribución local

Desde el SDK y tras revisar el código, ejecuta

```sh
python3 prepare.py examples/river_guild --tool RUTA_UTMARK_MOD --game CARPETA_JUEGO --out CARPETA_REVISION
```

Elige una carpeta nueva. Añade --before ANTERIOR para comparar y repite --beside DEPENDENCIA
por cada dependencia. Se valida, se prueba el registro, se empaqueta y se inspecciona el resultado.
Se comprueba que las huellas de los archivos probados y empaquetados coinciden. Obtendrás el .utmod,
manifest.txt y review.json con SHA-256 del archivo, tamaño, permisos y avisos orientativos sobre llamadas
directas. Las llamadas indirectas, los textos multilínea y los comentarios pueden alterar el análisis.
Actualmente no hay funciones obsoletas. Los controles en ejecución siguen siendo obligatorios.
Revisa por separado todas las fuentes y recursos.

Para que esté en el catálogo del Launcher, envía la carpeta como pull request:
[publicar tu mod](https://github.com/richardogcc/Utmark-Mods/blob/main/docs/es/PUBLISHING.md). Una persona lo revisa, lo empaqueta de nuevo y compara. Las versiones publicadas no cambian
nunca. Las claves que firman el catálogo no están en este kit, y aceptar un mod ni lo firma ni lo publica.
