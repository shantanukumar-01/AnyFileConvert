"""Offline round-trip tests. Requires Playwright Chromium, Pillow, PyMuPDF, python-pptx and python-docx."""
from pathlib import Path
import os
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import fitz
from PIL import Image
from pptx import Presentation
from pptx.util import Inches
from docx import Document
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
marker = 'Sample project 2026'


def examples(folder):
    photo = folder / 'photo.jpg'
    pic = Image.effect_noise((2900, 1700), 42).convert('RGB')
    pic.paste('red', (0, 0, 850, 450))
    pic.save(photo, quality=97)
    deck = Presentation()
    slide = deck.slides.add_slide(deck.slide_layouts[5])
    slide.shapes.title.text = marker
    slide.shapes.add_picture(str(photo), Inches(1), Inches(2), width=Inches(7))
    deck.slides.add_slide(deck.slide_layouts[5]).shapes.title.text = 'Second'
    deck.save(folder / 'sample.pptx')
    doc = Document()
    doc.add_paragraph(marker)
    doc.add_picture(str(photo), width=Inches(4))
    doc.save(folder / 'sample.docx')
    with fitz.open() as pdf:
        page = pdf.new_page()
        page.insert_text((50, 50), marker)
        page.insert_image(fitz.Rect(20, 80, 560, 450), filename=str(photo))
        pdf.new_page().insert_text((50, 50), 'Second')
        pdf.save(folder / 'sample.pdf')


def check(src, out):
    assert out.stat().st_size < src.stat().st_size
    if src.suffix == '.pdf':
        with fitz.open(out) as pdf:
            assert len(pdf) == 2 and marker in pdf[0].get_text()
            assert 'Second' in pdf[1].get_text()
            image = pdf[0].get_images()[0]
            assert image[2] == 1600
            r, g, b = pdf[0].get_pixmap().pixel(60, 145)
            assert r > 200 and g < 50 and b < 50
    else:
        with ZipFile(src) as a, ZipFile(out) as b:
            assert b.testzip() is None
            for name in a.namelist():
                if '/media/' not in name:
                    assert a.read(name) == b.read(name), name
        if src.suffix == '.pptx':
            deck = Presentation(out)
            assert len(deck.slides) == 2 and deck.slides[0].shapes.title.text == marker
            assert deck.slides[0].shapes[-1].image.size[0] == 1600
        else:
            doc = Document(out)
            assert doc.paragraphs[0].text == marker and len(doc.inline_shapes) == 1
    print(src.suffix, src.stat().st_size, out.stat().st_size, flush=True)


def run(page, folder):
    page.goto((root / 'index.html').as_uri())
    page.locator('#tab-compress').click()
    for ext in ['pptx', 'docx', 'pdf']:
        src = folder / ('sample.' + ext)
        page.set_input_files('#cmp-file', str(src))
        page.locator('#cmp-run').click()
        page.wait_for_function("!document.getElementById('cmp-run').disabled")
        print(page.inner_text('#cmp-status'), flush=True)
        assert page.is_visible('#cmp-download')
        with page.expect_download() as download:
            page.locator('#cmp-download').click()
        out = folder / download.value.suggested_filename
        assert out.name == 'sample-compressed.' + ext
        download.value.save_as(out)
        check(src, out)
    page.set_input_files('#cmp-file', {'name':'old.ppt','mimeType':'application/vnd.ms-powerpoint','buffer':b'test'})
    assert page.is_disabled('#cmp-run') and not page.is_visible('#cmp-download')


if __name__ == '__main__':
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        examples(Path(tmp))
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page = browser.new_page(offline=True)
        page.on('pageerror', lambda e: print(e, flush=True))
        page.set_default_timeout(45000)
        run(page, Path(tmp))
        browser.close()
