# Yen-Han Lin — Personal Portfolio

Live website: https://hanklin9188.github.io/

A bilingual Traditional Chinese / English portfolio for AI / ML engineering, including research manuscripts, ITRI evaluation results, project screenshots, defense demo references, and the original resume.

## Update the website

Edit the files in this repository and push to `main`. GitHub Pages publishes the repository root automatically. No package installation or build step is required.

- `index.html`: page structure and Traditional Chinese content.
- `app.js`: English content, project cards, language switch, and project dialogs.
- `itri.js` and `data/`: evaluation charts, comparisons, and downloadable aggregate data.
- `styles.css`, `narrative.css`, `achievements.css`: layout and responsive styling.
- `papers/`, `resume/`, `projects/`, `demo/`: PDFs and visual assets.
- `.nojekyll`: serve the static files directly.

## Preview locally

```sh
python -m http.server 8190 --bind 127.0.0.1
```

Open http://127.0.0.1:8190/.

Manuscripts are identified by their current submission status. Evaluation figures retain their measurement definitions and separate experiment settings. The original PDFs and project cover images are preserved.