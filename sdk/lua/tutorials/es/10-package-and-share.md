# 10. Empaquetar y compartir

Di qué es y de dónde sale cada parte. `README.md`, `LICENSE.txt` y `docs/` viajan dentro del paquete:

**`night_lantern/README.md`**

```md
# Night lantern

Some nights somebody with a light stands among the trees. Walk up and you leave warmer than you came.

The figure and its sound come from the Utmark SDK, CC0 1.0. Script and texts: your name, CC0 1.0.
```

```sh
utmark-mod validate night_lantern --game GAME_FOLDER
utmark-mod package night_lantern night_lantern.utmod
utmark-mod inspect night_lantern.utmod
utmark-mod try night_lantern.utmod --game GAME_FOLDER --time 23:30
```

`inspect` dice el primer juego público que lo ejecuta, sus permisos, su peso y su huella. La última línea prueba el mismo
archivo que vas a compartir.

Para jugarlo: Launcher, Mods, abre el archivo, lee lo que pide y autorízalo. Actívalo en un perfil y crea un mundo nuevo
para probar. La [guía](../../Guide.es.md) explica cómo hacerlo sin el Launcher y en un servidor dedicado.

Para compartirlo, entrega el `.utmod` y su huella. Para una versión nueva:

1. Sube `version` en `pack.json` y añade una línea a `changes` en `mod.json`.
2. Si cambia la forma de lo que guardas, sube `revision` en `lua.json` y atiende `storage.migrate`
   ([migración](../../Migration.es.md)).
3. Ejecuta `utmark-mod compare ANTERIOR NUEVO`: dice qué cambia en contenido y permisos.
4. No sustituyas nunca un archivo ya compartido. Cada jugador autoriza de nuevo el siguiente, porque su huella es otra.

[Índice](README.md) · [← 9. Con más gente](09-cooperative.md) · [11. Un encuentro completo →](11-a-whole-encounter.md)
