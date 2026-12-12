# Yen-Han Lin — Personal Portfolio

Live website: https://hanklin9188.github.io/

A bilingual Traditional Chinese / English portfolio for AI / ML engineering, including research manuscripts, ITRI evaluation results, project screenshots, defense demo references, and the original resume.

## Update the website

Edit the files in this repository and push to `main`. GitHub Pages publishes the repository root automatically. No package installation or build step is required.

- `index.html`: page structure and Traditional Chinese content.
- `app.js`: English content, project cards, language switch, and project dialogs.
- `itri.js` and `data/`: evaluation charts, comparisons, and downloadable aggregate data.
- `design-system.css`: centralized color, typography, spacing, motion tokens, layout, and responsive components.
- `publications.css`: concise publication layouts and key experimental result summaries.
- `motion.js`: staged scene entrances, pointer depth, SVG lifecycle, mobile navigation, and scroll progress.
- `demo/preview.html` and `demo/preview.css`: a complete, scrollable read-only export of the defense-demo interface.
- `assets/`: licensed self-hosted Geist font, responsive previews, and the social sharing image.
- `papers/`, `resume/`, `projects/`, `demo/`: PDFs and visual assets.
- `robots.txt`, `sitemap.xml`: search indexing; canonical, Open Graph, Twitter, and Person metadata live in `index.html`.
- `.nojekyll`: serve the static files directly.

## Preview locally

```sh
python -m http.server 8190 --bind 127.0.0.1
```

Open http://127.0.0.1:8190/.

Manuscripts are identified by their current submission status. Evaluation figures retain their measurement definitions and separate experiment settings. The original PDFs and project cover images are preserved.

## Verify changes

```sh
node --test tests/*.test.mjs
python tests/verify_site.py
python tests/verify_site.py --url http://127.0.0.1:8190/
```

The website has no build, lint, framework, package-installation, or type-checking prerequisite. Node tests check benchmark compatibility with current and cached markup; the dependency-free Python check verifies assets, anchors, evaluation consistency, and optional HTTP responses. To check that original research assets stayed unchanged across a revision, add `--baseline <git-ref>`.

The publication summaries focus on matched experimental results from the existing manuscripts. The two previous interactive research illustrations have been removed. The embedded defense preview reuses the original frontend structure, shows the already-public HellaSwag example, and contains no model API, full question catalog, live measurements, or active inference buttons. See [the latest update record](docs/UPDATE-2026-12-13.md) and [the original redesign record](docs/REDESIGN.md).

Geist is distributed under its bundled [SIL Open Font License](assets/fonts/OFL.txt). Original source images remain available; responsive derivatives reduce transfer size without replacing the source files.

When publishing a script or stylesheet change, bump its `?v=` release parameter in `index.html` so visitors receive matching assets. The benchmark script also accepts the previous markup without its newer precision and axis elements.
