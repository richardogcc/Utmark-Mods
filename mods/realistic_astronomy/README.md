# Realistic Astronomy

On a clear night look north, about two thirds of the way up from the horizon.
Find the two stars on the outer edge of the Plough and follow them to Polaris.
Across the pole, look for the crooked W of Cassiopeia. In **Settings → Interface
→ Constellations**, switch on names, lines or notes. The guides are optional
and start hidden. The editor has its own guide for trying different dates.

Use game Alpha 63 or later. Enable this local visual mod in the Launcher profile.
Friends can choose other skies. There are no scripts, permissions or world
changes. To choose this sky over another, use
`--sky-theme realistic_astronomy:northern_sky`. Disable the mod or start with
`--safe-sky` to return to the original.

The Sun and Moon subtend roughly half a degree without extra growth at the horizon.
Moon phases and illumination still follow the game's short year and lunar cycle.
Nineteen stars have measured positions. The rest of the star field, the Milky Way
and the northern lights are procedural. The brightness range is compressed so the
fainter stars are still visible. No precession, proper motion or distance changes
are modelled. This is a northern sky for Utmark, unsuitable for real navigation.
See [sources](docs/CREDITS.md).

Enable this theme as the base in the sky editor. The observing guide can
draw three figures with one active note at a time. At most 19 named stars
add 38 triangles in one batch. The band is procedural and the aurora
uses the existing panorama. No extra textures. Timings depend on hardware.

## Compare in game

Gallery images two and three show the same ocean view on day 5
at 18:00, first with the ordinary sky and then with this theme.
On an M4 Mac running Alpha 65 at 1280×720, GPU passes averaged
4.03 and 3.25 ms per frame respectively.
One run per sky with 305 measured frames each.
Scene and hardware matter. Variation between runs prevents inferring
a speedup. To compare on your machine, switch the theme off and on
with the camera in the same position.
