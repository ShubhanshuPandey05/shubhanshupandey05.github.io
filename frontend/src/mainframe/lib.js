import { createElement, useEffect, useState, useSyncExternalStore } from 'react';

/* Small helpers shared by every Mainframe page. */

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (v, a, b, c, d) => c + clamp((v - a) / (b - a || 1), 0, 1) * (d - c);
// Frame-rate independent easing toward a target (lambda: how quickly, per second).
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));
export const pad = (n, len = 2) => String(n).padStart(len, '0');
// The dot-matrix font draws its zero as a diamond; a letter O is the zero a real display shows.
export const dots = (text) => String(text).replace(/0/g, 'O');

const media = (query) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null);

export const reducedMotion = () => !!media('(prefers-reduced-motion: reduce)')?.matches;
export const finePointer = () => !!media('(hover: hover) and (pointer: fine)')?.matches;
export const isLight = () => typeof document !== 'undefined' && document.documentElement.classList.contains('light');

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

/* ---------- Who the machine belongs to ---------- */

export const NAME = 'Shubhanshu Pandey';
export const ROLE = 'Software Engineer';

// The CMS title, unless it still files him under one half of the job: this design is about
// building both sides of the panel, so it introduces him as a software engineer.
export const roleFrom = (title) => (!title || /back[\s-]?end/i.test(title) ? ROLE : title);

// The same for running copy ("I’m a backend engineer who…"). Job titles in the work history
// are facts and never pass through here.
export const softwareFirst = (text = '') =>
    text
        .replace(/\bback[\s-]?end (engineer|developer)\b/gi, (match, noun) => `${match[0] === 'B' ? 'Software' : 'software'} ${/^[A-Z]/.test(noun) ? 'Engineer' : 'engineer'}`)
        .replace(/\bback[\s-]?end and forward-deployed\b/gi, 'software and forward-deployed');

export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · ${NAME}` : `${NAME} · ${ROLE}`;
    }, [title]);
};

/* ---------- Time ---------- */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export const isCurrent = (end) => /^(present|now|current|today)$/i.test(String(end || '').trim());

// "Jul 2026" as a running month number, so jobs can be laid out on one scale.
export const monthIndex = (text) => {
    const m = String(text || '')
        .trim()
        .match(/^([a-z]{3})[a-z]*\.?\s+(\d{4})$/i);
    const month = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1;
    return month < 0 ? null : Number(m[2]) * 12 + month;
};
export const thisMonth = () => new Date().getFullYear() * 12 + new Date().getMonth();
export const monthName = (index) => MONTHS[((index % 12) + 12) % 12].replace(/^./, (c) => c.toUpperCase());
export const monthYear = (index) => Math.floor(index / 12);

// The time in Surat, as numbers, for the clock on the time recorder.
export const suratTime = () => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date());
    const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
    return { h: get('hour') % 24, m: get('minute'), s: get('second') };
};

export const useClock = (every = 15000) => {
    const [now, setNow] = useState(suratTime);
    useEffect(() => {
        const id = setInterval(() => setNow(suratTime()), every);
        return () => clearInterval(id);
    }, [every]);
    return now;
};

export const noteDate = (d, long = false) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: long ? 'numeric' : '2-digit', month: long ? 'long' : 'short', year: 'numeric' }) : '';

/* ---------- Text ---------- */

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

export const hashString = (s = '') => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

// A repeatable random stream, so anything drawn from a name looks the same on every visit.
export const seeded = (seed) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

export const excerpt = (post, length = 150) => {
    if (post.excerpt) return post.excerpt;
    const text = (post.content || '')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/^#+ .*$/gm, ' ')
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[#>*`_]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    return text.length <= length ? text : `${text.slice(0, text.lastIndexOf(' ', length)).replace(/[,;:.]$/, '')}…`;
};

export const readTime = (post) => {
    const words = String(post.content || post.excerpt || '')
        .split(/\s+/)
        .filter(Boolean).length;
    return `${Math.max(1, Math.round(words / 220))} min read`;
};

export const copyText = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
};

/* ---------- Skills ---------- */

// "Node.js", "NodeJS" and "Node" are one lamp, not three.
const ALIAS = { postgres: 'postgresql', mongo: 'mongodb', golang: 'go', googlecloud: 'gcp', amazonwebservices: 'aws', tailwindcss: 'tailwind', gemini: 'geminivertexai', vertexai: 'geminivertexai' };
export const skillKey = (name = '') => {
    const k = String(name)
        .toLowerCase()
        .replace(/[^a-z0-9+#]/g, '')
        .replace(/js$/, '');
    return ALIAS[k] || k || String(name).toLowerCase();
};
export const uniqueSkills = (skills) => {
    const seen = new Set();
    return skills.filter((s) => {
        const k = skillKey(s.name);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
    });
};

/* ---------- Keyboard ---------- */

// True while the visitor is typing somewhere: shortcuts stay out of the way.
export const typing = (e) => {
    const t = e.target;
    return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
};

// Keeps Tab inside an open panel.
export const trapTab = (e, root) => {
    if (e.key !== 'Tab' || !root) return;
    const f = [...root.querySelectorAll('a[href], button, input, textarea')].filter((n) => !n.disabled && n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
};

// "*APIs,* *queues*": the curated copy marks the words that get underlined on the panel.
export const emphasize = (text = '') =>
    text
        .split(/(\*[^*]+\*)/g)
        .map((part, i) => (part.length > 2 && part.startsWith('*') && part.endsWith('*') ? createElement('em', { key: i }, part.slice(1, -1)) : part));
