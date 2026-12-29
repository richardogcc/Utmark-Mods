# Límites

Generado a partir de las tablas del propio motor. No lo edites a mano.

[SDK](README.md) · [Compatibilidad](Compatibility.es.md)

`utmark-mod inspect CARPETA` pone tu mod al lado de cada uno.

## Lo que puede gastar un script

Se cuenta, no se cronometra, para que todos los equipos coincidan. Todos los scripts de una sesión se reparten por igual la segunda columna.

| En un tick (30 por segundo) | Un script | La sesión |
|---|---|---|
| Instrucciones de Lua | 40000 | 640000 |
| Llamadas al motor | 64 | 1600 |
| Lecturas del mundo en torno a un lugar | 64 | 400 |
| Preguntas sobre el contenido | 32 | 800 |
| Avisos atendidos | 64 | 3200 |
| Cambios en la partida | 8 | 200 |
| Cambios en datos guardados | 32 | 400 |
| Memoria pedida | 32 MiB | 256 MiB |
| Temporizadores en espera, en todo momento | 16 | 800 |
| Memoria ocupada, en todo momento | 1 MiB | 64 MiB |

## Modelos y sonidos de una escena (API 1.0.0-rc.5)

| | Como mucho |
|---|---|
| Archivos de un paquete | 16 |
| Todos juntos | 32 MiB |
| Sonido de un paquete en memoria | 24 MiB |
| Un archivo de modelo | 8 MiB |
| Sus vértices, tal como se dibujan | 60000 |
| Sus triángulos | 60000 |
| Sus huesos | 64 |
| Sus nodos | 64 |
| Sus mallas | 8 |
| Sus materiales | 8 |
| Sus imágenes | 8 |
| Lado de una imagen, en píxeles | 1024 |
| Sus clips | 8 |
| Duración de un clip | 30 s |
| Un archivo de sonido (.ogg mono o .wav de 16 bits) | 4 MiB |
| Duración de un sonido | 60 s |
