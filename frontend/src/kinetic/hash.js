import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger, scrollTo } from './motion';
import { PROJECT_HASH } from './lib';
import { store } from './store';

/*
 * /#work style links glide to their section (Lenis does the gliding), also when the
 * section renders late. Behind a page cut, or on arrival, the jump is instant.
 * A #project/<key> hash opens a case study instead, and closing one
 * (state.kn === 'keep') leaves the page where it is.
 */
export const useHashScroll = () => {
    const { hash, key, state } = useLocation();
    const first = useRef(true);
    useEffect(() => {
        const initial = first.current;
        first.current = false;
        if (state?.kn === 'keep' || hash.startsWith(PROJECT_HASH)) return undefined;
        if (!hash) {
            if (initial) scrollTo(0, { immediate: true });
            return undefined;
        }
        const id = decodeURIComponent(hash.slice(1));
        let tries = 0;
        const timer = setInterval(() => {
            const el = document.getElementById(id);
            if (el || tries++ > 25) {
                clearInterval(timer);
                if (!el) return;
                const now = initial || !!store.get().cut;
                if (now) ScrollTrigger.refresh();
                scrollTo(el, { immediate: now });
            }
        }, 60);
        return () => clearInterval(timer);
    }, [hash, key, state]);
};

// A case study remembers where it was opened from, so it can grow out of that frame.
let origin = null;
export const caseOrigin = {
    set: (rect) => {
        origin = rect ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height } : null;
    },
    take: () => {
        const o = origin;
        origin = null;
        return o;
    },
    peek: () => origin,
};
