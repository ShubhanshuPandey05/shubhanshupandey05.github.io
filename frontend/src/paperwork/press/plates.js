/*
 * Printing plates, painted with the ordinary 2D canvas. One canvas holds three plates: ink 1
 * is painted in pure red, ink 2 in pure green and ink 3 in pure blue, and the colours add up
 * without touching each other, so the shader can read each plate on its own and print it in
 * whatever ink it likes. A second canvas holds the typewriter ink, the form's own fine lines
 * and, when a sheet isn't a rectangle, its outline.
 */
const CHANNEL = ['#f00', '#0f0', '#00f'];
const WITHOUT = ['#0ff', '#f0f', '#ff0'];

export const TYPED = 3;
export const FORM = 4;
const OUTLINE = 5;

const blankCanvas = (w, h, fill) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { alpha: false });
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);
    return ctx;
};

// `repeat` is for plates that print the same thing over and over along a strip.
export const createPlates = (width, height, scale = 2, limit = 4096, { repeat = false } = {}) => {
    const k = Math.min(scale, limit / width, limit / height);
    const w = Math.max(2, Math.round(width * k));
    const h = Math.max(2, Math.round(height * k));
    const A = blankCanvas(w, h, '#000');
    const B = blankCanvas(w, h, '#00f');
    const set = {
        width,
        height,
        scale: k,
        a: A.canvas,
        b: B.canvas,
        texA: null,
        texB: null,
        repeat,
        dirty: true,
        // Paint on one plate, in sheet pixels, y down.
        ink(plate, draw) {
            const ctx = plate < 3 ? A : B;
            ctx.save();
            ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = CHANNEL[plate % 3];
            ctx.strokeStyle = CHANNEL[plate % 3];
            draw(ctx);
            ctx.restore();
            set.dirty = true;
            return set;
        },
        // Take ink off a plate again, for lettering reversed out of a solid.
        knock(plate, draw) {
            const ctx = plate < 3 ? A : B;
            ctx.save();
            ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = WITHOUT[plate % 3];
            ctx.strokeStyle = WITHOUT[plate % 3];
            draw(ctx);
            ctx.restore();
            set.dirty = true;
            return set;
        },
        // Give the sheet an outline of its own: everything outside it is cut away.
        die(draw) {
            set.knock(OUTLINE, (ctx) => ctx.fillRect(0, 0, width, height));
            return set.ink(OUTLINE, draw);
        },
        punch(draw) {
            return set.knock(OUTLINE, draw);
        },
        clear(plate) {
            return set.knock(plate, (ctx) => ctx.fillRect(0, 0, width, height));
        },
    };
    return set;
};
