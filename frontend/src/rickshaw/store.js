import { useSyncExternalStore } from 'react';
import { reducedMotion } from './lib';

/*
 * The state that the pages, the chrome and the world share:
 *
 * - world:    'waiting' | 'building' | 'ready' | 'flat' (no WebGL: a drawn planet instead)
 * - built:    how much of the planet is finished, 0 to 1
 * - intro:    the opening is playing (first visit of a session, home page only)
 * - revealed: the page's text and controls may come in
 * - stop:     the place the auto is at, or on its way to
 * - calm:     still pictures instead of a ride: the reader prefers less motion, or the
 *             computer cannot keep a planet moving
 * - driving:  the reader has taken the wheel
 * - near:     the place the reader has driven up to
 * - wipe:     a page change in flight ({ to, label, x, y, phase, id })
 * - stage:    the page-change overlay is mounted
 * - menu, route: which panel is open
 * - contact:  the live email and links, once the home page has them, for the menu
 * - toast:    a short message at the bottom of the screen
 */
const INTRO_KEY = 'rk_intro_v1';
const CALM_KEY = 'rk_calm_v1';

const remembers = (key) => {
    try {
        return sessionStorage.getItem(key) === '1';
    } catch {
        return false;
    }
};
const remember = (key) => {
    try {
        sessionStorage.setItem(key, '1');
    } catch {
        /* private mode: it is found out again next time, which is fine */
    }
};

const calm = typeof window !== 'undefined' && (reducedMotion() || remembers(CALM_KEY));

const wantsIntro = () => {
    if (typeof window === 'undefined' || calm) return false;
    const { pathname, search, hash } = window.location;
    if (pathname !== '/' || hash || new URLSearchParams(search).has('nointro')) return false;
    return !remembers(INTRO_KEY);
};

const intro = wantsIntro();
let state = {
    world: 'waiting',
    built: 0,
    intro,
    revealed: !intro,
    stop: 'home',
    calm,
    driving: false,
    near: null,
    wipe: null,
    stage: false,
    menu: false,
    route: false,
    contact: null,
    toast: null,
};
const listeners = new Set();

export const store = {
    get: () => state,
    set(patch) {
        const keys = Object.keys(patch);
        if (keys.every((k) => Object.is(state[k], patch[k]))) return;
        state = { ...state, ...patch };
        listeners.forEach((l) => l());
    },
    subscribe(l) {
        listeners.add(l);
        return () => listeners.delete(l);
    },
};

export const useStore = (pick) =>
    useSyncExternalStore(
        store.subscribe,
        () => pick(store.get()),
        () => pick(store.get())
    );

export const rememberIntro = () => remember(INTRO_KEY);
export const calmDown = () => {
    remember(CALM_KEY);
    store.set({ calm: true });
};

export const finishIntro = () => {
    rememberIntro();
    store.set({ intro: false, revealed: true });
};

let toastTimer = 0;
export const say = (msg) => {
    clearTimeout(toastTimer);
    store.set({ toast: { msg, id: Date.now() } });
    toastTimer = setTimeout(() => store.set({ toast: null }), 2800);
};

// A page announces it has rendered, so a page change that is covering the screen can lift.
export const pageReady = () => {
    const { wipe } = store.get();
    if (wipe && wipe.phase === 'hold') store.set({ wipe: { ...wipe, phase: 'out' } });
};
