"""Run with the dependencies in compression.py."""
from compression import examples, root, os, Path, TemporaryDirectory, sync_playwright, Image, Presentation, Document, fitz, marker


def verify(page, folder):
    page.goto((root / 'index.html').as_uri() + '#compress')
    page.set_viewport_size({'width': 390, 'height': 850})
    panel = page.locator('#cmp-limit')

    def choose(label):
        panel.get_by_role('button', name=label, exact=True).click()

    def compress(expected):
        page.locator('#cmp-run').click()
        page.wait_for_function("!document.querySelector('#cmp-run').disabled")
        status = page.inner_text('#cmp-status')
        print(status, flush=True)
        assert expected in status

    for ext, level, choice, size in [('pptx','light','1 MB',1000000),
                                     ('docx','balanced','200 KB',200000),
                                     ('pdf','strong','100 KB',100000)]:
        page.set_input_files('#cmp-file', folder / ('sample.' + ext))
        assert panel.locator('[aria-pressed=true]').inner_text() == 'Off'
        page.locator(f'input[value="{level}"][name=level]').check()
        choose(choice)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        compress('Target met')
        with page.expect_download() as d:
            page.locator('#cmp-download').click()
        out = folder / d.value.suggested_filename
        d.value.save_as(out)
        print(out.name, out.stat().st_size, flush=True)
        assert out.stat().st_size <= size
        if ext == 'pptx':
            assert Presentation(out).slides[0].shapes.title.text == marker
        elif ext == 'docx':
            assert Document(out).paragraphs[0].text == marker
        else:
            with fitz.open(out) as pdf:
                assert marker in pdf[0].get_text()
    choose('Custom')
    assert not page.is_visible('#cmp-download')
    panel.locator('input').fill('0')
    compress('positive')
    panel.locator('select').select_option(label='MB')
    panel.locator('input').fill('5')
    compress('Already within')
    panel.locator('input').fill('0.001')
    compress('Target missed')
    choose('Off')
    assert page.locator('input[name=level]:checked').input_value() == 'strong'

    page.locator('#tab-pixel').click()
    page.get_by_text('Load Demo Portrait', exact=True).click()
    page.locator('#preview-canvas').wait_for(state='visible')
    panel = page.locator('#img-limit')
    choose('500 KB')
    page.get_by_role('button', name='India Passport', exact=False).click()
    assert panel.locator('button').all_text_contents() == ['Off','20 KB','50 KB','100 KB','200 KB','Custom']
    for fmt in ('jpeg','webp'):
        page.locator(f'[data-fmt-btn="image/{fmt}"]').click()
        choose('20 KB')
        with page.expect_download() as d:
            page.locator('#btn-download-pixel').click()
        out = folder / d.value.suggested_filename
        d.value.save_as(out)
        print(out.name, out.stat().st_size, flush=True)
        assert out.stat().st_size <= 20000
        with Image.open(out) as photo:
            assert photo.size == (413,531)
    page.locator('[data-fmt-btn="image/png"]').click()
    assert not panel.is_visible() and page.is_visible('#img-limit-hint')


if __name__ == '__main__':
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        examples(Path(tmp))
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page = browser.new_page(offline=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(90000)
        verify(page, Path(tmp))
        assert not errors, errors
        browser.close()
