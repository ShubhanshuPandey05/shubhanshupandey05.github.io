import { createElement, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { siteTitle } from '../data/content';

/*
 * Small helpers shared by every Glance page. Nothing here animates or plays:
 * Glance is meant to be read, not operated.
 */

export const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · Shubhanshu Pandey` : siteTitle;
    }, [title]);
};

/*
 * /#work style links bring their section into view, also when the content
 * arrives a moment later. A page opened without a hash starts at the top.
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
            if (el || tries++ > 20) {
                clearInterval(timer);
                el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
            }
        }, 60);
        return () => clearInterval(timer);
    }, [hash, key]);
};

// The home section being read, for the bar's current mark.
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
            { rootMargin: '-35% 0px -60% 0px' },
        );
        elements.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [key]);
    return active;
};

// Local time in Surat, refreshed every 20 seconds.
const surat = (opts) => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', ...opts });
export const useClock = () => {
    const [time, setTime] = useState(() => surat({ hour: '2-digit', minute: '2-digit' }));
    useEffect(() => {
        const id = setInterval(() => setTime(surat({ hour: '2-digit', minute: '2-digit' })), 20000);
        return () => clearInterval(id);
    }, []);
    return time;
};

export const copyText = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
};

// "*web* *apps,*" is the emphasis markup the curated copy uses. Glance sets it in bold.
export const emphasize = (text = '') =>
    text
        .split(/(\*[^*]+\*)/g)
        .map((part, i) =>
            part.startsWith('*') && part.endsWith('*') && part.length > 2 ? createElement('strong', { key: i }, part.slice(1, -1)) : part,
        );

export * from './words';
