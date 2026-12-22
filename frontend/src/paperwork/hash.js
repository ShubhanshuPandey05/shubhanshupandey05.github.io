import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { PROJECT_HASH } from './lib';
import { scrollTo } from './motion';
import { store } from './store';

/*
 * /#stack and /#project/geojobs bring that sheet to the top of the pad, also when the sheet
 * renders late. On arrival, or behind a page turn, the jump is instant. A link that has only
 * tidied up the address (state.pw === 'keep') leaves the page where it is.
 */
export const anchorFor = (hash) => {
    const id = decodeURIComponent(hash.slice(1));
    return hash.startsWith(PROJECT_HASH) ? `project-${id.slice(PROJECT_HASH.length - 1)}` : id;
};

export const useHashScroll = () => {
    const { hash, key, state } = useLocation();
    const first = useRef(true);
    useEffect(() => {
        const arriving = first.current;
        first.current = false;
        if (state?.pw === 'keep') return undefined;
        if (!hash) {
            if (arriving) scrollTo(0, { immediate: true });
            return undefined;
        }
        const id = anchorFor(hash);
        let tries = 0;
        const timer = setInterval(() => {
            const el = document.getElementById(id);
            if (!el && tries++ < 25) return;
            clearInterval(timer);
            if (el) scrollTo(el, { immediate: arriving || !!store.get().turn });
        }, 60);
        return () => clearInterval(timer);
    }, [hash, key, state]);
};
