# Nine Realms

On day 20 at 00:30, face west. Above the sea, the amber moon Skadi
and the blue winter moon Máni flank the rings of Asgard. At 03:00 turn
west-northwest to see their reflections. Try a clear night. The two
moons have different periods so they will not line up every winter.

Use **Settings → Interface → Sky and atmosphere** to study the sky.
Choose **Track body** to centre the view. Change the hour if your target
is below the horizon. Under Constellations, look for Gjallarhorn, the
horn of Heimdall. Watch the northern lights change colour in autumn.
A violet comet passes every 72 days starting around day 45. A rare
lunar eclipse peaks at 22:00 on day 34.

For a larger violet Moon, copy the line below, choose **Paste** in the
sky editor, then save the new Bifröst profile. Return to Automatic for
the original composition.

```json
{"utmark_sky_profile":1,"profile":{"name":"Bifröst","theme":"nine_realms:bridge","changes":{"moon":{"size_multiplier":7,"tint_r":0.93,"tint_g":0.68,"tint_b":1},"sun":{"size_multiplier":2.5,"tint_b":0.72}}}}
```

Install and enable in the Launcher. Requires Alpha 65 or later.
Select `--sky-theme nine_realms:bridge` with the automatic profile
or use `--safe-sky` to skip local sky themes. Other players can keep
their own sky. No script, world events, server permissions or saved
world changes. Three decorative bodies, one figure and no image maps.
The extra reflection and figure draws cost more on some GPUs.

## Compare in game

Gallery images two and three show the same ocean view on day 20
at 00:30, first with the ordinary sky and then with this theme.
On an M4 Mac running Alpha 65 at 1280×720, GPU passes averaged
3.42 and 3.22 ms per frame respectively.
One run per sky with 305 measured frames each.
Scene and hardware matter. Variation between runs prevents inferring
a speedup. To compare on your machine, switch the theme off and on
with the camera in the same position.

[Credits](docs/CREDITS.md) · [Español](README.es.md)
