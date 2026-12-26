"""Test the new workspace on localhost, including an offline page load."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import fitz
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check(page, url, folder):
    source = folder / 'input.pdf'
    with fitz.open() as doc:
        for text in ['First', 'Second']:
            doc.new_page().insert_text((40, 80), text)
        doc.save(source)
    image = folder / 'square.png'
    square = Image.new('RGB', (400, 400), 'white')
    square.paste('red', (100, 100, 300, 300))
    square.save(image)

    page.goto(url)
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    page.goto(url + 'compress-pdf-to-200kb.html')
    page.click('.go')
    page.set_input_files('#cmp-file', [source, image])
    assert page.inner_text('#cmp-limit [aria-pressed=true]') == '200 KB'
    page.locator('#cmp-limit button').first.click()
    page.click('#cmp-run')
    with page.expect_download() as download:
        page.click('#cmp-download')
    with ZipFile(download.value.path()) as batch:
        assert len(batch.namelist()) == 2 and batch.testzip() is None
    page.click('#recent summary')
    assert 'ZIP' in page.inner_text('#activity')
    page.click('#clear-history')
    assert 'ZIP' not in page.inner_text('#activity')
    print('PASS  Offline deep link, mixed compression and local history')

    page.click('#tab-pixel')
    page.get_by_text('Load Demo Portrait', exact=True).click()
    page.wait_for_selector('#preview-canvas', state='visible')
    previous = page.input_value('#input-width')
    page.get_by_role('button', name='India Passport', exact=False).click()
    page.click('#compare-toggle')
    page.wait_for_selector('#after-view', state='visible')
    page.click('#undo')
    assert page.input_value('#input-width') == previous
    page.click('#redo')
    assert page.input_value('#input-width') == '413'
    page.click('#theme')
    page.click('#tab-tools')
    for width in [320, 390, 768, 1366]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.eval_on_selector('#theme', 'e => e.scrollWidth <= e.clientWidth')
    print('PASS  Compare, undo, redo, theme and responsive layout')

    def tool(key, files=None, **fields):
        page.click('#tool-' + key)
        if files:
            page.set_input_files('#tool-files', files)
        for name, value in fields.items():
            if name == 'rotation':
                page.select_option('#rotation', value)
            else:
                page.fill('#' + name, value)
        page.click('#tool-run')
        page.wait_for_function("!document.querySelector('#tool-form').disabled")
        assert page.is_visible('#tool-results button'), page.inner_text('#tool-status')
        with page.expect_download() as result:
            page.locator('#tool-results button').first.click()
        out = folder / (key + '-' + result.value.suggested_filename)
        result.value.save_as(out)
        return out

    with fitz.open(tool('merge', [source, source])) as merged:
        assert len(merged) == 4
    with fitz.open(tool('arrange', source, order='2,1', rotation='90')) as arranged:
        assert arranged[0].rotation == 90 and 'Second' in arranged[0].get_text()
    with ZipFile(tool('split', source)) as pages:
        assert len(pages.namelist()) == 2
    password = 'Sample for testing only'
    with fitz.open(tool('protect', source, password=password, repeat=password)) as protected:
        assert protected.needs_pass and protected.authenticate(password)
        assert 'First' in protected[0].get_text()
    print('PASS  PDF merge, split, rotation, reordering and password round-trip')
    with Image.open(tool('cut', image)) as cut:
        assert cut.getpixel((0, 0))[3] == 0 and cut.getpixel((200, 200))[3] == 255
    with Image.open(tool('qr', message='Example')) as code:
        assert code.width == code.height
    archive = tool('zip', [source, image])
    assert tool('extract', archive).read_bytes() == source.read_bytes()
    print('PASS  Background removal, QR export and ZIP round-trip')


if __name__ == '__main__':
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, TemporaryDirectory() as tmp, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        tab = browser.new_page()
        tab.set_default_timeout(60000)
        errors = []
        tab.on('pageerror', lambda error: errors.append(str(error)))
        check(tab, f'http://127.0.0.1:{server.server_port}/', Path(tmp))
        assert not errors, errors
        browser.close()
        server.shutdown()
