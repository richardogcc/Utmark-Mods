# Mods

Each folder is a whole mod, as its author edits it. · Cada carpeta es un mod completo, tal como lo edita su autor.

| | Version | Needs · Necesita | |
|---|---|---|---|
| [Odin Among the Mist](odin_mist/README.md) · [Odín entre la niebla](odin_mist/README.es.md) | 1.0.0 | 0.2.0-alpha.27 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/odin_mist-v1.0.0) |
| [The Quiet Ring](elf_ring/README.md) · [El corro callado](elf_ring/README.es.md) | 1.0.0 | 0.2.0-alpha.27 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/elf_ring-v1.0.0) |

To try a change · Para probar un cambio:

```sh
cd mods
utmark-mod validate odin_mist --game GAME_FOLDER
utmark-mod try odin_mist --game GAME_FOLDER --time 23:30
utmark-mod package odin_mist my_odin.utmod
```

`GAME_FOLDER` is explained in [Your first recipe](../docs/en/README.md). Change the id in `pack.json`, the data, the texts and
`scripts/main.lua` before sharing your own version. · `GAME_FOLDER` se explica en
[Tu primera receta](../docs/es/README.md). Cambia el identificador en `pack.json`, en los datos, en los textos y en
`scripts/main.lua` antes de compartir tu propia versión.
