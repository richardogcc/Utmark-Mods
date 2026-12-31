# Northern Wildflowers

[Español](README.es.md) · [Credits](docs/CREDITS.md)

![Rose spires on a grassy slope](media/cover.jpg)

## In the field

Install Northern Wildflowers in the Launcher's Mods section. Enable it for the world before
starting. In co-op the host and everyone joining need the same package. It runs without scripts.
Try it in a new world first. Keep the same version installed for a world that uses it. To play
without the plants, start a separate world with the mod off. To return, reinstall and enable
the original package. Keep a backup before changing the content of any existing world.

Look along the edges of clearings, on the shore and at the foot of birches. Gather by hand.
The first harvest opens the plant's entry in your herbarium. Seasons here are world seasons.

| Plant | Where to look | When to gather | Yield |
|---|---|---|---|
| Dusk bell | Open grassland | Summer and autumn | Blue flowers |
| Sunwheel | Grassy slopes | Summer | Meadow flowers |
| Sea blush | Low coastal turf | Spring and summer | Meadow flowers |
| Rose spire | Damp clearings | Summer | Meadow flowers |
| Snow star | Mountain stones | Spring and summer | Meadow flowers |
| Rain currant | Damp woodland edges | Summer | Red currants |
| Ink briar | Clearings | Autumn | Blackberries |
| Bog ember | Wet ground | Summer | Cloudberries |
| Birch cup | Under birches | Summer and autumn | Mushroom |
| Bronze rush | Wet banks | Summer and autumn | Fibre |

Tie a blue and gold bouquet in your bag with **one blue flower, two meadow flowers and one
fibre**. These are ordinary ingredients, so you can also use flowers from other plants.
The result is a wild bouquet. Leave the patch alone for a few days and return in season.

## For creators

Each species file in `data/` groups a look, a species and a journal achievement. Follow
`rose_spire.json` for a flower crop. It inherits the fireweed spike and removes the cotton
fruit so the flower is visible when ready to pick. Use `rain_currant.json` for a fruiting
shrub. Its harvest calendar governs when the berries show. The English and Spanish keys
are in `i18n/`. The recipe in `blue_and_gold.json` uses items from the game.

Run these from this folder with the game's tool. Replace GAME_FOLDER with the game directory.
Use a new pack ID and your own namespace before distributing a variant.

```sh
utmark-mod validate . --game GAME_FOLDER
utmark-mod package . ../northern_wildflowers.utmod
```
