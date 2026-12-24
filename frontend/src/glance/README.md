# Glance

A design for the public site that a visitor can read in one look. It is picked in the CMS (Appearance), or previewed
with `/?design=glance`.

## The idea

The person who opens a portfolio usually has the same handful of questions: who is this, what do they do, what are
they doing now, what have they built, where have they worked, what do they work with, and how do I reach them. Glance
answers all of them on the first screen, in plain words, and then gives each question its own section for the detail.

- **Left of the first screen:** availability, the name, the role and location, one sentence on what he does, and the
  two actions that matter most (email and résumé). The portrait (the CMS portrait setting) stands at the bottom.
- **Right of the first screen, on the blue panel:** six short answers, each headed by the visitor's question. Every
  question is a link down to the section that answers it in full.
- **Below:** one section per question. Each opens with the question in small blue type and the answer as the
  heading ("Five products, built and shipped."), then the detail: projects with their highlights, stack and links;
  every role with dates, length and what was built; the tools sorted by job; and the email address as the last,
  largest heading.

There are no games and nothing to operate. The only motion is the first screen settling in once, and it is skipped
when the visitor prefers reduced motion.

## Look

Paper, ink and one blue (`#2f45ff`), square corners, thick rules and heavy type. One typeface for everything:
Schibsted Grotesk (OFL), a news grotesque made for headlines that also reads well at text sizes. Dark mode swaps the
paper and ink; the blue panel and the contact band stay blue.

## Where things are

- `GlanceHome.jsx` is the home page. Its content comes from `src/data/useHomeData.js`, shared with Fathom and Mosaic:
  the curated copy first, then the live CMS data as it arrives. Nothing on the page is typed into the design itself
  except the project highlights.
- `facts.js` holds the two or three highlights per project. Each one restates something the project's own copy
  already says; a project the CMS adds later shows without highlights until it gets some.
- `words.js` turns the content into the short sentences on the page ("1.5+ years across …", "6 months", "Open to …").
  It has no React in it, so `test/glance.test.js` runs it directly.
- `Chrome.jsx` is the bar (with a menu on phones) and the footer. It sets `html.gl-on` while mounted.
- `Page.jsx` frames the other pages: notes, a note, the résumé and the 404 page.
- All CSS is in `glance.css`. Every class starts with `gl-`, the tokens live on `.gl`, and page-wide rules only apply
  under `html.gl-on`, so nothing leaks into the other designs or the CMS.

## What it reads from the CMS

| On the page | From |
| --- | --- |
| Role and location under the name | About: title and location |
| The sentence under the name | The curated statement in `src/data/content.js` |
| "Open to …" and the line in the contact section | The bio sentence that starts "I’m looking for" |
| Years of experience | About: stats, years of experience |
| What he is working on now, where he has worked | Experience (roles that end "Present" count as current) |
| Projects | Projects, merged with the curated copy |
| Tools, and the main stack in bold | Skills; the main stack is the one the bio names |
| Email and profiles | About: email, and Social links |

## Access

- One `h1` (the name), an `h2` per section, real lists and a definition list for the answers.
- Every action has a visible label; the copy buttons announce what happened.
- Focus is a 3px outline (white on blue). Text contrast is at least 4.5:1 in both themes.
