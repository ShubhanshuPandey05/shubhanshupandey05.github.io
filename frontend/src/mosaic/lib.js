import { createElement, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { siteTitle } from '../data/content';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export const reducedMotion = () =>
    typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const finePointer = () => typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · Shubhanshu Pandey` : siteTitle;
    }, [title]);
};

// True once the element has come into view (stays true).
export const useSeen = (rootMargin = '0px 0px -10% 0px') => {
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

export const PROJECT_HASH = '#project/';

/*
 * /#work style links bring their section into view, also after content arrives
 * late. A #project/<key> hash opens a case study instead, and closing one
 * (state.mo === 'keep') leaves the page where it is.
 */
export const useHashScroll = () => {
    const { hash, key, state } = useLocation();
    const first = useRef(true);
    useEffect(() => {
        const initial = first.current;
        first.current = false;
        if (state?.mo === 'keep' || hash.startsWith(PROJECT_HASH)) return undefined;
        if (!hash) {
            if (initial) window.scrollTo(0, 0);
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
    }, [hash, key, state]);
};

// Local time in Surat.
const surat = (opts) => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', ...opts });
export const useClock = () => {
    const read = () => ({ time: surat({ hour: '2-digit', minute: '2-digit' }), hour: Number(surat({ hour: '2-digit', hour12: false })) });
    const [now, setNow] = useState(read);
    useEffect(() => {
        const id = setInterval(() => setNow(read()), 10000);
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

// "*APIs,* *queues*" -> emphasis, the markup the curated copy uses.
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

// True while the user is typing somewhere: keyboard shortcuts stay out of the way.
export const typing = (e) => {
    const t = e.target;
    return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
};

/* A tiny store for the UI that every Mosaic page shares: the command menu and the layout grid. */
const ui = { menu: false, grid: false, toast: null };
const listeners = new Set();
export const uiStore = {
    get: () => ui,
    subscribe(l) {
        listeners.add(l);
        return () => listeners.delete(l);
    },
    set(patch) {
        Object.assign(ui, patch);
        // A new object, so useSyncExternalStore sees the change.
        uiStore.snapshot = { ...ui };
        listeners.forEach((l) => l());
    },
    snapshot: { ...ui },
};

export const useUi = () => useSyncExternalStore(uiStore.subscribe, () => uiStore.snapshot, () => uiStore.snapshot);

// A short message in the corner ("Email copied"), read out by screen readers too.
let toastTimer = 0;
export const say = (msg) => {
    clearTimeout(toastTimer);
    uiStore.set({ toast: { msg, id: Date.now() } });
    toastTimer = setTimeout(() => uiStore.set({ toast: null }), 2400);
};

// ⌘ on Apple keyboards, Ctrl everywhere else.
export const modKey = () => {
    if (typeof navigator === 'undefined') return 'Ctrl';
    const platform = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '';
    return /mac|iphone|ipad|ipod/i.test(platform) ? '⌘' : 'Ctrl';
};

/*
 * Linear's card spotlight: a soft light follows the pointer across a group of
 * tiles and catches their borders. Writes --mx/--my on every .mo-tile inside.
 */
export const useSpotlight = () => {
    const ref = useRef(null);
    useEffect(() => {
        const root = ref.current;
        if (!root || !finePointer()) return undefined;
        let raf = 0;
        let last = null;
        const paint = () => {
            raf = 0;
            root.querySelectorAll('.mo-tile').forEach((tile) => {
                const r = tile.getBoundingClientRect();
                tile.style.setProperty('--mx', `${last.clientX - r.left}px`);
                tile.style.setProperty('--my', `${last.clientY - r.top}px`);
            });
        };
        const onMove = (e) => {
            last = e;
            if (!raf) raf = requestAnimationFrame(paint);
        };
        root.addEventListener('pointermove', onMove, { passive: true });
        return () => {
            root.removeEventListener('pointermove', onMove);
            cancelAnimationFrame(raf);
        };
    }, []);
    return ref;
};

// The home section crossing the upper middle of the screen, for the nav's current mark.
export const useActiveSection = (ids) => {
    const [active, setActive] = useState(null);
    const key = ids.join(',');
    useEffect(() => {
        if (!key) return undefined;
        const elements = key
            .split(',')
            .map((id) => document.getElementById(id))
            .filter(Boolean);
        if (!elements.length) return undefined;
        const visible = new Map();
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
                const first = elements.find((el) => visible.get(el.id));
                setActive(first ? first.id : null);
            },
            { rootMargin: '-38% 0px -58% 0px' }
        );
        elements.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [key]);
    return active;
};

// Seeded randomness, so a project's poster is the same on every visit.
export const hashString = (s = '') => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

export const seeded = (seed) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};
