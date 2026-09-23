# Huaijin Ran — Software, with trust.

Bilingual academic homepage, built with plain HTML, CSS and JavaScript. No build, package install, external fonts, analytics, or framework required.

## Preview

Run `python -m http.server 4173` from this folder and open `http://localhost:4173`.

## Maintain

- `index.html`: page structure and bilingual copy (`data-en` / `data-zh`).
- `styles.css`: visual system, desktop and mobile layouts, reduced-motion support.
- `script.js`: language, research tabs, mobile navigation, filtering and email copy.
- `publications.js`: 19 research records and renderer. Keep venue, track, publication status and author roles precise. Unknown full author lists are omitted rather than inferred.
- `Huaijin_Ran_CV.pdf`: original user-supplied current CV, copied without modifying the PDF.
- `portrait.webp`, `oxford.webp`, `harbour.webp`: optimized versions of the owner's supplied photos. The portrait blends into the layout with CSS masks.
- `favicon.svg`: custom typographic monogram. Illustrative research geometry and award icon are original CSS/SVG, not university seals.

Research tabs support keyboard arrows/Home/End. Language preference persists locally. Publication search matches title, author and venue. All core profile content and the CV link remain available without JavaScript; publication filtering requires it.

## Publish

Upload the contents of this folder to the root of `HuaijinRan/HuaijinRan.github.io`, keeping `.nojekyll`. GitHub Pages should publish `main` from the root directory.

GitHub Pages supports private source repositories on GitHub Pro or higher. On GitHub Free, making this repository private automatically unpublishes the website. Repository visibility and public website visibility are separate settings.

The old `assets/` output and institutional marks are retained for history but are not loaded by this homepage.
