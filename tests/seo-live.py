"""Wait until the deployed sitemap and homepage match HEAD, then verify each URL."""
import concurrent.futures
import time
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from pathlib import Path
import runpy
_check=runpy.run_path(str(Path(__file__).with_name("seo-check.py")))
ROOT, ORIGIN, file_path, Document, NS = (_check[key] for key in ("ROOT","ORIGIN","file_path","Document","NS"))
import xml.etree.ElementTree as ET

def read(url):
    sep = "&" if "?" in url else "?"
    request = Request(url + sep + f"seo_verify={time.time_ns()}", headers={"User-Agent":"Mieru-Biology-SEO-Check/1.0"})
    with urlopen(request, timeout=15) as response:
        assert response.status == 200, url
        return response.read()

def current(url, local, tries=5):
    error=None
    for _ in range(tries):
        try:
            actual=read(url)
            if actual.strip() == (ROOT/local).read_bytes().strip():
                return
            error=AssertionError(f"Published file differs from HEAD: {url}")
        except Exception as exc:
            error=exc
        time.sleep(6)
    raise error

if __name__ == "__main__":
    current(ORIGIN, "index.html", 25)
    current(ORIGIN + _check["HOME_ICON"], _check["HOME_ICON"])
    current(ORIGIN+"sitemap.xml", "sitemap.xml", 15)
    current(ORIGIN+"image-sitemap.xml", "image-sitemap.xml", 25)
    current(ORIGIN+"robots.txt", "robots.txt")
    urls=[u.findtext("s:loc",namespaces=NS) for u in ET.parse(ROOT/"sitemap.xml").getroot().findall("s:url", NS)]
    def verify(url):
        p=file_path(url)
        current(url,p)
        doc=Document((ROOT/p).read_text(encoding="utf-8"))
        og=doc.meta["og:image"][0]
        current(og,file_path(og))
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(verify,urls))
    print(f"Live verification passed: {len(urls)} canonical URLs and share images.")
