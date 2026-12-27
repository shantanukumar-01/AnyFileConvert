# Contributing

Run the site from the repository root with `python -m http.server 8000 --bind 127.0.0.1`. Use generated fixtures for tests and screenshots. Never include private documents or credentials.

## Add a tool

1. Add the label, summary, FAQ and a local icon in `catalog.js`. Keep the key stable so links and favorites continue working.
2. Add inputs and a processor in `advanced.js` or `tools.js`. Register it in the tool menu and add appropriate file recommendations in `home.js`.
3. Treat filenames, document text and embedded markup as untrusted. Prefer textContent. Restrict input size and refuse unsupported content. Avoid remote processing, third-party scripts and external document references.
4. Add checkpoints to long batches. Restore controls when jobs fail. Include keyboard labels, focus indicators, reduced motion and touch operation.
5. Run `python tests/guides.py` and increment the cache version in `sw.js`. Keep bundled dependency notices alongside vendor files.
6. Run the README test suite. In a pull request, describe affected formats, output validation and any known limitations. Include small-screen screenshots for layout changes.

## Releases

Update VERSION, CHANGELOG.md and the service worker cache version for a release. The workflow tests pull requests with read access. Only successful main-branch runs can publish a missing release tag. Branch protection and Pages deployment settings are managed separately.

## Site owner setup

The default GitHub Pages project URL is built into canonical links. For a domain you own, update the canonical and preview URLs, sitemap generator, guide links and Pages settings together after verifying DNS.

For Google Search Console, add a URL-prefix property for the deployed site. Add Google's exact HTML verification meta tag to the head of index.html, publish, verify and submit sitemap.xml. No ownership token is included in this repository.

The optional page counter is off by default. If enabled by the owner, configure the site code in the final block of home.js, update the privacy notice and cache version, and test with a consenting browser. Only a fixed homepage path goes into the request. The provider receives the network address. Do Not Track and Global Privacy Control disable the integration. No analytics scripts run in the app.
