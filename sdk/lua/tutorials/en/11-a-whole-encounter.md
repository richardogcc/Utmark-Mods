# 11. A whole encounter

*Odin Among the Mist* is this same mod grown up. It has a figure with an armature and three clips, two ravens, four sounds,
two ways of meeting it with a different gift each, stories, journal pages, settings and a demonstration mode. There is no
code for it in the game: everything is in its folder, `mods/odin_mist` in
[Utmark-Mods](https://github.com/richardogcc/Utmark-Mods). *The Quiet Ring*, `mods/elf_ring`, uses the same pieces for
something else: it rewards whoever keeps still.

What to look at in Odin, in the order of these pages:

| Page | There |
|---|---|
| 5 | `fits`: night, or fog in which the far trees are lost |
| 6 | `data/apparitions.json`: a slope limit, open ground, a turning speed, two companions that orbit and call |
| 7 | `look`: it never asks for a place farther off than the fog lets a shape be seen |
| 8 | `leave`: one note holds the wait, the count and the last gift, written in one go with `storage.patch` |
| 9 | `apparition.expired`: whoever dared gets the wager, the others his counsel, and who walked away gets nothing |
| 10 | `docs/CREDITS.md`: the source and licence of each model and sound |

Make it yours:

1. Copy the folder with another name, and change that id in `pack.json`, the data, the texts and `scripts/main.lua`.
2. Change `max_seconds` or a story, and run `validate` and `try`.
3. Replace `models/odin.glb` with your figure. Keep the clip names or change them in the record. `inspect` tells whether it
   fits.
4. Turn on *Demonstration* in the settings, in a world made for trying: the figure then comes at the first chance, by day.

Before you share it, try what goes wrong as well: walk away half-way, save and load while it stands there, have a friend
join late. The wait must hold, and nobody may be given anything twice. A world played with a mod like this one can do
without it: Games, *Mods of this world*, makes the change on a copy.

[Contents](README.md) · [← 10. Package and share](10-package-and-share.md)
