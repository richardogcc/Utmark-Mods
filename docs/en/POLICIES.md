# Policies

[Castellano](../es/POLICIES.md) · [Contributing](../../CONTRIBUTING.md) · [Publishing your mod](PUBLISHING.md) · [Security](../../SECURITY.md)

## Content

A mod in the catalogue

- does what its page says, and its pictures show it;
- works in the game it names, and leaves worlds that still open when it is taken out, or says clearly that they will not;
- is in English and Spanish;
- carries only what it uses: no programs, libraries, hidden data, private files, or scripts made unreadable;
- asks for no more permissions than it needs;
- does not pass for official, for another author, or for a real person;
- has no hatred, harassment, sexual content, real personal data, advertising, or payments of any kind.

Fear, blood and violence of the kind the game already has are fine. If yours goes further, say it in the description.

## Licences

Everything in the package must be yours or have a licence that lets others redistribute it. `mod.json` names the licence of the mod, `LICENSE.txt` has its
text, and `docs/CREDITS.md` lists each part made by others: author, address, licence and what you changed.

- Good for art and data: CC0 1.0, CC BY 4.0. For scripts: CC0 1.0, MIT, Apache 2.0.
- Not accepted: licences without redistribution or without derived works, files taken from other games, brands, music without its rights, and anything of unknown
  origin.
- Made with a generative tool: say which, and that its terms let you share the result.
- The assets of Utmark are not under CC0. A mod may refer to them by their name; it may not carry copies.

You keep your rights. By sending a mod you allow this repository to distribute it under the licence it names.

## Updates

- A published version never changes. A fix is another version, with a higher number.
- Say what changes in both languages. If it asks for a new permission, say why: each player has to allow it again.
- If it changes what it stores, bring along what older worlds have ([migration](../../sdk/lua/Migration.en.md)). If it cannot, say it in `changes`.
- Each new version is reviewed like the first.
- When the game changes and a mod stops working, its author is told in an issue. Meanwhile the Launcher shows it as not compatible.

## Withdrawal

| | When | What players see |
|---|---|---|
| **Retired** | Its author asks, nobody keeps it, or there is something better | It is no longer offered. Whoever has it keeps it and can go on playing |
| **Revoked** | It does harm, or was published without the right to do so | It cannot be installed. Whoever has it is warned and told why |

The reason is written in the catalogue, in both languages. Saved worlds are never deleted. To ask for the withdrawal of your mod, or of something of yours that
somebody else sent, open an issue.
