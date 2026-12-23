import { useEffect, useState, useSyncExternalStore } from 'react';

/* Small, dependency-free helpers shared by every Rickshaw page. */

export const ROLE = 'Software engineer';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const between = (a, b, v) => clamp((v - a) / (b - a || 1));
export const pad = (n, len = 2) => String(n).padStart(len, '0');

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

export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · Shubhanshu Pandey` : 'Shubhanshu Pandey · Software Engineer';
    }, [title]);
};

// Local time in Surat, to the minute.
const readClock = () => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
export const useClock = () => {
    const [time, setTime] = useState(readClock);
    useEffect(() => {
        const id = setInterval(() => setTime(readClock()), 15000);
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

export const slug = (s = '') =>
    String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

export const PROJECT_HASH = '#project/';

// Every project gets an address of its own (#project/geojobs), also when two share a title.
export const withKeys = (projects) => {
    const seen = new Map();
    return projects.map((p) => {
        const base = slug(p.key || p.title) || 'project';
        const n = (seen.get(base) || 0) + 1;
        seen.set(base, n);
        return { ...p, k: n > 1 ? `${base}-${n}` : base };
    });
};

// "One. Two." as ["One.", "Two."]. A dot inside a name (Node.js) is not the end of anything.
export const sentences = (text = '') => text.replace(/([.!?])\s+(?=[A-Z])/g, '$1\n').split('\n').filter(Boolean);

export const plain = (text = '') => text.replace(/\*/g, '');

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

export const noteDate = (d, month = 'short') => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month, year: 'numeric' }) : '');

export const readTime = (post) => {
    const words = String(post.content || post.excerpt || '').split(/\s+/).filter(Boolean).length;
    return `${Math.max(1, Math.round(words / 220))} min read`;
};

export const excerpt = (post, length = 160) => {
    if (post.excerpt) return post.excerpt;
    const text = (post.content || '').replace(/[#>*`_[\]()-]/g, '').replace(/\s+/g, ' ').trim();
    return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
};

export const isLight = () => typeof document !== 'undefined' && document.documentElement.classList.contains('light');

// "Jul 2026" and "Present" as a phrase.
export const stretch = (job) => {
    const now = /^(present|now|current|today)$/i.test(String(job.end || '').trim());
    if (!job.start) return job.end || '';
    return now ? `${job.start} to now` : job.end ? `${job.start} to ${job.end}` : job.start;
};

// Keep focus inside a dialog while it is open.
export const trapTab = (e, root) => {
    if (e.key !== 'Tab' || !root) return;
    const f = [...root.querySelectorAll('a[href], button, input, iframe')].filter((n) => !n.disabled && n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
};
