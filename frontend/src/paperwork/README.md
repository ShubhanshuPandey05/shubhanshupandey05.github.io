# Paperwork

A design made of paper and ink. Shubhanshu's projects have one thing in common: each
of them replaced a piece of paper. So the whole site is one multi-part pad of forms,
the kind every office in India fills in, printed in a few see-through inks. The top
copy is white; under it lie the coloured ones, and scrolling slides them off one by
one until only the cardboard backing is left.

Every project is drawn as the paper it took the place of, as a real sheet that
prints, folds, curls and casts a shadow:

| Project | The paper | What it does |
| --- | --- | --- |
| Prime Analyst | the ledger printout, on fan-fold paper with green bars | feeds up out of its stack, and further down the bars of the paper turn into the bars of a chart |
| Alpha QC | the quality tag on every bag | drops in on its string, swings when the pointer brushes past, and gets its "pass" stamp |
| GeoJobs | the folding map | opens in one pull along a Miura fold, and the pins pop up |
| Conversational AI Engine | the telephone message | one paper tape that loops from phone to SMS to web with the same conversation on it |
| FormsFlow | the form in triplicate | what you type on the top copy goes through to the two underneath |
| anything added in the CMS | a leaflet folded in three | opens like a letter, with the project's initials and tools inside |

The other sheets are forms too: a requisition for one software engineer (the hero),
a typed statement corrected in blue pencil, a delivery note, a time sheet with a
hole punched for every month at work, a sheet of stamps, index cards, and an
airmail envelope. Tear stamps off the skills sheet and they turn up as the postage
on the envelope, and as a line in the letter it opens in the visitor's mail program.

Dark mode is the carbon copy: the same inks on carbon paper, where they light up
instead of filtering, so overlaps get brighter rather than darker.

## Where the ideas come from

| Idea | Taken from | Where it lives |
| --- | --- | --- |
| Flat shapes in transparent ink, printed layer over layer on forms that already have something on them | Karel Martens, who prints found metal parts onto used ledger and tax cards | the inks in `css/base.css`, `kit/`, `sections/editions.js` |
| An alphabet put together from a few parts of the circle and the square | Josef Albers' Kombinationsschrift, ten basic shapes that make every letter and figure | `kit/alphabet.js`. The letters are drawn for this site; every one is split over two plates, so the overlap is part of the letter |
| White, canary, pink, green, gold: the order of the sheets | carbonless multi-part forms, where the colour says who keeps the copy | `data-stock` in `css/base.css` |
| A map that opens and closes in one movement | Koryo Miura's fold, in the closed form of Schenk and Guest, "Geometry of Miura-folded metamaterials" (PNAS, 2013) | `miura()` in `press/paper.js`, `press/scenes/map.js` |
| Shadows that blur the further a sheet hangs above the table | Randima Fernando, "Percentage-Closer Soft Shadows" (NVIDIA, 2005) | `press/shaders.js` |
| Labels in English and Hindi, "Given name / दिया गया नाम" | Indian passports, railway reservation slips and bank forms | `Label` in `ui.jsx` |

## How it is built

- **`press/`** is a small WebGL 2 renderer for paper and nothing else. A sheet is
  a mesh that is reshaped every frame (`paper.js`: rolls around a cylinder, folds
  along creases, never stretches) with printing plates on it (`plates.js`: one
  channel of a texture for each ink, so a colour can be chosen after printing). The
  shader lays the inks over each other the way real ones behave: a filter on
  white paper, a glow on carbon, heavier along the edges, with pinholes, and a
  hair out of register when the lamp moves. `stage.js` is the table the projects lie on.
- **`kit/separate.js`** turns a piece of the page into plates. The hero is ordinary
  HTML; its colours are separated into inks once, and the canvas prints them on a
  sheet you can pick up by the corner.
- **The pad** is sticky positioning and no script (`Sheet.jsx`): every sheet waits
  under the one before it. `uncovered(slot)` in `motion.js` tells the scenes how far
  a sheet has come into the open.
- **The CMS** drives all of it through `useHomeData()`, like the other designs. The
  portrait chosen there is printed as a halftone in the three inks of the sheet.

## Rules it keeps

- **Reduced motion** gets every sheet finished: printed, unfolded and stamped, with
  no smooth scrolling and no page turns.
- **No WebGL** leaves the page itself. The hero is HTML to begin with, and a project
  sheet gives the whole width to its name in big letters. A graphics context
  that the browser takes back is made again.
- **Phones and upright tablets** put the paper above the words, and trade the tabs
  for a card index.
- **Performance**: a scene is made when its sheet comes near, stops drawing when it
  has come to rest or left the screen, gives its memory back when it is far away, and
  lowers its resolution if frames arrive late.
- **Accessibility**: everything on a canvas is also in the page, the corner is a
  button, stamps are toggle buttons, the card index holds the focus and closes on
  Escape, and each project has an address (`/#project/<name>`).
- **Nothing pretends to be a record**: the amounts, bag numbers, places and messages on the
  papers are made up, and the ledger, the tag and the map say so.

## The Hindi

The second language on the forms is set in Anek Devanagari, cut down to the words that
are used (7 KB). `scripts/paperwork-fonts.py` makes the file again after a change. To drop
the Hindi, let `Label` and `FormHead` in `ui.jsx` ignore `hindi`.

## Libraries

GSAP 3.15, Lenis 1.3, and the Anek (Ek Type, Mumbai), Courier Prime and Nanum Pen
Script typefaces, all under the SIL Open Font License.
