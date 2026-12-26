# Clothing catalogue maker

A web page that turns garment photos into a buyer catalogue (PDF and PowerPoint).
Steps: Pictures, Details, Download. Plain HTML, CSS and JavaScript. No backend, no build step.

## Working rules
- Say what you plan to change and ask before changing anything.
- Keep the app simple. An earlier version with costing, trims, sizes and lead times was rejected as too much detail.
- The app must not call Claude or any paid API. Photos and prices stay in the user's browser.
- Work on a branch, not directly on `main`.

## Product decisions
- Catalogues are for buyers. Prices are FOB, in USD, with a price for every picture.
- Product lines: style name, composition, fabric code, FOB price. No buyer name or logo.
- Presenter, company and contacts are fixed in `js/config.js`.
- One or two pictures per page. Two pictures share the same details or have different details.
- Output is landscape: cover, one page per style, then "Thanks". Cream background, sage and navy.
- Empty lines are left out of the file. The Download step shows which pages are incomplete.

## Run it
`python3 -m http.server 8000`, then open http://localhost:8000. Opening `index.html` by double-clicking does not work, because the page fetches fonts and the cut-out model.
On Vercel: no framework, no build command, output is the repository root.

## Code map
Scripts are classic scripts that share one global scope. They load in the order listed in `index.html`, so keep top-level names unique.

| File | Contents |
|---|---|
| `js/config.js` | Presenter, company, contacts |
| `js/core.js` | State `S`, helpers, fonts, messages |
| `js/storage.js` | IndexedDB `catalogue-v2`, saving, undo history |
| `js/pictures.js` | Adding, resizing, HEIC |
| `js/photo.js` | Crop, light, background, brush editor |
| `js/rotate.js` | Finding which way up a garment is, turning |
| `js/sorting.js` | Colour fingerprint, matching, moving pictures |
| `js/pages.js` | Page design |
| `js/screens.js` | Drawing the three steps |
| `js/actions.js` | Clicks, typing, drag and drop |
| `js/export.js` | PDF, PowerPoint, backup, restore |
| `js/fabrics.js` | Fabric memory |
| `js/excel.js` | Fill from Excel: reading, matching, check window |
| `js/start.js` | Loading saved work |
| `cutout/` | Garment cut-out worker, model and runtime, and `upright.bin` for rotation |
| `tools/train_upright.py` | Makes `upright.bin`. Not used by the page |

## Things to know
- `sheet()` in `pages.js` returns one list of shapes, in inches on a 13.333 x 7.5 page. The preview, PDF and PowerPoint all use it, so change the design only there.
- `S.info` and `S.ed` are stored per picture, so details and photo edits follow a picture when it moves.
- Originals (`P`) are never changed. `K` holds cut-out masks, and `D` holds edited previews, which are rebuilt when needed.
- Call `mark()` before a change that Undo should reverse, and `touch()` after it to save.
- Saved work and backup files (`v: 2`) must still open after a change. Unknown or missing fields go through `clean()`.
- `S.ed[id].turn` is quarter turns clockwise, applied last in `derive()`. Masks and crop boxes stay in the original direction. `hand` means the user turned it, `old` means it was saved before auto rotate; auto rotate leaves both.
- Auto rotate turns a photo only above 97% certainty. From 60% it shows "check rotation".
- Never cut a garment to get a cleaner page. When the model half sees a part that the cut-out drops, `faint()` sets `risk`: the background stays and the crop is wider.
- Raise `MASKV` when the cut-out method changes, so saved photos are redone. Hand-fixed cut-outs are kept.
- Fabric memory (`FAB`, IndexedDB key `fabrics`) is outside `S`, so Undo and a new catalogue do not touch it. It never replaces a composition the user typed, and never holds prices.
- Excel matching is strict on purpose: a wrong FOB price is worse than an empty one. Only numbers and words like "front" are dropped from the end of a file name. Unmatched photos are picked by hand in the window.
- Escape user text with `esc()` before putting it into HTML or SVG.
- `CREAM` in `photo.js` must match `BG` in `pages.js`, or a box shows around cut-out photos.
- The fonts cover Latin letters only. Bangla does not print correctly.
- Colour matching often pairs similar jackets by mistake. Cut-outs are weakest for dark garments on a dark wall; masks with `unc` above 0.25 keep the original background.

## Check after a change
Add several photos, try sort, split, undo and Edit photo, reload the page, download both files, then save and open a backup. Check a phone width too. Also try a sideways photo, a known fabric code, and an Excel file with a repeated style.

## Ideas not built yet
1. Edit many pages at once.
2. Branding per customer, logins and payment, for selling it as a product. These need a backend.
