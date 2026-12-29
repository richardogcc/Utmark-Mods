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

Submit only original or redistributable source, rights, compatible game range, dependencies,
test steps and a changelog. Keep releases immutable. A reviewer repeats the build, checks origin,
permission changes, hashes, byte lengths and gameplay, and records the reviewed author and licence.
The maintainer must enrol a dedicated public catalogue key in a reviewed game build, retain the
private key offline, increase the index serial, sign the exact catalogue bytes and re-open the file
with the trusted key. Verify the detached signature, package and installed content using the Launcher.
No key in this kit can do that. Publication is manual. Never accept a server-supplied URL.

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

Entrega únicamente material original o redistribuible, licencias, versiones del juego, dependencias,
pasos de prueba e historial de cambios. Las versiones publicadas son inmutables. Quien revise debe
repetir el empaquetado y comprobar procedencia, permisos, huellas, tamaños, jugabilidad y autoría.
El responsable debe incorporar la clave pública específica del catálogo a una compilación revisada,
custodiar la clave privada fuera de línea, aumentar el número de serie, firmar los bytes exactos del índice
y abrirlo de nuevo con la clave de confianza. Verifica la firma separada, el paquete y el contenido
instalado en el Launcher. Este SDK carece de claves de producción. La publicación es manual. Nunca
aceptes una URL proporcionada por un servidor.
