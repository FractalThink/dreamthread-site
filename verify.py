#!/usr/bin/env python3
"""The files are those of manifest.json, and nothing else.
  python3 verify.py site DIR     DIR = what the web server serves
  python3 verify.py videos DIR   DIR = the videos, which are served from another place and are never in this repo
Last line: VERIFY: OK ..., else it stops with the reason."""
import hashlib, json, pathlib, re, stat, sys
H = pathlib.Path(__file__).resolve().parent
NAME = re.compile(r"(?:(?:reframe-v15/)?index\.html|a/[A-Za-z0-9][A-Za-z0-9_-]*\.([0-9a-f]{16})\.(?:css|js|json|jpg|png|mp4|ttf|txt))")
def stop(x): sys.exit("VERIFY: STOP: " + x)


def tree(d, part, manifest):
    want = {k: v for k, v in manifest["files"].items() if v["in"] == part}; have = {}; d = pathlib.Path(d)
    if d.is_symlink() or not d.is_dir(): stop("no folder: %s" % d)
    for p in d.rglob("*"):
        s, n = p.lstat(), str(p.relative_to(d))
        if stat.S_ISDIR(s.st_mode): continue
        if not stat.S_ISREG(s.st_mode) or s.st_nlink != 1: stop("not a plain file: %s" % n)
        have[n] = p.read_bytes()
    if set(have) != set(want): stop("too many: %s; missing: %s" % (sorted(set(have) - set(want)), sorted(set(want) - set(have))))
    for k, b in have.items():
        m, h = NAME.fullmatch(k), hashlib.sha256(b).hexdigest()
        if not m: stop("name: %s" % k)
        if len(b) != want[k]["bytes"] or h != want[k]["sha256"]: stop("content: %s" % k)
        if m[1] and m[1] != h[:16]: stop("the name does not carry the hash of the content: %s" % k)
    return len(have)


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) != 2 or a[0] not in ("site", "videos"): sys.exit(__doc__)
    print("VERIFY: OK, %d files" % tree(a[1], a[0], json.loads((H / "manifest.json").read_text())))
