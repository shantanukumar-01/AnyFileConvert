"""Check accessible controls, local network boundaries and the published file list."""
import json
import os
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
worker = (ROOT / 'sw.js').read_text()
assets = json.loads(worker.split('const assets=', 1)[1].split(';', 1)[0])
assert all((ROOT / url).is_file() for url in assets)
assert len(assets) == len(set(assets))
pages = ElementTree.parse(ROOT / 'sitemap.xml').findall('.//{*}loc')
for loc in pages:
    path = urlparse(loc.text).path.split('/')[-1] or 'index.html'
    assert (ROOT/path).is_file()
    assert 'rel="canonical"' in (ROOT/path).read_text()
total = sum((ROOT / path).stat().st_size for path in assets)
print(f'{len(pages)} canonical pages, {total/1e6:.2f} MB offline assets')
assert total < 25_000_000
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    page = browser.new_page(reduced_motion='reduce')
    requests = []
    page.on('request',lambda req: requests.append(req.url) if req.url.startswith(('http:', 'https:')) else None)
    page.goto((ROOT / 'index.html').as_uri())
    assert page.locator('#cards .launch').count() == 25
    assert not page.evaluate("""()=>[...document.querySelectorAll('header button,#mode-home button')].some(b=>!b.textContent.trim() && !b.getAttribute('aria-label'))""")
    assert page.locator('#finder').get_attribute('aria-label')
    for width in (320,390,768,1280):
        page.set_viewport_size({'width':width,'height':850})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.keyboard.press('Control+k')
    assert page.evaluate("document.activeElement.id === 'command'")
    page.keyboard.press('Escape')
    assert not page.is_visible('#palette')
    assert not requests, requests
    print('PASS  Named homepage controls, responsive widths, keyboard search and no external startup requests')
    browser.close()
