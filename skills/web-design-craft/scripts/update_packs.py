#!/usr/bin/env python3
"""Refresh the bundled source skills in packs/ from their upstream repositories.

  python3 -I update_packs.py [--check]

Reads packs/sources.json (each pack's repository, license files and skill paths) and downloads
each skill's whole folder of text files: everything its files link to or name by path, everything
the repository's jsDelivr file listing shows under that folder (a listing a few days stale only
adds 404s, which are skipped), and any `extra` paths. Each upstream SKILL.md is renamed
UPSTREAM-SKILL.md (so installers don't mistake a bundled skill for a separate one), and the pack
folders are replaced. Scripts aren't bundled: the workflow follows a pack's method, not its tools.
--check downloads into a temporary folder and only reports what would change.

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


TEXT = (".md", ".json", ".txt", ".yaml", ".yml", ".html", ".css")


def listing_for(repo, ref):
    """Every file path in the repository, from jsDelivr (may lag the repository by days)."""
    status, body = get(f"https://data.jsdelivr.com/v1/packages/gh/{repo}@{ref}?structure=flat")
    if status != 200:
        return []
    try:
        return [f["name"].lstrip("/") for f in json.loads(body).get("files", [])]
    except ValueError:
        return []


def fetch(out, sources):
    failures = []
    for src in sources:
        repo, ref = src["repo"], src.get("ref", "main")
        names = listing_for(repo, ref)
        for skill in src["skills"]:
            base = posixpath.dirname(skill["path"])
            inside = lambda p: p.startswith(base + "/") if base else "/" not in p
            listed = [n for n in names if base and inside(n) and n.endswith(TEXT)]
            queue = [skill["path"]] + [posixpath.join(base, e) for e in skill.get("extra", [])] + listed
            optional = set(listed)  # a stale listing entry that 404s is skipped, not a failure
            seen = set()
            while queue:
                path = queue.pop(0)
                if path in seen:
                    continue
                seen.add(path)
                status, body = get(f"https://raw.githubusercontent.com/{repo}/{ref}/{path}")
                if status != 200:
                    if path not in optional:
                        failures.append(f"{status} {repo}/{path}")
                    continue
                rel = posixpath.relpath(path, base) if base else path
                if posixpath.basename(rel) == "SKILL.md":
                    rel = posixpath.join(posixpath.dirname(rel), "UPSTREAM-SKILL.md")
                dest = os.path.join(out, src["pack"], skill["name"], rel)
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                with open(dest, "wb") as handle:
                    handle.write(body)
                text = body.decode("utf-8", "replace")
                # Markdown links, and paths named in code spans (`references/themes/index.json`),
                # resolved from the file's folder and from the skill's root.
                found = re.findall(r"\]\(([^)#\s]+)\)", text) + re.findall(r"`([\w./-]+\.(?:md|json|txt|ya?ml|html|css))`", text)
                for link in found:
                    if "://" in link or link.startswith(("/", "mailto:")) or "<" in link:
                        continue
                    for target in {posixpath.normpath(posixpath.join(posixpath.dirname(path), link)),
                                   posixpath.normpath(posixpath.join(base, link))}:
                        if inside(target) and target not in seen and target.endswith(TEXT):
                            queue.append(target)
                            optional.add(target)
                time.sleep(0.3)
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
