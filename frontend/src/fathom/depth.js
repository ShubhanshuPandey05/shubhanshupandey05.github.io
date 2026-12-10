import { useSyncExternalStore } from 'react';
import { FLOOR } from './lib';

/*
 * Turns the scroll position into a depth in metres.
 *
 * Any element with data-depth="N" pins depth N to its top edge, and the bottom
 * of the page is the sea floor. Between two pins the depth is interpolated, so
 * every section can own a real ocean zone however tall it renders. The probe is
 * the middle of the viewport: the depth shown is the depth of what you're reading.
 *
 * One store for the whole page: the gauge, the top bar, the particle canvas and
 * the sound all read from it, and it only listens to scroll while someone does.
 */

let anchors = [];
let snapshot = { depth: -1, progress: 0, waterline: 0 };
const listeners = new Set();
let raf = 0;
let ro = null;
let pinned = null;

const measure = () => {
    const sy = window.scrollY;
    const list = [...document.querySelectorAll('[data-depth]')]
        .map((el) => ({ y: el.getBoundingClientRect().top + sy, d: Number(el.dataset.depth) }))
        .filter((a) => Number.isFinite(a.d))
        .sort((a, b) => a.y - b.y);
    if (list.length) {
        const end = document.documentElement.scrollHeight - window.innerHeight * 0.5;
        if (end > list[list.length - 1].y) list.push({ y: end, d: FLOOR });
    }
    anchors = list;
};

const compute = () => {
    const sy = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const probe = sy + window.innerHeight * 0.5;
    let depth = 0;
    if (pinned !== null) {
        depth = pinned;
    } else if (anchors.length) {
        if (probe <= anchors[0].y) {
            // Above the water: a little altitude, shown as the surface.
            depth = (probe - anchors[0].y) / 6;
        } else {
            const i = anchors.findIndex((a) => a.y > probe);
            if (i === -1) depth = anchors[anchors.length - 1].d;
            else {
                const a = anchors[i - 1];
                const b = anchors[i];
                depth = a.d + ((b.d - a.d) * (probe - a.y)) / Math.max(1, b.y - a.y);
            }
        }
    }
    const waterline = anchors.length ? anchors[0].y - sy : -1;
    return { depth: Math.round(depth * 10) / 10, progress: max > 0 ? sy / max : 0, waterline };
};

const emit = () => {
    raf = 0;
    const next = compute();
    if (
        next.depth !== snapshot.depth ||
        Math.abs(next.progress - snapshot.progress) > 0.0005 ||
        Math.abs(next.waterline - snapshot.waterline) > 0.5
    ) {
        snapshot = next;
        listeners.forEach((l) => l());
    }
};

const schedule = () => {
    if (!raf) raf = requestAnimationFrame(emit);
};

const remeasure = () => {
    measure();
    schedule();
};

const start = () => {
    measure();
    snapshot = compute();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    document.fonts?.ready?.then(remeasure);
};

const stop = () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', remeasure);
    ro?.disconnect();
    ro = null;
    cancelAnimationFrame(raf);
    raf = 0;
};

const subscribe = (listener) => {
    if (listeners.size === 0) start();
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
        if (listeners.size === 0) stop();
    };
};

export const depthStore = {
    subscribe,
    get: () => snapshot,
    // Pages other than home sit at one depth (the 404 page lives at 404 m).
    pin(depth) {
        pinned = depth;
        snapshot = { ...snapshot, depth: depth ?? snapshot.depth };
        if (listeners.size) remeasure();
    },
    remeasure,
};

export const useDepth = () => useSyncExternalStore(subscribe, depthStore.get, depthStore.get);
