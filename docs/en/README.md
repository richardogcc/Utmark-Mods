# Your first recipe

More, with every field and id: [your first hour](https://utmark-wiki.vercel.app/en/creators/getting-started/), [items](https://utmark-wiki.vercel.app/en/creators/reference/items/), [recipes](https://utmark-wiki.vercel.app/en/creators/reference/recipes/) · [checker](https://utmark-wiki.vercel.app/en/creators/tools/).

Install [Utmark 0.2.0-alpha.27](https://github.com/richardogcc/Utmark/releases/tag/game-v0.2.0-alpha.27) with [Launcher 1.6.0](https://github.com/richardogcc/Utmark/releases/tag/launcher-v1.6.0) and choose Alpha for the game.
On Windows use utmark-mod.exe beside the game. On macOS use Utmark.app/Contents/MacOS/utmark-mod.
Put that folder on PATH or give its full path. GAME_FOLDER is the directory containing content, inside
Utmark.app/Contents/Resources on macOS. Run these commands in a new directory. Edit the two names, author, summary and licence in mod.json before packaging. Use your own identifier and increment the version after each published change.

```sh
utmark-mod create my_cord --with recipe
utmark-mod validate my_cord --game GAME_FOLDER
utmark-mod package my_cord my_cord.utmod
utmark-mod inspect my_cord.utmod
```

In Launcher open Mods → Install by hand and choose the file. Review the origin, version and dependencies. Install, enable it in a new profile and make that profile active. Create a test world and check the crafting list for the bark recipe. Keep the packs of existing saves. For a local example you can also select the folder containing pack.json directly.

## Pack rules

pack.json names a unique lowercase ID, semantic version, api 1, affects and dependencies. Use simulation for gameplay, generation for terrain and presentation for text. Dependencies map IDs to version ranges such as ^0.1.0. Cycles, missing requirements and conflicts prevent use. Put records under data/ with IDs of the form my_cord:thing and matching text in i18n/en.json and i18n/es.json. See the examples. Run utmark-mod fields or utmark-mod schema DIR for field details.

Use mod.json format 1 for names, description, author, licence, category (e.g. survival, building, farming or items), gameVersion range and changes. Leave permissions empty. For behaviours in Lua follow the [tutorials](../../sdk/lua/tutorials/en/README.md): their permissions go in lua.json. Native plugins are unsupported. Do not include executables, links or private files. Limits are 4096 files, 256 MiB packaged, 512 MiB extracted.

## Co-op and review

Use multiplayer required for gameplay. All players need the same versions and files for shared content. An independent presentation pack can be optional. Share a profile by exporting .utprofile and importing it in Mods. The file lists references: the Launcher offers to download from the catalogue what is missing. Packages that are not in it have to be passed on by hand.

Submit a pull request with source data, licence, rights to redistribute, dependencies, game version, test steps and a changelog. Review covers paths, file types, manifests, compatibility and provenance. Acceptance does not guarantee publication. Published versions are immutable. Catalogue signing and publication are manual. Report problems in Issues with versions and steps. Remove paths, credentials, saves and personal details.
