import { createElement, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { siteTitle } from '../data/content';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export const reducedMotion = () =>
    typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const finePointer = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: fine)').matches;

export const isNight = () => typeof document !== 'undefined' && !document.documentElement.classList.contains('light');

/* ------------------------------------------------------------------------
   The ocean the page dives through. Zone names and limits follow NOAA's
   pelagic zones; the floor is the bottom of the Mariana Trench.
   ------------------------------------------------------------------------ */

export const FLOOR = 10994;

export const ZONES = [
    { key: 'sunlight', name: 'Sunlight zone', latin: 'Epipelagic', from: 0, to: 200 },
    { key: 'twilight', name: 'Twilight zone', latin: 'Mesopelagic', from: 200, to: 1000 },
    { key: 'midnight', name: 'Midnight zone', latin: 'Bathypelagic', from: 1000, to: 4000 },
    { key: 'abyss', name: 'The abyss', latin: 'Abyssopelagic', from: 4000, to: 6000 },
    { key: 'hadal', name: 'The trenches', latin: 'Hadalpelagic', from: 6000, to: FLOOR },
];

export const SURFACE = { key: 'surface', name: 'Surface', latin: 'Sea level', from: -Infinity, to: 0 };

export const zoneAt = (depth) => {
    if (depth < 0.5) return SURFACE;
    return ZONES.find((z) => depth < z.to) || ZONES[ZONES.length - 1];
};

// Readouts are approximations, good enough for an instrument panel:
// pressure is calibrated to the 1,086 bar usually quoted for the trench floor,
// and sunlight falls to about 1% at 200 m.
export const pressureAt = (depth) => 1.013 + Math.max(0, depth) * (1085 / FLOOR);

const TEMPERATURE = [
    [0, 27],
    [60, 26],
    [150, 20],
    [300, 12],
    [600, 7.5],
    [1000, 4.6],
    [2000, 3.6],
    [4000, 2.4],
    [6000, 1.6],
    [FLOOR, 2.4],
];

export const temperatureAt = (depth) => {
    const d = clamp(depth, 0, FLOOR);
    for (let i = 1; i < TEMPERATURE.length; i++) {
        const [d1, t1] = TEMPERATURE[i];
        const [d0, t0] = TEMPERATURE[i - 1];
        if (d <= d1) return lerp(t0, t1, (d - d0) / (d1 - d0));
    }
    return TEMPERATURE[TEMPERATURE.length - 1][1];
};

export const lightAt = (depth) => (depth <= 0 ? 100 : 100 * Math.exp(-depth / 43.4));

export const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
export const fmtDepth = (depth) => `${fmtInt(Math.max(0, depth))} m`;
export const fmtPressure = (depth) => {
    const p = pressureAt(depth);
    return `${p < 10 ? p.toFixed(1) : fmtInt(p)} bar`;
};
export const fmtTemp = (depth) => `${temperatureAt(depth).toFixed(1)} °C`;
export const fmtLight = (depth) => {
    const l = lightAt(depth);
    if (l >= 10) return `${Math.round(l)}%`;
    if (l >= 1) return `${l.toFixed(1)}%`;
    if (l >= 0.01) return `${l.toFixed(2)}%`;
    return depth < 1000 ? 'a trace' : 'none';
};

/* ------------------------------------------------------------------------
   Small React helpers
   ------------------------------------------------------------------------ */

export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · Shubhanshu Pandey` : siteTitle;
    }, [title]);
};

// True once the element has come into view (stays true).
export const useSeen = (rootMargin = '0px 0px -12% 0px') => {
    const ref = useRef(null);
    const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined');
    useEffect(() => {
        const el = ref.current;
        if (!el || seen) return undefined;
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setSeen(true);
                    io.disconnect();
                }
            },
            { rootMargin }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [rootMargin, seen]);
    return [ref, seen];
};

// Brings /#work style links to their section, also after content arrives late.
export const useHashScroll = () => {
    const { hash, key } = useLocation();
    useEffect(() => {
        if (!hash) {
            window.scrollTo(0, 0);
            return undefined;
        }
        const id = decodeURIComponent(hash.slice(1));
        let tries = 0;
        const timer = setInterval(() => {
            const el = document.getElementById(id);
            if (el || tries++ > 20) {
                clearInterval(timer);
                el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
            }
        }, 60);
        return () => clearInterval(timer);
    }, [hash, key]);
};

// Local time in Surat, ticking once a minute.
export const useClock = () => {
    const fmt = () =>
        new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
    const [time, setTime] = useState(fmt);
    useEffect(() => {
        const id = setInterval(() => setTime(fmt()), 15000);
        return () => clearInterval(id);
    }, []);
    return time;
};

export const host = (url) => {
    try {
        return new URL(url).host.replace(/^www\./, '');
    } catch {
        return '';
    }
};

// "*APIs,* *queues*" -> emphasis, the markup the curated copy uses.
export const emphasize = (text = '') =>
    text
        .split(/(\*[^*]+\*)/g)
        .map((part, i) =>
            part.startsWith('*') && part.endsWith('*') && part.length > 2 ? createElement('em', { key: i }, part.slice(1, -1)) : part
        );

/* ------------------------------------------------------------------------
   Dates in the résumé look like "Jul 2026" or "Present".
   ------------------------------------------------------------------------ */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Months since year 0, or null if the string isn't a month and year.
export const monthIndex = (value, now = new Date()) => {
    const s = String(value || '').trim().toLowerCase();
    if (!s) return null;
    if (/^(present|now|current|today)$/.test(s)) return now.getFullYear() * 12 + now.getMonth();
    const m = s.match(/([a-z]{3})[a-z]*\.?\s+(\d{4})/);
    if (m && MONTHS.includes(m[1])) return Number(m[2]) * 12 + MONTHS.indexOf(m[1]);
    const y = s.match(/^(\d{4})$/);
    return y ? Number(y[1]) * 12 : null;
};

export const monthLabel = (index) => `${MONTHS[index % 12][0].toUpperCase()}${MONTHS[index % 12].slice(1)} ${Math.floor(index / 12)}`;

export const isCurrent = (end) => /^(present|now|current|today)$/i.test(String(end || '').trim());

export const duration = (months) => {
    const m = Math.max(1, months);
    const y = Math.floor(m / 12);
    const r = m % 12;
    const parts = [];
    if (y) parts.push(`${y} yr${y > 1 ? 's' : ''}`);
    if (r) parts.push(`${r} mo${r > 1 ? 's' : ''}`);
    return parts.join(' ');
};
