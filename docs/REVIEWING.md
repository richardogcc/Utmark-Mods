# What a reviewer checks · Qué mira quien revisa

Read everything before running anything. Try it on a separate folder of player data, never with worlds that matter. · Lee todo antes de ejecutar nada. Pruébalo
con una carpeta de datos aparte, nunca con mundos que importen.

| | English | Castellano |
|---|---|---|
| Integrity | Only files the mod needs, all readable. No change to `catalog/` or to other mods. `utmark-mod validate` and `package` pass, and packaging twice gives the same digest | Solo los archivos que necesita, todos legibles. Sin cambios en `catalog/` ni en otros mods. `utmark-mod validate` y `package` pasan, y empaquetar dos veces da la misma huella |
| Identity | Free identifier, higher version than the published one, honest author and name | Identificador libre, versión mayor que la publicada, autoría y nombre honestos |
| Licences | Each model, sound, picture and text has an author, an address and a licence that allows it. Open the addresses | Cada modelo, sonido, imagen y texto tiene autoría, dirección y una licencia que lo permite. Abre las direcciones |
| External resources | Nothing from other games or brands. Links go where they say | Nada de otros juegos ni marcas. Los enlaces llevan a donde dicen |
| Permissions | Each one in `lua.json` is used, and the pull request says why. For an update, `utmark-mod compare OLD NEW` | Cada uno de `lua.json` se usa y el pull request dice para qué. En una actualización, `utmark-mod compare ANTERIOR NUEVA` |
| Lua | Read whole. Nothing unreadable or built from pieces to hide it. It does what the page says. What it stores has a limit, and older data still opens | Leído entero. Nada ilegible ni montado a trozos para esconderlo. Hace lo que dice la página. Lo que guarda tiene un límite, y los datos anteriores siguen abriéndose |
| Dependencies | Exist in the catalogue, with a range that fits. No cycles | Existen en el catálogo, con un rango que encaja. Sin ciclos |
| Compatibility | `gameVersion` agrees with `utmark-mod inspect`. It starts on the newest public game | `gameVersion` coincide con `utmark-mod inspect`. Arranca en el juego público más reciente |
| Cost | `utmark-mod inspect` is within the limits, with room for other mods. No drop in frames while playing | `utmark-mod inspect` está dentro de los límites y deja sitio a otros mods. Sin bajadas de fluidez al jugar |
| Together | Two players see the same. One who joins late too. Leaving and coming back repeats nothing | Dos personas ven lo mismo. Quien entra tarde también. Salir y volver no repite nada |
| Taking it out | The world opens without it, or the page warns that it will not | El mundo se abre sin él, o la página avisa de que no |
| Quality | Pictures of the game with the mod, both languages complete, nothing broken after half an hour of play | Imágenes del juego con el mod, los dos idiomas completos, nada roto tras media hora de juego |

Write in the pull request what was tried, on which system and with which game, and what was not. · Escribe en el pull request qué se ha probado, en qué sistema y
con qué juego, y qué no.

**The wiki.** If a change touches what [`wiki`](../wiki/README.md) explains, its pages change with it, in both languages, and `npm run verify` passes. It is
sent by hand and its public address is opened afterwards. · **La wiki.** Si un cambio toca lo que explica [`wiki`](../wiki/README.md), sus páginas cambian con
él, en los dos idiomas, y pasa `npm run verify`. Se envía a mano y después se abre su dirección pública.

**Accepting is not publishing.** Merging runs, signs and publishes nothing. Later a maintainer packages the mod from `main`, makes the release, downloads it
again, adds it to the catalogue, signs it and installs it with the Launcher. · **Aceptar no es publicar.** Incorporar el pull request no ejecuta, no firma y no
publica nada. Más tarde alguien del equipo empaqueta el mod desde `main`, hace la publicación, la vuelve a descargar, la añade al catálogo, lo firma y lo instala
con el Launcher.
