#!/usr/bin/env python3
"""Build the .skill file for the Claude apps, which accept at most 200 files in a skill's zip.

  python3 -I package_for_app.py [--out <dir>]

The skill folder keeps the bundled skills file by file (about 250 files), which Claude Code and the
skills CLI install as they are. The app package merges each bundled skill into its
UPSTREAM-SKILL.md: the original text first, then every other file of that skill, word for word, as
a section headed `=== FILE: <path> ===` (data files inside a code fence). Everything else is copied
unchanged; evals/ and __pycache__ are left out. It refuses to write a package over the limit.
"""
import argparse, os, re, sys, zipfile

LIMIT = 200
HERE = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.dirname(HERE)
NAME = os.path.basename(SKILL)
SKIP_DIRS = {"evals", "__pycache__", "node_modules", ".git"}
FENCE_LANG = {".json": "json", ".html": "html", ".css": "css", ".yaml": "yaml", ".yml": "yaml"}

ap = argparse.ArgumentParser()
ap.add_argument("--out", default=".")
args = ap.parse_args()


def files_under(root):
    for folder, dirs, names in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for name in sorted(names):
            yield os.path.join(folder, name)


def section(path, rel):
    text = open(path, encoding="utf-8", errors="replace").read()
    ext = os.path.splitext(rel)[1].lower()
    if ext in (".md", ".txt"):
        body = text
    else:  # data: fence it with more backticks than the file ever uses in a row
        longest = max([len(m) for m in re.findall(r"`+", text)] + [2])
        fence = "`" * (longest + 1)
        body = f"{fence}{FENCE_LANG.get(ext, '')}\n{text}\n{fence}"
    return f"\n\n=== FILE: {rel} ===\n\n{body}"


entries = {}  # arcname -> bytes
merged_skills = set()
for path in files_under(os.path.join(SKILL, "packs")):
    if os.path.basename(path) == "UPSTREAM-SKILL.md":
        merged_skills.add(os.path.dirname(path))

for path in files_under(SKILL):
    rel = os.path.relpath(path, SKILL)
    # The nearest bundled skill folder that holds this file, if any.
    owner = max((d for d in merged_skills if path.startswith(d + os.sep)), key=len, default=None)
    if owner and path != os.path.join(owner, "UPSTREAM-SKILL.md"):
        continue  # folded into its skill's UPSTREAM-SKILL.md below
    if owner:
        parts = [open(path, encoding="utf-8", errors="replace").read().rstrip("\n")]
        others = [p for p in files_under(owner) if p != path]
        if others:
            parts.append("\n\n<!-- web-design-craft app package: this skill's other files follow, word for word, "
                         "each under a line `=== FILE: <path> ===` (paths relative to this skill's folder). -->")
            parts += [section(p, os.path.relpath(p, owner)) for p in others]
        entries[f"{NAME}/{rel}"] = ("".join(parts) + "\n").encode("utf-8")
    else:
        entries[f"{NAME}/{rel}"] = open(path, "rb").read()

skill_mds = [a for a in entries if a.endswith("/SKILL.md")]
if skill_mds != [f"{NAME}/SKILL.md"]:
    sys.exit(f"expected exactly one SKILL.md, found {skill_mds}")
if len(entries) > LIMIT:
    sys.exit(f"{len(entries)} files: over the app's limit of {LIMIT}. Merge more, or bundle less.")

os.makedirs(args.out, exist_ok=True)
target = os.path.join(args.out, f"{NAME}.skill")
with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
    for arcname in sorted(entries):
        archive.writestr(arcname, entries[arcname])
print(f"{target}: {len(entries)} files (limit {LIMIT}), {os.path.getsize(target):,} bytes; "
      f"{len(merged_skills)} bundled skills merged into their UPSTREAM-SKILL.md")
