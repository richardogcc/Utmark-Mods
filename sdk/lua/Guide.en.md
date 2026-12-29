# First steps

The tool, utmark-mod, comes with the game. In the Launcher choose *Tools*, *Open a folder*, *Game*. On Windows it is
`utmark-mod.exe` there; on a Mac it is inside the application, in `Utmark.app/Contents/MacOS/utmark-mod`. Run it with its
whole path, or add that folder to your PATH. With the game installed by the Launcher, `--game` can be left out.
Open this SDK folder in an editor with Lua Language Server. The workspace points to types/utmark.lua.
That file is editor metadata only. Keep it outside every package. No compiler or engine source is needed.

```sh
utmark-mod create my_greeting --with lua
utmark-mod validate my_greeting --game GAME_FOLDER
utmark-mod test my_greeting
utmark-mod package my_greeting my_greeting.utmod
utmark-mod inspect my_greeting.utmod
```

Edit scripts/main.lua. The template greets you once the local game has a player.
Pass --beside FOLDER once for each dependency. The game folder contains core/pack.json or the content folder.
In Launcher choose Mods → Install by hand and open the file. Check the source, requested permissions
and author. Open its detail page and approve the script only after review. Enable the package in a profile,
select it and create a disposable world. Existing worlds retain their recorded pack selections.
Share the .utmod and hash with friends. A .utprofile shares references and never grants execution.
Changes to any file require fresh consent. Settings and resets apply on the next session.

[SDK](README.md) · [Advanced](Advanced.en.md) · [Distribution](Distribution.md)

## Design

- Keep pack.json for id, version, affects, dependencies, conflicts, overrides and ordering. Use a lowercase
  id with digits and underscores. Prefix records with that id. Use data/*.json for items, tools, food,
  effects, ingredients and recipes. Run utmark-mod fields or schema DIR for the supported definitions.
  A redefinition requires an explicit override and compatible ordering. Prefer your own ids.
- Use mod.json for translated name, summary, description, author, licence, multiplayer and gameVersion
  such as >=0.2.0 <0.3.0. Use i18n/en.json and i18n/es.json for record texts.
- lua.json specifies api 1.0.0-rc.5, scope, revision (1…65535), permissions, optional settings and 1…8 ordered
  entries under scripts/. Each *.lua file uses an id-like basename, UTF-8 source up to 32768 bytes,
  no bytecode. All entries share one private environment. Register callbacks at file scope.
- client is presentation only, with optional multiplayer installation. server runs on the authoritative
  machine, including solo. shared creates independent server and client instances. Both server and
  shared use simulation packs required on every peer. A matching installation does not approve execution.
  See [typed channels](Advanced.en.md). No arbitrary network traffic, remote code, raw devices, arbitrary entity creation, OS or standard libraries.
  Use Lua syntax, local functions, arithmetic, concatenation and [the public API](API.en.md).
- Pack load order comes first. Within a mod, higher priorities run first, then registration order.
  A failed handler disables that instance. Host actions already accepted remain. Check boolean results.
  No general veto over native actions. Do not grant items from inventory.changed.
- Ticks are simulation steps at 30 Hz. The client follows observed snapshots. Timers do not survive a
  session. Prefer change events to polling. A VM has 1 MiB, 32 subscriptions, 16 timers, depth 64,
  64 calls and 64 dispatches per tick. About 40000 instructions fit in a tick: they are counted, so a slow
  computer changes nothing. As a last resort a callback that holds the game for 250 ms is stopped. These safeguards cannot
  contain native interpreter bugs or preempt a single native call. Only enable reviewed code.
  Up to 100 instances share the budget of a side (see Advanced). Text arguments are at most 256 bytes. Keep HUD text below
  96 bytes, host announcements below 128. No line breaks or markup.

## Data and updates

Use storage after world.start or during migration. The server defaults to world scope.
Pass a live player ID to select the keyed character record, independent of its display name.
Local UI data defaults to profile or can specify global. Use lowercase keys and scalar
integers, booleans or UTF-8 strings up to 256 bytes, or plain tables of them. Each mod has 64 keys and 4096 encoded bytes
per scope. The shared player section is 4096 bytes total. World storage is 65536 bytes.
World and player data follow normal saves, migration and backups. Client files are separate and saved
on clean shutdown. Removing a mod preserves storage. Restore the exact packages before opening a
dependent save. Back up the world before a supported pack change. Automatic save pack upgrades are
outside this API.

Increment revision to transform your own data. Keep migrations scoped to the supplied record.
Additive upgrades without a handler retain existing keys. A failed migration retains the old record.
A downgrade is refused. Example for revision 2

```lua
utmark.events.on("storage.migrate", function(e)
    if e.from == 1 then
        local n = utmark.storage.get("wins", e.scope) or 0
        utmark.storage.set("victories", n, e.scope)
        utmark.storage.remove("wins", e.scope)
    end
end)
```

Pin the exact API. During preview a minor change may require migration. Patches retain the contract.
Deprecated functions will be marked in the reference before removal. No deprecations yet.

## Hosting and troubleshooting

A dedicated host uses the mods installed in its own user directory (from 1.0.0-rc.5 on):
utmark-mod install FILE.utmod --user-dir HOST prints the folder it went to. utmark-mod allow THAT_FOLDER
--user-dir HOST says what the mod asks for and its digest, and allows it once run again with --hash DIGEST.
Then start utmark_server --user-dir HOST --active-packs core,my_greeting.
With unpacked sources instead, put reviewed ones in MODS/my_greeting. Run utmark-mod test MODS/my_greeting
to read its digest, then utmark-mod allow MODS/my_greeting --user-dir HOST --hash DIGEST.
Start utmark_server with --user-dir HOST --mods-root MODS --active-packs core,my_greeting.
The handshake checks exact pack identity and the file set, including lua.json and scripts.
Control Center, the page the host opens in a browser from the game, shows host metrics and lets an authorised operator stop a behaviour for this session.
Use utmark-mod disable FOLDER --user-dir HOST for future sessions. A dedicated host with
--mod-plan FILE and no explicit --active-packs also lets admin.world operators stage settings
or revoke a loaded digest for restart. Enter the complete settings object, for example
`{"sticks":3}` for daily_reward. Confirmation is mandatory. Restore approval locally.
No operator can inject or approve a script through the panel.

Use utmark-mod install FILE.utmod --user-dir PLAYER to install locally without approving.
Use utmark-mod lua-doc for signatures. Test checks registration and 60 isolated ticks without world
services. For a pack with apparitions, utmark-mod try FOLDER --game GAME_FOLDER plays each one in a disposable world
without a window (--time, --weather, --seconds) and prints its states, stories, refusals and spending.
The command utmark-mod inspect FOLDER prints the oldest game it runs on and what it weighs against each limit. In dev FOLDER press Enter to recreate the test VM, q to leave. Live multiplayer reload is
disabled. Check Launcher details after a session or consult the game log. If a script repeatedly stops,
use --no-lua to retain pack data, or --no-mods to start without installed packs. Review API, permissions,
context, time budget, dependencies, inventory space and the active profile before retrying.

[Settings](Advanced.en.md) allow up to 16 scalar defaults or typed fields in lua.json. Read one with utmark.mods.setting("exchange").
Merchant trades one bark for one cordage after a successful trade when exchange is on.
A handler cannot give items from core:inventory.changed or apply effects from core:effect.applied.
For an installed folder, include --user-dir PLAYER with test or dev so the tool can verify its receipt.
