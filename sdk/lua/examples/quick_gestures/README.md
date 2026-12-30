# Quick gestures · Gestos rápidos

The script makes a wheel of its own, `quick_gestures:quick`, with three gestures of the game, and a card on the right that
follows what you do: the gesture your character makes, your last pick on that wheel, the theme in use and how many wheels
you have. The script opens the wheel once, three seconds into the world: pick a gesture and watch the card. A key you give the
wheel in your own wheels is honoured while the mod is on.
Open the inventory while the gesture lasts and the script ends it. It needs API 1.0.0-rc.7 and the permissions `ui.read`,
`ui.radial`, `gestures.read` and `gestures.play`.

Run `utmark-mod validate quick_gestures --game GAME_FOLDER` from the parent folder and
`utmark-mod package quick_gestures quick_gestures.utmod`. Import in Launcher → Mods, inspect the
permissions and allow these exact bytes. Enable in a temporary profile and start a fresh
world. For shared packs approve on the client and host separately.

El script crea una rueda propia, `quick_gestures:quick`, con tres gestos del juego, y una tarjeta a la derecha que sigue lo
que haces: el gesto de tu personaje, tu última elección en esa rueda, el tema en uso y cuántas ruedas tienes. El script abre la
rueda una vez, a los tres segundos de empezar: elige un gesto y mira la tarjeta. La tecla que le des a la rueda entre
las tuyas se respeta mientras el mod esté activo. Abre el
inventario mientras dura el gesto y el script lo termina. Necesita la API 1.0.0-rc.7 y los permisos `ui.read`,
`ui.radial`, `gestures.read` y `gestures.play`.

Desde el directorio superior, valida y empaqueta con las dos órdenes anteriores.
Importa el paquete en Mods del Launcher. Revisa los permisos y autoriza el contenido
exacto. Activa un perfil temporal y abre un mundo nuevo. Para un paquete compartido
autoriza por separado al cliente y al anfitrión.

Utmark · CC0-1.0 · Original example code and any bundled media / Código y recursos originales.
