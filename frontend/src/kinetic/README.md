# Kinetic

The fifth design. Where Mosaic is a calm Swiss grid of tiles, Kinetic is a title
sequence: one cinematic page that is driven by the scroll, with type that
moves, scenes that change colour (bone, ink and violet), and almost every
element on its own kind of motion. It is built from what designer and studio portfolios do best:

| Idea | Taken from | Where it lives |
| --- | --- | --- |
| A preloader that cuts a window (an even-odd clip-path) into a solid screen and grows it from a square to a frame to the page; page changes as clip-path polygons in three keyframes, with the next page's text landing inside the transition; a dock that hides around the hero and the footer | Ravi Klaassens, R—K ’26 (Codrops case study) | `Preloader.jsx`, `Cut.jsx`, the dock in `Shell.jsx` |
| An intro that plays once per session (sessionStorage), entrances held until a single `revealed` flag, chapters that stick while you read them | Juan Mora Romero (Codrops case study) | `store.js`, `type.jsx` (`useRevealed`), `sections/Chapters.jsx` |
| A gallery that bends with the speed of the scroll, one lerped loop for everything, and the clicked slide growing into the case study | Mathias Adolfsson (Codrops case study) | `sections/Reel.jsx`, `sections/CaseStudy.jsx` |
| Media unmasked from an edge as it settles out of a zoom; labels that follow the cursor | Andrea Aurelio Napoli (au-rel.io) | `reveal.js` (`clip`), `Cursor.jsx` |
| Lenis smooth scrolling married to ScrollTrigger; a full-screen menu that arrives like a sheet | Brandon Yasin (Codrops case study) | `motion.js`, the menu in `Shell.jsx` |
| Letters climbing out of their own masks, lines rising in sequence, a counter that runs to 100 in steps | Joffrey Spitzer (Codrops case study) | `reveal.js`, `Preloader.jsx` |
| Words that fly through a held screen on a slow-motion ease, trailing ghost copies of every letter | Codrops, "Choreographing Kinetic Typography on Scroll" | `sections/Statement.jsx` |
| A cursor that stretches with its speed, carries a word, and sticks to buttons; magnetic buttons | Cuberto's mouse-follower and site | `Cursor.jsx`, `useMagnet` in `motion.js` |
| A disc of colour rising inside a button on hover; a curved section edge that flattens as it arrives; a marquee that races and turns with the scroll | Dennis Snellenberg and the wider Awwwards vocabulary | `.kn-magnet__fill`, `sections/Credits.jsx`, `sections/Marquee.jsx` |

The kinds of motion on the page: the counting iris preloader, slanted
page cuts, inertial scroll, a stretching and sticking cursor, magnetic buttons,
a variable-font accordion entrance, a variable-font swell under the pointer
(hero, contact, 404), a velocity marquee, flying words with ghost trails, colour
scenes eased through registered custom properties, masked letter, word and line
reveals, rolling odometer digits, a portrait stepping out of its frame with
parallax, a 3D drum of projects you can scroll or drag, a looping film for every
project, case studies that grow out of their card, stacking cards that shrink
and dim, a Matter.js box of tools you can throw, a curved section edge, letter
rolls on every link, a macOS-style magnifying dock with a scroll-progress ring,
a curved full-screen menu, film grain and toasts.

## Rules it keeps

- **Reduced motion** gets the same content, still: no preloader, no smooth
  scrolling, the statement set as text, the reel as a strip, the stack as a
  wrapped list, nothing looping.
- **Phones** get the same story at their size: the reel becomes a swipeable
  strip that curves at its edges, the cards stop stacking, the dock shrinks to
  the progress ring and the menu.
- **Accessibility**: split text is read once (the pieces are hidden from screen
  readers), the menu and case studies trap focus and close on Escape, every
  case study has an address (`/#project/<name>`), and the skip link works.
- **React owns the DOM**: text is split by React, GSAP only animates it, and
  sticky positioning (not ScrollTrigger pins) holds the scenes.

## Libraries

GSAP 3.15 (ScrollTrigger, CustomEase, EasePack), `@gsap/react`, Lenis 1.3,
Matter.js 0.20 (loaded only when the stack comes near), Mona Sans and Fraunces
variable fonts.
