# Publishing your mod

[Castellano](../es/PUBLISHING.md) · [Contributing](../../CONTRIBUTING.md) · [Policies](POLICIES.md) · [Wiki](https://utmark-wiki.vercel.app/en/creators/publishing/)

`GAME_FOLDER` and where `utmark-mod` is are explained in [Your first recipe](README.md).

## 1. Make it

Data only: `utmark-mod create my_mod --with recipe`. With behaviour: the [Lua tutorials](../../sdk/lua/tutorials/en/README.md). Choose an identifier
that nobody uses in [`mods`](../../mods/README.md): it cannot change later.

## 2. Prepare what players will see

In `mod.json`:

| Field | What to write |
|---|---|
| `name`, `description` | In `en` and `es`. The description says what changes in the game, in two or three sentences |
| `features` | Short lines, if there is more to tell |
| `category`, `tags` | One category from the [schema](../../sdk/lua/schemas/mod.schema.json) and a few words people would search for |
| `gameVersion` | The games it runs on, such as `>=0.2.0`. `utmark-mod inspect` tells the first one |
| `multiplayer` | `required` if it changes the world, `optional` only if it changes how things look |
| `license` | See [licences](POLICIES.md#licences) |
| `icon`, `cover`, `gallery` | Paths inside `media/` |
| `changes` | From the second version: what is new, in `en` and `es` |

**Pictures.** Taken in the game, with your mod, without edits that promise something else. A square icon, a cover of about 1280 × 720 and two to six
pictures of about 1600 pixels wide, in `.jpg` or `.png`. Below 400 KB each if you can; 8 MB and 4096 pixels a side is the most.

**Models and sounds.** Within the [limits](../../sdk/lua/Limits.en.md). `python3 sdk/lua/media.py` looks at them.

**Texts.** Everything the player reads goes in `i18n/en.json` and `i18n/es.json`, with the same keys. If you only speak one of
the languages, say so in the pull request and somebody will help.

**Permissions.** In `lua.json`, only those your script [uses](../../sdk/lua/Permissions.en.md). In the pull request, a line on why it needs each.

**Pages.** `README.md` and `README.es.md`, `LICENSE.txt`, and `docs/CREDITS.md` with where each model, sound and picture comes from.

## 3. Check it on your machine

```sh
utmark-mod validate my_mod --game GAME_FOLDER
utmark-mod try my_mod --game GAME_FOLDER
utmark-mod package my_mod my_mod.utmod
utmark-mod inspect my_mod.utmod
```

Then install the `.utmod` with the Launcher, in Mods, Install by hand, on a new profile and a new world. If it is for company, join with a second player.
Take it out of the profile too, and see that the world still opens.

## 4. Send it

1. Fork this repository and put your mod in `mods/my_mod`, unpacked, as you edit it. No `.utmod`: it is made again during the review.
2. Do not touch `catalog/`. Only the publisher writes there.
3. Open a pull request and fill in its form. You may open a [proposal](https://github.com/richardogcc/Utmark-Mods/issues/new/choose) before you start, to know whether it
   fits.

## 5. Review and publication

A person goes through [this list](../REVIEWING.md) and answers in the pull request. When it is accepted it is merged, and later a maintainer packages it,
tries it, makes its release and signs the catalogue. The Launcher then shows it as reviewed by the community. Being accepted
does not promise a date.

## New versions

Raise `version` in `pack.json`, tell what is new in `changes`, and send another pull request. See [updates](POLICIES.md#updates).
