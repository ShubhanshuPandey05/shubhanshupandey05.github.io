import { FORM, TYPED } from '../press/plates';

/*
 * Colour separation. The hero is ordinary HTML and SVG, so it can be read, selected and laid
 * out like any page. This walks it and paints what it finds on printing plates: letters and
 * shapes on the plate they ask for, borders and labels on the form plate, the rest in
 * typewriter ink. What the press then prints lines up with the page to the pixel.
 *
 *   path[data-plate="0|1|1+2"]  a part of a letter, or a big overprinted shape
 *   [data-rule]                 its borders are lines of the form
 *   [data-ink="form|typed|1+2"] its text, and on which plate (or plates) it goes
 *   [data-late]                 comes later (a rubber stamp): left out until it is asked for,
 *                               with `only`, or until everything is wanted, with `late`
 */
const words = document.createRange?.bind(document);

const inks = (name) => (name === 'form' ? [FORM] : name === 'typed' ? [TYPED] : name.split('+').map(Number));

export const separate = (root, plates, { only = null, late = false } = {}) => {
    const box = root.getBoundingClientRect();
    const probe = document.createElement('canvas').getContext('2d');
    const all = (selector) => [...(only || root).querySelectorAll(selector)].filter((el) => only || late || !el.closest('[data-late]'));

    all('path[data-plate]').forEach((path) => {
        const m = path.getScreenCTM();
        if (!m) return;
        const outline = new Path2D(path.getAttribute('d'));
        inks(path.dataset.plate).forEach((plate) =>
            plates.ink(plate, (ctx) => {
                ctx.transform(m.a, m.b, m.c, m.d, m.e - box.left, m.f - box.top);
                ctx.fill(outline);
            })
        );
    });

    all('[data-rule]').forEach((el) => {
        const r = el.getBoundingClientRect();
        const css = getComputedStyle(el);
        const [t, ri, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map((side) => parseFloat(css[`border${side}Width`]) || 0);
        const x = r.left - box.left;
        const y = r.top - box.top;
        plates.ink(FORM, (ctx) => {
            if (t) ctx.fillRect(x, y, r.width, t);
            if (b) ctx.fillRect(x, y + r.height - b, r.width, b);
            if (l) ctx.fillRect(x, y, l, r.height);
            if (ri) ctx.fillRect(x + r.width - ri, y, ri, r.height);
        });
    });

    all('[data-ink]').forEach((el) => {
        const on = inks(el.dataset.ink);
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const runs = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const parent = node.parentElement;
            if (parent.closest('[data-ink]') !== el || parent.closest('.pw-sr')) continue;
            const css = getComputedStyle(parent);
            const font = `${css.fontStyle === 'italic' ? 'italic ' : ''}${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
            probe.font = font;
            const ascent = probe.measureText('Hx').fontBoundingBoxAscent;
            // Word by word, so wrapping and spacing come out exactly as the page set them.
            for (const word of node.data.matchAll(/\S+/g)) {
                const range = words();
                range.setStart(node, word.index);
                range.setEnd(node, word.index + word[0].length);
                const r = range.getClientRects()[0];
                if (r) runs.push({ text: word[0], font, spacing: css.letterSpacing, x: r.left - box.left, y: r.top - box.top + ascent });
            }
        }
        on.forEach((plate) =>
            plates.ink(plate, (ctx) => {
                ctx.textBaseline = 'alphabetic';
                runs.forEach((run) => {
                    ctx.font = run.font;
                    if ('letterSpacing' in ctx) ctx.letterSpacing = run.spacing === 'normal' ? '0px' : run.spacing;
                    ctx.fillText(run.text, run.x, run.y);
                });
            })
        );
    });
    return plates;
};
