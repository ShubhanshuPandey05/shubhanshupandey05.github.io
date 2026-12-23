import { useEffect } from 'react';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { clamp, reducedMotion } from './lib';
import { useStore } from './store';

/*
 * Paperwork's motion plumbing: inertial scrolling, one pointer for every sheet, and a single
 * loop that tells anything interested how far it has come up the screen.
 */
export { gsap };

let lenis = null;
let tick = null;

export const smoothScroll = {
    start() {
        if (lenis || reducedMotion()) return;
        lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: false, stopInertiaOnNavigate: true });
        tick = (t) => lenis?.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
    },
    stop() {
        if (!lenis) return;
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenis = null;
        tick = null;
    },
};

export const scrollTo = (target, { immediate = false, offset = 0 } = {}) => {
    if (lenis) {
        lenis.resize();
        lenis.scrollTo(target, { immediate, offset, force: true, duration: immediate ? undefined : 1.5, easing: (t) => 1 - (1 - t) ** 4 });
        return;
    }
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y + offset, behavior: immediate || reducedMotion() ? 'auto' : 'smooth' });
};

let locks = 0;
export const lockScroll = (on) => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    document.documentElement.classList.toggle('pw-locked', locks > 0);
    if (locks > 0) lenis?.stop();
    else lenis?.start();
};

/* ---------- The pointer ---------- */

export const pointer = { x: 0, y: 0, active: false };
let watchers = 0;
const onMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
};
const onGone = (e) => {
    if (e.type !== 'pointerup' || e.pointerType === 'touch') pointer.active = false;
};
export const watchPointer = () => {
    if (watchers++ === 0) {
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onMove, { passive: true });
        window.addEventListener('pointerup', onGone, { passive: true });
        window.addEventListener('pointercancel', onGone, { passive: true });
        document.documentElement.addEventListener('pointerleave', onGone, { passive: true });
    }
    return () => {
        if (--watchers > 0) return;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onMove);
        window.removeEventListener('pointerup', onGone);
        window.removeEventListener('pointercancel', onGone);
        document.documentElement.removeEventListener('pointerleave', onGone);
    };
};

/* ---------- One reading of the page per frame ---------- */

const readers = new Set();
let reading = 0;
const read = () => {
    reading = 0;
    readers.forEach((r) => r());
};
const ask = () => {
    if (!reading) reading = requestAnimationFrame(read);
};
// Calls `reader` whenever the page has scrolled or changed size, at most once a frame.
export const onScroll = (reader) => {
    if (!readers.size) {
        window.addEventListener('scroll', ask, { passive: true });
        window.addEventListener('resize', ask);
    }
    readers.add(reader);
    ask();
    return () => {
        readers.delete(reader);
        if (readers.size) return;
        window.removeEventListener('scroll', ask);
        window.removeEventListener('resize', ask);
    };
};

/* ---------- Things that arrive ---------- */

/*
 * Entrances are CSS transitions, switched on when a thing can really be seen: it is on the
 * screen, and the sheet that lay over it has slid far enough out of the way.
 *
 *   data-in="print"  a line of the kit's letters: the parts slide into register, plate by plate
 *   data-in="rise"   rises a little and clears
 *   data-in="kids"   its children rise one after another
 *   anything else    just gets the class is-in, for a stylesheet to use
 *
 * Nothing waits behind a page turn, and with reduced motion everything is simply there.
 */
export const useEntrances = (ref, watch) => {
    const ready = useStore((s) => s.ready);
    useEffect(() => {
        const root = ref.current;
        if (!root) return undefined;
        let waiting = [...root.querySelectorAll('[data-in]:not(.is-in)')];
        waiting.forEach((el) => {
            if (el.dataset.in === 'kids') [...el.children].forEach((kid, i) => kid.style.setProperty('--i', i));
        });
        if (reducedMotion()) {
            waiting.forEach((el) => el.classList.add('is-in'));
            return undefined;
        }
        if (!ready || !waiting.length) return undefined;
        return onScroll(() => {
            const h = window.innerHeight;
            const covers = new Map();
            waiting = waiting.filter((el) => {
                const r = el.getBoundingClientRect();
                if (r.top > h * 0.95 || (!r.width && !r.height)) return true;
                const slot = el.closest('.pw-slot');
                if (slot && !covers.has(slot)) covers.set(slot, (1 - uncovered(slot)) * h);
                const cover = slot && !slot.classList.contains('pw-slot--first') ? covers.get(slot) : 0;
                if (cover > r.top + Math.min(r.height * 0.45, 90)) return true;
                el.classList.add('is-in');
                return false;
            });
        });
    }, [ref, ready, watch]);
};

/*
 * The edge of the sheet that is being lifted: --lift runs from 0 to 1 as it comes up, and
 * the stylesheet bends the light over it and drops its shadow on the sheet below.
 */
export const usePadEdges = (ref, watch) => {
    useEffect(() => {
        const root = ref.current;
        if (!root) return undefined;
        const sheets = [...root.querySelectorAll('.pw-slot:not(.pw-slot--first) > .pw-sheet')].map((el) => ({ el, lift: -1 }));
        return onScroll(() => {
            const h = window.innerHeight;
            sheets.forEach((s) => {
                const up = (h - s.el.getBoundingClientRect().bottom) / h;
                const lift = up <= 0 || up >= 1.1 ? 0 : Math.round(Math.min(1, up * 5) * 100) / 100;
                if (lift === s.lift) return;
                s.lift = lift;
                s.el.style.setProperty('--lift', lift);
            });
        });
    }, [ref, watch]);
};

/*
 * How far a sheet of the pad has been uncovered. Each sheet waits underneath while the one
 * above it slides away, so 0 is "still covered", 1 is "just uncovered" and more than 1 is
 * the time it spends in the open. See Sheet.jsx.
 */
export const uncovered = (slot) => {
    if (!slot) return 0;
    const r = slot.getBoundingClientRect();
    return -r.top / (window.innerHeight || 1);
};

// How far an element has travelled through the screen: 0 as it enters, 1 as it leaves.
export const passage = (el) => {
    const r = el.getBoundingClientRect();
    const h = window.innerHeight || 1;
    return clamp((h - r.top) / (h + r.height));
};
