# Yen-Han Lin — Personal Portfolio

Live website: https://hanklin9188.github.io/

A bilingual Traditional Chinese / English portfolio for AI / ML engineering, including research manuscripts, ITRI evaluation results, project screenshots, defense demo references, and the original resume.

## Update the website

Edit the files in this repository and push to `main`. GitHub Pages publishes the repository root automatically. No package installation or build step is required.

- `index.html`: page structure and Traditional Chinese content.
- `app.js`: English content, project cards, language switch, and project dialogs.
- `itri.js` and `data/`: evaluation charts, comparisons, and downloadable aggregate data.
- `design-system.css`: centralized color, typography, spacing, motion tokens, layout, and responsive components.
- `research.css`: research case studies, mathematical notes, and scientific controls.
- `research-models.mjs`: pure synthetic recoverability and toy sharing calculations.
- `research.js`: lazily initialized rank/spectrum and layer-sharing interactions.
- `motion.js`: SVG motion lifecycle, mobile menu, active navigation, deep links, and scroll progress.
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

The website has no build, lint, framework, package-installation, or type-checking prerequisite. Node tests check the scientific model; the dependency-free Python check verifies assets, anchors, evaluation consistency, and optional HTTP responses. To check that original research assets stayed unchanged across a revision, add `--baseline <git-ref>`.

The recoverability lab uses a diagonal synthetic matrix construction of Theorem 4.2 from the existing FAD manuscript. It is labeled as synthetic and is separate from all model measurements. The sharing explorer uses an eight-layer toy architecture, not measured or optimized bank assignments. See [the redesign and validation record](docs/REDESIGN.md) for implementation decisions, source boundaries, and measured performance.

Geist is distributed under its bundled [SIL Open Font License](assets/fonts/OFL.txt). Original source images remain available; responsive derivatives reduce transfer size without replacing the source files.

When publishing a script or stylesheet change, bump its `?v=` release parameter in `index.html` so visitors receive matching assets. The benchmark script also accepts the previous markup without its newer precision and axis elements.
