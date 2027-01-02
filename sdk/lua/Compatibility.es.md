# Compatibilidad

Generado a partir de las tablas del propio motor. No lo edites a mano.

[SDK](README.md) · [Límites](Limits.es.md) · [Permisos](Permissions.es.md)

Escribe en `lua.json` la API más antigua que tenga todo lo que usas. El paquete funciona en el juego de su fila y en todos los posteriores, con las funciones de su propia versión.

| API de Lua | Primer juego público | Qué añadió |
|---|---|---|
| 1.0.0-rc.11 | 0.2.0-alpha.66 | Consultas y observaciones del cielo local |
| 1.0.0-rc.10 | 0.2.0-alpha.54 | Definiciones marinas, avistamientos personales y muestras locales de agua |
| 1.0.0-rc.9 | 0.2.0-alpha.49 | Avisos de regeneración natural de las especies del propio mod en el servidor |
| 1.0.0-rc.8 | 0.2.0-alpha.48 | Especies, hábitats, estaciones, descubrimientos del herbario y recolección a petición del jugador |
| 1.0.0-rc.7 | 0.2.0-alpha.40 | La interfaz, los gestos y las ruedas radiales del equipo del propio jugador: cómo son, qué cambia en ellos y pedir un gesto o una rueda como lo hace el jugador |
| 1.0.0-rc.6 | 0.2.0-alpha.31 | El contenido de la sesión: todos los tipos, definiciones y propiedades, con filtros, páginas y qué nombra a qué; y los números del juego que un script puede ajustar mientras se juega |
| 1.0.0-rc.5 | 0.2.0-alpha.27 | Apariciones con figura, sonido y relato propios, el aire de un lugar y el presupuesto del mod |
| 1.0.0-rc.4 | 0.2.0-alpha.26 | Trabajadores contratados y sus normas |
| 1.0.0-rc.3 | 0.2.0-alpha.3 | Enlaces entre misiones, descubrimientos y poner o quitar piezas propias del mod |
| 1.0.0-rc.2 | 0.2.0-alpha.3 | El diario, la ropa, la protección, las opciones de diálogo y las tablas |
| 1.0.0-rc.1 | 0.2.0-alpha.3 | Las mismas funciones, como primera candidata |
| 0.4.0 | 0.2.0-alpha.3 | Daño, curación, esfuerzo, desgaste y reparación, decididos por el mundo |
| 0.3.0 | 0.2.0-alpha.3 | Paneles, diálogo, marcas del mapa, sonidos y un modelo en la mano, en el equipo del jugador |
| 0.2.0 | 0.2.0-alpha.3 | Azar, filtros, jugadores, recetas, cultivos, poblados, animales cercanos y canales entre mods |
| 0.1.0 | 0.2.0-alpha.3 | Eventos, temporizadores, ajustes, datos propios, avisos, regalos, estados y comercio |

`gameVersion` en `mod.json` es un intervalo de versiones simples: no puede nombrar una Alfa. Escribe `>=0.2.0`. El juego exacto sale de la tabla y `utmark-mod inspect` lo dice.

## Plataformas

| | Scripts | Figuras, sonidos y relatos | Comprobado |
|---|---|---|---|
| macOS (Apple Silicon) | sí | sí | se ejecuta durante el desarrollo |
| Windows 10 y 11 (x64) | sí | sí | compilado desde un Mac; sus autores aún no lo han ejecutado en un equipo con Windows |
| Servidor dedicado | server y shared | no se cargan: no tiene imagen ni sonido | se ejecuta en macOS |
| Linux | sin versión pública | sin versión pública | no |
