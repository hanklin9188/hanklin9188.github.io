# Yen-Han Lin — Personal Portfolio

Live website: https://hanklin9188.github.io/

A bilingual Traditional Chinese / English portfolio for AI / ML engineering, including research manuscripts, ITRI evaluation results, project screenshots, and the original resume.

## Update the website

Edit the files in this repository and push to `main`. GitHub Pages publishes the repository root automatically. No package installation or build step is required.

- `index.html`: page structure and Traditional Chinese content.
- `app.js`: English content, project cards, language switch, and project dialogs.
- `itri.js` and `data/`: evaluation charts, comparisons, and downloadable aggregate data.
- `design-system.css`: centralized color, typography, spacing, motion tokens, layout, and responsive components.
- `publications.css`: concise publication layouts and key experimental result summaries.
- `motion.js`: staged scene entrances, pointer depth, SVG lifecycle, mobile navigation, and scroll progress.
- `assets/`: licensed self-hosted Geist font, responsive previews, and the social sharing image.
- `papers/`, `resume/`, `projects/`: PDFs and visual assets. The revised resume also includes its editable LaTeX source.
- `robots.txt`, `sitemap.xml`: search indexing; canonical, Open Graph, Twitter, and Person metadata live in `index.html`.
- `.nojekyll`: serve the static files directly.

## Preview locally

```sh
python -m http.server 8190 --bind 127.0.0.1
```

Open http://127.0.0.1:8190/.

Manuscripts are identified by their current submission status. Evaluation figures retain their measurement definitions and separate experiment settings. Research manuscript PDFs and project cover images are preserved; the resume PDF and preview were revised in December 2026.

## Verify changes

```sh
node --test tests/*.test.mjs
python tests/verify_site.py
python tests/verify_site.py --url http://127.0.0.1:8190/
```

The website has no build, lint, framework, package-installation, or type-checking prerequisite. Node tests check benchmark compatibility with current and cached markup; the dependency-free Python check verifies assets, anchors, evaluation consistency, and optional HTTP responses. To check that original research assets stayed unchanged across a revision, add `--baseline <git-ref>`.

When comparing to a baseline before the resume revision, explicitly allow only its two changed artifacts: `--allow-changed resume/Yen-Han-Lin-Resume.pdf --allow-changed resume/resume-preview.webp`. All remaining original assets are still compared. Rebuild the resume with `pdflatex resume/Yen-Han-Lin-Resume.tex`, keeping auxiliary output outside the published checkout, then regenerate its preview.

The publication summaries focus on matched experimental results from the existing manuscripts. The two previous interactive research illustrations have been removed. The thesis demo section, links, preview assets, and associated scripts/styles have been removed at the owner’s request. See [the latest update record](docs/UPDATE-2026-12-13.md) and [the original redesign record](docs/REDESIGN.md).

Geist is distributed under its bundled [SIL Open Font License](assets/fonts/OFL.txt). Original source images remain available; responsive derivatives reduce transfer size without replacing the source files.

When publishing a script or stylesheet change, bump its `?v=` release parameter in `index.html` so visitors receive matching assets. The benchmark script also accepts the previous markup without its newer precision and axis elements.
