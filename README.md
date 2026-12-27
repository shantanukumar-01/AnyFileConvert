# AnyFileConvert

**[Open the live demo ↗](https://shantanukumar-01.github.io/AnyFileConvert/)** · [Download the offline ZIP](https://github.com/shantanukumar-01/AnyFileConvert/archive/refs/heads/main.zip) · [Run the tests](#testing-and-reliability)

Compress files, edit PDF pages, prepare passport photos and convert media on your device. Explore the built-in examples or [open the tool collection](https://shantanukumar-01.github.io/AnyFileConvert/#tools).

[![The AnyFileConvert homepage and tool search](docs/images/home.jpg)](https://shantanukumar-01.github.io/AnyFileConvert/)

## Version 3.0

Start with a file or press **Ctrl / Cmd + K** to search 25 tools. The homepage suggests compatible tools based on common file headers, extensions and media types. Star a tool to keep it nearby. Favorites, recent tools, theme and accent preferences stay in the browser.

[Browse the guides](https://shantanukumar-01.github.io/AnyFileConvert/guides.html) · [Release notes](CHANGELOG.md) · [Developer guide](CONTRIBUTING.md)

- **PDF editor** adds text, highlights, a drawn signature or a watermark as an overlay. It keeps the original page content. It cannot redact text, replace existing words or create certified digital signatures.
- **Document scanner** finds light paper on a contrasting background. Drag its four handles to correct the perspective before exporting PDF or JPEG.
- **Local AI** uses BodyPix for people and an UpscalerJS 2× model for photos up to 1.2 megapixels. Boundaries can be imperfect and enhanced details are estimates. CPU processing can be slow on older devices.
- **More formats** include HEIC stills to JPG, metadata removal via PNG re-encoding, PDF pages to image-based PowerPoint slides, video to GIF and video audio to WebM.
- **Processing controls** support pause, cancellation and retry at safe checkpoints. A single browser encoder or model inference may finish before the action takes effect. Estimates appear after measurable progress. Image comparison supports synchronized zoom.
- **Keyboard** shortcuts include / for search, Escape to close and Ctrl / Cmd + Z or Shift + Z with that modifier for undo and redo.

## Tools and workflows

| Workspace | What you can do |
| --- | --- |
| [Tools](https://shantanukumar-01.github.io/AnyFileConvert/#tools) | Merge PDFs in a chosen file order, split into one PDF per page, rotate or reorder pages, and add an opening password. |
| Slides | Export a basic PPTX as an image-based PDF. This supports simple text, raster images and fills. Review the output for missing or shifted content. |
| Images | Read printed English text with offline OCR, remove a plain connected background, or generate a QR code from text or a URL. |
| Archives | Create a ZIP or select individual files to extract. Only open files you trust. |
| Media | Record an audio or video copy in WebM. Processing runs in real time. Keep the tab visible and check playback before sharing. |
| [Image editor](https://shantanukumar-01.github.io/AnyFileConvert/#pixel) | Compare the original against the export with a draggable divider. Undo and redo edits for the current photo. |
| [Compress](https://shantanukumar-01.github.io/AnyFileConvert/#compress) | Set an optional size per file, see a suggested quality and save a single result or batch ZIP. |

**Quick guides** · [5 MB PowerPoint](compress-ppt-to-5mb.html) · [200 KB PDF](compress-pdf-to-200kb.html) · [50 KB photo](resize-photo-to-50kb.html) · [JPG to PDF](jpg-to-pdf.html) · [Indian passport photo](passport-photo-india.html) · [20 KB image](compress-image-to-20kb.html)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-18181B?style=flat-square&logo=javascript) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=flat-square&logo=tailwindcss)

| Image & Passport Tools | File Converter |
|:---|:---|
| [![Demo portrait with image dimensions and framing controls](docs/images/studio.jpg)](docs/images/studio.jpg) | [![File converter with format shortcuts and a sample queue](docs/images/converter.jpg)](docs/images/converter.jpg) |
| Select **Load Demo Portrait** and choose **India Passport** to prepare a 35 × 45 mm photo. | Select **Try sample files**, then **Convert All** to process four files and download a ZIP. |

## [Compress a PowerPoint, Word document or PDF](https://shantanukumar-01.github.io/AnyFileConvert/#compress)

1. Open **Compress** and select up to 50 PPTX, DOCX, PDF, JPG, PNG or WebP files (100 MB total).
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

Image-heavy files benefit most. The compressor targets embedded JPEG and PNG images in Office files and compatible RGB images in PDFs. It leaves Office slide and document XML intact. It does not re-encode videos or flatten slides into screenshots. For a single file, the app offers a download only when the result is smaller. In batches, unchanged originals are included, unreadable files are flagged and skipped, and savings are measured before ZIP packaging. A mixed selection uses the first file’s presets and one limit per file. Use Custom for any other limit. Image compression may reduce dimensions. Use the image editor when dimensions must stay fixed.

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
2. Run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000). Opening `index.html` directly also supports most workflows, except installation, OCR, GIF encoding and AI models.
3. In **Image & Passport Tools**, select **Load Demo Portrait** or import your own image.
4. In **File Converter**, select **Try sample files** to explore supported conversions, or add your own files.
5. Choose output options and download the result. For photo sheets, print at actual size rather than scaling to fit.

## Architecture

```mermaid
flowchart LR
  A[File selection] --> B[Local format detection]
  B --> C[Tool and settings]
  C --> D[Browser processing]
  D --> E[Preview and download]
```

The service worker caches app assets. It excludes user files. The interface loads specialized model libraries when needed. See [CONTRIBUTING.md](CONTRIBUTING.md) for the module map and release process.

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

Open the hosted site once online and wait for **Ready offline**. Choose **Install app** or your browser’s Add to Home Screen option where supported. The service worker caches app files and English OCR data. Clearing browser storage removes offline access. For updates, increment the cache version in `sw.js` whenever bundled resources change and close existing app tabs after the new worker installs.

Recent downloads stores up to 15 records locally (extension, size and time). Select **Clear history** to erase them. The app also remembers the theme. File contents and passwords are not added to this history.

The application does not require an account for conversions. File processing takes place in the browser. The release bundles its conversion libraries, so the primary workflows are intended to work without a network connection. Never submit confidential files to a deployment whose source or behavior you haven't verified.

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
python tests/workspace.py
python tests/newtools.py
python tests/audit.py
```

### Benchmark snapshot

The local headless Chromium test showed the homepage in 2.04 seconds on one run. The offline asset budget measured 17.73 MB uncompressed. The synthetic 4.47 MB PPTX fixture compressed to 458 KB on Balanced and 775 KB on High quality with a 1 MB target. These are example measurements, not device or file guarantees. Run the tests above to reproduce the checks.

The audit checks named controls, keyboard access, viewport overflow, missing assets and unexpected external startup requests. It is a limited automated check. It does not certify accessibility or security.

### Manual checks

- Load the demo portrait and download a resized image.
- Switch between the image studio and converter; confirm the active navigation indicator.
- Convert the sample files and verify individual and ZIP downloads.
- Try an invalid input and confirm the application handles the error.
- Print a sample photo sheet at actual size and measure its output.

## Known limitations

- PDF text extraction needs selectable text. For scans, export a page as PNG and use Image to text. OCR is English only.
- PDF editing is intended for unsigned, unencrypted documents. Forms, links and bookmarks may change when copying pages. Keep your originals. Password protection needs a secure context.
- PPTX export does not preserve animations, master layouts, embedded video or charts. Legacy PPT needs conversion to PPTX first.
- Background removal works best with a solid border color. Fine hair, shadows or clutter may need manual cleanup elsewhere.
- Media conversion depends on browser decoding and WebM recording support. Small files may grow. The app flags larger results.
- ZIP extraction supports up to 200 entries totaling 100 MB unpacked. Encrypted archives are unsupported.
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

The [additional library notices](vendor/EXTRAS.txt) cover TensorFlow.js, BodyPix, the UpscalerJS model, PptxGenJS, gifenc and heic2any. Icons use [Lucide](vendor/lucide.LICENSE). Additional libraries include Tesseract.js and its English language model, PDFSmaller PDF Encrypt and QR Code Generator. See [third-party notices](vendor/NOTICES.txt). AnyFileConvert uses the client-side libraries listed above. Their bundled code remains subject to their respective original licenses and notices. No open-source license for the project's original code is asserted by this README.

---

**Portfolio project by Shantanu Kumar.**
