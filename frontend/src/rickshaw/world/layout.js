/*
 * Where on the screen the world may show off. The page's text and the camera agree on
 * these regions: the camera frames each place inside its region, the CSS keeps the text
 * out of it. All numbers are pixels.
 */
// Beside each other, or the words above the world? (The CSS asks the same question.)
export const isWide = (vw, vh) => vw / vh > 0.95 && (vw >= 900 || vw / vh > 1.3);
// A phone on its side: the words get the whole height of the left column.
export const isLow = (vw, vh) => isWide(vw, vh) && vh < 500;
// A phone with its browser's bars showing: the words need more of what is left.
export const isShort = (vw, vh) => !isWide(vw, vh) && vh < 760;

export const region = (kind, vw, vh) => {
    const wide = isWide(vw, vh);
    const low = isLow(vw, vh);
    const short = isShort(vw, vh);
    const box = (x0, y0, x1, y1) => ({ x0: x0 * vw, y0: y0 * vh, x1: x1 * vw, y1: y1 * vh, wide });
    if (low && kind === 'hero') return box(0.03, 0.47, 0.97, 0.86);
    if (low && kind !== 'full') return kind === 'case' ? box(0.02, 0.14, 0.46, 0.94) : box(0.46, 0.17, 0.985, 0.9);
    if (kind === 'hero') return wide ? box(0.03, 0.335, 0.97, 0.825) : box(0.02, short ? 0.52 : 0.44, 0.98, short ? 0.85 : 0.8);
    if (kind === 'whole') return wide ? box(0.4, 0.1, 0.98, 0.94) : box(0.04, short ? 0.5 : 0.46, 0.96, short ? 1.08 : 0.98);
    if (kind === 'full') return box(0.06, 0.14, 0.94, 0.9);
    if (kind === 'case') return wide ? box(0.02, 0.14, 0.488, 0.88) : box(0.04, 0.08, 0.96, 0.42);
    if (kind === 'sky') return wide ? box(0.4, 0.08, 0.99, 0.9) : box(0.02, short ? 0.57 : 0.5, 0.98, 0.91);
    if (!wide) return box(0.03, short ? 0.6 : 0.56, 0.97, short ? 0.91 : 0.9);
    return box(kind === 'read' ? 0.445 : 0.435, 0.15, 0.985, 0.87);
};

// Which of those a place uses, for the parts of the page that do not know the world.
export const kindOf = (id) => ({ home: 'hero', about: 'read', school: 'read', stack: 'sky', end: 'whole' })[id] || (id.startsWith('job:') ? 'read' : 'stop');

/*
 * Where each place keeps its sun: behind the building, so the eye goes there first.
 */
export const sunFor = (id, vw, vh) => {
    const kind = kindOf(id);
    const r = region(kind, vw, vh);
    const x = (r.x0 + r.x1) / 2;
    const y = (r.y0 + r.y1) / 2;
    const least = Math.min(r.x1 - r.x0, r.y1 - r.y0);
    if (kind === 'hero') return r.wide ? { x: vw * 0.5, y: vh * 0.7, r: Math.min(vw * 0.48, vh * 0.66) } : { x: vw * 0.5, y: vh * 0.6, r: vw * 0.62 };
    if (kind === 'whole') return { x, y, r: least * 0.64 };
    if (kind === 'sky') return { x, y: y + vh * 0.04, r: least * (r.wide ? 0.58 : 0.66) };
    return { x: x + (r.wide ? vw * 0.02 : 0), y: y - vh * 0.03, r: r.wide ? least * 0.54 : vw * 0.52 };
};
