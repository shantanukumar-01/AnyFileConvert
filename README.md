# AnyFileConvert

**[Open the live demo ↗](https://shantanukumar-01.github.io/AnyFileConvert/)** · [Download the offline ZIP](https://github.com/shantanukumar-01/AnyFileConvert/archive/refs/heads/main.zip) · [Run the tests](#testing-and-reliability)

Compress presentations, convert documents, resize images and prepare printable passport photos in your browser. The image editor and converter include sample files.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-18181B?style=flat-square&logo=javascript) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=flat-square&logo=tailwindcss)

| Image & Passport Tools | File Converter |
|:---|:---|
| [![Demo portrait with image dimensions and framing controls](docs/images/studio.jpg)](docs/images/studio.jpg) | [![File converter with format shortcuts and a sample queue](docs/images/converter.jpg)](docs/images/converter.jpg) |
| Select **Load Demo Portrait** and choose **India Passport** to prepare a 35 × 45 mm photo. | Select **Try sample files**, then **Convert All** to process four files and download a ZIP. |

## [Compress a PowerPoint, Word document or PDF](https://shantanukumar-01.github.io/AnyFileConvert/#compress)

1. Open **Compress** and select a `.pptx`, `.docx` or `.pdf` file up to 100 MB.
2. Start with **Balanced**. Use **High quality** for fine detail or **Smallest size** for tighter attachment limits.
3. Optionally choose a **Target size** or enter a **Custom** limit in KB or MB. **Off** uses the selected quality alone.
4. Select **Compress file**, compare the two sizes and download the smaller copy. Check the result before sharing it.

Targets are upper limits (1 KB = 1,000 bytes). Compression starts at the selected level and tries lower image quality and resolution only if needed. If the document already fits, keep the original. If the target is missed, check the warning and actual size before downloading.

| File | Target sizes |
| --- | --- |
| PowerPoint | 1, 2, 5, 10, 20, 25, 50 MB |
| Word | 200, 500 KB and 1, 2, 5 MB |
| PDF | 100, 200, 500 KB and 1, 2, 5, 10 MB |
| JPG and WebP | 20, 50, 100, 200, 500 KB and 1 MB |
| Passport photos | 20, 50, 100, 200 KB |

In the image studio, single JPG, WebP and PDF exports preserve the chosen dimensions. If lowering quality cannot meet the limit, the export stops with a warning. Printable sheets are unaffected.

Image-heavy files benefit most. The compressor targets embedded JPEG and PNG images in Office files and compatible RGB images in PDFs. It leaves Office slide and document XML intact. It does not re-encode videos or flatten slides into screenshots. If the result is larger, the original is kept and no download is offered.

Older `.ppt` and `.doc` files need to be saved as `.pptx` and `.docx` in Office first. Avoid signed or encrypted files. Some PDFs use unsupported image encodings or masks, and large documents may exceed browser memory.

## Highlights

| Module | What you can do |
| --- | --- |
| Image studio | Resize, crop, compress and position images; choose from 17 size presets. |
| Passport photo studio | Prepare printable 4×6 photo sheets and adjust resolution. |
| Universal file converter | Convert supported images, documents, spreadsheets, PDFs and text formats. |
| Batch workflow | Queue several files and download converted results individually or as a ZIP. |
| PDF utilities | Render pages, extract selectable text, and combine images into PDFs. |
| Spreadsheet utilities | Export multiple sheets, including separate CSV files in a ZIP. |

## Quick start

No backend, account or build tool is required.

1. Clone the repository or extract the entire ZIP. Keep the JavaScript files and the `vendor/` directory alongside `index.html`.
2. Open `index.html` in a modern browser (Chromium is the tested browser).
3. In **Image & Passport Tools**, select **Load Demo Portrait** or import your own image.
4. In **File Converter**, select **Try sample files** to explore supported conversions, or add your own files.
5. Choose output options and download the result. For photo sheets, print at actual size rather than scaling to fit.

## Technical overview

- **Frontend:** HTML, CSS, JavaScript and Tailwind CSS.
- **Image processing:** Canvas API for resizing, cropping, rendering and compression.
- **Documents and PDFs:** PDF.js, jsPDF, Mammoth and [pdf-lib](vendor/pdf-lib.LICENSE.md).
- **Data conversion:** SheetJS, Marked and browser-native text handling.
- **Batch export:** JSZip.

### How a conversion works

When you select a file, the app uses its extension and media type to offer compatible outputs. Each file has its own queue entry, so you can choose different formats in one batch. For example, PDF.js renders a PDF page into a canvas, the browser encodes the pixels as PNG, and JSZip packages multiple pages into one download.

Photo sheets follow a separate path. The app calculates the print layout from the physical photo dimensions at 300 DPI. Changing the resolution of an individual photo keeps the number of copies on the 4×6 sheet consistent.

## Privacy and offline use

The current application does not require a server or user account for conversions. File processing takes place in the browser. The release bundles its conversion libraries, so the primary workflows are intended to work without a network connection. Never submit confidential files to a deployment whose source or behavior you haven't verified.

## Testing and reliability

The [offline smoke test](tests/smoke.py) checks tab alignment at two viewport widths, the passport layout after a DPI change, and the contents of a four-file ZIP. Run these commands from the repository root with Python 3 in a virtual environment.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

A separate Chromium test run covered 105 basic input/output combinations and 17 image presets. Those checks used sample files. Complex layouts and other browsers can produce different results.

The [compression test](tests/compression.py) generates sample documents, downloads all three results offline, checks the Office XML and reopens the PDF to verify its text and image.

```sh
python -m pip install Pillow PyMuPDF python-pptx python-docx
python tests/compression.py
python tests/targets.py
```

### Manual checks

- Load the demo portrait and download a resized image.
- Switch between the image studio and converter; confirm the active navigation indicator.
- Convert the sample files and verify individual and ZIP downloads.
- Try an invalid input and confirm the application handles the error.
- Print a sample photo sheet at actual size and measure its output.

## Known limitations

- PDF extraction requires selectable text; scanned pages are not OCR-processed.
- Some complex document layouts can change during conversion; Word-compatible DOC exports use HTML.
- Devanagari and Kannada text conversion is excluded to avoid corrupted output.
- Large files can exceed available browser memory.
- Photo dimensions are presets; official requirements need independent verification.
- Physical printing and cross-browser compatibility have not been fully validated.

## Roadmap

- Expand automated tests to cover more formats and browsers.
- Improve accessibility and keyboard navigation.
- Split the larger single-file implementation into maintainable modules.
- Explore additional document-format and layout-preservation improvements.

## Third-party libraries

AnyFileConvert uses the client-side libraries listed above. Their bundled code remains subject to their respective original licenses and notices. No open-source license for the project's original code is asserted by this README.

---

**Portfolio project by Shantanu Kumar.**
