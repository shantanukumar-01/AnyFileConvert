window.catalog={
  "compress": {
    "title": "Compress files",
    "group": "Essentials",
    "icon": "shrink",
    "summary": "Reduce size with quality presets or a KB or MB target.",
    "body": "Use one file or a mixed batch. Pick a quality level, set an optional size and compare the results before downloading.",
    "q": "Will it always reach my limit?",
    "a": "Some content cannot be compressed enough. Check the warning and the actual result before sending it."
  },
  "pixel": {
    "title": "Image studio",
    "group": "Images",
    "icon": "image",
    "summary": "Resize, crop and compare photos before saving.",
    "body": "Load a photo and set the pixel dimensions, framing and export type. Use Compare to inspect the result.",
    "q": "Can I keep the dimensions fixed?",
    "a": "Yes. Size targets in Image studio adjust quality and warn when the limit cannot be met at the chosen dimensions."
  },
  "converter": {
    "title": "File converter",
    "group": "Essentials",
    "icon": "repeat-2",
    "summary": "Convert documents, images and spreadsheets in batches.",
    "body": "Add your files and choose the output format for each row. Select Convert All to prepare the downloads.",
    "q": "Can I mix formats?",
    "a": "Yes. Each input has its own list of compatible formats."
  },
  "edit": {
    "title": "Edit PDF",
    "group": "PDF",
    "icon": "file-pen-line",
    "summary": "Add text, highlights, signatures or a watermark.",
    "body": "Open a PDF, choose a page and select a mark. Tap to add text or drag to highlight or sign. Save a new PDF.",
    "q": "Does this replace existing text?",
    "a": "No. It adds visual annotations over existing content. Do not use these marks to redact information."
  },
  "scan": {
    "title": "Document scanner",
    "group": "Images",
    "icon": "scan-line",
    "summary": "Straighten a page photo and correct perspective.",
    "body": "Use a well-lit photo on a contrasting surface. Check the four corners, adjust them and preview before saving as PDF or JPG.",
    "q": "Can I use my phone camera?",
    "a": "Choose a photo from the camera or gallery where your browser supports it."
  },
  "portrait": {
    "title": "AI portrait cutout",
    "group": "Images",
    "icon": "scan-face",
    "summary": "Remove the background around people.",
    "body": "Select a clear portrait. Let the local model find the person and review the transparent PNG.",
    "q": "What about product shots?",
    "a": "For objects with solid backdrops choose Remove background. Fine hair and complex edges can be imperfect."
  },
  "upscale": {
    "title": "AI upscale 2\u00d7",
    "group": "Images",
    "icon": "maximize-2",
    "summary": "Double the dimensions of a small image.",
    "body": "Choose a small image, run the local model and inspect the PNG. Smaller inputs finish faster.",
    "q": "Are the extra details exact?",
    "a": "No. The neural model estimates new pixels and can alter fine detail."
  },
  "passport": {
    "title": "Passport photos",
    "group": "Images",
    "icon": "contact",
    "summary": "Format a portrait and print a 4 \u00d7 6 sheet.",
    "body": "Select a country preset, align your face and inspect the print size before saving a sheet.",
    "q": "Does a preset ensure acceptance?",
    "a": "Check the requirements from the organization receiving your photo."
  },
  "merge": {
    "title": "Merge PDFs",
    "group": "PDF",
    "icon": "combine",
    "summary": "Combine several documents in your chosen order.",
    "body": "Select two or more PDFs and enter the file numbers in order. Review the final page count.",
    "q": "Can I mix portrait and landscape pages?",
    "a": "Yes. Pages keep their original dimensions."
  },
  "split": {
    "title": "Split PDF",
    "group": "PDF",
    "icon": "split",
    "summary": "Save each page as a separate PDF in a ZIP.",
    "body": "Select a document and split the pages. Extract the ZIP to access each page.",
    "q": "How many pages can I split?",
    "a": "Use a file with up to 200 pages and keep the unpacked output below 150 MB."
  },
  "arrange": {
    "title": "Reorder and rotate PDF",
    "group": "PDF",
    "icon": "rotate-cw",
    "summary": "Select pages, change order or rotate them.",
    "body": "Enter page numbers separated by commas and choose a clockwise rotation. Download a new copy.",
    "q": "Can I keep only certain pages?",
    "a": "Yes. Enter just those page numbers in your preferred order."
  },
  "protect": {
    "title": "Protect PDF",
    "group": "PDF",
    "icon": "lock-keyhole",
    "summary": "Set an opening password for an unsigned PDF.",
    "body": "Choose an unencrypted PDF, enter a new password twice and keep your original until you have checked the protected copy.",
    "q": "Is the password stored in recent activity?",
    "a": "No. It is not added to download history."
  },
  "deck": {
    "title": "PDF to PowerPoint",
    "group": "PDF",
    "icon": "presentation",
    "summary": "Turn each page into a full-slide image.",
    "body": "Open a PDF with up to 80 pages. Save a PPTX and review each slide in your presentation app.",
    "q": "Is the text editable?",
    "a": "The PDF pages are images. You can move or annotate them as slide objects."
  },
  "slides": {
    "title": "PowerPoint to PDF",
    "group": "PDF",
    "icon": "file-sliders",
    "summary": "Render simple PPTX slides as PDF pages.",
    "body": "Select a PPTX containing text and pictures. Preview the result in your PDF reader before submitting.",
    "q": "Will my animations play?",
    "a": "No. The PDF contains still images. Charts, themes and complex elements may differ or be missing."
  },
  "ocr": {
    "title": "Image to text",
    "group": "Images",
    "icon": "scan-text",
    "summary": "Read printed English text from a photo.",
    "body": "Choose a sharp image of English print. Check the recognized text and edit any mistakes before saving it.",
    "q": "Does this support handwriting?",
    "a": "Printed text works best. Always check the result against the original."
  },
  "clean": {
    "title": "Remove metadata",
    "group": "Images",
    "icon": "shield-check",
    "summary": "Export a fresh PNG without camera or GPS tags.",
    "body": "Select a photo to decode and re-encode the visible pixels. Download the fresh PNG.",
    "q": "Does this hide visible personal details?",
    "a": "No. Crop or cover identifying details before sharing."
  },
  "heic": {
    "title": "HEIC to JPG",
    "group": "Images",
    "icon": "images",
    "summary": "Convert a compatible iPhone photo to JPEG.",
    "body": "Choose a HEIC or HEIF still photo. Download the JPEG and check the orientation and colors.",
    "q": "Are Live Photos preserved?",
    "a": "Only a still image is exported."
  },
  "cut": {
    "title": "Remove background",
    "group": "Images",
    "icon": "eraser",
    "summary": "Cut out a plain background using color tolerance.",
    "body": "Choose an image with a solid border color. Adjust tolerance to remove more or less of the background.",
    "q": "Will it handle a busy scene?",
    "a": "For a portrait on a complex background, try AI portrait cutout instead."
  },
  "video": {
    "title": "Compress video",
    "group": "Media",
    "icon": "film",
    "summary": "Record a smaller WebM video in real time.",
    "body": "Select a video and resolution, then keep the browser tab visible until playback finishes.",
    "q": "Will the result always be smaller?",
    "a": "Some videos are already efficient. Compare the output with the original before saving."
  },
  "audio": {
    "title": "Compress audio",
    "group": "Media",
    "icon": "audio-lines",
    "summary": "Choose a bitrate and save WebM audio.",
    "body": "Select an audio file and bitrate. Leave the tab visible while it records and check playback.",
    "q": "Which settings save the most space?",
    "a": "A lower bitrate usually saves more space but can reduce clarity."
  },
  "gif": {
    "title": "Video to GIF",
    "group": "Media",
    "icon": "clapperboard",
    "summary": "Choose resolution, frame rate and clip length.",
    "body": "Choose a video and select the first few seconds to encode. Use fewer frames for a smaller animation.",
    "q": "Is sound included?",
    "a": "GIF files contain only images."
  },
  "soundtrack": {
    "title": "Extract audio",
    "group": "Media",
    "icon": "audio-waveform",
    "summary": "Save a video\u2019s audio as a separate WebM file.",
    "body": "Choose a video with audio and set the bitrate. Keep the tab visible during playback.",
    "q": "Is the original audio copied unchanged?",
    "a": "Audio is recorded again in the browser as WebM."
  },
  "zip": {
    "title": "Create ZIP",
    "group": "Utilities",
    "icon": "folder-archive",
    "summary": "Package related files in a single archive.",
    "body": "Choose multiple files and create a ZIP. Inspect the archive before sharing.",
    "q": "Why is my ZIP about the same size?",
    "a": "Already compressed images, video and many documents may shrink very little."
  },
  "extract": {
    "title": "Extract ZIP",
    "group": "Utilities",
    "icon": "folder-open",
    "summary": "Browse an archive and download individual entries.",
    "body": "Open a ZIP and choose the entries you need. Open only files from sources you trust.",
    "q": "What are the limits?",
    "a": "Up to 200 entries and 100 MB unpacked. Encrypted archives are unsupported."
  },
  "qr": {
    "title": "QR code",
    "group": "Utilities",
    "icon": "qr-code",
    "summary": "Encode a link or short message as a PNG.",
    "body": "Enter the link or message, create a QR code and scan it with your phone before sharing.",
    "q": "Can I change its destination later?",
    "a": "The data is stored directly in the image. Generate a new code if it changes."
  }
};
window.icons={
  "shrink": " <svg aria-hidden=\"true\" class=\"lucide lucide-shrink\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m15 15 6 6m-6-6v4.8m0-4.8h4.8\" /> <path d=\"M9 19.8V15m0 0H4.2M9 15l-6 6\" /> <path d=\"M15 4.2V9m0 0h4.8M15 9l6-6\" /> <path d=\"M9 4.2V9m0 0H4.2M9 9 3 3\" /> </svg> ",
  "image": " <svg aria-hidden=\"true\" class=\"lucide lucide-image\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /> <circle cx=\"9\" cy=\"9\" r=\"2\" /> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" /> </svg> ",
  "repeat-2": " <svg aria-hidden=\"true\" class=\"lucide lucide-repeat-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m2 9 3-3 3 3\" /> <path d=\"M13 18H7a2 2 0 0 1-2-2V6\" /> <path d=\"m22 15-3 3-3-3\" /> <path d=\"M11 6h6a2 2 0 0 1 2 2v10\" /> </svg> ",
  "file-pen-line": " <svg aria-hidden=\"true\" class=\"lucide lucide-file-pen-line\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m18 5-2.414-2.414A2 2 0 0 0 14.172 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2\" /> <path d=\"M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\" /> <path d=\"M8 18h1\" /> </svg> ",
  "scan-line": " <svg aria-hidden=\"true\" class=\"lucide lucide-scan-line\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /> <path d=\"M7 12h10\" /> </svg> ",
  "scan-face": " <svg aria-hidden=\"true\" class=\"lucide lucide-scan-face\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /> <path d=\"M8 14s1.5 2 4 2 4-2 4-2\" /> <path d=\"M9 9h.01\" /> <path d=\"M15 9h.01\" /> </svg> ",
  "maximize-2": " <svg aria-hidden=\"true\" class=\"lucide lucide-maximize-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <polyline points=\"15 3 21 3 21 9\" /> <polyline points=\"9 21 3 21 3 15\" /> <line x1=\"21\" x2=\"14\" y1=\"3\" y2=\"10\" /> <line x1=\"3\" x2=\"10\" y1=\"21\" y2=\"14\" /> </svg> ",
  "contact": " <svg aria-hidden=\"true\" class=\"lucide lucide-contact\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M16 2v2\" /> <path d=\"M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2\" /> <path d=\"M8 2v2\" /> <circle cx=\"12\" cy=\"11\" r=\"3\" /> <rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\" /> </svg> ",
  "combine": " <svg aria-hidden=\"true\" class=\"lucide lucide-combine\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M10 18H5a3 3 0 0 1-3-3v-1\" /> <path d=\"M14 2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2\" /> <path d=\"M20 2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2\" /> <path d=\"m7 21 3-3-3-3\" /> <rect x=\"14\" y=\"14\" width=\"8\" height=\"8\" rx=\"2\" /> <rect x=\"2\" y=\"2\" width=\"8\" height=\"8\" rx=\"2\" /> </svg> ",
  "split": " <svg aria-hidden=\"true\" class=\"lucide lucide-split\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M16 3h5v5\" /> <path d=\"M8 3H3v5\" /> <path d=\"M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3\" /> <path d=\"m15 9 6-6\" /> </svg> ",
  "rotate-cw": " <svg aria-hidden=\"true\" class=\"lucide lucide-rotate-cw\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8\" /> <path d=\"M21 3v5h-5\" /> </svg> ",
  "lock-keyhole": " <svg aria-hidden=\"true\" class=\"lucide lucide-lock-keyhole\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"12\" cy=\"16\" r=\"1\" /> <rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\" /> <path d=\"M7 10V7a5 5 0 0 1 10 0v3\" /> </svg> ",
  "presentation": " <svg aria-hidden=\"true\" class=\"lucide lucide-presentation\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2 3h20\" /> <path d=\"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3\" /> <path d=\"m7 21 5-5 5 5\" /> </svg> ",
  "file-sliders": " <svg aria-hidden=\"true\" class=\"lucide lucide-file-sliders\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /> <path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /> <path d=\"M8 12h8\" /> <path d=\"M10 11v2\" /> <path d=\"M8 17h8\" /> <path d=\"M14 16v2\" /> </svg> ",
  "scan-text": " <svg aria-hidden=\"true\" class=\"lucide lucide-scan-text\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /> <path d=\"M7 8h8\" /> <path d=\"M7 12h10\" /> <path d=\"M7 16h6\" /> </svg> ",
  "shield-check": " <svg aria-hidden=\"true\" class=\"lucide lucide-shield-check\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" /> </svg> ",
  "images": " <svg aria-hidden=\"true\" class=\"lucide lucide-images\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 22H4a2 2 0 0 1-2-2V6\" /> <path d=\"m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18\" /> <circle cx=\"12\" cy=\"8\" r=\"2\" /> <rect width=\"16\" height=\"16\" x=\"6\" y=\"2\" rx=\"2\" /> </svg> ",
  "eraser": " <svg aria-hidden=\"true\" class=\"lucide lucide-eraser\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21\" /> <path d=\"M22 21H7\" /> <path d=\"m5 11 9 9\" /> </svg> ",
  "film": " <svg aria-hidden=\"true\" class=\"lucide lucide-film\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M7 3v18\" /> <path d=\"M3 7.5h4\" /> <path d=\"M3 12h18\" /> <path d=\"M3 16.5h4\" /> <path d=\"M17 3v18\" /> <path d=\"M17 7.5h4\" /> <path d=\"M17 16.5h4\" /> </svg> ",
  "audio-lines": " <svg aria-hidden=\"true\" class=\"lucide lucide-audio-lines\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2 10v3\" /> <path d=\"M6 6v11\" /> <path d=\"M10 3v18\" /> <path d=\"M14 8v7\" /> <path d=\"M18 5v13\" /> <path d=\"M22 10v3\" /> </svg> ",
  "clapperboard": " <svg aria-hidden=\"true\" class=\"lucide lucide-clapperboard\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z\" /> <path d=\"m6.2 5.3 3.1 3.9\" /> <path d=\"m12.4 3.4 3.1 4\" /> <path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\" /> </svg> ",
  "audio-waveform": " <svg aria-hidden=\"true\" class=\"lucide lucide-audio-waveform\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2\" /> </svg> ",
  "folder-archive": " <svg aria-hidden=\"true\" class=\"lucide lucide-folder-archive\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"15\" cy=\"19\" r=\"2\" /> <path d=\"M20.9 19.8A2 2 0 0 0 22 18V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5.1\" /> <path d=\"M15 11v-1\" /> <path d=\"M15 17v-2\" /> </svg> ",
  "folder-open": " <svg aria-hidden=\"true\" class=\"lucide lucide-folder-open\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\" /> </svg> ",
  "qr-code": " <svg aria-hidden=\"true\" class=\"lucide lucide-qr-code\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\" /> <rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" /> <path d=\"M21 16h-3a2 2 0 0 0-2 2v3\" /> <path d=\"M21 21v.01\" /> <path d=\"M12 7v3a2 2 0 0 1-2 2H7\" /> <path d=\"M3 12h.01\" /> <path d=\"M12 3h.01\" /> <path d=\"M12 16v.01\" /> <path d=\"M16 12h1\" /> <path d=\"M21 12v.01\" /> <path d=\"M12 21v-1\" /> </svg> ",
  "star": " <svg aria-hidden=\"true\" class=\"lucide lucide-star\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" /> </svg> ",
  "search": " <svg aria-hidden=\"true\" class=\"lucide lucide-search\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" /> </svg> ",
  "cloud-upload": " <svg aria-hidden=\"true\" class=\"lucide lucide-cloud-upload\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 13v8\" /> <path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"m8 17 4-4 4 4\" /> </svg> ",
  "arrow-up-right": " <svg aria-hidden=\"true\" class=\"lucide lucide-arrow-up-right\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M7 7h10v10\" /> <path d=\"M7 17 17 7\" /> </svg> ",
  "chevron-right": " <svg aria-hidden=\"true\" class=\"lucide lucide-chevron-right\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m9 18 6-6-6-6\" /> </svg> ",
  "clock": " <svg aria-hidden=\"true\" class=\"lucide lucide-clock\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"12\" cy=\"12\" r=\"10\" /> <polyline points=\"12 6 12 12 16 14\" /> </svg> ",
  "x": " <svg aria-hidden=\"true\" class=\"lucide lucide-x\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" /> </svg> ",
  "house": " <svg aria-hidden=\"true\" class=\"lucide lucide-house\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" /> </svg> ",
  "shield": " <svg aria-hidden=\"true\" class=\"lucide lucide-shield\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> </svg> ",
  "palette": " <svg aria-hidden=\"true\" class=\"lucide lucide-palette\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" /> <path d=\"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z\" /> </svg> "
};
