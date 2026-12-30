"""Validate canonical pages, sitemap, public HTML links, and social previews without JS."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from datetime import date
import argparse
import json
import struct
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://mieru-biology.github.io/"
HOME_ICON = "favicon-96x96.png"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
REDIRECTS = {"simulations/viruses.html", "cell-3d/index.html", "simulations/archaea-yeast-3d/index.html", "simulations/cell-motion/index.html", "simulations/cell-lab.html", "simulations/cell-size.html"}

class Document(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.meta, self.canonical, self.title, self.links, self.cards, self.icons = {}, [], [], [], [], []
        self.images = []
        self.title_active = False
        self.card = None
        self.library_depth = 0
        self.feed(html)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "img": self.images.append(a)
        if tag == "meta":
            key = a.get("name") or a.get("property")
            if key: self.meta.setdefault(key, []).append(a.get("content", ""))
        if tag == "title":
            self.title_active = True
        if tag == "link":
            if a.get("rel") == "canonical": self.canonical.append(a.get("href", ""))
            if a.get("rel") == "icon": self.icons.append(a)
        # Only the lesson grid requires a link per published card. Other sections
        # (e.g. classroom reports) may reuse the same visual style for summaries.
        if tag == "div" and (self.library_depth or a.get("id") == "cards"):
            self.library_depth += 1
        if self.library_depth and tag == "article" and "item" in a.get("class","").split():
            self.card = {"id":a.get("data-id"), "planned": "data-planned" in a, "links":[]}
            self.cards.append(self.card)
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
            if self.card is not None: self.card["links"].append(a["href"])
    def handle_data(self, text):
        if self.title_active: self.title.append(text)
    def handle_endtag(self, tag):
        if tag == "title": self.title_active = False
        if tag == "div" and self.library_depth: self.library_depth -= 1
        if tag == "article": self.card = None

def file_path(url):
    p = unquote(urlsplit(url).path).lstrip("/")
    return p + "index.html" if not p or p.endswith("/") else p

def canonical_path(p):
    return ORIGIN + (p[:-len("index.html")] if p.endswith("index.html") else p)

def jpg_size(path):
    """Read size from the JPEG Start Of Frame, including progressive JPEG."""
    b = path.read_bytes()
    assert b[:2] == b"\xff\xd8", f"{path}: not JPEG"
    i = 2
    while i + 4 < len(b):
        if b[i] != 0xff: break
        marker = b[i+1]; i += 2
        if marker in (0xd8, 0xd9): continue
        length = struct.unpack_from(">H", b, i)[0]
        if marker in (0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf):
            h,w = struct.unpack_from(">HH", b, i + 3)
            return w,h
        i += length
    raise AssertionError(f"{path}: cannot find dimensions")

def check_image_sitemap(page, files, robots):
    ns = {**NS, "image": "http://www.google.com/schemas/sitemap-image/1.1"}
    path = "image-sitemap.xml"
    assert ORIGIN + path in robots.site_maps(), "Image sitemap missing from robots.txt"
    sitemap = ET.parse(ROOT / path).getroot()
    entries = sitemap.findall("s:url", ns)
    assert len(entries) == 1 and entries[0].findtext("s:loc", namespaces=ns) == ORIGIN + "teacher-videos.html"
    images = [a for a in page.images if a.get("src", "").startswith("assets/teaching/")]
    expected = set()
    for img in images:
        src = img["src"]
        assert src.endswith(".png") and src in files and img.get("alt", "").strip(), src
        assert src in page.links, f"Missing full-size link: {src}"
        assert robots.can_fetch("Googlebot-Image", ORIGIN + src), src
        thumb = img.get("srcset", "").split(" ")[0]
        assert thumb in files and thumb.endswith(".webp"), f"Missing thumbnail for {src}"
        expected.add(ORIGIN + src)
    urls = [img.findtext("image:loc", namespaces=ns) for img in entries[0].findall("image:image", ns)]
    assert expected and len(images) == len(urls) == len(expected), "Missing or duplicate teaching image"
    assert set(urls) == expected, f"Image sitemap mismatch: {set(urls) ^ expected}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--inventory", type=Path, help="Optional existing-file inventory for a partial local staging tree")
    args = ap.parse_args()
    inventory = set(json.loads(args.inventory.read_text())) if args.inventory else set()
    files = inventory | {str(p.relative_to(ROOT)) for p in ROOT.rglob("*") if p.is_file()}
    sitemap = ET.parse(ROOT/"sitemap.xml").getroot()
    locs = [u.findtext("s:loc", namespaces=NS) for u in sitemap.findall("s:url", NS)]
    assert len(locs) == len(set(locs)), "duplicate sitemap URL"
    for u in sitemap.findall("s:url", NS):
        modified=u.findtext("s:lastmod", namespaces=NS)
        if modified: date.fromisoformat(modified)
    public = {p for p in files if p.endswith(".html") and not p.startswith(("tests/",".git/","node_modules/")) and p not in REDIRECTS and not (p.startswith("google") and "/" not in p)}
    expected={canonical_path(p) for p in public}
    assert set(locs)==expected, f"sitemap mismatch: missing {expected-set(locs)}, extra {set(locs)-expected}"
    assert f"Sitemap: {ORIGIN}sitemap.xml" in (ROOT/"robots.txt").read_text()
    from urllib.robotparser import RobotFileParser
    robots = RobotFileParser()
    robots.parse((ROOT/"robots.txt").read_text().splitlines())
    for url in [*locs, ORIGIN+"sitemap.xml"]:
        assert robots.can_fetch("bingbot", url), f"Bing blocked: {url}"
    titles,descriptions,images,docs={}, {}, {}, {}
    broken = []
    for loc in locs:
        p=file_path(loc)
        doc=Document((ROOT/p).read_text(encoding="utf-8")); docs[loc]=doc
        assert doc.canonical==[loc], f"{p}: canonical {doc.canonical}"
        title="".join(doc.title).strip()
        assert title and title not in titles, f"{p}: duplicate/empty title: {title}"
        titles[title]=p
        for key in ("description","og:title","og:description","og:site_name","og:url","og:image","og:image:width","og:image:height","og:image:alt","twitter:card"):
            assert len(doc.meta.get(key,[]))==1 and doc.meta[key][0], f"{p}: invalid {key}"
        description=doc.meta["description"][0].strip()
        assert description and description not in descriptions, f"{p}: missing or duplicate description"
        descriptions[description]=p
        assert doc.meta["og:description"]==[description], f"{p}: mismatched description"
        assert doc.meta["og:url"]==[loc]
        assert doc.meta["og:title"]==[title]
        assert doc.meta["og:site_name"]==["見える生物学"]
        for agent in ("robots","bingbot"):
            assert not any("noindex" in x.lower() or "none" in x.lower().split(",") for x in doc.meta.get(agent,[])), p
        preview=doc.meta["og:image"][0]
        assert preview.startswith(ORIGIN) and preview not in images, f"{p}: duplicate/nonlocal preview"
        images[preview]=p
        assert jpg_size(ROOT/file_path(preview)) == (1200,630), p
        assert len(doc.icons) == 1, f"{p}: expected one favicon"
        icon = doc.icons[0]
        expected_icon = HOME_ICON if loc == ORIGIN else "favicon.svg"
        assert urljoin(loc, icon.get("href", "")) == ORIGIN + expected_icon, f"{p}: unexpected favicon"
        if loc == ORIGIN:
            assert icon.get("type") == "image/png" and icon.get("sizes") == "96x96", "Homepage favicon metadata"
            png = (ROOT / HOME_ICON).read_bytes()
            assert png[:8] == b"\x89PNG\r\n\x1a\n" and png[12:16] == b"IHDR", "Invalid PNG favicon"
            assert struct.unpack_from(">II", png, 16) == (96, 96), "Expected a 96x96 favicon"
            assert robots.can_fetch("Googlebot", ORIGIN) and robots.can_fetch("Googlebot-Image", ORIGIN + HOME_ICON), "Favicon discovery blocked"
        for href in doc.links:
            if href.startswith("#"): continue
            target=urljoin(loc,href)
            if target.startswith(ORIGIN):
                f=file_path(target)
                if f in REDIRECTS: broken.append((p,href,"link to the canonical page directly"))
                if f not in files: broken.append((p,href,f))
    assert not broken, f"broken local HTML links: {broken}"
    check_image_sitemap(docs[ORIGIN+"teacher-videos.html"], files, robots)
    home=docs[ORIGIN]
    assert home.cards, "empty lesson grid"
    missing = [c["id"] for c in home.cards if not c["planned"] and not c["links"]]
    assert not missing, f"published cards missing static href: {missing}"
    assert all(not c["links"] for c in home.cards if c["planned"]), "planned item should not advertise a missing URL"
    for c in home.cards:
        assert not any(h.startswith("javascript:") for h in c["links"]), c
    # Traverse ordinary HTML anchors from the homepage, without rendering JS.
    seen={ORIGIN}; queue=[ORIGIN]
    while queue:
        src=queue.pop()
        for href in docs[src].links:
            target=urljoin(src,href)
            if not target.startswith(ORIGIN): continue
            dest=canonical_path(file_path(target))
            if dest in docs and dest not in seen:
                seen.add(dest); queue.append(dest)
    lost=set(docs)-seen
    assert not lost, f"pages without static path from homepage: {lost}"
    print(f"SEO checks passed: {len(locs)} canonicals, {len(images)} unique 1200x630 previews, {len(seen)} crawlable pages, {sum(len(c['links']) for c in home.cards)} static card links")
if __name__=="__main__":
    main()
