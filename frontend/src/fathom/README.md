# Fathom

The third site design, picked in the CMS under **Appearance → Site design**.

The portfolio is a dive. The hero floats at the waterline: the name sits half
above and half below the surface, and the lower half is refracted by the water.
Each section below lives in a real ocean zone, so scrolling is the depth gauge,
from the sunlit surface down to the floor of the Challenger Deep at 10,994 m.

| Section    | Depth       | Zone      | Idea                                                    |
| ---------- | ----------- | --------- | ------------------------------------------------------- |
| Hero       | 0 m         | Surface   | The name and an iceberg, cut by the waterline           |
| About      | 0–200 m     | Sunlight  | "Most of the work is under the surface"                 |
| Work       | 200 m       | Twilight  | Every project is an iceberg: what users see, and below  |
| Experience | 1,000 m     | Midnight  | A dive profile (timeline) and a dive log entry per job  |
| Stack      | 4,000 m     | Abyss     | Every tool is a bioluminescent light                    |
| Notes      | 6,000 m     | Trenches  | Only shown when there are published notes               |
| Contact    | to 10,994 m | Sea floor | The email, with a cable laid along the floor            |

## How it works

- `depth.js` maps the scroll position to a depth, by interpolating between
  the `data-depth` anchors on each section. `Chrome.jsx` reads it for the top
  bar and the side gauge (pressure, water temperature and light are computed in
  `lib.js` from simple, approximate models).
- `art/ice.js` grows each iceberg from a seed: an outline, a Delaunay
  triangulation and a shaded height field. A project's iceberg is seeded by its
  key or title, so it is the same on every visit. `art/contours.js` draws the
  bathymetric lines on the sea floor with marching squares.
- `Water.jsx` is one fixed canvas: marine snow, the diver's lamp and the
  bioluminescent sparks that appear in deep water.
- `sound.js` is optional ambience, made with WebAudio (no audio files): water
  noise that darkens with depth, and a sonar ping now and then. It starts only
  when a visitor turns it on, and stops when they leave the design.
- Content comes from the same CMS endpoints and curated copy as the other
  designs (`useHomeData.js`, `../data/content.js`, `../data/live.js`).

Both themes are supported: daylight, and a polar night with an aurora. Motion
respects `prefers-reduced-motion`.

## Fonts

Archivo (variable, with a width axis) for display and UI, Newsreader for
reading text; both are bundled through Fontsource.
