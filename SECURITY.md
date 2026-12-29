# Security · Seguridad

## If a mod does harm

Open an [issue](https://github.com/richardogcc/Utmark-Mods/issues/new/choose) with the name and version of the mod and what it did. If the details would help
somebody to do harm, say only that you have found a problem and in which mod: you will be asked for the rest in private.

A harmful version is **revoked** in the signed catalogue. The Launcher stops installing it, warns whoever has it and explains why. It never deletes
a world. A version cannot come back from this: its fix is a new version.

## How players are protected

- The Launcher installs from the catalogue only what the catalogue's signature covers: size and SHA-256 of every file. A change on the way is
  noticed and nothing is installed.
- The keys of the catalogue are not in this repository, nor in the Launcher or the game. Nobody will ever ask you for a key or a password.
- Packages carry data, text, pictures, models, sounds and Lua. They carry no programs or native libraries.
- A script has no access to files, the network or other programs. It has limits of work and memory, and the player allows its
  [permissions](sdk/lua/Permissions.en.md) before it runs.
- Reviewed does not mean free of faults. Try new mods in a world made for it.

## Si un mod hace daño

Abre una [incidencia](https://github.com/richardogcc/Utmark-Mods/issues/new/choose) con el nombre y la versión del mod y lo que hizo. Si los detalles pueden ayudar
a alguien a hacer daño, di solo que has encontrado un problema y en qué mod: te pediremos el resto en privado.

Una versión dañina se **revoca** en el catálogo firmado. El Launcher deja de instalarla, avisa a quien la tenga y explica el motivo. Nunca borra
un mundo. Una versión revocada no vuelve: se corrige con una versión nueva.

## Cómo se protege a quien juega

- El Launcher solo instala del catálogo lo que cubre su firma: tamaño y SHA-256 de cada archivo. Si algo cambia por el camino, se
  nota y no se instala nada.
- Las claves del catálogo no están en este repositorio, ni en el Launcher ni en el juego. Nadie te pedirá nunca una clave o una contraseña.
- Los paquetes llevan datos, textos, imágenes, modelos, sonidos y Lua. No llevan programas ni bibliotecas nativas.
- Un script no accede a archivos, a la red ni a otros programas. Tiene límites de trabajo y memoria, y quien juega autoriza sus
  [permisos](sdk/lua/Permissions.es.md) antes de que funcione.
- Revisado no significa libre de fallos. Prueba los mods nuevos en un mundo hecho para ello.
