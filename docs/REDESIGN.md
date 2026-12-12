# Portfolio redesign and validation

Website: https://hanklin9188.github.io/

Validation date: December 13, 2026 (Asia/Taipei).

## Audit and visual direction

The starting website already contained the resume, two manuscripts, aggregate ITRI measurements, thesis-defense demo references, and four engineering projects. Its limitations were three overlapping style sheets, inconsistent green surfaces, a decorative canvas render loop, PDF-led research presentation, and navigation that disappeared on small screens.

The redesign preserves the identity and factual narrative. The name remains the primary headline; the supplied motto remains unchanged. It uses obsidian backgrounds, titanium text, restrained electric blue interaction states, and emerald for measured improvements. Research, benchmark, project, and CV sections use different editorial structures rather than repeating a bento grid.

References consulted: [Linear](https://linear.app/) for restrained interface hierarchy; [Vercel](https://vercel.com/) for engineering grids; [Apple](https://www.apple.com/macbook-pro/) for staged visual hierarchy; [Distill](https://distill.pub/) for inspectable scientific explanation; [Transformer Circuits](https://transformer-circuits.pub/) for research reading structure; [DeepMind](https://deepmind.google/) and [NVIDIA Technical Blog](https://developer.nvidia.com/blog/) for research and performance presentation; [Karpathy](https://karpathy.ai/) for direct personal identity; and [Lusion](https://lusion.co/) for restrained motion intent. Awwwards was inaccessible to the reference-fetch tool. No reference layout or third-party illustration was copied.

## Implementation

- Replaced the three overlapping style sheets with `design-system.css` and `research.css`. Centralized semantic colors, spacing, radii, easing, timing, and typography; formatted source for maintenance.
- Self-hosted a 29.8 KB Latin subset of the variable Geist font, with system CJK fallbacks and its SIL Open Font License. No external font stylesheet is required.
- Replaced the decorative canvas with an original SVG shared-bank/private-adapter schematic. Continuous propagation is slow, pausable, paused offscreen or in hidden tabs, and suppressed by `prefers-reduced-motion`.
- Added sticky active-section navigation, a keyboard-accessible mobile menu, Escape handling, deep links that open containing details, and a scroll progress line. No scroll hijacking or content-hiding reveal gate.
- Added separate FAD and sharing case studies with inspectable method, contribution, implementation, evidence, original architecture, and limitation sections.
- Added a rank/spectrum interaction with a conditional error floor and an eight-layer FFN-sharing explorer. The scientific calculations live in a small pure module and initialize shortly before the research section enters view.
- Kept ITRI's three headline achievements and compact model comparison, with the full dashboard collapsed initially. Added precision filtering, three memory metrics, zero-based axes, explicit units, teacher baseline labels, accessible result summaries, and chart interpolation.
- Kept all four engineering projects, implemented/pending distinctions, original covers, original resume, and defense demo references. Added responsive preview derivatives; original images and PDFs remain unchanged.
- Added canonical, Open Graph, Twitter, Person JSON-LD, a 1200 x 630 custom share image, favicon, sitemap, and robots file.

## Scientific and publication boundaries

Only already-public website material and the existing linked manuscripts were used to develop the research explanation. No new private research repository material, model weights, proprietary question text, or individual predictions were added.

The FAD lab illustrates the existing manuscript's Theorem 4.2 (PDF page 5). Fix inputs, bank output, scalar, teacher targets, and geometry. With `P_X = X†X` and `Y = Σ^(-1/2) Bᵀ (T − Fg)`, the unnormalized conditional optimum is:

```text
D*(rho) = ||Y (I - P_X)||_F^2 + sum_{i > rho} sigma_i(Y P_X)^2.
```

Its diagonal synthetic construction uses singular values `[4, 3.1, 2.4, 1.8, 1.3, 0.9, 0.55, 0.25]` and input-inaccessible error `2.4`. At rank 0 the total error is `39.875`; at rank 8 it is `2.4`. These are mathematical illustration values, not checkpoint errors, benchmark results, or end-to-end guarantees. The diagram has its own descriptive label, axes, and a persistent synthetic-data badge.

The sharing explorer preserves eight logical layers and eight private adapters while changing the number of stored FFN banks. Its assignments are illustrative, not cost-optimized experiment outputs. It does not equate bank reduction with parameter reduction or latency speedup.

The original 24 ITRI records remain unchanged. The three headline reductions retain their original scopes: teacher BF16 to FAD student FP8 combines structural sharing with quantization; allocated and peak VRAM are separate measurements. Five-fold validation/evaluation, same-request adaptive comparisons, throughput units, and the separate June experiment remain explained. The thesis demo remains clearly labeled as a Mock preview, separate from current GPU evaluation.

Manuscripts retain submission labels. No acceptance status, employment title, C++ proficiency, or additional project performance result was invented. This repository did not contain a C++ notes collection, so no empty technical-notes section was added.

## Verification

### Browser interaction and responsive review

Reviewed at 1920 x 1080, 1440 x 900, 1280 x 800, 768 x 1024, and 390 x 844. All five had no full-page horizontal overflow, including when the research and experimental details were expanded. Also reviewed Chinese and English layouts, source image loading, focus states, the native dialog, and the visible SVG/benchmark content.

- All 28 model-scale x inference-mode x metric combinations rendered finite values and a zero-based chart axis.
- BF16, FP8, and FP4 filtering each returned student and teacher rows.
- All four project dialogs opened and closed with Escape; focus returned to the source button.
- Project filters returned 1 model-research project and 3 systems projects; all-project view returned 4.
- Rank keyboard controls reached both endpoints, with rank 8 retaining the `2.4` error floor.
- Selecting layer 7 in the three-bank toy highlighted its bank shared by layers 5, 6, and 7.
- Mobile navigation opened, navigated, and closed; deep links opened the requested research notes.
- Animation pause/resume toggled its accessible state. Reduced-motion handling is implemented in both CSS and lifecycle code.
- No page console errors or failed images were observed.

The first review found a spectrum clipped by its aspect-ratio/minimum-height interaction on mobile; this was fixed and retested. A narrow-card caption collision was corrected. Lighthouse also identified initial forced layout in scroll-progress initialization and a visible-label/accessibility-name mismatch; both were corrected.

### Automated checks

`node --test tests/research-models.test.mjs`: 3 tests passed. They verify the diagonal conditional construction at all ranks, marginal spectral error reduction and the inaccessible floor, invalid ranks, and the toy's exact bank budget with preserved depth.

`python tests/verify_site.py --url http://127.0.0.1:8191/ --baseline origin/main`: checks unique anchors, local references, asset HTTP responses/content, JSON consistency, canonical/SEO files, and original research asset integrity. All 24 benchmark records remain present and consistent with their scoring counts. All 15 original research/data/resume/project/demo files were checked against the original public-site commit.

`node --check` passed for all JavaScript modules. There is no application build, lint configuration, TypeScript compilation, or framework dependency to run.

### Lighthouse measurements

Lighthouse 13.8.0 CLI, locally served production files, headless installed Chrome. Mobile uses Lighthouse's default mobile simulation; desktop uses its desktop preset. Scores are lab measurements rather than visitor field measurements.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 98 | 100 | 100 | 100 | 1.35 s | 0 | 159 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.34 s | 0 | 5 ms |
| GitHub Pages mobile, after deployment | 98 | 100 | 100 | 100 | 1.29 s | 0 | 158 ms |

The corrected visible-label audit passes. Initial forced-reflow insight also passes. Browser screenshots were reviewed during the viewport checks; raw Lighthouse JSON/HTML reports are retained in the local task's audit output, not bundled as production assets.

The public GitHub Pages deployment of code commit `59264b8` succeeded. Post-deployment HTTP verification checked 39 assets against the local release contents, including all PDFs, original source images, responsive previews, scripts, data, font, and SEO resources. All 24 benchmark records and all 15 original artifact files remained intact.

## Limits and future updates

- INP needs real interaction/field measurement; TBT is reported separately and is not labeled INP. Network, hosting cache, and visitor device conditions can change real loading performance.
- Automated accessibility results supplement the manual keyboard and layout checks; they are not a comprehensive accessibility certification.
- The research visualizations explain fixed assumptions. They do not train a model or run GPU inference in the browser.
- No new backend, analytics, account system, or C++ knowledge base was introduced. Existing source-code and PDF links remain the path to complete artifacts.
- Edit the static files and push to `main` to publish through GitHub Pages. No build service migration or runtime package installation is needed.

Post-deployment cache compatibility: the existing browser exposed a cached older document with the newer benchmark script. Precision controls and the axis are now optional for that older markup, and script/style release parameters prevent the new document from reusing stale assets. Two regression tests verify both legacy six-row rendering and current FP8 filtering.
