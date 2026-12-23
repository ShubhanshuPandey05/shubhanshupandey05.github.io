/*
 * One sky for every place, by day and by night. Text on them is always the same dark ink
 * (day) or warm cream (night), so every pair here keeps at least 4.5:1 with those.
 */
export const INK = { day: '#2a0a1c', night: '#ffe9c2' };

const SKIES = {
    home: ['#ffc52e', '#2c0f3d'],
    about: ['#ff9a62', '#350d33'],
    'project:prime': ['#7fd6c2', '#0a3038'],
    'project:alpha': ['#9ed8f2', '#0c2a48'],
    'project:geojobs': ['#ffb3c7', '#171a4e'],
    'project:voice': ['#ffd75a', '#2f0f47'],
    'project:forms': ['#8ed0ee', '#10264d'],
    stack: ['#7ccbf2', '#141f52'],
    notes: ['#b9de9a', '#0d3231'],
    contact: ['#ffa24f', '#3a0d2e'],
    end: ['#ffc52e', '#2c0f3d'],
};
const PROJECTS = [
    ['#c9b2ff', '#231356'],
    ['#ffd45e', '#2c0f3d'],
    ['#a5e0c0', '#0c3230'],
    ['#ffb08a', '#3a0f2c'],
];
const JOBS = [
    ['#f7c85a', '#2f1040'],
    ['#ffab7d', '#3a1030'],
    ['#a9dca3', '#0e3332'],
    ['#b5c7ff', '#191c55'],
];

export const skyOf = (id = 'home') => {
    if (SKIES[id]) return SKIES[id];
    const [kind, rest] = id.split(':');
    if (kind === 'job') return JOBS[(parseInt(rest, 10) || 0) % JOBS.length];
    let h = 0;
    for (const ch of String(rest)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return PROJECTS[h % PROJECTS.length];
};

export const rgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const blend = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const css = (c, a = 1) => `rgb(${c[0].toFixed(1)} ${c[1].toFixed(1)} ${c[2].toFixed(1)}${a < 1 ? ` / ${a.toFixed(3)}` : ''})`;

// Between day and night the sky goes through a sunset.
const DUSK = rgb('#e2553c');
export const at = (id, night) => {
    const [day, dark] = skyOf(id);
    const a = rgb(day);
    const b = rgb(dark);
    if (night <= 0) return a;
    if (night >= 1) return b;
    const mid = blend(blend(a, b, 0.5), DUSK, 0.62);
    return night < 0.5 ? blend(a, mid, night * 2) : blend(mid, b, night * 2 - 1);
};
