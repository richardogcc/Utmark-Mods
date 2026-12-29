# A light in the trees · Una luz entre los árboles

A figure with a lantern comes at night, tells its story once to each player and goes when somebody walks up to it.
`data/scene.json` holds the figure (how long, how far, its light and sound) and the story, `scripts/main.lua` when it
comes. Put your own `models/visitor.glb` and `sounds/hum.wav` in place of these, with the same clip names.

Run `utmark-mod validate custom_apparition --game GAME_FOLDER` from the parent folder. `utmark-mod try custom_apparition`
plays it in a world of its own without a window. `utmark-mod inspect custom_apparition` tells what it weighs against each
limit. Then `utmark-mod package custom_apparition custom_apparition.utmod`. Import in Launcher → Mods, inspect the
permissions and allow these exact bytes on the client and on the host. In the game an administrator can call it from the
Events page of the panel.

Una figura con un farol viene de noche, cuenta su historia una vez a cada jugador y se va cuando alguien se le acerca.
`data/scene.json` lleva la figura (cuánto dura, a qué distancia, su luz y su sonido) y la historia, y `scripts/main.lua`
cuándo viene. Pon tu `models/visitor.glb` y tu `sounds/hum.wav` en lugar de estos, con los mismos nombres de clip.

Desde el directorio superior, valida, prueba y empaqueta con las órdenes anteriores: `try` la hace aparecer en un mundo
propio, sin ventana, e `inspect` dice lo que pesa frente a cada límite. Importa el paquete en Mods del Launcher, revisa
los permisos y autoriza el contenido exacto en el cliente y en el anfitrión. En el juego, un administrador puede
llamarla desde la página de Eventos del panel.

Utmark · CC0-1.0 · Original example code and generated media / Código y recursos originales.
