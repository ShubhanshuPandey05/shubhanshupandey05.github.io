# Folio

A design for the public site that is the opposite of a showpiece: one calm page that reads top to bottom like a
well-set profile, so a visitor knows who Shubhanshu is, what the work is and how to get in touch within a few seconds. It is
picked in the CMS (Appearance), or previewed with `/?design=folio`.

## What a visitor sees, in order

1. **The first screen.** Availability ("Open to software and forward-deployed engineering roles"), the name, the title
   and location from the CMS, one sentence on what Shubhanshu builds, three actions (email, résumé, copy email), the profiles,
   the portrait the CMS picks, and six facts a recruiter would otherwise dig through a résumé for: the current work,
   years and roles, education, main stack, location (with the local time there) and email.
2. **About**: the bio, first paragraph set larger in the serif.
3. **Experience**: every role with its dates and length down the left (computed: "Jul 2026 – Present, 6 mos"), the
   summary, the first two points (the rest one tap away) and the tools.
4. **Projects**: year and one-line kind on the left; the title with a Live mark, one sentence, the live address written
   out ("Visit geojobs.theshubhanshu.dev"), the source, the stack, and "How it’s built" for the long version. A project
   with neither link says it is private instead of looking broken.
5. **Skills**: every skill once, in plain comma-separated lists under six groups.
6. **Education**, **Writing** (only once a post is published) and **Contact**: a directory with every address written in
   full, so nobody has to hover a link to see where it goes.

Every section uses the same two columns under its title, so the page only has to be learned once.

## How it is built

- `FolioHome.jsx` is the home page. Data comes from `src/data/useHomeData.js` (shared with Fathom, Mosaic and others):
  the curated copy in `src/data/content.js` first, live CMS data as it arrives.
- `Frame.jsx` is what every Folio page wears: the bar (sections, theme switch, résumé; a menu on phones) and the
  footer. It sets `html.fo-on` while mounted.
- `Page.jsx` frames the other pages: writing, a post, the résumé and the 404 page (in `pages/`).
- `sections/` holds one file per section; `Section.jsx` has the title, the two-column `Row` and the tool chips.
- `lib.js` holds the small helpers: month arithmetic for the durations, the section the reader is in, local time in
  India, and the "I’m looking for …" phrase lifted from the bio.
- All CSS is in `folio.css`. Every class starts with `fo-`, the tokens live on `html.fo-on`, and dark mode follows the
  site-wide switch (no `light` class on `<html>`), so nothing leaks into the other designs or the CMS.

## Type and colour

- **Source Serif 4** (variable, with its optical-size axis) for the name, the section titles, project titles and the
  contact line; **Instrument Sans** for everything a visitor reads. Both load only with this design.
- Warm off-white with near-black ink, and one quiet green for links, the availability dot and the Live and Current
  marks. Dark mode swaps to warm charcoal with the same roles.

## Motion and access

- The first screen settles in once, in about half a second. Nothing waits for scrolling, nothing moves on its own, and
  with reduced motion there is no movement at all.
- Skip link, one `h1`, a heading per section and per item, real lists, and visible focus everywhere.
- **Print** (or Save as PDF) gives a clean black-on-white résumé: the bar, buttons and photo drop out, every hidden point
  and project write-up is printed, and the source links print their addresses (the others already show theirs).
