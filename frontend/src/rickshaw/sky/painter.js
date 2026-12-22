import { at, blend, css, rgb } from './colours';

/*
 * The sky: a small 2D canvas behind the text (the world is a second, transparent canvas in
 * front of it, so words rise and set behind the planet like everything else up there).
 *
 * Its one idea is the turned disc. Behind every place stands a sun made of concentric
 * rings, like the end of a lacquered rod; at night it is the moon. On the way to the next
 * place the next sky starts as a ring on the horizon and grows until it is everywhere.
 */
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const back = (t) => {
    const u = t - 1;
    return 1 + 2.9 * u * u * u + 1.9 * u * u;
};
const CREAM = rgb('#fff3d6');
const GLOW = rgb('#ffe9c2');
const EDGE = [rgb('#fff7ea'), rgb('#e2341d'), rgb('#ffd02e')];

/* ---------- Clouds: the same turned lobes as in the world, painted once ---------- */

const TONES = {
    day: ['#fffaf0', '#fdebd1', '#efd0a9'],
    night: ['#6b609f', '#554b8a', '#40376c'],
};
const makeCloud = (seed, tone) => {
    const r = (i) => {
        const v = Math.sin(seed * 71.3 + i * 13.7) * 43758.5;
        return v - Math.floor(v);
    };
    const floor = 206;
    const n = 4 + Math.floor(r(0) * 2);
    const lobes = [];
    let x = 24;
    for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const size = 40 + Math.sin((0.14 + u * 0.72) * Math.PI) * 56 + r(i + 1) * 20;
        x += size * 0.66;
        lobes.push([x, floor - 14 - size * 0.42, size]);
        x += size * 0.52;
    }
    const wide = x + 14;
    const c = document.createElement('canvas');
    c.width = wide + 16;
    c.height = floor + 8;
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    const [hi, mid, low] = TONES[tone];
    ctx.beginPath();
    ctx.roundRect(8, 0, wide, floor, [160, 160, 34, 34]);
    ctx.clip();
    lobes.forEach(([cx, cy, s]) => {
        const g = ctx.createRadialGradient(cx - s * 0.3, cy - s * 0.46, s * 0.08, cx, cy, s * 1.04);
        g.addColorStop(0, hi);
        g.addColorStop(0.62, mid);
        g.addColorStop(1, low);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, s, 0, TAU);
        ctx.fill();
    });
    const g = ctx.createLinearGradient(0, floor - 46, 0, floor);
    g.addColorStop(0, `${mid}00`);
    g.addColorStop(1, low);
    ctx.fillStyle = g;
    ctx.fillRect(0, floor - 46, wide + 20, 46);
    return c;
};

// They fly in two layers, above the text and below it, never through it.
const FLOCK = [
    // where, how high, how big, how much it moves as the planet turns
    [0.36, 0.015, 0.5, 0.5],
    [0.7, 0.51, 0.56, 0.62],
    [0.9, 0.05, 0.36, 0.34],
    [0.08, 0.6, 0.42, 0.44],
    [0.62, 0.0, 0.3, 0.26],
];

export const createSky = (canvas) => {
    const ctx = canvas.getContext('2d', { alpha: false });
    let w = 1;
    let h = 1;
    let k = 1;
    let clouds = null;
    const stars = Array.from({ length: 74 }, (_, i) => {
        const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
        const b = Math.sin(i * 78.233 + 1.7) * 12543.123;
        const c = Math.sin(i * 39.425 + 9.3) * 24634.634;
        return [a - Math.floor(a), b - Math.floor(b), c - Math.floor(c)];
    });

    const disc = (x, y, r, colour) => {
        if (r <= 0.3) return;
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
    };

    const rings = (sun, base, night, size, time, ripple) => {
        if (size <= 0.002) return;
        const to = night > 0.5 ? GLOW : CREAM;
        const deep = mix(0.62, 0.17, night);
        for (let i = 0; i < 5; i++) {
            const u = i / 5;
            const wave = Math.sin(time * 0.9 - i * 0.8) * 0.007 + Math.sin(clamp(ripple * 3.2 - i * 0.22) * Math.PI) * 0.05;
            disc(sun.x, sun.y, sun.r * (1 - u * 0.92) * (size + wave * size), css(blend(base, to, deep * (0.16 + u * 0.84) * (0.55 + 0.45 * size))));
        }
    };

    const diamond = (x, y, s) => {
        ctx.moveTo(x, y - s * 1.5);
        ctx.quadraticCurveTo(x, y, x + s, y);
        ctx.quadraticCurveTo(x, y, x, y + s * 1.5);
        ctx.quadraticCurveTo(x, y, x - s, y);
        ctx.quadraticCurveTo(x, y, x, y - s * 1.5);
    };

    return {
        resize(width, height) {
            w = Math.max(1, width);
            h = Math.max(1, height);
            k = Math.min(window.devicePixelRatio || 1, w * h > 1.6e6 ? 1 : 1.5);
            canvas.width = Math.round(w * k);
            canvas.height = Math.round(h * k);
        },
        /*
         * from, to: ids of two places; t: how far along between them.
         * sunA, sunB: where each keeps its sun ({ x, y, r } in pixels).
         * night: 0 day, 1 night; travel: how far the planet has turned; veil: 1 hides the
         * clouds; words: 1 when there is text on the left, where clouds then dissolve.
         */
        paint({ from, to = from, t = 0, sunA, sunB = sunA, night = 0, travel = 0, time = 0, veil = 0, ripple = 0, words = 0 }) {
            ctx.setTransform(k, 0, 0, k, 0, 0);
            const a = at(from, night);
            const b = to === from ? a : at(to, night);
            const grow = clamp((t - 0.06) / 0.74);
            ctx.fillStyle = css(grow >= 1 ? b : a);
            ctx.fillRect(0, 0, w, h);

            if (night > 0.02) {
                ctx.fillStyle = css(GLOW, night * 0.9);
                const n = w < 700 ? 40 : stars.length;
                for (let i = 0; i < n; i++) {
                    const [u, v, z] = stars[i];
                    const x = (((u - travel * (0.02 + z * 0.05)) % 1) + 1) % 1;
                    const y = 0.02 + v * 0.72;
                    // Hardly a glint behind the words, or they look like dirt between letters.
                    const text = w / h > 0.95 ? words * smooth(clamp((0.5 - x) / 0.1)) * smooth(clamp((y - 0.08) / 0.06)) : smooth(clamp((0.58 - y) / 0.08)) * smooth(clamp((y - 0.06) / 0.05));
                    const beat = 0.62 + 0.38 * Math.sin(time * (0.8 + z * 1.6) + u * 40);
                    ctx.beginPath();
                    diamond(x * w, y * h, (1.6 + z * 3.4) * beat * night * (1 - text * 0.8));
                    ctx.fill();
                }
            }

            if (grow < 1) rings(sunA, a, night, 1 - smooth(clamp(t / 0.34)), time, ripple);
            if (grow > 0 && grow < 1) {
                // The next sky rolls out from its own sun, with a painted edge.
                const far = Math.hypot(Math.max(sunB.x, w - sunB.x), Math.max(sunB.y, h - sunB.y)) + 90;
                const e = grow * grow * (1.6 - 0.6 * grow);
                const r = far * e;
                const edge = Math.min(1, e * 5) * Math.min(w, h) * 0.012;
                const strong = mix(1, 0.72, night);
                disc(sunB.x, sunB.y, r + edge * 5.4, css(blend(a, EDGE[0], strong)));
                disc(sunB.x, sunB.y, r + edge * 4.4, css(blend(a, EDGE[1], strong)));
                disc(sunB.x, sunB.y, r + edge * 2.0, css(blend(a, EDGE[2], strong)));
                disc(sunB.x, sunB.y, r + edge * 1.0, css(blend(a, EDGE[0], strong)));
                disc(sunB.x, sunB.y, r, css(b));
            }
            if (to !== from && t > 0.6) rings(sunB, b, night, back(clamp((t - 0.6) / 0.36)), time, ripple);

            if (veil < 0.99) {
                clouds ||= [1, 2, 3].map((s) => [makeCloud(s, 'day'), makeCloud(s, 'night')]);
                const scale = w < 700 ? 0.5 : clamp(w / 1500, 0.6, 1.15);
                FLOCK.forEach(([x0, y0, size, move], i) => {
                    if (w < 700 && i > 2) return;
                    const [day, dark] = clouds[i % 3];
                    const cw = day.width * size * scale;
                    const room = w + cw * 2;
                    const x = ((((x0 * w - travel * move * 420 + time * (3 + move * 5)) % room) + room) % room) - cw;
                    const y = y0 * h * (w < 700 ? 0.9 : 1) + Math.sin(time * 0.5 + i * 1.9) * 5;
                    const alpha = (1 - veil) * mix(1, smooth(clamp((x + cw * 0.3 - w * 0.36) / (w * 0.12))), words);
                    const ch = day.height * size * scale;
                    ctx.globalAlpha = alpha * (1 - night);
                    if (ctx.globalAlpha > 0.01) ctx.drawImage(day, x, y, cw, ch);
                    ctx.globalAlpha = alpha * night;
                    if (ctx.globalAlpha > 0.01) ctx.drawImage(dark, x, y, cw, ch);
                });
                ctx.globalAlpha = 1;
            }
        },
    };
};
