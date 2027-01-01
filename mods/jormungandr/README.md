# Jörmungandr

[Castellano](README.es.md) · Shared world mod for Utmark Alpha 54 or later.

On a foggy night, sail into deep water. Watch the water beside the keel,
then follow the line of scales beyond the first arch. Keep the disturbance
in view and stay until it subsides. Those who saw it can tell the tale
in their journal. The creature never attacks or damages a boat.

## When it can happen

The host checks one player every 60 seconds. They must be aboard at
sea with at least 15 m of depth. Visibility must be between 100 and 1,100 m,
with fog over the deck at night. The chance per eligible check is 2 in 1,000.
A successful encounter starts a 21-world-day wait. The wait persists,
the figure vanishes when the session ends. In a disposable world only,
enable **Test voyage** before opening it to skip weather and chance.
It checks every five seconds and keeps the depth, crew and cooldown rules.

## Install, consent and removal

Import the .utmod in the Launcher and select it for a fresh world.
The host and all crew need the same package. Review the exact version
on each computer. The server script uses players and terrain to check
the deck, weather for local conditions, apparitions for the scene and
ui for the story. Approve its media locally to see and hear it.
No external tools are needed to play.

Back up your world and the exact package before removal. Close the game,
then uninstall through the Launcher. Keep the package for every world
that depends on it. Reinstall that version before opening those worlds.

## Art and budget

Original Utmark work, [CC0 1.0](LICENSE.txt), including the scaled reaches,
procedural hide, animated rig, water sounds, script and catalogue mark.
No borrowed audio or models. One draw at either distance. The near mesh has
11,652 triangles and the far mesh 4,692. Both share 58 joints,
one 512² colour texture, one mono voice and one 26-second clip.
The game's sea and foam are rendered locally. No new combat entities.
