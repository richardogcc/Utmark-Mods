# Viking Gestures

Fifteen new gestures for your character, each with an animation made for this mod: twelve of your own and three to make with
another player. They appear by themselves on the wheel of gestures (K).

It needs Utmark 0.2.0-alpha.37 or later (version 1.0.0 of the mod is the one for alpha.36). A gesture is only seen: it changes no speed, damage, stamina or time of the game, and worlds are not
touched. Nobody else in a game needs the mod. Those who have it see the gesture; the rest see one of the game's that is like it.

| Gesture | | Good to know | Without the mod |
|---|---|---|---|
| Bow | Bend from the waist, as before the owner of the hall. |  | nod |
| Fist to the chest | A slow, solemn greeting between people who trust each other. | empty hands | wave |
| Farewell | A long goodbye with a bent arm, for whoever is leaving. |  | wave |
| Raise the horn | Lift a horn to the company and drink to its health. | empty hands; the horn is only seen | wave |
| Cheer | Both fists to the sky: it went well. |  | wave |
| Applause | Clap for whoever has earned it. | empty hands | wave |
| Fireside jig | A quick dance on the spot, hands on the hips. | goes on until you move | dance |
| Challenge | Plant your feet and call somebody out. |  | point |
| Surrender | Open hands at the height of the head: no fight here. | empty hands | shake head |
| Kneel | One knee on the ground and a hand on the heart. Move to get up. | stays until you move | nod |
| Pray | Kneel and lift your hands to whoever listens. Move to get up. | stays until you move | nod |
| Meditate | Sit with crossed legs and breathe slowly. Move to get up. | stays until you move; empty hands | stretch |

## Gestures for two

Stand beside another player and choose the gesture: they get an invitation and nothing happens until they say yes.
Nobody is moved or made to do anything, and either of you ends it by walking away. Each one plays a part of their own.

| Gesture | You | The other | Good to know | Without the mod |
|---|---|---|---|---|
| Knock forearms | Raise a fist and knock forearms, twice. | The same, facing you. | empty hands | nod |
| Reel for two | Palms joined high and a hop on every beat. | The same, facing you. | empty hands; goes on until one of you moves | dance |
| Swear an oath | Kneel and hold out an open hand. | Stands and lays a hand on yours. | empty hands | nod |

## Using it

Turn it on in the Launcher (Mods, Installed). In the game press K and go to the next page with the mouse wheel or Tab. To see them at ease on
your own character: Settings, Interface, "Gesture viewer". There you can turn the figure, slow it down, mark favourites and put a
gesture on any wheel. Walking ends a gesture, and so does a blow. A gesture cannot be begun just after a fight.

## For mod makers

It is data only: `data/gestures.json`, one GLB with sixteen animations and fifteen signs. It shows a stretch that repeats
(`loop_from`, `loop_to` in `kneel`), gestures of the upper body that can be made sitting down (`"layer": "upper"`), an object
that is only seen (`prop` in `toast`) an effect (`jig`) and gestures for two (`together`, `apart`, and `partner_clip` in `oath` for a part that differs). Who made what: [docs/CREDITS.md](docs/CREDITS.md).
