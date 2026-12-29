"""Follow the tutorials as a reader would: write their files, run their commands, and stop at the first that fails.

Both languages must show the same files and commands. Needs the utmark-mod tool of the game. No network.
"""
import argparse
from pathlib import Path
import re
import shlex
import shutil
import subprocess
import tempfile

SDK = Path(__file__).resolve().parent
BLOCK = re.compile(r"(?:\*\*`([^`]+)`\*\*\n\n)?```(\w+)\n(.*?)\n```", re.S)


def pages(lang):
    return sorted((SDK / "tutorials" / lang).glob("[0-9]*.md"))


def blocks(page):
    return BLOCK.findall(page.read_text(encoding="utf-8"))


def run(line, work, tool, game):
    words = [w.replace("GAME_FOLDER", str(game)) for w in shlex.split(line)]
    if words[0] == "cp" and words[1].startswith("SDK/"):
        target = work / words[2]
        shutil.copyfile(SDK / words[1][4:], target)
        return
    if words[:2] == ["mkdir", "-p"]:
        for folder in words[2:]:
            (work / folder).mkdir(parents=True, exist_ok=True)
        return
    if words[0] != "utmark-mod":
        raise SystemExit(f"a command this check does not know: {line}")
    done = subprocess.run([tool, *words[1:]], cwd=work, capture_output=True, text=True, encoding="utf-8")
    # `try` ends well when nothing broke; an apparition that never came is a page that does not work.
    if done.returncode or (words[1] == "try" and "it is gone" not in done.stdout):
        raise SystemExit(f"{line}\n{done.stdout}{done.stderr}")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--tool", type=Path, required=True)
    cli.add_argument("--game", type=Path, required=True)
    args = cli.parse_args()
    english, spanish = pages("en"), pages("es")
    if [p.name for p in english] != [p.name for p in spanish]:
        raise SystemExit("the two languages have different pages")
    with tempfile.TemporaryDirectory() as temp:
        for one, other in zip(english, spanish):
            steps = blocks(one)
            if steps != blocks(other):
                raise SystemExit(f"{one.name}: the two languages show different files or commands")
            for name, kind, text in steps:
                if name:
                    path = Path(temp) / name
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_text(text + "\n", encoding="utf-8")
                elif kind == "sh":
                    for line in text.splitlines():
                        run(line, Path(temp), args.tool.resolve(), args.game.resolve())
            print(one.name, len(steps), "steps")
