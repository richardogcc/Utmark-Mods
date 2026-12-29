# Limits

Generated from the engine's own tables. Do not edit by hand.

[SDK](README.md) · [Compatibility](Compatibility.en.md)

`utmark-mod inspect FOLDER` prints your mod beside each of these.

## What a script may spend

It is counted, never timed, so every machine agrees. All the scripts of a session share the second column evenly.

| In one tick (30 a second) | One script | The session |
|---|---|---|
| Lua instructions | 40000 | 640000 |
| Engine calls | 64 | 1600 |
| Readings of the world round a place | 64 | 400 |
| Questions about the content | 32 | 800 |
| Callbacks | 64 | 3200 |
| Changes to the game | 8 | 200 |
| Changes to saved data | 32 | 400 |
| Memory taken | 32 MiB | 256 MiB |
| Timers waiting, at any time | 16 | 800 |
| Memory held, at any time | 1 MiB | 64 MiB |

## Models and sounds of a scene (API 1.0.0-rc.5)

| | At most |
|---|---|
| Files of a pack | 16 |
| All of them together | 32 MiB |
| Sound of a pack in memory | 24 MiB |
| A model file | 8 MiB |
| Its vertices, as drawn | 60000 |
| Its triangles | 60000 |
| Its bones | 64 |
| Its nodes | 64 |
| Its meshes | 8 |
| Its materials | 8 |
| Its pictures | 8 |
| Side of a picture, in pixels | 1024 |
| Its clips | 8 |
| Length of a clip | 30 s |
| A sound file (mono .ogg or 16-bit .wav) | 4 MiB |
| Length of a sound | 60 s |
