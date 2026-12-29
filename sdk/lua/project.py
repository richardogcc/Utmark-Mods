"""Create a project from a reviewed SDK example. No network or game source needed."""
import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parent
TEMPLATES = {
    "basic": "hello_utmark", "item": "custom_tool", "recipe": "custom_recipe",
    "quest": "quest_chain", "npc": "custom_npc", "interface": "custom_hud",
    "economy": "merchant", "server": "server_welcome", "multiplayer": "coop_quest",
    "graphics": "custom_object", "audio": "sound_effects", "building": "custom_building",
    "farm": "farming_expansion", "dialogue": "custom_dialogue",
    "apparition": "custom_apparition", "complete": "river_guild",
}


def create(template, name, parent):
    if not re.fullmatch("[a-z][a-z0-9_]{0,30}", name) or name == "core":
        raise SystemExit("Use a lowercase id, starting with a letter, up to 31 characters")
    old = TEMPLATES[template]
    source = ROOT / "examples" / old
    folder = parent / name
    folder.mkdir(parents=True, exist_ok=False)
    for path in sorted(source.rglob("*")):
        if path.is_symlink() or not path.is_file() or path.name.startswith("."):
            continue
        target = folder / path.relative_to(source)
        target.parent.mkdir(parents=True, exist_ok=True)
        if path.suffix in {".json", ".lua", ".md"}:
            text = path.read_text(encoding="utf-8").replace(old, name)
            if path.name == "mod.json":
                metadata = json.loads(text)
                metadata["author"] = ""
                metadata["name"] = {"en": name, "es": name}
                text = json.dumps(metadata, ensure_ascii=False, indent=2) + "\n"
            target.write_bytes(text.encode("utf-8"))
        elif path.suffix in {".glb", ".wav"}:
            shutil.copyfile(path, target)
    return folder


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("template", choices=TEMPLATES)
    cli.add_argument("id")
    cli.add_argument("--out", type=Path, default=Path.cwd())
    cli.add_argument("--tool", type=Path, help="Optional trusted utmark-mod executable")
    cli.add_argument("--game", type=Path)
    args = cli.parse_args()
    folder = create(args.template, args.id, args.out)
    print(folder)
    if args.tool:
        extra = ["--game", args.game] if args.game else []
        subprocess.run([args.tool, "validate", folder, *extra], check=True)
