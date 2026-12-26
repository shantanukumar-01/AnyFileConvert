"""Exercise navigation and two workflows in the standalone app with the network off."""
import os
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def verify(page):
    page.goto((ROOT / "index.html").as_uri())
    for width in (390, 1366):
        page.set_viewport_size({"width": width, "height": 850})
        for mode in ("converter", "pixel"):
            page.locator(f"#tab-{mode}").click()
            page.wait_for_function(
                """mode => {
                    const tab = document.querySelector('#tab-' + mode);
                    const highlight = document.querySelector('#nav-liquid-indicator');
                    const a = tab.getBoundingClientRect();
                    const b = highlight.getBoundingClientRect();
                    return tab.getAttribute('aria-pressed') === 'true'
                        && ['x', 'y', 'width', 'height'].every(k => Math.abs(a[k] - b[k]) < 1);
                }""",
                arg=mode,
            )
    print("PASS  Tab selection aligns on mobile and desktop widths")

    page.get_by_text("Load Demo Portrait", exact=True).click()
    page.locator("#preview-canvas").wait_for(state="visible")
    page.get_by_role("button", name="India Passport", exact=False).click()
    assert page.locator("#input-width").input_value() == "413"
    assert page.locator("#input-height").input_value() == "531"
    page.get_by_role("button", name="600", exact=True).click()
    assert "6 copies" in page.locator("#passport-sheet-desc").inner_text()
    print("PASS  Passport layout stays at six photos after the DPI change")

    page.locator("#tab-converter").click()
    page.get_by_text("Try sample files", exact=True).click()
    page.wait_for_function("converterState.queue.length === 4")
    page.locator("#btn-convert-all").click()
    page.wait_for_function("converterState.queue.every(j => j.status === 'done')")
    with page.expect_download() as event:
        page.locator('button[onclick="downloadAllConvertedZip()"]').click()
    with ZipFile(event.value.path()) as archive:
        assert len(archive.namelist()) == 4
        assert archive.testzip() is None
        assert all(item.file_size for item in archive.infolist())
    print("PASS  Four sample files converted and verified in the ZIP")


if __name__ == "__main__":
    with sync_playwright() as automation:
        browser = automation.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page = browser.new_page(offline=True)
        page.set_default_timeout(45000)
        try:
            verify(page)
        finally:
            browser.close()
