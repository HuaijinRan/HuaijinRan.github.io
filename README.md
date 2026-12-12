# Huaijin Ran | Computer Science Research

Bilingual academic homepage, built with plain HTML, CSS and JavaScript. No build, package install, external fonts, analytics, or framework required.

## Preview

Run `python -m http.server 4173` from this folder and open `http://localhost:4173`.

## Maintain

- `index.html`: page structure and bilingual copy (`data-en` / `data-zh`).
- `styles.css`: visual system, desktop and mobile layouts, reduced-motion support.
- `script.js` handles language, mobile navigation, filtering, publication anchors, the certificate viewer and email copy.
- `fonts/` contains locally served Latin WOFF2 fonts and their OFL licenses from Fontsource Variable (Baskervville 5.3.1 and Inter 5.3.2). Keep this directory beside the stylesheet.
- Chinese headings and body copy use the device’s local Songti/PingFang or Noto SC fonts, with SimSun and Microsoft YaHei as Windows fallbacks. No Chinese font files are downloaded.
- `styles.css` defines shared text sizes, control height and radii. Use the small radius for citation labels, the medium radius for actions and certificate frames, and the pill shape for publication controls.
- `publications.js`: 16 published or accepted works and three public preprints, stable work IDs, bilingual summaries and renderer. Keep venue, track, publication status and author roles precise. Unknown full author lists are omitted rather than inferred. List publicly accessible preprints separately.
- `index.html` includes the complete English research list as a static fallback. After editing the research data, regenerate this block to prevent the static and interactive lists from drifting.
- `Huaijin_Ran_CV.pdf`: updated public-facing CV; the owner's private application CV is maintained separately.
- `portrait.webp`, `oxford.webp`, `harbour.webp`: optimized versions of the owner's supplied photos.
- `favicon.svg`: the site's typographic monogram.

The three research directions link to ten representative works. Keep the short venue and track labels in sync with the badges in `publications.js`. At widths up to 760px the five publication types share a native select. Both layouts use the same filter state. Users can click, drag between visible buttons, or use the arrow, Home and End keys. The decorative glass follows the chosen control. Dragging updates the list only on release. The system reduced-motion preference disables movement.

The five honors and the Oxford activity link directly to the original scans. JavaScript opens these in a dialog and returns focus to the same link when closed. Each honor also uses a matching `*-thumb.webp` file for hover and keyboard previews. Keep those five redacted thumbnails beside the originals when deploying. Touch users can open each original directly.

Language preference persists locally. Publication search matches title, author, venue, role and summary in both languages. Searching from Selected expands the scope to all work. The clear button keeps the active filter and returns focus to the search field. Selecting the featured set again clears the query. All 19 records, the research links and both CV downloads work without JavaScript. The email copy button derives the address from the contact link.

### Regenerate the static research list

The separate maintenance tool is `../homepage-maintenance/build-publications-fallback.cjs` in the owner's workspace; it is not part of the website upload. With Node.js available, run this command from the website folder:

```text
node ../homepage-maintenance/build-publications-fallback.cjs . ../homepage-maintenance/publications-fallback.html
```

Replace only the content between `<!-- PUBLICATIONS_STATIC_START -->` and `<!-- PUBLICATIONS_STATIC_END -->` in `index.html` with the generated fragment. Keep the surrounding `<ol>` and both marker comments. The tool uses the same renderer as the interactive list and checks unique IDs, unique titles and the selected works' bilingual summaries. Upload only the website folder, not the separate maintenance tool or fragment.

## Publish

Upload the contents of this folder to the root of `HuaijinRan/HuaijinRan.github.io`, keeping `.nojekyll`. GitHub Pages should publish `main` from the root directory.

Keep the existing repository visibility and Pages configuration unchanged.

The old `assets/` output and institutional marks are retained for history but are not loaded by this homepage.

