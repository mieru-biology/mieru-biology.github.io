"""Notify Bing after live checks. Preview locally with python tests/indexnow.py HEAD~1."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
HOST = "mieru-biology.github.io"
SITE = f"https://{HOST}/"
ENDPOINT = "https://www.bing.com/indexnow"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT).decode()


def sitemap(xml):
    pages = {}
    for entry in ET.fromstring(xml).findall("{*}url"):
        url = entry.findtext("{*}loc")
        if not url or not url.startswith(SITE) or "?" in url or "#" in url:
            raise ValueError(f"Expected canonical URL on {HOST}: {url}")
        pages[url] = entry.findtext("{*}lastmod")
    return pages


def changed_urls(before):
    old = sitemap(git("show", f"{before}:sitemap.xml"))
    new = sitemap((ROOT / "sitemap.xml").read_bytes())
    files = set(git("diff", "--no-renames", "--name-only", "-z", before, "HEAD").split("\0"))
    # Keep removed canonical URLs as deletion notifications. Ignore redirects,
    # previews and query/fragment variants not represented in the sitemap.
    urls = set(old) ^ set(new)
    scripts = {f for f in files if f.endswith((".js", ".mjs", ".json"))}
    for url, date in new.items():
        path = url[len(SITE):] + ("index.html" if url.endswith("/") else "")
        if path in files or date != old.get(url):
            urls.add(url)
        elif scripts:
            # Include directly referenced scripts and lesson-specific modules.
            folder = path.removesuffix("index.html") if path.endswith("/index.html") else ""
            html = (ROOT / path).read_text(encoding="utf-8")
            sources = re.findall(r"""<script\b[^>]*?\bsrc=["']([^"']+)""", html, re.I)
            refs = {urlsplit(urljoin(url, src)).path.lstrip("/") for src in sources
                    if urljoin(url, src).startswith(SITE)}
            if scripts & refs or (folder and any(f.startswith(folder) for f in scripts)):
                urls.add(url)
    return sorted(urls)


def public_key():
    keys = [p for p in ROOT.glob("*.txt") if re.fullmatch("[a-f0-9]{32}", p.stem)]
    if len(keys) != 1 or keys[0].read_text().strip() != keys[0].stem:
        raise ValueError("Expected a single matching IndexNow root key")
    key = keys[0]
    for attempt in range(10):
        try:
            with urlopen(SITE + key.name, timeout=10) as response:
                if response.status == 200 and response.read(200).decode().strip() == key.stem:
                    return key.stem
        except (URLError, TimeoutError):
            pass
        time.sleep(5)
    raise RuntimeError("IndexNow key has not yet been published")


def notify(urls):
    if not urls:
        return
    key = public_key()
    for i in range(0, len(urls), 10000):
        batch = urls[i:i + 10000]
        payload = json.dumps({"host": HOST, "key": key, "urlList": batch}).encode()
        req = Request(ENDPOINT, data=payload, headers={"Content-Type": "application/json; charset=utf-8"})
        for attempt in range(3):
            try:
                with urlopen(req, timeout=30) as response:
                    if response.status not in (200, 202) or response.url != ENDPOINT:
                        raise RuntimeError(f"Unexpected IndexNow response: {response.status}")
                    print(f"Bing IndexNow: HTTP {response.status} for {len(batch)} URLs")
                    break
            except HTTPError as error:
                if error.code not in (500, 502, 503, 504) or attempt == 2:
                    raise
            except (URLError, TimeoutError):
                if attempt == 2:
                    raise
            time.sleep(10 * (attempt + 1))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before", help="git revision before this push")
    parser.add_argument("--send", action="store_true", help="POST only from the main publication workflow")
    args = parser.parse_args()
    if args.send:
        if (os.getenv("GITHUB_REPOSITORY") != "mieru-biology/mieru-biology.github.io"
                or os.getenv("GITHUB_EVENT_NAME") != "push"
                or os.getenv("GITHUB_REF") != "refs/heads/main"
                or not re.fullmatch("[a-f0-9]{40}", args.before)):
            parser.error("Submission requires a production main push and a valid base SHA")
    before = git("rev-parse", "--verify", "--end-of-options", args.before + "^{commit}").strip()
    changes = changed_urls(before)
    print(f"Changed canonical URLs: {len(changes)}", *changes, sep="\n", flush=True)
    if args.send:
        notify(changes)
