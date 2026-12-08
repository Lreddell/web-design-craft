#!/usr/bin/env python3
"""Refresh the bundled source skills in packs/ from their upstream repositories.

  python3 -I update_packs.py [--check]

Reads packs/sources.json (each pack's repository, license files and skill paths), downloads every
listed skill and the files it links to inside its own folder, renames each upstream SKILL.md to
UPSTREAM-SKILL.md (so installers don't mistake a bundled skill for a separate one), and replaces
the pack folders. --check downloads into a temporary folder and only reports what would change.

Read what changed before committing: these are other authors' instructions, and the workflow in
SKILL.md tells agents to follow them. A pack whose path moved upstream reports 404: find its new
path in that repository's README, update sources.json, and run again.
"""
import json, os, posixpath, re, shutil, sys, tempfile, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
PACKS = os.path.join(os.path.dirname(HERE), "packs")
UA = {"User-Agent": "asset-fetch/1.0"}  # generic: never send the user's identity to outside services


def get(url):
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as response:
                return response.status, response.read()
        except urllib.error.HTTPError as error:
            if error.code == 429:
                time.sleep(5 * (attempt + 1))
                continue
            return error.code, b""
        except OSError:
            time.sleep(2)
    return 0, b""


def fetch(out, sources):
    failures = []
    for src in sources:
        repo, ref = src["repo"], src.get("ref", "main")
        for skill in src["skills"]:
            base = posixpath.dirname(skill["path"])
            queue, seen = [skill["path"]], set()
            while queue:
                path = queue.pop(0)
                if path in seen:
                    continue
                seen.add(path)
                status, body = get(f"https://raw.githubusercontent.com/{repo}/{ref}/{path}")
                if status != 200:
                    failures.append(f"{status} {repo}/{path}")
                    continue
                rel = posixpath.relpath(path, base) if base else path
                if posixpath.basename(rel) == "SKILL.md":
                    rel = posixpath.join(posixpath.dirname(rel), "UPSTREAM-SKILL.md")
                dest = os.path.join(out, src["pack"], skill["name"], rel)
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                with open(dest, "wb") as handle:
                    handle.write(body)
                for link in re.findall(r"\]\(([^)#\s]+)\)", body.decode("utf-8", "replace")):
                    if "://" in link or link.startswith(("/", "mailto:")):
                        continue
                    target = posixpath.normpath(posixpath.join(posixpath.dirname(path), link))
                    inside = target.startswith(base + "/") if base else "/" not in target
                    if inside and target not in seen and target.endswith((".md", ".txt", ".json")):
                        queue.append(target)
                time.sleep(0.4)
        for license_path in src.get("license_paths", []):
            status, body = get(f"https://raw.githubusercontent.com/{repo}/{ref}/{license_path}")
            if status != 200:
                failures.append(f"{status} {repo}/{license_path}")
                continue
            name = src.get("license_names", {}).get(license_path, posixpath.basename(license_path))
            os.makedirs(os.path.join(out, src["pack"]), exist_ok=True)
            with open(os.path.join(out, src["pack"], name), "wb") as handle:
                handle.write(body)
            time.sleep(0.4)
    return failures


def listing(root):
    files = {}
    for folder, _, names in os.walk(root):
        for name in names:
            path = os.path.join(folder, name)
            files[os.path.relpath(path, root)] = open(path, "rb").read()
    return files


def main():
    check = "--check" in sys.argv
    sources = json.load(open(os.path.join(PACKS, "sources.json")))
    with tempfile.TemporaryDirectory() as tmp:
        failures = fetch(tmp, sources)
        new = listing(tmp)
        old = {k: v for k, v in listing(PACKS).items() if k not in ("README.md", "sources.json")}
        added = sorted(set(new) - set(old))
        removed = sorted(set(old) - set(new))
        changed = sorted(k for k in set(new) & set(old) if new[k] != old[k])
        for label, items in (("added", added), ("removed", removed), ("changed", changed)):
            for item in items:
                print(f"{label:8} {item}")
        for failure in failures:
            print(f"FAILED   {failure}")
        print(f"{len(added)} added, {len(removed)} removed, {len(changed)} changed, {len(failures)} failed")
        if check or failures:
            if failures:
                print("Nothing replaced: fix the failed paths in sources.json first.")
            return 1 if failures else 0
        for src in sources:
            target = os.path.join(PACKS, src["pack"])
            shutil.rmtree(target, ignore_errors=True)
            shutil.copytree(os.path.join(tmp, src["pack"]), target)
        print("packs/ updated; update the fetched dates in sources.json and read the diff before committing.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
