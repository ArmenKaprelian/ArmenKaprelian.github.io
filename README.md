# armenkaprelian.com

Armen G. Kaprelian's personal site: a home page, the Visibility Atlas, the film *Sight Unseen*, and short subpages.
GitHub Pages serves the HTML, CSS, JavaScript, fonts, and images in this repository.
Served by GitHub Pages from the public repository `ArmenKaprelian.github.io` since 29 October 2026.

## What is where

| Path | What it is |
|---|---|
| `index.html` | Eight links, a portrait, a short biography, and the 1982 pipeline photograph. |
| `css/site.css` | Shared typography, colors, navigation, and page layout. |
| `js/stream.js` | Draws the stream of figures in `tools/card.html` for the link card. |
| `js/stream-data.js` | The stream's lines. Generated: run `python3 -I tools/stream_data.py`. |
| `home-accounts/` | The homepage styles, interactive previews, and pipeline routes. On large screens, pointing to a row or focusing it with the keyboard selects its preview. |
| `fonts/` | Geist Mono (Vercel) at 400, 500 and 700 from one variable woff2 file, with its `@font-face` rule in `css/site.css` (round 36, the author's decision of 2 November 2026; IBM Plex Mono's fifteen subset files were served the same way from 29 October 2026). Every page preloads the one file. Licence: `fonts/GeistMono-OFL.txt` (SIL Open Font License 1.1). Served from the site, so no visitor's address goes to Google. |
| `js/film.js` | The film page's chapter list: a chapter starts the film there, and the chapter playing shows in green. |
| `img/` | The pipeline photograph, headshot, link card, film preview, and a copy of the Atlas preview at its earlier address. |
| `film/` | The film page: the 244 s cut, as large as leaves the title and the whole chapter list in one screen, with the chapter list beneath it, and its poster frame (the teaser was taken off the site on 29 October 2026). The 244 s file is encoded from the lab's 1080p render (x264 CRF 23, preset slow, `-movflags +faststart`) with a keyframe forced at every chapter start, so a chapter jump decodes nothing before its frame. The player loads only the file's index before play (`preload="metadata"`), so the bar works before playback starts (iOS Safari loads nothing until play is tapped). |
| `atlas/` | The Visibility Atlas. Generated from a checked publish set with `python3 -B -I tools/import_atlas.py SOURCE --write`. Never edit files here. |
| `resume/` | The résumé PDF. The home link adds `#view=Fit&zoom=page-fit`, so Chrome, Brave, Edge and Firefox open it with the whole page in view; Safari ignores the parameters, and on a phone the page fits the screen's width anyway. |
| `research/`, `writing/`, `contact/` | Subpages: one column. HOME closes the title's line at the right, on the title's baseline, its right corner on the end of the rule under the title; the film page and `404.html` have it too (the standard since 29 October 2026). |
| `404.html` | The page GitHub Pages serves for an address the site does not have, in the subpages' style. Its links start at the root (`/css/site.css`), since it is served at any address. |
| `tools/card.html`, `img/card.jpg` | The link card: the picture email, Slack, LinkedIn and X show when the site's address is pasted (1200 by 630, named in each page's `og:image` tag; the film page shows its poster instead). `tools/card.html` draws it from the site's own stylesheet and stream. |
| `favicon.svg`, `favicon-32.png`, `favicon.ico`, `apple-touch-icon.png` | The atlas mark in the fuchsia on the navy. |

## Common changes

- **Homepage index.** Each link uses a `data-k` value that matches its preview. The link’s `data-description` supplies its caption.
- **Preview pictures.** Check the film preview in `img/` and the other previews in `home-accounts/` against their source pages.
- **Film chapters:** the list in `film/index.html` follows the explainer's chapters for the full cut. A new cut needs new times there and its keyframes forced at them (`-force_key_frames` with the start times in seconds).
- **Keyboard navigation.** Tab through the index to check the underlined label and highlighted number for each destination.
- **A new résumé.** Stage the verified public PDF and its matching `home-accounts/synthesis-resume.webp` through the résumé workflow. Keep private contact files and PDFs outside this repository.
- **Importing the Atlas:** first check the explicitly named, validated publish set with `python3 -B -I tools/import_atlas.py SOURCE --check`. Then use `--write` to stage the files, validate their asset closure, and replace `atlas/`. The previous Atlas is retained in `../import-backups/`, outside the public site. A failed final rename restores it. The importer never stages, commits, or pushes.
- **The stream's figures after a new data release:** run `python3 -I tools/stream_data.py`.
- **Checking and publishing:** use the current `personal_website` working materials for previews, the four-width Atlas audit, and the assembled-site check in Brave and WebKit. Reuse completed checks when their affected inputs are unchanged. Review the exact changed files, then commit and push separately after publication approval. The archived lab's `publish.sh` is not part of the current workflow. GitHub Pages deploys the public repository's `main` branch. WebKitGTK checks do not substitute for a physical iPhone check when a future change alters a page's layout.
- **After a push:** GitHub Pages takes about a minute to publish, and it lets browsers keep a script or a stylesheet for 10 minutes, which a plain reload does not refresh. Check a change with a hard reload (Ctrl+Shift+R, or Cmd+Shift+R on a Mac), or the page may run the old script with the new HTML.

## Rules carried over from the atlas

The atlas's design rules (`dataviz-lab/design/principles.md`) apply: Geist Mono only, the navy stage, fuchsia for what you act on and green for what you read, squared corners, no em-dashes or semicolons on screen. Every figure in the stream comes from the atlas's checked series file. Under reduced motion the stream draws one still frame.

## Phones and Safari

Every page sets `viewport-fit=cover` and pads by the safe-area insets (`--safe-l`, `--safe-r`, `--safe-b` in `css/site.css`), so nothing sits under the notch or the home indicator. The home page's full-height panel uses `100dvh` with `100vh` before it for older browsers. `-webkit-text-size-adjust` stops iOS from enlarging text on rotation. Hover states apply only where the device can hover; a tap shows the live colour while the finger is down. The stream follows a mouse or a pen, never a finger; on a phone a tap on the photo shows the slogan's card. The film plays inline (`playsinline`). Checked at 375 px: no page scrolls sideways. On 29 October 2026 the home page was also checked at phone and tablet sizes in both orientations and at seven laptop and desktop sizes, and rendered in WebKitGTK 2.52 (Safari's engine family) beside Chromium: the same layout, no script errors.

## Image credits

- Home: Soviet pipeline workers on the Urengoy–Pomary–Uzhgorod pipeline, 1982. The photographer and the rights holder are not yet identified.
- Headshot: the author's own photo, cropped only.
- Film and atlas data: RFSD v3.1.0 (Bondarkov et al. 2025, CC BY 4.0).
