# Prism

The sixth design. Where Kinetic is a title sequence of moving type, Prism is a
portfolio made of light and glass. The page is paper (or a dark room), and
everything that moves on it is optical: real glass drawn live in WebGL 2 bends
the name and the projects behind it, a reeded pane hides the portrait until the
pointer clears it, the stack is a beam on an optical bench, the experience is a
spectrum, notes are slides under a microscope, and the contact headline floats
on light you can stir. Every section has its own wavelength, from 405 nm at the
top of the page to 660 nm at the bottom.

It is built from what designer and studio portfolios (and a few physicists) do best:

| Idea | Taken from | Where it lives |
| --- | --- | --- |
| Glass from a signed distance: a height profile turns the outline into a lens, finite differences give its normals, Snell's law bends the page through it, several taps at slightly different indices split it into colours, and Schlick's Fresnel mixes in a reflection | Shader's "Infinite Liquid Glass Grid" (Filip Kantedal, Codrops case study) | `gl/glsl.js` (`GLASS`), `gl/hero.js`, `gl/work.js` |
| A rim light that turns toward the pointer, a faint Beer-Lambert body tint, and one pointer that every canvas and glass surface reads in the same frame | HAOQI.DESIGN (Haoqi Wen, Codrops case study) | `gl/glsl.js`, the pointer bus in `motion.js` |
| One object that wears a different shape for every project and melts from one to the next as you scroll, its colour moving with it | Houmahani Kane's portfolio (Codrops case study) | `gl/work.js`, `sections/Work.jsx` |
| The outgoing title breaking up along noise while the next one arrives ("leftovers"), and a fluid that distorts the scene | Arnaud Rocca's portfolio (Codrops case study) | the poster dissolve in `gl/work.js`, `gl/fluid.js` |
| A real fluid: advection, vorticity confinement, a pressure solve and dye, on the GPU | Jos Stam, "Stable Fluids"; GPU Gems 3, chapter 38; Pavel Dobryakov's WebGL fluid simulation | `gl/fluid.js`, `sections/Contact.jsx` |
| A navigation capsule made of glass, with a drop of light that springs between the links | Apple's Liquid Glass (WWDC 2025) | `LiquidNav` in `Shell.jsx` |
| Spectral colours from three overlapping bumps | Alan Zucconi's approximation of the visible spectrum | `spectral()` in `gl/glsl.js`, `wavelengthRGB()` in `lib.js` |
| White light as every colour added up; thin-film rings; emission and absorption lines | Newton (the recombination of the spectrum, Newton's rings) and Fraunhofer (absorption lines) | `Intro.jsx`, `sections/Notes.jsx`, `sections/Experience.jsx` |

The kinds of motion on the page: "first light" (a thread of light drawn across a
dark room while a readout counts from 380 to 780 nm, opening into a band of
colour that adds up to the white page), glass that grows in with an overshoot
and then bobs, sways and turns with the scroll, a light that follows the pointer
across every glass edge, a liquid drop that chases the pointer and stretches
with its speed, refraction and dispersion of the live page, shadows with
caustics in them, an overexposed page settling after the flash, a statement
that pulls focus word by word like a lens (with a focus readout), a reeded
glass portrait whose flutes calm down once seen and a clear lens that follows
the pointer, count-up readings, one glass shape morphing between five projects
while the poster behind it dissolves, gel colours that cross-fade, a frosted case
study sheet that rises over the page, a spectrum strip with a scanner that
follows the reading position, hologram cards that tilt and catch a sheen, a
beam that draws itself across the optical bench while the elements set down on
the rail one by one and photons run along it, Newton's rings that turn on
hover, a stable-fluids sheet of light that ripples the contact headline, a
liquid nav drop on a spring, a spectrum scroll gauge, a frosted top bar with a
progressive blur, frosted page wipes, a theme switch that spreads as a circle
(View Transitions) and toasts.

## Rules it keeps

- **Reduced motion** gets the same content, still: no intro, no smooth
  scrolling, every canvas draws single frames when something changes (the work
  glass jumps straight to the project being read), and entrances are already in
  place.
- **No WebGL** (or a lost context) falls back to the page itself: the name and
  headlines stay real text, the portrait is a plain photo, and each project gets
  a flat poster in its gel colour.
- **Phones** get the same story at their size: the hero sets the surname a size
  up across the full width with the glass around it, the work stage sticks above the list, the bench and
  the spectrum scale down, touch moves the light, and the contact fluid answers
  a sideways swipe (vertical swipes still scroll).
- **Performance**: canvases sit in the page and scroll with it on the
  compositor; each one is created when its section comes near, draws only while
  on screen and while the tab is visible, and lowers its resolution, never its
  frame rate, if frames arrive late.
- **Accessibility**: the name and headlines painted into canvases stay in the
  page (transparent) for screen readers, selection and search; the menu and case
  studies trap focus and close on Escape; every case study has an address
  (`/#project/<name>`); the skip link works.
- **React owns the DOM**: GSAP only animates what React renders, and the scene
  hosts are built when their canvases are, never during render.

## Libraries

GSAP 3.15 (ScrollTrigger, CustomEase), Lenis 1.3, WebGL 2 with no framework (a
few fragment shaders over one triangle, in `gl/core.js`), and the Funnel Display,
Funnel Sans and Martian Mono variable fonts.
