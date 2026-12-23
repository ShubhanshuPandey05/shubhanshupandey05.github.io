import { createElement, useEffect, useState, useSyncExternalStore } from 'react';
import { siteTitle } from '../data/content';

/* Small, dependency-free helpers shared by every Prism page. */

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (v, a, b, c, d) => c + ((clamp(v, Math.min(a, b), Math.max(a, b)) - a) / (b - a || 1)) * (d - c);
export const smoothstep = (a, b, v) => {
    const t = clamp((v - a) / (b - a || 1), 0, 1);
    return t * t * (3 - 2 * t);
};
// Frame-rate independent easing toward a target (lambda: how quickly, per second).
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));

const media = (query) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null);

export const reducedMotion = () => !!media('(prefers-reduced-motion: reduce)')?.matches;
export const finePointer = () => !!media('(hover: hover) and (pointer: fine)')?.matches;

// A media query as React state, kept in sync with the browser.
export const useMedia = (query) =>
    useSyncExternalStore(
        (cb) => {
            const m = media(query);
            m?.addEventListener('change', cb);
            return () => m?.removeEventListener('change', cb);
        },
        () => !!media(query)?.matches,
        () => false
    );

export const useStage = () => {
    const wide = useMedia('(min-width: 900px)');
    const fine = useMedia('(hover: hover) and (pointer: fine)');
    const calm = useMedia('(prefers-reduced-motion: reduce)');
    return { wide, fine, calm, full: wide && !calm };
};

export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · Shubhanshu Pandey` : siteTitle;
    }, [title]);
};

// Local time in Surat, to the minute.
const surat = (opts) => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', ...opts });
const readClock = () => ({
    time: surat({ hour: '2-digit', minute: '2-digit' }),
    hour: Number(surat({ hour: '2-digit', hour12: false })),
});
export const useClock = () => {
    const [now, setNow] = useState(readClock);
    useEffect(() => {
        const id = setInterval(() => setNow(readClock()), 15000);
        return () => clearInterval(id);
    }, []);
    return now;
};

export const host = (url) => {
    try {
        return new URL(url).host.replace(/^www\./, '');
    } catch {
        return '';
    }
};

export const slug = (s = '') =>
    String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

export const projectKey = (p) => slug(p.key || p.title);
export const PROJECT_HASH = '#project/';

// "*APIs,* *queues*": the curated copy marks the words that catch the light.
export const emphasize = (text = '') =>
    text
        .split(/(\*[^*]+\*)/g)
        .map((part, i) =>
            part.startsWith('*') && part.endsWith('*') && part.length > 2 ? createElement('em', { key: i }, part.slice(1, -1)) : part
        );

export const plain = (text = '') => text.replace(/\*/g, '');

export const isCurrent = (end) => /^(present|now|current|today)$/i.test(String(end || '').trim());

export const copyText = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
};

// True while the user is typing somewhere: shortcuts stay out of the way.
export const typing = (e) => {
    const t = e.target;
    return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
};

export const hashString = (s = '') => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

export const pad = (n, len = 2) => String(n).padStart(len, '0');

export const noteDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export const excerpt = (post, length = 160) =>
    post.excerpt || `${(post.content || '').replace(/[#>*`_[\]()-]/g, '').replace(/\s+/g, ' ').trim().slice(0, length)}…`;

/* ---------- Light ---------- */

export const isLight = () => typeof document !== 'undefined' && document.documentElement.classList.contains('light');

// The colours the canvases paint with, matching the CSS tokens in prism.css.
export const PALETTE = {
    light: { paper: [0.953, 0.953, 0.941], ink: [0.055, 0.058, 0.07], tint: [0.985, 0.99, 1.0], dark: 0 },
    dark: { paper: [0.027, 0.027, 0.035], ink: [0.95, 0.95, 0.93], tint: [0.96, 0.97, 1.0], dark: 1 },
};
export const palette = () => (isLight() ? PALETTE.light : PALETTE.dark);

/*
 * A wavelength (nm) as an sRGB colour, for the labels: every section of the page is a
 * band of the visible spectrum, violet at the top and red at the bottom.
 */
export const wavelengthRGB = (nm) => {
    let r = 0;
    let g = 0;
    let b = 0;
    if (nm < 440) [r, g, b] = [-(nm - 440) / 60, 0, 1];
    else if (nm < 490) [r, g, b] = [0, (nm - 440) / 50, 1];
    else if (nm < 510) [r, g, b] = [0, 1, -(nm - 510) / 20];
    else if (nm < 580) [r, g, b] = [(nm - 510) / 70, 1, 0];
    else if (nm < 645) [r, g, b] = [1, -(nm - 645) / 65, 0];
    else [r, g, b] = [1, 0, 0];
    const fall = nm < 420 ? 0.3 + (0.7 * (nm - 380)) / 40 : nm > 700 ? 0.3 + (0.7 * (780 - nm)) / 80 : 1;
    return [r, g, b].map((v) => Math.pow(clamp(v * fall, 0, 1), 0.8));
};

export const wavelength = (nm) => {
    const [r, g, b] = wavelengthRGB(nm).map((v) => Math.round(255 * v));
    return `rgb(${r} ${g} ${b})`;
};

export const BANDS = {
    top: 405,
    about: 450,
    work: 505,
    experience: 565,
    stack: 595,
    notes: 625,
    contact: 660,
};
