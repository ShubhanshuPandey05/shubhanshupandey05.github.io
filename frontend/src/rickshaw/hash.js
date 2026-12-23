import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { PROJECT_HASH } from './lib';
import { scrollTo } from './motion';
import { stage } from './stage';
import { store } from './store';

/*
 * /#work style links drive to their place, also when the section renders late. Behind a
 * page change, or on arrival, the trip is instant. A #project/<key> hash opens a case
 * study, and drives to its building first. Closing one (state.rk === 'keep') leaves the
 * auto where it is.
 */
const stopFor = (hash) => {
    if (hash.startsWith(PROJECT_HASH)) return `project:${decodeURIComponent(hash.slice(PROJECT_HASH.length))}`;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    return el ? el.dataset.stop || el.querySelector('[data-stop]')?.dataset.stop || null : null;
};

export const useHashScroll = () => {
    const { hash, key, state } = useLocation();
    const first = useRef(true);
    useEffect(() => {
        const initial = first.current;
        first.current = false;
        if (state?.rk === 'keep') return undefined;
        if (!hash) {
            if (initial) scrollTo(0, { immediate: true });
            return undefined;
        }
        let tries = 0;
        const timer = setInterval(() => {
            const id = stopFor(hash);
            const known = id && stage.ids().includes(id);
            if (!known && tries++ < 40) return;
            clearInterval(timer);
            if (known) stage.goTo(id, { immediate: initial || !!store.get().wipe });
        }, 50);
        return () => clearInterval(timer);
    }, [hash, key, state]);
};
