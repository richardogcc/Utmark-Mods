# 10. Package and share

Say what it is and where each part comes from. `README.md`, `LICENSE.txt` and `docs/` travel inside the package:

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

`inspect` says the first public game that runs it, its permissions, its weight and its digest. The last line tries the very
file you will share.

To play it: Launcher, Mods, open the file, read what it asks for and allow it. Enable it in a profile and make a new world
for trying. The [guide](../../Guide.en.md) has the way without the Launcher and for a dedicated host.

To share it, give people the `.utmod` and its digest. For a new version:

1. Raise `version` in `pack.json`, and add a line to `changes` in `mod.json`.
2. If what you store changes shape, raise `revision` in `lua.json` and answer `storage.migrate`
   ([migration](../../Migration.en.md)).
3. Run `utmark-mod compare OLD NEW`: it tells what changes in content and permissions.
4. Never replace a file you have shared. Each player allows the new one again, because its digest is another.

[Contents](README.md) · [← 9. With other people](09-cooperative.md) · [11. A whole encounter →](11-a-whole-encounter.md)
