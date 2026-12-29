# When something goes wrong

[SDK](README.md) · [Guide](Guide.en.md) · [Limits](Limits.en.md) · [Permissions](Permissions.en.md)

Run these four first. They stop at different things:

| Command | What it finds |
|---|---|
| `utmark-mod validate FOLDER --game GAME_FOLDER` | files, fields, references, models, sounds and syntax, with what to write instead |
| `utmark-mod test FOLDER` | a script that breaks when it starts |
| `utmark-mod try FOLDER --game GAME_FOLDER` | a figure that finds no place, a story that is not told, a script that spends too much |
| `utmark-mod inspect FOLDER` | how near it is to each limit and the first game that runs it |

## What the tool says

| It says | Do |
|---|---|
| `note: utmark.X needs the permission "Y"` | Add it to `permissions` in `lua.json`. A note does not stop the package, but the call stops the script |
| `API 1.0.0-rc.4 … has no such permission` | Raise `api` to one that has it: [compatibility](Compatibility.en.md) |
| `this game has no such Lua API` | The game is older than your mod, or the version is misspelt |
| `it does not agree with "affects" in pack.json` | `server` and `shared` need `"simulation"` in `affects`; `client` must not have it |
| `')' expected … near 'local'` | The line is where Lua lost the thread; look just above it |
| `the pack holds no model 'models/…'` | The path in the record is from the mod's folder, in lower case, with `/` |
| `has no clip 'walk' (it has idle, appear)` | Use one of the names in brackets, or rename the action in Blender |
| `i18n key '…' has no English text` | Add it to `i18n/en.json`. English is the fallback of every language |
| `a mod cannot hold this file` | Only the kinds of file in the guide travel. Keep art sources outside the folder |
| `core/pack.json` not found, or many unknown ids | `--game` must be the folder that contains `content`, or `content` itself |

## In the game

**Nothing happens.** In this order: the mod is on in the profile you play; you allowed this exact file (each change needs a
new consent); the world was made with it, or it was added in *Mods of this world*; its page in the Launcher does not show
a last error.

**It worked and stopped.** One error stops a script until the next session, and the others go on. The Launcher shows the
error and what the game refused. The usual reasons are a value that was `nil` and was not looked at, a permission that is
missing and too much work in one callback.

**The figure never comes.** `apparition.rejected` gives the reason:

| Reason | Meaning |
|---|---|
| `unknown` | No such record in your pack |
| `player` | That player has just left |
| `cooldown` | `cooldown_hours` is not over; the wait is saved with the world |
| `limit` | Two of yours, or six in the world, are there already |
| `no_place` | Water, slope, buildings, trees or no line of sight: lower `clear_m` or widen the distances |
| `busy` | Too many requests close together: ask again later |

**It is seen but not heard, or the reverse.** Check `sound_range_m` and that the file is mono. Somebody who has not allowed
the script plays on, but neither sees nor hears its figures.

**A friend cannot join.** Everyone needs the same file with the same digest. The game names the mod that differs.

**The world refuses to open.** Put back the version of the mod that it was saved with. Its data waits in the world while
the mod is away. To give up a mod, use *Mods of this world*, which works on a copy.

**The Launcher says the mod needs a later game.** It uses functions that your game does not have. Update the game.

If the game will not start with a mod, `--no-lua` keeps the packs and stops their scripts, and `--no-mods` starts without
any. When you ask for help, give the output of `validate` and `inspect` and the error on the mod's page. Do not send your
saves or settings folder.
