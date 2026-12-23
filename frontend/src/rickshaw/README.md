# Rickshaw

The explorable design. The portfolio is a small lacquered toy planet, and
visitors ride round it in an auto-rickshaw that Shubhanshu drives. Scrolling is
driving. Every project is a building beside the road, every job is a milestone,
every skill is a kite over Surat's roofs, and at the end the camera pulls back
to show the whole planet. Anyone can take the wheel and drive off the road, over
the hills, to the diamond at the top. Light mode is day, dark mode is night:
the street lamps, the windows and the headlight come on.

The look comes from the wooden toys turned on lathes in Channapatna and
Sankheda: bold bands of lacquer, soft edges, visible wood. Nothing on the planet
was downloaded. Every toy, letter, texture and sound is made in code when the
page loads.

It is built from what the best explorable portfolios and studio sites do:

| Idea | Taken from | Where it lives |
| --- | --- | --- |
| A tiny round world that turns under you, small enough to know by heart | Abeto's Messenger | `world/planet.js`, `world/drive.js` |
| A portfolio you drive a toy car through, with things you can bump into and buildings you can go into | Bruno Simon's portfolio | `world/drive.js`, `Hud.jsx` |
| One canvas for the whole site, a camera posed by layout "slots" instead of by hand, one number from 0 to 1 for night, a frame governor, and shaders compiled before the first ride | Emotion Agency (Codrops case study) | `world/layout.js`, `world/engine.js`, `world/governor.js` |
| Quality settings that step down by themselves and are remembered | Brice Deguigne's portfolio (Codrops case study) | `world/governor.js` |
| A 3D portfolio without a single 3D model | "Sketching the Impossible" (Codrops case study) | `world/kit.js`, `world/toys.js` |
| Scroll as one unbroken camera take, with copies of one shape doing the crowd scenes | "More Than a Portfolio" (Codrops case study) | `stage.js`, `many()` in `world/place.js` |
| Sound synthesised in the browser, only when something is pressed | Daiki Fujita's portfolio (Codrops case study) | `sound.js` |
| Never hiding the content behind the game: everything is also a page to scroll | "How I ended up turning my portfolio into a game" (Codrops) | the sections, `Hud.jsx` |

The kinds of motion on the page: a loader whose painted rings grow into the
planet itself, toys that pop up all over it, a camera that comes down from space
to the road, a name that lands letter by letter, a road that rolls under the
wheels while the auto leans, rattles and puffs, the sky changing colour as a ring
that grows from the horizon, buildings that work (an abacus that counts itself
into charts, a conveyor with a bottle checker, map pins that drop on a city, a
telephone that rings, letters that sort themselves), a hand-painted billboard
that flips like a trivision sign, kites that gather by group, the horn's wave
through everything on the planet, letters that wobble and ring like a xylophone,
nightfall, long trips that lift off and come down somewhere else, the page change
driven across the screen, a planet you can drag, and a car you can drive.

## How it is put together

- **`stage.js`** is where the page and the planet meet. The page is an ordinary
  column of sections; this reads how far it has scrolled and turns that into a
  ride. It works before the world exists, after it arrives, and if it never does.
- **`sky/`** paints the sky on a 2D canvas behind the words. The planet is a
  second, transparent canvas in front of them, so words rise and set behind it.
- **`world/engine.js`** owns the scene: one planet, one auto, one camera.
  `route.js` lays out the stops, `layout.js` says which part of the window each
  view may use, and the camera is worked out from that for any window.
- **`world/kit.js`** is the workshop: a lathe (`turn`), saw (`block`, `slab`),
  bent wire (`tube`) and a `Crate` that packs a whole place into one geometry
  with one lacquer shader (`material.js`). `toys.js`, `auto.js` and `places/`
  are made from it. `glyphs.json` holds the outlines of Shrikhand's letters
  (SIL Open Font License), so names from the CMS can stand on the road.
- **A project added in the CMS** gets a workshop with its name on the sign
  (`places/workshop.js`); the five curated ones have places of their own.
- **`cells.js`** cuts the road and the scenery into pieces and skips those over
  the horizon.

## Rules it keeps

- **Reduced motion** gets the same content, still: no opening, no smooth
  scrolling, one picture per place, and nothing is drawn while nothing changes.
- **Slow devices** give up trimmings (sharpness, then the second coat of
  lacquer) until the ride is smooth. A phone that runs at 30 frames a second to
  save its battery keeps its quality. A computer that cannot keep a planet
  moving at all gets the still pictures above.
- **No WebGL** gets a drawn planet that turns with the scroll. A lost graphics
  context (it happens on phones) builds the planet again.
- **Words come first.** Text is real text in the page, readable at once, and
  makes room for itself on small windows (`fitText`) by hiding its least
  important parts behind a button, never by overlapping the toys.
- **Accessibility:** every stop is reachable by scrolling, Tab, the arrow keys,
  the map and the menu. Case studies and the menu keep the focus and give it
  back, and every case study has an address (`/#project/<name>`).
- **React owns the DOM.** The world only gets a canvas to draw on.

## Libraries

three.js 0.188 (no framework around it), GSAP 3.15, Lenis 1.3, and the Shrikhand
and Anek Latin fonts.
