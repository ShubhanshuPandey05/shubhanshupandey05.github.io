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
 * /#work goes to its panel, also when the panel renders late or grows while content arrives.
 * A #project/<key> address loads that tape, and the page goes to the loader for it; loading
 * a tape by hand (state.mf === 'keep') changes the address without moving the page.
 */
export const useHashScroll = () => {
    const { hash, key, state } = useLocation();
    const first = useRef(true);
    useEffect(() => {
        const initial = first.current;
        first.current = false;
        if (state?.mf === 'keep') return undefined;
        if (!hash) {
            if (initial) window.scrollTo({ top: 0, behavior: 'instant' });
            return undefined;
        }
        const id = hash.startsWith(PROJECT_HASH) ? 'work' : decodeURIComponent(hash.slice(1));
        let tries = 0;
        let settle = 0;
        const timer = setInterval(() => {
            const el = document.getElementById(id);
            if (!el && tries++ < 25) return;
            clearInterval(timer);
            if (!el) return;
            scrollToEl(el, { immediate: initial });
            // On arrival fonts and CMS data can still change the height of the panels above.
            if (initial) settle = setTimeout(() => scrollToEl(el, { immediate: true }), 450);
        }, 40);
        return () => {
            clearInterval(timer);
            clearTimeout(settle);
        };
    }, [hash, key, state]);
};
