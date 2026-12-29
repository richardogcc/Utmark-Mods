# Normas

[English](../en/POLICIES.md) · [Contribuir](../../CONTRIBUTING.md) · [Publicar tu mod](PUBLISHING.md) · [Seguridad](../../SECURITY.md)

## Contenido

Un mod del catálogo

- hace lo que dice su página, y sus imágenes lo muestran;
- funciona en el juego que indica, y al quitarlo los mundos siguen abriéndose, o avisa con claridad de que no será así;
- está en inglés y en castellano;
- lleva solo lo que usa: sin programas, bibliotecas, datos ocultos, archivos privados ni scripts hechos ilegibles;
- no pide más permisos de los que necesita;
- no se hace pasar por oficial, por otra autoría ni por una persona real;
- no contiene odio, acoso, contenido sexual, datos personales reales, publicidad ni pagos de ningún tipo.

El miedo, la sangre y la violencia que el juego ya tiene están bien. Si el tuyo va más allá, dilo en la descripción.

## Licencias

Todo lo que hay en el paquete tiene que ser tuyo o tener una licencia que permita redistribuirlo. `mod.json` nombra la licencia del mod, `LICENSE.txt` lleva su
texto y `docs/CREDITS.md` enumera cada parte hecha por otras personas: autoría, dirección, licencia y qué has cambiado.

- Buenas para arte y datos: CC0 1.0, CC BY 4.0. Para scripts: CC0 1.0, MIT, Apache 2.0.
- No se aceptan: licencias que impidan redistribuir o derivar, archivos sacados de otros juegos, marcas, música sin sus derechos ni nada de procedencia
  desconocida.
- Hecho con una herramienta generativa: di cuál, y que sus condiciones te permiten compartir el resultado.
- Los recursos de Utmark no tienen licencia CC0. Un mod puede referirse a ellos por su nombre; no puede llevar copias.

Conservas tus derechos. Al enviar un mod permites que este repositorio lo distribuya con la licencia que indica.

## Actualizaciones

- Una versión publicada no cambia nunca. Una corrección es otra versión, con un número mayor.
- Di qué cambia en los dos idiomas. Si pide un permiso nuevo, di para qué: cada persona tiene que volver a autorizarlo.
- Si cambia lo que guarda, conserva lo que tengan los mundos anteriores ([migración](../../sdk/lua/Migration.es.md)). Si no puede, dilo en `changes`.
- Cada versión nueva se revisa como la primera.
- Si el juego cambia y un mod deja de funcionar, se avisa a su autor o autora en una incidencia. Mientras tanto, el Launcher lo muestra como no compatible.

## Retirada

| | Cuándo | Qué ve quien juega |
|---|---|---|
| **Retirado** | Lo pide su autor o autora, nadie lo mantiene o hay algo mejor | Ya no se ofrece. Quien lo tiene lo conserva y puede seguir jugando |
| **Revocado** | Hace daño, o se publicó sin derecho a hacerlo | No se puede instalar. Quien lo tiene recibe un aviso con el motivo |

El motivo se escribe en el catálogo, en los dos idiomas. Los mundos guardados nunca se borran. Para pedir la retirada de tu mod, o de algo tuyo que
haya enviado otra persona, abre una incidencia.
