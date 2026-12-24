import { createElement, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { siteTitle } from '../data/content';

export const reducedMotion = () =>
    typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · Shubhanshu Pandey` : siteTitle;
    }, [title]);
};

/*
 * /#work style links bring their section into view, also when the section only
 * renders once the content has arrived. Without a hash, a new page starts at the top.
 */
export const useHashScroll = () => {
    const { hash, key } = useLocation();
    const first = useRef(true);
    useEffect(() => {
        const initial = first.current;
        first.current = false;
        if (!hash) {
            if (initial) window.scrollTo(0, 0);
            return undefined;
        }
        const id = decodeURIComponent(hash.slice(1));
        let tries = 0;
        const timer = setInterval(() => {
            const el = document.getElementById(id);
            if (el || tries++ > 25) {
                clearInterval(timer);
                el?.scrollIntoView({ behavior: reducedMotion() || initial ? 'auto' : 'smooth', block: 'start' });
            }
        }, 60);
        return () => clearInterval(timer);
    }, [hash, key]);
};

// The section being read: the last one whose top has passed the upper third of the screen.
export const useActiveSection = (ids) => {
    const [active, setActive] = useState(null);
    const key = ids.join(',');
    useEffect(() => {
        if (!key) return undefined;
        const list = key.split(',');
        let raf = 0;
        const measure = () => {
            raf = 0;
            const line = window.innerHeight * 0.34;
            let current = null;
            for (const id of list) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= line) current = id;
            }
            // At the very bottom the last section is the one being read, however short it is.
            const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            if (atEnd && document.getElementById(list.at(-1))) current = list.at(-1);
            setActive(current);
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(measure);
        };
        measure();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [key]);
    return active;
};

// The time where he is (Surat, India), refreshed every half minute.
const timeIn = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
export const useLocalTime = () => {
    const [time, setTime] = useState(() => timeIn.format(new Date()));
    useEffect(() => {
        const id = setInterval(() => setTime(timeIn.format(new Date())), 30000);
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

// A profile address without the scheme: "github.com/ShubhanshuPandey05".
export const shortUrl = (url) => {
    try {
        const u = new URL(url);
        return `${u.host.replace(/^www\./, '')}${u.pathname.replace(/\/+$/, '')}`;
    } catch {
        return url;
    }
};

export const slug = (s = '') =>
    String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

// "*web* *apps,*" -> the words in bold: the curated copy marks what he builds this way.
export const emphasize = (text = '') =>
    text
        .split(/(\*[^*]+\*)/g)
        .map((part, i) =>
            part.startsWith('*') && part.endsWith('*') && part.length > 2 ? createElement('strong', { key: i }, part.slice(1, -1)) : part
        );

export const plain = (text = '') => text.replace(/\*/g, '');

export const isCurrent = (end) => /^(present|now|current|today|ongoing)$/i.test(String(end || '').trim());

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// "Jul 2026", "July 2026" or "2026" -> a month count; anything else -> null.
export const monthIndex = (value) => {
    const text = String(value || '').trim().toLowerCase();
    if (isCurrent(text)) {
        const now = new Date();
        return now.getFullYear() * 12 + now.getMonth();
    }
    const named = text.match(/^([a-z]{3,})\.?\s+(\d{4})$/);
    if (named) {
        const m = MONTHS.indexOf(named[1].slice(0, 3));
        return m < 0 ? null : Number(named[2]) * 12 + m;
    }
    const year = text.match(/^(\d{4})$/);
    return year ? Number(year[1]) * 12 : null;
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Inclusive of both months, the way a résumé counts: Jul 2026 to Dec 2026 is 6 months.
export const spanMonths = (start, end) => {
    const a = monthIndex(start);
    const b = monthIndex(end || 'present');
    if (a === null || b === null || b < a) return null;
    return b - a + 1;
};

export const formatMonths = (months) => {
    if (!months) return '';
    const years = Math.floor(months / 12);
    const rest = months % 12;
    if (!years) return plural(rest, 'mo', 'mos');
    return rest ? `${plural(years, 'yr', 'yrs')} ${plural(rest, 'mo', 'mos')}` : plural(years, 'yr', 'yrs');
};

export const duration = (start, end) => formatMonths(spanMonths(start, end));

// The earliest start in a work history, as written ("May 2025").
export const firstStart = (jobs) => {
    let best = null;
    for (const job of jobs) {
        const at = monthIndex(job.start);
        if (at !== null && (best === null || at < best.at)) best = { at, text: job.start };
    }
    return best?.text || '';
};

// "I’m looking for software and forward-deployed engineering roles." -> what he is open to.
export const openTo = (paragraphs = []) => {
    const text = paragraphs.join(' ');
    const match = text.match(/I[’']m looking for ([^.]+)\./i);
    return match ? match[1].trim() : 'software engineering roles';
};

export const sentenceCase = (s = '') => (s ? s[0].toUpperCase() + s.slice(1) : s);

export const copyText = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
};
