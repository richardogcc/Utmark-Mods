# Mods

Each folder is a whole mod, as its author edits it. · Cada carpeta es un mod completo, tal como lo edita su autor.

| | Version | Needs · Necesita | |
|---|---|---|---|
| [Odin Among the Mist](odin_mist/README.md) · [Odín entre la niebla](odin_mist/README.es.md) | 1.0.1 | 0.2.0-alpha.27 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/odin_mist-v1.0.1) |
| [The Quiet Ring](elf_ring/README.md) · [El corro callado](elf_ring/README.es.md) | 1.0.0 | 0.2.0-alpha.27 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/elf_ring-v1.0.0) |
| [Runic Interface](runic_interface/README.md) · [Interfaz rúnica](runic_interface/README.es.md) | 1.1.0 | 0.2.0-alpha.34 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/runic_interface-v1.1.0) |
| [Minimal](minimal_ui/README.md) · [Minimalista](minimal_ui/README.es.md) | 1.1.0 | 0.2.0-alpha.34 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/minimal_ui-v1.1.0) |
| [Immersive](immersive_ui/README.md) · [Inmersiva](immersive_ui/README.es.md) | 1.1.0 | 0.2.0-alpha.34 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/immersive_ui-v1.1.0) |
| [Compact](compact_ui/README.md) · [Compacta](compact_ui/README.es.md) | 1.1.0 | 0.2.0-alpha.34 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/compact_ui-v1.1.0) |
| [Clear Sight](clear_ui/README.md) · [Vista clara](clear_ui/README.es.md) | 1.1.0 | 0.2.0-alpha.34 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/clear_ui-v1.1.0) |
| [Nordic Calendar](nordic_calendar/README.md) · [Calendario nórdico](nordic_calendar/README.es.md) | 1.0.0 | 0.2.0-alpha.34 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/nordic_calendar-v1.0.0) |
| [Northern Wildflowers](northern_wildflowers/README.md) · [Flores silvestres del norte](northern_wildflowers/README.es.md) | 1.0.0 | 0.2.0-alpha.45 (herbarium · herbario 0.2.0-alpha.47) | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/northern_wildflowers-v1.0.0) |
| [Northern Seas](northern_seas/README.md) · [Mares del norte](northern_seas/README.es.md) | 1.0.0 | 0.2.0-alpha.54 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/northern_seas-v1.0.0) |
| [The White Whale](white_whale/README.md) · [La ballena blanca](white_whale/README.es.md) | 1.0.0 | 0.2.0-alpha.54 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/white_whale-v1.0.0) |
| [Jörmungandr](jormungandr/README.md) · [Jörmungandr](jormungandr/README.es.md) | 1.0.0 | 0.2.0-alpha.54 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/jormungandr-v1.0.0) |
| [The Kraken](kraken/README.md) · [El Kraken](kraken/README.es.md) | 1.0.0 | 0.2.0-alpha.54 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/kraken-v1.0.0) |
| [Mythic Skies](mythic_skies/README.md) · [Cielos míticos](mythic_skies/README.es.md) | 1.1.0 | 0.2.0-alpha.63 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/mythic_skies-v1.1.0) |
| [Realistic Astronomy](realistic_astronomy/README.md) · [Astronomía realista](realistic_astronomy/README.es.md) | 1.0.1 | 0.2.0-alpha.63 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/realistic_astronomy-v1.0.1) |
| [Ragnarök](ragnarok/README.md) · [Ragnarök (ES)](ragnarok/README.es.md) | 1.0.1 | 0.2.0-alpha.64 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/ragnarok-v1.0.1) |
| [Nine Realms](nine_realms/README.md) · [Nueve Reinos](nine_realms/README.es.md) | 1.0.1 | 0.2.0-alpha.65 | [Download · Descargar](https://github.com/richardogcc/Utmark-Mods/releases/tag/nine_realms-v1.0.1) |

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
