# Mosaic

The fourth design for the public site: a portfolio assembled from the best ideas in other people's portfolios. It is
picked in the CMS (Appearance), or previewed with `/?design=mosaic`.

## What it borrows, and from whom

| Idea | Taken from | Where it lives here |
| --- | --- | --- |
| A bento grid of tiles for the profile | The bento-grid portfolio trend (feature grids made popular by Apple and Linear) | `sections/Bento.jsx` |
| Light that follows the pointer and catches the tile borders | Linear's feature cards | `useSpotlight` in `lib.js`, `.mo-tile::before` |
| A ⌘K command menu for every page, project and link | Linear, Vercel, Raycast and Rauno Freiberg's sites | `CommandMenu.jsx` |
| Geist and Geist Mono for text and labels | Vercel | `fonts.js` |
| A project index whose preview card trails the pointer and slides to the row under it | Dennis Snellenberg's work list | `Peek` in `sections/Work.jsx` |
| A visible 12-column grid on a key (G), a list or grid view switch, one highlight that slides between nav links | Corentin Bernadou's portfolio (Codrops case study, 2026) | `GridOverlay` and `Links` in `Chrome.jsx`, `ViewSwitch` in `sections/Work.jsx` |
| A split experience section: the heading stays put, the jobs scroll, the one under the pointer stays bright | Brittany Chiang's portfolio | `sections/Experience.jsx` |
| Generated Swiss posters instead of screenshots | The International Typographic Style | `Poster.jsx` |

The parts that are its own: the duotone portrait tile (the CMS portrait setting picks the photo, a tap swaps it), the
local-time tile, case studies in a side panel addressed by `/#project/<name>`, and the chartreuse contact card.

## How it is built

- `MosaicHome.jsx` is the home page. Data comes from `src/data/useHomeData.js`, shared with Fathom: the curated copy
  first, then live CMS data as it arrives.
- `Chrome.jsx` is what every Mosaic page wears: the floating nav, the phone menu, the command menu, the grid overlay,
  the toast and the footer. It sets `html.mo-on` while mounted.
- `Page.jsx` frames the other pages (notes, a note, the résumé and the 404 page).
- All CSS is in `mosaic.css`. Every class starts with `mo-`, the tokens live on `.mo`, and page-wide rules only apply
  under `html.mo-on`, so nothing leaks into the other designs or the CMS.

## Keys

- ⌘K or Ctrl K, or `/`: open the command menu.
- G: show or hide the layout grid.
- In a case study: ← and → move between projects, Esc closes it.

## Motion and access

- With reduced motion, nothing rises in, the stickers stop turning and the preview card stops trailing.
- The case study panel and the command menu are modal dialogs: focus moves in, stays in, and goes back where it was.
- The trailing preview only exists for a mouse; touch screens get a small poster in each row instead.
