import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { PROJECT_HASH, reducedMotion } from './lib';

export const BAR = 64;

/* A heavy machine scrolls like the rest of the web: natively. */
export const scrollToEl = (target, { immediate = false } = {}) => {
    const behavior = immediate || reducedMotion() ? 'instant' : 'smooth';
    if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior });
        return;
    }
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - BAR), behavior });
};

/*
 * On arrival, fonts and CMS data can still change the height of the panels above the one the
 * address asks for. Stay on it while they do, until the visitor moves or four seconds pass.
 */
const holdPlace = (el) => {
    const signs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const watch = new ResizeObserver(() => scrollToEl(el, { immediate: true }));
    const release = () => {
        watch.disconnect();
        clearTimeout(limit);
        signs.forEach((s) => window.removeEventListener(s, release));
    };
    const limit = setTimeout(release, 4000);
    watch.observe(el.closest('.mf-rack') || document.body);
    signs.forEach((s) => window.addEventListener(s, release, { passive: true }));
    return release;
};

/*
 * /#work goes to its panel, also when the panel renders late or grows while content arrives.
 * A #project/<key> address loads that tape, and the page goes to the loader for it; loading
 * a tape by hand (state.mf === 'keep') changes the address without moving the page.
 */
export const useHashScroll = () => {
    const { hash, key, state } = useLocation();
    const arrival = useRef(key);
    useEffect(() => {
        const initial = arrival.current === key;
        if (state?.mf === 'keep') return undefined;
        if (!hash) {
            if (initial) window.scrollTo({ top: 0, behavior: 'instant' });
            return undefined;
        }
        const id = hash.startsWith(PROJECT_HASH) ? 'work' : decodeURIComponent(hash.slice(1));
        let tries = 0;
        let release = null;
        const timer = setInterval(() => {
            const el = document.getElementById(id);
            if (!el && tries++ < 25) return;
            clearInterval(timer);
            if (!el) return;
            scrollToEl(el, { immediate: initial });
            if (initial) release = holdPlace(el);
        }, 40);
        return () => {
            clearInterval(timer);
            release?.();
        };
    }, [hash, key, state]);
};
