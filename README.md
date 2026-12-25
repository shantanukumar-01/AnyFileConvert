# AnyFileConvert

**A browser-based workspace for document conversion, image editing, and passport-photo preparation.**

AnyFileConvert brings everyday file utilities into a single, client-side application. It is designed for students and everyday users who need quick access to file conversions and image preparation without setting up separate desktop applications or creating an account.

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

1. Download or clone this repository.
2. Open `index.html` in a modern browser (Chromium is the tested browser).
3. In **Image & Passport Tools**, select **Load Demo Portrait** or import your own image.
4. In **File Converter**, select **Try sample files** to explore supported conversions, or add your own files.
5. Choose output options and download the result. For photo sheets, print at actual size rather than scaling to fit.

## Technical overview

- **Frontend:** HTML, CSS, JavaScript and Tailwind CSS.
- **Image processing:** Canvas API for resizing, cropping, rendering and compression.
- **Documents and PDFs:** PDF.js, jsPDF and Mammoth.
- **Data conversion:** SheetJS, Marked and browser-native text handling.
- **Batch export:** JSZip.

```text
User selects files ──▶ Browser reads local files
                          │
                  Select conversion or edit
                          │
               Process with Canvas / JS libraries
                          │
                 Preview and download locally
```

The current release is deliberately packaged as a single HTML entry point with bundled client-side libraries. This makes the demo portable and avoids a separate build process.

## Privacy and offline use

The current application does not require a server or user account for conversions. File processing takes place in the browser. The release bundles its conversion libraries, so the primary workflows are intended to work without a network connection. Never submit confidential files to a deployment whose source or behavior you haven't verified.

## Testing and reliability

The previous Chromium test run covered 105 basic input/output conversion combinations and 17 image-size presets, plus offline checks and responsive navigation checks. These are basic functional tests, not a complete guarantee of fidelity or browser compatibility.

Suggested manual checks:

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

- More automated regression and cross-browser tests.
- Improve accessibility and keyboard navigation.
- Split the larger single-file implementation into maintainable modules.
- Explore additional document-format and layout-preservation improvements.

## Third-party libraries

AnyFileConvert uses the client-side libraries listed above. Their bundled code remains subject to their respective original licenses and notices. No open-source license for the project's original code is asserted by this README.

---

**Portfolio project by Shantanu Kumar.**
