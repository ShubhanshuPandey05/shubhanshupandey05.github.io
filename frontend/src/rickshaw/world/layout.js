/*
 * Where on the screen the world may show off. The page's text and the camera agree on
 * these regions: the camera frames each place inside its region, the CSS keeps the text
 * out of it. All numbers are pixels.
 */
export const WIDE = 900;

export const region = (kind, vw, vh) => {
    const wide = vw >= WIDE && vw / vh > 0.95;
    const box = (x0, y0, x1, y1) => ({ x0: x0 * vw, y0: y0 * vh, x1: x1 * vw, y1: y1 * vh, wide });
    if (kind === 'hero') return wide ? box(0.03, 0.36, 0.97, 0.86) : box(0.02, 0.44, 0.98, 0.8);
    if (kind === 'whole') return wide ? box(0.4, 0.1, 0.98, 0.94) : box(0.04, 0.46, 0.96, 0.98);
    if (kind === 'full') return box(0.06, 0.14, 0.94, 0.9);
    if (kind === 'case') return wide ? box(0.02, 0.14, 0.52, 0.88) : box(0.04, 0.08, 0.96, 0.42);
    if (kind === 'sky') return wide ? box(0.4, 0.08, 0.99, 0.9) : box(0.02, 0.5, 0.98, 0.9);
    return wide ? box(0.42, 0.15, 0.985, 0.87) : box(0.03, 0.56, 0.97, 0.9);
};
