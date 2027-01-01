# The White Whale

[Español](README.es.md) · [CC0 1.0](LICENSE.txt)

A shared pack for Alpha 54 or later. Try it in a fresh world. All players
and the host need the same package. Keep it with the world and back up your
saves before changing installed mods.

Look for two charcoal crescents on an ivory back. Sometimes, in the quiet
after summer rain, the whole whale lifts out of the water. Give her room.
Watch from the deck, read your journal on another day and ask a working
fisher about the sighting after taking the coastal watch.

This is the game's solitary humpback. Most worlds never have one. The pack
changes neither her range nor her chances of being there. Approving models
locally reveals three healed rakes below the left shoulder and a broken
grey band on the opposite ridge. Without approval the original body
remains visible and recognisable. No quest marker, kill or loot.

## Credits

The pack's story, data and new coat are original Utmark work released
under CC0 1.0. The optional model uses the original Utmark humpback
loft, generated pigment and normals, nine joints and three swimming
cycles. No third-party model or texture. The game's illustrations,
sounds and fallback model retain their original licences.

Reproduce from the Utmark development tree with Blender 5.2.3.
Use a fresh output directory and copy `humpback_white.glb` to
`models/marine_crescents.glb` in this pack.

```sh
blender -b --factory-startup --disable-autoexec -t 1 --python-exit-code 1 \
  --python tools/fauna/build_orca.py -- --mod-dir .local/white-coat --crescents core:humpback.white
utmark-mod marine validate-model core:humpback.white .local/white-coat/humpback_white.glb --game content
```

## Install and keep a world playable

Import the .utmod in the Launcher, select it for a new world and review
local permissions. You can decline the extra media. Keep the same pack
version on every peer. To try the game without it, start a separate
world. Before uninstalling, archive the package beside backups of all
worlds using it. Reinstall that exact package before reopening them.

Allow space for the models and their textures at both detail levels.
The host uses the usual nearby marine patrol budget. The catalogue
images show actual gameplay. The CC0 icon source is in
`art/sea_marks.cjs` in Utmark-Mods.
