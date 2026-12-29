"""Prepare one local review bundle with the matching Utmark tool. No signing or network."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile


def level(version):
    core, _, candidate = version.partition("-rc.")
    return (*map(int, core.split(".")), int(candidate) if candidate else float("inf"))


def warnings(source, spec, contract):
    functions = {row[0]: row for row in contract["functions"]}
    deprecated = contract.get("deprecated", {})
    for path in spec["entries"]:
        script = (source / path).read_text(encoding="utf-8")
        names = ["utmark", *re.findall(r"\blocal\s+(\w+)\s*=\s*utmark\s*(?=\n|$)", script)]
        direct = re.compile(r"\b(?:" + "|".join(names) + r")\.(\w+\.\w+)\s*\(")
        for n, line in enumerate(script.splitlines(), 1):
            for name in direct.findall(line.partition("--")[0]):
                row = functions.get(name)
                issue = None
                if row is None:
                    issue = "unknown function"
                elif name in deprecated:
                    issue = deprecated[name]
                elif row[4] and row[4] not in spec["permissions"]:
                    issue = "requires " + row[4]
                elif (row[3], spec["scope"]) in (("S", "client"), ("C", "server")):
                    issue = "wrong side"
                elif level(row[5]) > level(spec["api"]):
                    issue = "requires API " + row[5]
                if issue:
                    yield f"{path}:{n} {name} {issue}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--tool", type=Path, required=True)
    parser.add_argument("--game", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--before", type=Path)
    parser.add_argument("--beside", type=Path, action="append", default=[])
    args = parser.parse_args()
    folder = args.source.resolve(strict=True)
    output = args.out.resolve()
    if output.is_relative_to(folder) or output.exists():
        parser.error("Choose a new directory outside the source tree")
    tool = args.tool.resolve(strict=True)

    def call(*argv):
        return subprocess.run([tool, *argv], stdout=subprocess.PIPE, check=True, encoding="utf-8").stdout

    extra = [v for dep in args.beside for v in ("--beside", dep.resolve(strict=True))]
    print(call("validate", folder, "--game", args.game.resolve(strict=True), *extra))
    db = json.loads(Path(__file__).with_name("contract.json").read_text(encoding="utf-8"))
    if not call("lua-doc").startswith("# Utmark Lua API " + db["api"] + "\n"):
        parser.error("SDK and utmark-mod versions differ")
    spec = json.loads((folder / "lua.json").read_text(encoding="utf-8"))
    report = {"api": spec["api"], "permissions": spec["permissions"],
              "warnings": list(warnings(folder, spec, db))}
    if args.before:
        report["changes"] = json.loads(call("compare", args.before.resolve(strict=True), folder))
    test = call("test", folder)
    name, version, scope, digest = test.splitlines()[0].split()
    if "changes" in report and report["changes"]["after"]["hash"] != digest:
        parser.error("Source changed during comparison")
    report.update(id=name, version=version, scope=scope, content=digest)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        stage = Path(temp) / "bundle"
        stage.mkdir()
        file = stage / f"{name}-{version}.utmod"
        call("package", folder, file)
        info = call("inspect", file)
        if not re.search(r"^content\s+" + re.escape(digest) + r"$", info, re.M):
            parser.error("Tested and packaged content differ")
        checksum = hashlib.sha256()
        with file.open("rb") as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                checksum.update(chunk)
        report.update(size=file.stat().st_size, sha256=checksum.hexdigest())
        (stage / "review.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        (stage / "manifest.txt").write_text(info, encoding="utf-8")
        if output.exists():
            parser.error("Destination exists")
        stage.rename(output)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
