# Mainframe

The seventh design. Where Prism is light and glass, Mainframe is hardware: the
page is an equipment rack at life size, and every section is a panel somebody
can operate. The name is on a split-flap board with a lever, the portrait is on
a picture tube with working knobs, projects are tape cartridges, the career is a
step sequencer with one step for every month, the stack is a wall of warning
lamps, and the contact form is a transmitter with a guard over its button.

The idea behind it is the job itself. A software engineer builds both sides of
the panel, so the About panel opens: it swings out of the rack on its hinges,
and behind it is a working model of what happens after a button is pressed. The
interface asks, the API answers at once and queues the slow part, a worker does
it and the database keeps it. Switch the worker off and the work waits; stop it
halfway and the job goes back in line.

Two rules hold it together. No two panels use the same kind of display, and
everything that looks as if it works does.

| Panel | Display | What the controls do |
| --- | --- | --- |
| SP-42 Mainframe | Split-flap board | Pull the lever for the next message, or type your own |
| SP-101 Operator | Picture tube, neon counting tubes | Brightness, contrast, vertical hold, channel; the pointer is a magnet, and Degauss undoes it |
| SP-101 Inside | Rear-projection readout, glass fuses, numbered wheels | Send requests, take the worker off duty |
| SP-202 Tape player | Vector display | Load a project, turn the tape over, change its speed and the beam |
| SP-303 Sequencer | Edge-lit acrylic | Plays the work history: jobs held at the same time sound together |
| SP-404 | Red dot matrix | Missing from the rack. It is the 404 page, and a playable sampler |
| SP-505 Annunciator | Back-lit windows | Light a group, or what a project runs on; test the lamps |
| SP-606 Message centre | Vacuum fluorescent display | The notes |
| SP-707 Transmitter | Liquid crystal | Type, lift the guard, send: it opens the visitor's own mail app |
| SP-808 Power supply | None | The red knob turns the whole site off |

Where the details come from:

| Idea | Taken from | Where it lives |
| --- | --- | --- |
| The page as a rack: 1U is 1.75 in (168 px), a panel stops 1/32 in short of its space, the mounting holes are spaced unevenly, and a rack is 19 in wide | [EIA-310](https://en.wikipedia.org/wiki/Rack_unit) | `Rack.jsx`, `css/base.css` |
| Sea-foam panels that rest the eye, with red, orange, yellow, green and blue kept as codes | Faber Birren's industrial safety colours, in Beth Mathews's [essay on control rooms](https://bethmathews.substack.com/p/why-so-many-control-rooms-were-seafoam) | the tokens in `css/base.css`, the colour wave in `displays/flaps.js` |
| Lettering that looks cut, not printed | The engraved panels in Marcin Wichary's [essay on Gorton](https://aresluna.org/the-hardest-working-font-in-manhattan), set in [National Park](https://news.ku.edu/2019/01/18/iconic-signs-inspire-new-typeface), a typeface drawn from routed park signs | `fonts.js` |
| A reel that only turns one way, so every letter passes the ones in between | [Split-flap displays](https://en.wikipedia.org/wiki/Split-flap_display) | `displays/flaps.js` |
| A red knob that stops everything and cannot be pushed back in until an engineer has reset it | The consoles of the IBM System/360, documented by [Ken Shirriff](https://www.righto.com/2019/04/iconic-consoles-of-ibm-system360.html) | `sections/Power.jsx`, `Blackout.jsx` |
| Engraved windows that flash with a horn, and a key that tests every lamp | [Annunciator panels](https://en.wikipedia.org/wiki/Annunciator_panel) | `sections/Stack.jsx` |

The kinds of motion on the page: a machine that is off until its breaker closes,
with a wave of colour through the board before the letters come up; flaps that
fall, hit the stop and bounce; a lever, needles and bat-handle switches with real
mass, all on one small spring; panels that wake with their relay as they come
into view; a picture that opens from a line and closes to a dot, rolls when the
hold is off, stains near a magnet and shakes when it is degaussed; neon digits
that run through the set before they settle; tapes that fly between the shelf and
the deck and wind from one reel to the other; an electron beam that writes each
drawing stroke by stroke and leaves an afterglow; a playhead; lamps that flash
until somebody has seen them; a door that swings open; light running along
cables; a roller shutter between pages; and fluorescent tubes that catch on the
second try when the room lights come on, which is what the theme switch is.

## Rules it keeps

- **Reduced motion** gets the same machine, already switched on: no power-on, no
  shutter, displays that hold a finished picture, and a board that changes
  without flapping.
- **Real controls**: every switch, key, knob and lever is a button, switch or
  slider underneath, with a name, a focus ring and keys that work it. Displays
  drawn on a canvas have their content in the page as text. The door, the
  directory and the blackout keep the focus where it belongs and close on Escape.
- **Sound is off** until the Sound switch is on. Only the sequencer and the
  sampler play without it, because pressing their keys is asking for sound.
  Every sound is synthesized in `sound.js` and `drums.js`; there are no audio files.
- **Nothing is sent** from the transmitter, and its button says so.
- **No WebGL** (or a lost context) puts the photo behind the glass instead of a
  dead tube; brightness, contrast and the channel knob still work on it.
- **Any content fits**: a panel measures what is in it and takes as many whole
  rack units as it needs, so long text from the CMS makes a taller panel, never a
  broken one. Without notes the message panel leaves the rack.
- **Phones** get the same rack without the screws: the lever moves under the
  board, the shelf scrolls sideways, and the selector's positions become keys.
- **Performance**: one frame loop for the whole page (`ticker.js`) that stops
  when nothing moves; every display draws only while it is on the screen, and
  native scrolling throughout.
- **Addresses**: every project has one (`/#project/<name>`), and it opens with
  that tape in the deck.

## Trying it

`?design=mainframe` previews it without publishing, and `?nointro` skips the
power-on, which otherwise plays on the first visit of a session.

## Libraries

None beyond the ones the site already has. The picture tube is one WebGL 1
fragment shader, the board and the vector display are Canvas 2D, the sounds are
WebAudio, and the rest is CSS. The typefaces are the National Park and Doto
variable fonts, both under the SIL Open Font License.
