#!/bin/bash
# bash smoke.sh IMAGE   runs the image as it will run later (user 101, read-only, no capabilities, 64 MiB) and asks for every file. Last line: SMOKE: n/n PASS
set -uo pipefail; cd "$(dirname "$0")" || exit 2; IMG=${1:?image}; U=http://127.0.0.1:18080; n=0; bad=0; T=$(mktemp -d); C=smoke-$$
trap 'docker rm -f $C >/dev/null 2>&1; rm -rf "$T"' EXIT
ok() { n=$((n+1)); if [ "$1" = 0 ]; then echo "PASS  $2"; else bad=$((bad+1)); echo "FAIL  $2"; fi; }
is() { [ "$1" = "$2" ]; ok $? "$3 ($1)"; }
code() { curl -s -o /dev/null -m 5 --path-as-is -w '%{http_code}' "$@"; }
docker run --rm --entrypoint nginx "$IMG" -t >"$T/t" 2>&1; ok $? "nginx accepts nginx.conf"; cat "$T/t"
docker run -d --name $C --read-only --tmpfs /tmp:size=16m,mode=1777 --user 101:101 --cap-drop ALL --security-opt no-new-privileges --memory 64m --memory-swap 64m -p 127.0.0.1:18080:8080 "$IMG" >/dev/null || { echo "SMOKE: 0/1 PASS"; exit 1; }
for _ in $(seq 30); do [ "$(code $U/)" = 200 ] && break; sleep 0.5; done
docker cp $C:/srv/site "$T/site" >/dev/null && python3 verify.py site "$T/site"; ok $? "the image holds exactly the listed files"
python3 - "$U" <<'P'; ok $? "every file: bytes, type, length, headers, ranges, errors"
import http.client, json, re, sys
M = json.load(open("manifest.json")); conf = open("nginx.conf").read(); bad = 0
types = dict((e, t) for t, e in re.findall(r"^    (\w+/[\w-]+) (\w+);", conf, re.M)); csp = dict(zip(("page", "example"), re.findall(r'"(default-src [^"]*)";', conf))); import hashlib
ALWAYS = dict(re.findall(r'add_header (\S+) "([^"]*)" always;', conf))
def ask(path, method="GET", **h):
    c = http.client.HTTPConnection("127.0.0.1", 18080, timeout=10); c.request(method, path, headers={k.replace("_", "-"): v for k, v in h.items()}); r = c.getresponse(); return r.status, r.headers, r.read()
def want(good, what):
    global bad
    if not good: bad += 1; print("      not so: " + what)
def heads(h, path, keep, policy="page"):
    for k, v in ALWAYS.items(): want(h.get_all(k) == [v], "%s: header %s: %s" % (path, k, h.get_all(k)))
    want(h.get_all("Content-Security-Policy") == [csp[policy]], path + ": policy"); want(h.get_all("Cache-Control") == ["public, max-age=31536000, immutable" if keep else "no-store"], "%s: Cache-Control %s" % (path, h.get_all("Cache-Control")))
for k, v in M["files"].items():
    if v["in"] != "site": continue
    path = {"index.html": "/", "reframe-v15/index.html": "/reframe-v15/"}.get(k, "/" + k); keep = k.startswith("a/"); pol = "example" if k == "reframe-v15/index.html" else "page"
    s, h, b = ask(path); want(s == 200 and hashlib.sha256(b).hexdigest() == v["sha256"], path + ": content"); want(h["Content-Type"].split(";")[0] == types[k.rsplit(".", 1)[1]], path + ": type " + h["Content-Type"]); want(h["Content-Length"] == str(v["bytes"]), path + ": length"); heads(h, path, keep, pol)
    s, h, b = ask(path, "HEAD"); want(s == 200 and b == b"" and h["Content-Length"] == str(v["bytes"]), path + ": HEAD"); heads(h, path, keep, pol)
    for r in ("bytes=0-9", "bytes=%d-" % v["bytes"]): s, h, b = ask(path, Range=r); want(s == 200 and len(b) == v["bytes"] and not h["Accept-Ranges"], path + ": a range is not looked at: %d" % s); heads(h, path, keep, pol)
    tag = h["ETag"]; s, h, b = ask(path, If_None_Match=tag or "-"); want(tag and s == 304 and b == b"", path + ": not changed: %d" % s); heads(h, path, keep, pol)
    s, h, b = ask(path, If_Match='"other"'); want(s == 412, path + ": precondition: %d" % s); heads(h, path, False, pol)
for p in ("/index.html", "/reframe-v15", "/reframe-v15/index.html", "/a/", "/a/x.js", "/a", "/manifest.json", "/nginx.conf", "/.git/config", "/a/../nginx.conf", "/%61/nope", "/a/film.mp4"):
    s, h, b = ask(p); want(s == 404, "%s: %d" % (p, s)); heads(h, p, False, "example" if p == "/reframe-v15/index.html" else "page")
s, h, b = ask("/?example=x&story=https://example.org/"); want(s == 200 and hashlib.sha256(b).hexdigest() == M["files"]["index.html"]["sha256"], "a query changes nothing")
for m in ("POST", "PUT", "DELETE"): want(ask("/", m)[0] == 405, m)
sys.exit(bad > 0)
P
is "$(docker exec $C id -u)" 101 "user"; docker exec $C touch /tmp/x; ok $? "control: /tmp can be written"
for f in /x /srv/site/index.html /etc/nginx/nginx.conf; do docker exec $C sh -c "echo >> $f" 2>/dev/null; [ $? != 0 ]; ok $? "$f cannot be written"; done
docker logs $C > "$T/log" 2>&1; ! grep -qE 'GET /|POST /|[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+' "$T/log"; ok $? "no visitor in the log"
is "$(docker inspect -f '{{.State.OOMKilled}} {{.RestartCount}}' $C)" "false 0" "64 MiB were enough"
s=$SECONDS; docker stop -t 15 $C >/dev/null; [ $((SECONDS-s)) -lt 10 ]; ok $? "stops by itself"; is "$(docker inspect -f '{{.State.ExitCode}}' $C)" 0 "exit code"
[ $bad = 0 ] || sed 's/^/  log: /' "$T/log"
echo "SMOKE: $((n-bad))/$n PASS"; [ $bad = 0 ]
