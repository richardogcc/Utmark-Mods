# Utmark Wiki

The developer portal and modding encyclopedia of Utmark: https://utmark-wiki.vercel.app. In English and Spanish.

It is a site of finished files. There is no server, no database, no accounts and no measuring of visits. Everything it needs
is in this folder: it builds without the source of the game, and it works with GitHub down.

El portal para desarrolladores y la enciclopedia de modding de Utmark, en inglés y en castellano. Es un sitio de archivos
terminados y se construye solo con esta carpeta.

## Run it

Node 22.12 or later.

```
npm ci
npm run dev        # to write: http://localhost:4321
npm run build      # the finished site, in dist
npm run preview    # serves dist with the headers of the real host
npm run verify     # everything that must be right before sending it
```

`npm run dev` has no text search: its index is made by `npm run build`. `WIKI_ONLY=x npm run dev` leaves the pages of the
records out, for speed.

`npm run check` tries the examples with the real tool when it knows where it is:
`UTMARK_MOD=/path/to/utmark-mod npm run check`. It comes with the game. Without it, that part is skipped and says so.

## What is where

| Folder | What |
|---|---|
| `src/content/en`, `src/content/es` | The written pages, one file per page, with the same path in both |
| `src/data/generated` | What the game says of itself: kinds, fields, records, functions, events. **Never edit it by hand** |
| `src/data/editorial` | What a person has written about that data: explanations, names, groups, other words for the search |
| `src/data/snapshots` | Earlier versions, for the page that compares them |
| `src/lib` | How everything is related. No page works anything out by itself |
| `src/lib/check` | The checker of mods of the browser |
| `src/components`, `src/layouts`, `src/styles` | The look. Colours and sizes only in `src/styles/tokens.css` |
| `src/scripts` | What runs in the browser: search, tools, theme |
| `src/pages` | Addresses, including `/reference/*.json`, `/llms*.txt` and `/downloads/*.zip` |
| `examples` | Whole mods that the pages quote and that can be downloaded |
| `scripts` | Checks, the work after the build, and sending |
| `tests` | Tests, with Node alone |

## Add or change a page

1. Write `src/content/en/<shelf>/<name>.mdx` and `src/content/es/<shelf>/<name>.mdx`. The shelves are `mechanics`,
   `tutorials`, `mods` and `pages`; the last holds the guides, and `section` in their header says where they go in the menu.
   Look at a neighbour for the header.
2. Never type a number, a name or an id that the data has. The components bring them: `<N>` a count, `<V>` a value, `<R>` a
   record, `<F>` a function, `<E>` an event, `<P>` a permission, `<File>` a file of an example. They are in
   `src/components/text`.
3. Code that a reader may copy goes in `examples`, whole, and the page quotes it. A piece that is wrong on purpose is marked
   `bad`, and one that is only part of a file, `part`.
4. `npm run verify`. It fails if a page is missing in one language, if both do not have the same parts, if an example is
   not valid or if a link leads nowhere.
5. Look at it: wide, on a phone and in both themes.

Do not write what you have not seen in the data or in the game. If something is not known, say that it is not known.

## When the game changes

The maintainers export the public data from the game into `src/data/generated` and `public/media`. If you see something wrong
there, open an issue: a change by hand would be lost. After an export:

1. `npm run check` names every new record, field, function or event that nobody has explained yet.
2. Explain it in `src/data/editorial`, in both languages, and add what is new to `news.json`.
3. Review the pages that quote it, and `npm run verify`.

## Send it

**WIKI-DEPLOY-CONSOLIDATION-001**. Publishing is on hold until the full development queue is complete.
Keep both guides current in Git. Use `npm run verify` and `npm run preview` locally.
No remote previews, hooks, redeploys or production uploads during the hold.
Automatic deployments stay disabled in `vercel.json`. The host has no repository access.

At the end of the queue, reconcile the final versions, check both languages, assets and links,
build locally and review the main pages. A maintainer can then remove the temporary guard and
send the verified revision to production once. Check the public pages. If blocked by quota,
record the prepared revision and error without retrying repeatedly.

The free plan takes 100 MB in one go. The site is sent as one compressed archive, and the build says how much it is and stops
if it comes near.

## Licence

The examples are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The names, texts and pictures of the game belong
to Utmark. In full: [PROVENANCE.md](PROVENANCE.md).

## Botanical plots

In the record editor start from `core:chanterelle`. Below the colony budget,
change tree cover or remove the hosts. Enlarge a 16 m cell to inspect the group.
Plot controls stay in the browser and never enter the exported record.

The 64 m example uses repeatable sample positions on suitable ground. It
shares the inspector's scaled rate and 96-place ceiling per cell. It uses
a 150-thousandth fade beyond the canopy band and clips the outer plants
to their home cell. Each cell has at most one illustrative host. Its rim
is schematic, including for driftwood. Slots are assumed free. Collision,
patch noise, other species, soil and terrain may reduce the real count.
Use `utmark-mod flora sample` and inspect the actual world to check placement.
Run `node --no-warnings --test tests/colony-plot.test.ts` for the plot rules.

## Plant comparison in 3D

Use **Compare plant models in 3D** in the record editor with up to three local GLBs from `utmark-mod flora preview` (8 MiB each). The loader reads the SDK's static Y-up LOD layout with linear vertex colours and an optional embedded square PNG. It does not resolve external resources. Choose a shared LOD to compare visible triangles and height in centimetres. The split view shares an orthographic scale and ground origin, while a single selection uses the full width. Lighting is approximate. Generate fresh previews to see changes. Model approval, collision, wind and performance still need game checks. No assets are shipped by this viewer. Run `node --test tests/plant-preview.test.ts tests/swimmers.test.ts` to check the file reader and marine reference.

## Local plant and marine files

Use the record editor to open a UTF-8 data JSON of up to 64 KiB from a mod. The shared reader accepts comments and rejects repeated keys. Edit plant looks, flora, marine bodies, habitats and species. The form resolves one level of inheritance from the published core reference and writes only the mod fields. It compares minimum depth with the vertical reach of linked bodies present in the file. The file checker can also check complete records in separate files. Identifiers remain fixed. Export writes the full data file, including other recognised record groups such as journal achievements, without regenerating the manifest or translations. Formatting and comments are lost. Those other groups and cross-file dependencies require the pack checker and native `utmark-mod validate`. The browser never uploads the file. Close the file to recover the previous draft.

## Seasonal plant palette

The plant guide and record editor share `seasonalLook`. The editor can show the base colours of an unpicked decorative plant, without the species or a game world. A species with a standing crop can override ripe fruit timing in the guide. The web checker validates colours, part counts and calendar references. A derived record still needs the SDK to resolve its inherited fields. An omitted calendar takes its default and an explicit `[]` clears the list. Keep custom season ids when toggling the four core seasons. Run `node --test tests/plant-look.test.ts` for these rules.

## Animated marine reference

Choose a marine record in the editor and expand **3D swimming and skeletons**.
The previews in `src/swimmers` are CC0 derivatives of the mod assets
[Northern Seas](../mods/northern_seas/docs/CREDITS.md) and
[The White Whale](../mods/white_whale/README.md). Only these four source
GLBs are used. The dolphin has two separate fin profiles. No Core model is
copied. Each selection requests one file under 1 MB when opened. WebGL 2
displays the authored LOD1 geometry and base pigment in simple lighting.
The bone overlay connects joint origins. The normal texture, weather,
individual variation and water interaction stay in the game.

Regenerate from the root of Utmark-Mods using Blender 5.2.3 if those GLBs
change. The site builds from the checked-in files without Blender.

```sh
blender -b -t 1 --factory-startup --python-exit-code 1 --python wiki/scripts/swimmers.py
cd wiki
node --test tests/swimmers.test.ts
```

The internal UTS1 samples are little endian. After the four magic bytes
come seven uint16 values for vertex and index counts, joint and frame
counts and durations in milliseconds for swim, glide and sprint. The
uint16 indices precede signed UV pairs scaled by 8192. Each frame has one
signed normalized short triplet for position and another for normal per
vertex, then two such vertices per joint for the parent link. Coordinates
use the largest mesh dimension as one unit. The original JPEG completes
the file. The browser interpolates between 16 poses per cycle and wraps
to the first sample. The viewer accepts only the files bundled at build time.

## Player gestures in 3D

In the creator guide, expand **Explore gestures and bones in 3D** under
**Interface → Skeleton and animations**. The browser requests the local
`src/gestures.bin` only when opened. Choose bow, cheer or jig. Turn the
figure, pause or scrub the cycle and toggle the parent links. Closing the
panel cancels playback and releases its buffers. This is a reduced WebGL 2
study of a single outfit. Check blending, custom gestures, clothing and
ground contact in Utmark.

The sample is CC0 1.0. It uses Utmark's CC0 player rig and clothes derived
from Quaternius [Universal Base Characters](https://quaternius.itch.io/universal-base-characters)
and original Utmark garments, plus [Viking Gestures 1.1.0](../mods/viking_gestures/docs/CREDITS.md).
The script checks both input hashes and joint hierarchies. It keeps the 65
joints, reduces the selected parts in bind pose and supplies its own colour
swatches. The 5,053 triangles are sampled in the marine UTS1 layout above,
centred at one metre high with 2.2 metres per unit and the three gesture
durations in place of the swim timings. No game textures or uploaded files
are needed.

Rebuild only if updating the samples. Blender 5.2.3 and the matching avatar
export (SHA-256 `6ec43fea1dca51f068b4c279c11e8e7aa884a8ccad9f3789d9a29a0e766c396e`,
with the trouser fit after Alpha 69) are required for regeneration.
From the root of Utmark-Mods, with `CONTENT` pointing to the matching
game content directory, run

```sh
blender -b --factory-startup -t 1 --python-exit-code 1 --python wiki/scripts/player_poses.py -- "$CONTENT/core/models/avatar/avatar.glb"
cd wiki
node --test tests/swimmers.test.ts
```
