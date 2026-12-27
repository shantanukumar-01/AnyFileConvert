"""Local browser tests for the homepage, annotations, scans and offline models."""
import os
import threading
import time
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import fitz
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


def check(p, url, folder):
    sample = folder / 'scan.png'
    image = Image.new('RGB', (380, 310), '#112034')
    draw = ImageDraw.Draw(image)
    draw.polygon([(30, 50), (312, 15), (352, 250), (37, 292)], fill='white')
    draw.text((100, 125), 'Sample for cropping', fill='black')
    image.save(sample)
    doc = folder / 'pages.pdf'
    with fitz.open() as pdf:
        for title in ['Page one', 'Page two']:
            pdf.new_page().insert_text((40, 50), title)
        pdf.save(doc)

    start = time.monotonic()
    p.goto(url)
    p.wait_for_selector('#go-edit')
    print('Homepage visible in %.2fs' % (time.monotonic()-start))
    p.wait_for_function('navigator.serviceWorker.controller !== null')
    p.context.set_offline(True)
    p.reload()
    p.locator('#finder').fill('watermark')
    assert p.is_visible('#go-edit')
    p.locator('#go-edit + button').click()
    p.get_by_role('button', name='Favorites', exact=True).click()
    assert p.is_visible('#go-edit')
    p.keyboard.press('Control+k')
    p.fill('#command', 'metadata')
    p.keyboard.press('Enter')
    assert p.inner_text('#tool-title') == 'Remove metadata'
    p.click('#tab-home')
    p.set_input_files('#incoming', sample)
    p.click('#go-scan')
    assert p.eval_on_selector('#tool-files','e=>e.files.length') == 1
    print('PASS  Offline search, favorites, keyboard shortcuts and automatic routing')

    def run():
        p.click('#tool-run')
        p.wait_for_function("!document.querySelector('#tool-form').disabled")
        print(p.inner_text('#tool-status'))
        assert not p.inner_text('#tool-status').startswith('Unable')

    def download(selector):
        with p.expect_download() as d:
            p.locator(selector).first.click()
        out = folder / d.value.suggested_filename
        d.value.save_as(out)
        return out

    run()
    p.click('#preview-scan')
    width = p.eval_on_selector('#visual-out canvas','e=>e.width')
    assert 260 < width < 355, width
    with fitz.open(download('#save-edit')) as pdf:
        assert len(pdf) == 1
    p.click('#tool-edit')
    p.set_input_files('#tool-files',doc)
    run()
    p.fill('#caption','Annotation')
    p.click('#sheet',position={'x':90, 'y':110})
    p.click('#next-page')
    p.wait_for_function("document.querySelector('#page-num').textContent.startsWith('2')")
    p.select_option('#mark','Watermark')
    p.click('#sheet')
    with fitz.open(download('#save-edit')) as pdf:
        assert len(pdf) == 2
        assert all(page.get_images() and 'Page' in page.get_text() for page in pdf)
    p.click('#tool-deck')
    p.set_input_files('#tool-files',doc)
    run()
    with ZipFile(download('#tool-results button')) as z:
        assert 'ppt/slides/slide2.xml' in z.namelist()
        assert z.testzip() is None
    print('PASS  Scanner, annotations and PowerPoint export')

    tiny = folder / 'mini.png'
    image.resize((40,32)).save(tiny)
    p.click('#tool-upscale')
    p.set_input_files('#tool-files',tiny)
    run()
    with Image.open(download('#tool-results button')) as out:
        assert out.size == (80,64)
    print('PASS  Offline 2x model')
    p.goto(url+'index.html?tool=compress')
    p.set_input_files('#cmp-file',[sample,doc])
    p.evaluate("""()=>{
        document.querySelector('#cmp-run').click();
        document.querySelector('#mode-compress .job-controls button').click()
    }""")
    p.wait_for_function("document.querySelector('#mode-compress .job-controls span').textContent==='Paused'")
    p.get_by_role('button',name='Cancel',exact=True).click()
    p.get_by_role('button',name='Retry',exact=True).click()
    p.wait_for_selector('#cmp-download',state='visible')
    print('PASS  Pause, cancel and retry')


if __name__ == '__main__':
    handler=partial(SimpleHTTPRequestHandler,directory=str(root))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,TemporaryDirectory() as tmp,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        p=browser.new_page()
        p.set_default_timeout(60000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        check(p,f'http://127.0.0.1:{server.server_port}/',Path(tmp))
        assert not errors,errors
        browser.close()
        server.shutdown()
