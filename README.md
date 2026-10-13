# Huaijin Ran — Software, with trust.

Bilingual academic homepage, built with plain HTML, CSS and JavaScript. No build, package install, external fonts, analytics, or framework required.

## Preview

Run `python -m http.server 4173` from this folder and open `http://localhost:4173`.

## Maintain

- `index.html`: page structure and bilingual copy (`data-en` / `data-zh`).
- `styles.css`: visual system, desktop and mobile layouts, reduced-motion support.
- `script.js`: language, research tabs, mobile navigation, filtering and email copy.
- `publications.js`: 23 research records, stable work IDs, bilingual summaries and renderer. Keep venue, track, publication status and author roles precise. Unknown full author lists are omitted rather than inferred. Unpublished work uses neutral public labels, not blind-review submission details.
- `index.html` includes the complete English research list as a static fallback. After editing the research data, regenerate this block to prevent the static and interactive lists from drifting.
- `Huaijin_Ran_CV.pdf`: updated public-facing CV; the owner's private application CV is maintained separately.
- `portrait.webp`, `oxford.webp`, `harbour.webp`: optimized versions of the owner's supplied photos. The portrait blends into the layout with CSS masks.
- `favicon.svg`: custom typographic monogram. Illustrative research geometry and award icon are original CSS/SVG, not university seals.

Research tabs support keyboard arrows/Home/End and link to related work. Language preference persists locally. Publication search matches title, author, venue and summary. All core profile content, the complete research list and the CV link remain available without JavaScript; filtering and language switching require it. The email copy button derives its value from the visible contact link.

### Regenerate the static research list

The separate maintenance tool is `../output/homepage-maintenance/build-publications-fallback.cjs` in the owner's workspace; it is not part of the website upload. With Node.js available, run this command from the website folder:

```text
node ../output/homepage-maintenance/build-publications-fallback.cjs . ../output/homepage-maintenance/publications-fallback.html
```

Replace only the content between `<!-- PUBLICATIONS_STATIC_START -->` and `<!-- PUBLICATIONS_STATIC_END -->` in `index.html` with the generated fragment. Keep the surrounding `<ol>` and both marker comments. The tool uses the same renderer as the interactive list and checks unique IDs, unique titles and the selected works' bilingual summaries. Upload only the website folder, not the separate maintenance tool or fragment.

## Publish

Upload the contents of this folder to the root of `HuaijinRan/HuaijinRan.github.io`, keeping `.nojekyll`. GitHub Pages should publish `main` from the root directory.

Keep the existing repository visibility and Pages configuration unchanged.

The old `assets/` output and institutional marks are retained for history but are not loaded by this homepage.

