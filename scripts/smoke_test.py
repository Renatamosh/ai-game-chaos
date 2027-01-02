"""Starts the built site the way Hostinger does and opens every page in the sitemap.

Hostinger hands the web socket to the app as its standard input. A plain `node` start does not,
so it misses errors that take the live site down. Run after `bun run build:hostinger`.
"""
import os
import re
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTRY = os.path.join(ROOT, ".output/server/index.mjs")
STARTER = """
const http = require("http");
const listen = http.Server.prototype.listen;
let taken = false;
http.Server.prototype.listen = function (...args) {
  if (taken) return listen.apply(this, args);
  taken = true;
  return listen.call(this, { fd: 0 }, args.find((a) => typeof a === "function"));
};
import(process.argv[1]);
"""

web = socket.socket()
web.bind(("127.0.0.1", 0))
web.listen(64)
base = f"http://127.0.0.1:{web.getsockname()[1]}"
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def get(path):
    try:
        with opener.open(base + path, timeout=20) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, ""
    except OSError as e:
        return 0, str(e)


app = subprocess.Popen(["node", "-e", STARTER, ENTRY], stdin=web.fileno())
try:
    for _ in range(20):
        status, sitemap = get("/sitemap.xml")
        if status == 200 or app.poll() is not None:
            break
        time.sleep(0.5)
    pages = [p or "/" for p in re.findall(r"<loc>https://omg-games\.com([^<]*)</loc>", sitemap)]
    with ThreadPoolExecutor(6) as pool:
        results = list(zip(pages, pool.map(get, pages)))
    bad = [f"{p}: {s}" for p, (s, body) in results if s != 200 or "<h1" not in body]
    if get("/this-page-does-not-exist")[0] != 404:
        bad.append("a missing page does not answer 404")
    print(f"{len(pages)} pages opened, {len(bad)} with a problem", *bad, sep="\n")
    sys.exit(1 if bad or len(pages) < 20 else 0)
finally:
    app.kill()
