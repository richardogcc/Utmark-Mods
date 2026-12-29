# Odin Among the Mist

On some nights, and in thick fog, a tall old figure stands where nobody stood before. Two ravens circle it, one
black and glossy, one older and grey at the throat. It turns to watch you. After a while, or when you walk up to it,
there is only wet grass.

## What it does

- Looks every 20 seconds. At night, or in fog that hides the far trees, there is a small chance of a meeting, on
  open ground 30 to 60 metres from a player and in sight of them. In fog it stands nearer, so that it can be made out.
- The figure stays up to 38 seconds. It leaves sooner when somebody comes within 10 metres.
- **What you hear:** one sound as he arrives and another when he goes, a steady hum while he stays, and now and then
  his ravens. They come from where he stands and carry some 70 metres: turn towards them.
- **You let him look at you:** for one world day you find more on the ground and get your breath back sooner.
- **You walked up to him:** for one world day you keep what you carry if you die, and you get hungry sooner.
- Meeting him again soon tells you a line and gives nothing. By default a player can be given something every
  4 world days, and he shows himself no more than once every 3.
- The two gifts do not add up: the later one replaces the other. Each has a journal page.

## Playing with others

Everybody needs the mod, and each player decides whether to allow its script. All see the same figure at the same
place. Everyone who was near enough to see it gets their own gift with their own wait, kept in the world. Leaving
before the end gives nothing; the wait goes on if you leave afterwards.

## Settings

In the Launcher: Mods, Installed, this mod; they count from the next time the world is opened. The chance, how thick the fog must be, the nearest and farthest distance, the
days between gifts, and **Demonstration**, which makes him appear at the first chance, by day and in clear air.
Use it only in a world made for trying the mod. A host with the admin panel can also call him from the Events page.

## For mod makers

The figure, its ravens, the effects, the stories and the journal are data: `data/`. The script,
`scripts/main.lua`, only decides when to ask for a meeting and what each player is left with. There is no code for
this mod in the game. Who made the figure, the ravens and the sounds: [docs/CREDITS.md](docs/CREDITS.md).
