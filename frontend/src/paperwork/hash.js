import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { PROJECT_HASH } from './lib';
import { scrollTo } from './motion';
import { store } from './store';

/*
 * /#stack and /#project/geojobs bring that sheet to the top of the pad.
 */
const anchorFor = (hash) => {
    const id = decodeURIComponent(hash.slice(1));
    return hash.startsWith(PROJECT_HASH) ? `project-${id.slice(PROJECT_HASH.length - 1)}` : id;
};

// Notes and projects from the CMS can come in after the jump and push the sheet further down
// the pad. Stay with it for a few seconds, until the reader takes over.
const TAKEN = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
const stayWith = (id, options) => {
    let height = document.body.offsetHeight;
    const ro = new ResizeObserver(() => {
        const now = document.body.offsetHeight;
        if (Math.abs(now - height) < 2) return;
        height = now;
        const el = document.getElementById(id);
        if (el) scrollTo(el, options);
    });
    const stop = () => {
        ro.disconnect();
        clearTimeout(timer);
        TAKEN.forEach((type) => window.removeEventListener(type, stop));
    };
    const timer = setTimeout(stop, 5000);
    TAKEN.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    ro.observe(document.body);
    return stop;
};

// A click on a link within the page goes there at once. The router comes round to the new
// address when it has a moment, which can take a while on a page that is busy drawing.
let gone = null;
export const jump = (hash) => {
    const el = document.getElementById(anchorFor(hash));
    if (!el) return;
    gone = hash;
    scrollTo(el);
};

/*
 * Every other way to get to a sheet: arriving with a link, coming from another page, going
 * back. The sheet may still have to be rendered. On arrival, or behind a page turn, the jump
 * is instant. A link that has only tidied up the address (state.pw === 'keep') leaves the
 * page where it is.
 */
export const HashScroll = () => {
    const { hash, key, state } = useLocation();
    const first = useRef(true);
    useEffect(() => {
        const arriving = first.current;
        first.current = false;
        const there = gone === hash;
        gone = null;
        if (state?.pw === 'keep') return undefined;
        if (!hash) {
            if (arriving) scrollTo(0, { immediate: true });
            return undefined;
        }
        const id = anchorFor(hash);
        const options = { immediate: arriving || !!store.get().turn };
        let leave = () => {};
        let tries = 0;
        const go = () => {
            const el = document.getElementById(id);
            if (!el) return false;
            if (!there) scrollTo(el, options);
            leave = stayWith(id, options);
            return true;
        };
        const timer = go() ? 0 : setInterval(() => (go() || tries++ > 25) && clearInterval(timer), 60);
        return () => {
            clearInterval(timer);
            leave();
        };
    }, [hash, key, state]);
    return null;
};
