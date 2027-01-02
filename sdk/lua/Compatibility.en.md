# Compatibility

Generated from the engine's own tables. Do not edit by hand.

[SDK](README.md) · [Limits](Limits.en.md) · [Permissions](Permissions.en.md)

Write in `lua.json` the oldest API that has all you use. A pack runs on the game of its row and on every later one, with the functions of its own version.

| Lua API | First public game | What it added |
|---|---|---|
| 1.0.0-rc.11 | 0.2.0-alpha.66 | Local sky readings and observations |
| 1.0.0-rc.10 | 0.2.0-alpha.54 | Marine definitions, personal sightings and local water samples |
| 1.0.0-rc.9 | 0.2.0-alpha.49 | Natural regrowth notifications for a server mod’s own species |
| 1.0.0-rc.8 | 0.2.0-alpha.48 | Plant definitions, habitats, seasons, herbarium discoveries and gathering on request |
| 1.0.0-rc.7 | 0.2.0-alpha.40 | The interface, the gestures and the radial wheels of the player's own machine: what they are, what changes in them, and asking for a gesture or a wheel as the player does |
| 1.0.0-rc.6 | 0.2.0-alpha.31 | The content of the session: every kind, record and field, with filters, pages and what names what; and the numbers of the game a script may adjust while it is played |
| 1.0.0-rc.5 | 0.2.0-alpha.27 | Apparitions with their own figure, sound and story, the air round a place, and the mod's budget |
| 1.0.0-rc.4 | 0.2.0-alpha.26 | Hired workers and their rules |
| 1.0.0-rc.3 | 0.2.0-alpha.3 | Links between quests, discoveries, and placing or removing the mod's own pieces |
| 1.0.0-rc.2 | 0.2.0-alpha.3 | The journal, clothing, protection, offers in dialogue and tables |
| 1.0.0-rc.1 | 0.2.0-alpha.3 | The same functions, as the first candidate |
| 0.4.0 | 0.2.0-alpha.3 | Damage, healing, effort, wear and mending, decided by the world |
| 0.3.0 | 0.2.0-alpha.3 | Panels, dialogue, map marks, sounds and one worn or held model on the player's machine |
| 0.2.0 | 0.2.0-alpha.3 | Random draws, filters, players, recipes, farms, settlements, nearby animals and channels between mods |
| 0.1.0 | 0.2.0-alpha.3 | Events, timers, settings, private storage, notices, gifts, states and trade |

`gameVersion` in `mod.json` is a range of plain versions: it cannot name an Alpha. Write `>=0.2.0`. The exact game comes from the table, and `utmark-mod inspect` prints it.

## Platforms

| | Scripts | Figures, sounds and stories | Checked |
|---|---|---|---|
| macOS (Apple silicon) | yes | yes | run while it is developed |
| Windows 10 and 11 (x64) | yes | yes | built on a Mac; not yet run on a Windows computer by its developers |
| Dedicated server | server and shared | not loaded: it has no picture nor sound | run on macOS |
| Linux | no public build | no public build | no |
