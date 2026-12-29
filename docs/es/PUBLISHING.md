# Publicar tu mod

[English](../en/PUBLISHING.md) · [Contribuir](../../CONTRIBUTING.md) · [Normas](POLICIES.md) · [Wiki](https://utmark-wiki.vercel.app/es/creadores/publicar/)

`GAME_FOLDER` y dónde está `utmark-mod` se explican en [Tu primera receta](README.md).

## 1. Hazlo

Solo con datos: `utmark-mod create my_mod --with recipe`. Con comportamiento: los [tutoriales de Lua](../../sdk/lua/tutorials/es/README.md). Elige un
identificador que nadie use en [`mods`](../../mods/README.md): después no se puede cambiar.

## 2. Prepara lo que se va a ver

En `mod.json`:

| Campo | Qué escribir |
|---|---|
| `name`, `description` | En `en` y `es`. La descripción dice qué cambia en el juego, en dos o tres frases |
| `features` | Líneas cortas, si hay más que contar |
| `category`, `tags` | Una categoría del [esquema](../../sdk/lua/schemas/mod.schema.json) y unas pocas palabras que alguien buscaría |
| `gameVersion` | Los juegos en los que funciona, como `>=0.2.0`. `utmark-mod inspect` dice el primero |
| `multiplayer` | `required` si cambia el mundo, `optional` solo si cambia el aspecto |
| `license` | Mira [licencias](POLICIES.md#licencias) |
| `icon`, `cover`, `gallery` | Rutas dentro de `media/` |
| `changes` | Desde la segunda versión: qué hay de nuevo, en `en` y `es` |

**Imágenes.** Hechas en el juego, con tu mod, sin retoques que prometan otra cosa. Un icono cuadrado, una portada de unos 1280 × 720 y de dos a seis
imágenes de unos 1600 píxeles de ancho, en `.jpg` o `.png`. Por debajo de 400 KB cada una si puedes; lo máximo son 8 MB y 4096 píxeles por lado.

**Modelos y sonidos.** Dentro de los [límites](../../sdk/lua/Limits.es.md). `python3 sdk/lua/media.py` los revisa.

**Textos.** Todo lo que se lee va en `i18n/en.json` e `i18n/es.json`, con las mismas claves. Si solo hablas uno de los
idiomas, dilo en el pull request y alguien te ayudará.

**Permisos.** En `lua.json`, solo los que tu script [usa](../../sdk/lua/Permissions.es.md). En el pull request, una línea sobre para qué necesita cada uno.

**Páginas.** `README.md` y `README.es.md`, `LICENSE.txt`, y `docs/CREDITS.md` con la procedencia de cada modelo, sonido e imagen.

## 3. Compruébalo en tu equipo

```sh
utmark-mod validate my_mod --game GAME_FOLDER
utmark-mod try my_mod --game GAME_FOLDER
utmark-mod package my_mod my_mod.utmod
utmark-mod inspect my_mod.utmod
```

Después instala el `.utmod` con el Launcher, en Mods, Instalación manual, en un perfil nuevo y un mundo nuevo. Si es para jugar en compañía, entra con otra
persona. Quítalo también del perfil y mira que el mundo sigue abriéndose.

## 4. Envíalo

1. Haz un fork de este repositorio y pon tu mod en `mods/my_mod`, sin empaquetar, tal como lo editas. Sin `.utmod`: se vuelve a hacer en la revisión.
2. No toques `catalog/`. Ahí solo escribe quien publica.
3. Abre un pull request y rellena su formulario. Antes de empezar puedes abrir una [propuesta](https://github.com/richardogcc/Utmark-Mods/issues/new/choose) para saber si
   encaja.

## 5. Revisión y publicación

Una persona recorre [esta lista](../REVIEWING.md) y contesta en el pull request. Cuando se acepta, se incorpora, y más tarde alguien del equipo lo empaqueta,
lo prueba, hace su publicación y firma el catálogo. El Launcher lo muestra entonces como revisado por la comunidad. Que se
acepte no promete una fecha.

## Versiones nuevas

Sube `version` en `pack.json`, cuenta qué hay de nuevo en `changes` y envía otro pull request. Mira [actualizaciones](POLICIES.md#actualizaciones).
