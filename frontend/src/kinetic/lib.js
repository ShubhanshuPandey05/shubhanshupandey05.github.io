import { createElement, useEffect, useState, useSyncExternalStore } from 'react';
import { siteTitle } from '../data/content';

/* Small, dependency-free helpers shared by every Kinetic page. */

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (v, a, b, c, d) => c + ((clamp(v, Math.min(a, b), Math.max(a, b)) - a) / (b - a || 1)) * (d - c);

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

// The layouts that get the full choreography: a mouse, a wide screen, motion allowed.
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

// "*APIs,* *queues*": the curated copy marks the words that lean in.
export const emphasize = (text = '') =>
    text
        .split(/(\*[^*]+\*)/g)
        .map((part, i) =>
            part.startsWith('*') && part.endsWith('*') && part.length > 2 ? createElement('em', { key: i }, part.slice(1, -1)) : part
        );

export const plain = (text = '') => text.replace(/\*/g, '');

/*
 * The statement's marked words, joined where they touch, become the title cards that fly
 * through the screen: "*real-time* *pipes,*" -> "Real-time pipes".
 */
export const statementParts = (statement = '') => {
    const marks = [...statement.matchAll(/\*([^*]+)\*/g)];
    const words = [];
    let lastEnd = -1;
    let open = false;
    marks.forEach((m) => {
        const word = m[1].replace(/[,.;:]+$/, '').trim();
        // "*real-time* *pipes,*" is one phrase; "*APIs,* *queues,*" is a list of two.
        if (open && /^\s*$/.test(statement.slice(lastEnd, m.index))) words[words.length - 1] += ` ${word}`;
        else words.push(word);
        open = !/[,.;:]\s*$/.test(m[1]);
        lastEnd = m.index + m[0].length;
    });
    const firstMark = statement.indexOf('*');
    const lead = (firstMark > 0 ? statement.slice(0, firstMark) : statement).trim();
    const tail = lastEnd > 0 ? statement.slice(lastEnd).replace(/^[\s,]+/, '').trim() : '';
    return {
        lead: lead || 'I build software end to end:',
        words: words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)),
        tail,
    };
};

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

// Seeded randomness, so anything "random" looks the same on every visit.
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

export const pad = (n, len = 2) => String(n).padStart(len, '0');

export const noteDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export const excerpt = (post, length = 160) =>
    post.excerpt || `${(post.content || '').replace(/[#>*`_[\]()-]/g, '').replace(/\s+/g, ' ').trim().slice(0, length)}…`;
