# Rituals of the North

Eight ceremonial gestures for your character, each with an animation made for this mod: seven of your own and one to make with
another player. Two of them have a sound. They appear by themselves on the wheel of gestures (K).

It needs Utmark 0.2.0-alpha.37 or later. A rite is only seen and heard: it changes no speed, damage, stamina, weather or time of the
game, nothing is spent from your pack, and worlds are not touched. Nobody else in a game needs the mod. Those who have it see the
gesture; the rest see one of the game's that is like it.

| Gesture | | Good to know | Without the mod |
|---|---|---|---|
| Hail the sun | Gather your hands and open them to the sky. | by day only; empty hands | wave |
| Hold the moonlight | Lift your cupped hands to the moon and stay. | by night only; stays until you move; empty hands | stretch |
| Pour a libation | Lift the horn to the powers and pour it out on the ground. | empty hands; can be made sitting down; the horn is only seen; the pouring is heard | wave |
| Lay an offering | Kneel, show the bread and lower it to the ground before you. | empty hands; the bread is only seen and nothing is left behind | nod |
| Sign of the hammer | Draw the hammer with your fist, brow to belly and across the breast. | empty hands; can be made sitting down | nod |
| Mourn | Head sunk and hands folded, for those who are gone. | stays until you move | nod |
| Chant galdr | Stamp and strike your breast on the beat of a drum. | goes on until you move; empty hands; the drum is heard once, eight beats | dance |

The wheel says why when a gesture cannot be made: the sun rite by night, the moon rite by day, or something in your hands.

## A rite for two

Stand beside another player and choose the gesture: they get an invitation and nothing happens until they say yes.
Nobody is moved or made to do anything, and either of you ends it by walking away.

| Gesture | You | The other | Good to know | Without the mod |
|---|---|---|---|---|
| Hallow together | Palms against theirs, lifted over your heads and lowered again. | The same, facing you. | empty hands | wave |

## Using it

Turn it on in the Launcher (Mods, Installed). In the game press K and go to the next page with the mouse wheel or Tab. To see them at ease on
your own character: Settings, Interface, "Gesture viewer". Walking ends a gesture, and so does a blow. A gesture cannot be begun just
after a fight.

## For mod makers

It is data only: `data/gestures.json`, one GLB with eight animations, eight signs and two sounds. It shows gestures tied to the hour
(`time` in `sunhail` and `moonwatch`), a stretch that repeats (`loop_from`, `loop_to` in `moonwatch` and `mourn`), objects that are only
seen (`prop` in `libation` and `offering`), a sound that starts with the gesture and stays silent until its moment (`sound` in
`libation`), an effect (`galdr`) and a gesture for two (`together`, `apart` in `hallow`). Who made what: [docs/CREDITS.md](docs/CREDITS.md).
