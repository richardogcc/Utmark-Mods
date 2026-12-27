# Primeros pasos

Usa el utmark-mod incluido con tu versión del juego. En macOS lo encontrarás en Contents/MacOS de la aplicación.
Abre la carpeta del SDK en un editor con Lua Language Server. El espacio de trabajo usa types/utmark.lua
para completar nombres y comprobar tipos. Deja ese archivo fuera del paquete. No necesitas compilar el juego.

```sh
utmark-mod create my_greeting --with lua
utmark-mod validate my_greeting --game CARPETA_DEL_JUEGO
utmark-mod test my_greeting
utmark-mod package my_greeting my_greeting.utmod
utmark-mod inspect my_greeting.utmod
```

Edita scripts/main.lua. La plantilla te saluda cuando aparece el jugador local. Añade --beside CARPETA
por cada dependencia. La carpeta del juego contiene core/pack.json o el directorio content.
En el Launcher abre Mods → Instalación manual y selecciona el archivo. Revisa la procedencia, el autor,
el código y los permisos. Abre la ficha y autoriza el script si confías en él. Activa el paquete en un
perfil, selecciona el perfil y crea una partida de prueba. Los mundos existentes recuerdan sus paquetes.
Comparte el .utmod y su hash. Un .utprofile comparte referencias y nunca concede permiso de ejecución.
Si cambia cualquier archivo hay que aprobarlo otra vez. Los ajustes y su restablecimiento se aplican
en la siguiente sesión.

## Diseño

- En pack.json declara id, versión, affects, dependencias, conflictos, sustituciones y orden. Usa minúsculas,
  cifras y guiones bajos. Usa tu id como prefijo de los registros. En data/*.json define objetos, herramientas,
  ingredientes, consumibles, efectos y recetas. Consulta utmark-mod fields o schema DIRECTORIO. Redefinir un
  registro exige una sustitución explícita y un orden compatible. Prefiere identificadores propios.
- En mod.json incluye nombre, resumen y descripción traducidos, autor, licencia, multiplayer y gameVersion,
  por ejemplo >=0.2.0 <0.3.0. En i18n/en.json e i18n/es.json van los textos de los registros.
- En lua.json indica api 0.1.0, scope, revision (1…65535), permissions, settings opcional y entries con
  uno a ocho archivos de scripts/ en orden. Cada nombre sigue las reglas del id y termina en .lua.
  Solo se admite código fuente UTF-8 de hasta 32768 bytes por archivo. Los archivos de un mod comparten
  un entorno privado. Registra las funciones de respuesta al cargar los archivos.
- client solo presenta información y su instalación es opcional en red. server se ejecuta en el anfitrión,
  incluso en solitario. shared crea instancias independientes en ambos lados. server y shared requieren
  el mismo paquete de simulación en todos los equipos. Instalarlo no autoriza el código. Usa sintaxis Lua,
  funciones locales, aritmética, concatenación y [la API pública](API.es.md). No hay mensajes personalizados,
  código remoto, acceso a dispositivos, creación libre de entidades, sistema operativo ni bibliotecas estándar.
- Se respeta el orden de carga de los paquetes. Dentro de un mod se ejecuta primero la prioridad más alta
  y después el orden de registro. Un fallo detiene la instancia. Las acciones ya aceptadas se mantienen.
  Comprueba los resultados booleanos. No hay veto general de acciones nativas.
- Los ticks son pasos de simulación a 30 Hz. El cliente sigue las instantáneas recibidas. Los temporizadores
  terminan con la sesión. Prefiere eventos a consultas continuas. Cada instancia tiene 1 MiB, 32 suscripciones,
  16 temporizadores, profundidad 64 y hasta 64 llamadas y 64 ejecuciones por tick. El intérprete controla unas
  40000 instrucciones, cancelación y tiempo. Hay 20 ms de registro y 3 ms de ejecución por tick. Estos controles
  no aíslan un fallo nativo del intérprete ni pueden interrumpir una sola función nativa. Autoriza solo código
  revisado. Se admiten ocho instancias por lado. Máximo de 256 bytes por texto, 96 para el HUD y 128 para
  anuncios. Evita saltos de línea y marcado.

## Datos y actualizaciones

Usa el almacenamiento desde world.start o en la migración. El ámbito predeterminado del servidor es el mundo.
Pasa el ID de un jugador conectado para acceder al registro de su personaje aunque cambie de nombre.
La interfaz local usa el perfil por defecto y también admite global. Usa claves en minúsculas y valores
enteros, booleanos o cadenas UTF-8 de hasta 256 bytes. Cada mod tiene 64 claves y 4096 bytes codificados
por ámbito. La sección compartida de cada jugador admite 4096 bytes en total. El mundo admite 65536.
Los datos de mundo y personaje siguen el guardado, las migraciones y las copias de seguridad del juego.
Los datos locales se escriben aparte al cerrar la sesión correctamente. Quitar el mod conserva sus datos.
Recupera los paquetes exactos antes de abrir un mundo que los necesita. Haz una copia antes de cambiar
paquetes. Esta API no actualiza automáticamente las referencias de una partida.

Incrementa revision para transformar tus datos. Limita la migración al registro indicado. Si solo añades
claves puedes mantener las anteriores sin escribir una función de migración. Un error conserva el registro
anterior. No se admite volver a una revisión anterior. Ejemplo para la revisión 2

```lua
utmark.events.on("storage.migrate", function(e)
    if e.from == 1 then
        local n = utmark.storage.get("wins", e.scope) or 0
        utmark.storage.set("victories", n, e.scope)
        utmark.storage.remove("wins", e.scope)
    end
end)
```

Fija la versión exacta de la API. Durante la fase preliminar un cambio de versión menor puede exigir
migración. Los parches mantienen el contrato. La referencia avisará antes de eliminar funciones obsoletas.
Actualmente no hay funciones obsoletas.

## Servidor y diagnóstico

Para un servidor dedicado coloca las fuentes revisadas en MODS/my_greeting. Ejecuta utmark-mod test
MODS/my_greeting para obtener su hash y después utmark-mod allow MODS/my_greeting --user-dir HOST --hash HASH.
Inicia utmark_server con --user-dir HOST --mods-root MODS --active-packs core,my_greeting.
La conexión comprueba la identidad exacta y los archivos, incluidos lua.json y los scripts.
Control Center muestra métricas y permite al operador autorizado detener el comportamiento durante la sesión.
Usa disable CARPETA --user-dir HOST para sesiones futuras. El operador no puede inyectar scripts.

Usa utmark-mod install ARCHIVO.utmod --user-dir JUGADOR para instalar sin autorizar. Consulta las firmas
con utmark-mod lua-doc. El comando test comprueba el registro y 60 ticks aislados sin servicios de mundo.
En dev CARPETA pulsa Intro para recrear la instancia de prueba o q para salir. No hay recarga en una
partida multijugador. Consulta la ficha del Launcher al terminar la sesión o lee el registro del juego.
Si se detiene un script, --no-lua conserva los datos de los paquetes y --no-mods omite los mods instalados.
Revisa la API, permisos, ámbito, tiempo, dependencias, espacio de inventario y perfil activo.

settings admite hasta 16 valores escalares predeterminados en lua.json. Lee uno con utmark.mods.setting("exchange").
Merchant cambia una corteza por una cuerda tras comerciar con éxito si exchange está activo.
No puedes dar objetos desde core:inventory.changed ni aplicar efectos desde core:effect.applied.
Para una carpeta instalada añade --user-dir JUGADOR a test o dev para verificar el recibo.
