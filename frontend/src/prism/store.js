import { useSyncExternalStore } from 'react';
import { reducedMotion } from './lib';

/*
 * The little bit of state every Prism page and the site-wide chrome share:
 *
 * - intro:    "first light" is playing (first visit of a session, home page only)
 * - revealed: entrances may play (after the intro, or once a page wipe has passed)
 * - wipe:     a page change in flight ({ to, label, phase: 'in' | 'hold' | 'out', id })
 * - stage:    the wipe overlay is mounted and can carry a navigation
 * - menu:     the menu sheet is open
 * - toast:    a short message at the bottom of the screen
 */
const INTRO_KEY = 'pr_intro_v1';

const wantsIntro = () => {
    if (typeof window === 'undefined' || reducedMotion()) return false;
    if (window.location.pathname !== '/' || new URLSearchParams(window.location.search).has('nointro')) return false;
    try {
        return sessionStorage.getItem(INTRO_KEY) !== '1';
    } catch {
        return false;
    }
};

const intro = wantsIntro();
let state = { intro, revealed: !intro, wipe: null, stage: false, menu: false, toast: null };
const listeners = new Set();

export const store = {
    get: () => state,
    set(patch) {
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

const rememberIntro = () => {
    try {
        sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
        /* private mode: the intro may play again next time, which is fine */
    }
};

// The flash has peaked: the page may come up underneath while the intro fades away.
export const revealIntro = () => {
    rememberIntro();
    if (!state.revealed) store.set({ revealed: true });
};

// The intro is over and its overlay can go.
export const finishIntro = () => {
    rememberIntro();
    store.set({ intro: false, revealed: true });
};

let toastTimer = 0;
export const say = (msg) => {
    clearTimeout(toastTimer);
    store.set({ toast: { msg, id: Date.now() } });
    toastTimer = setTimeout(() => store.set({ toast: null }), 2600);
};

// A page announces it has rendered, so a wipe that is holding the screen can move on.
export const pageReady = () => {
    const { wipe } = store.get();
    if (wipe && wipe.phase === 'hold') store.set({ wipe: { ...wipe, phase: 'out' } });
    else if (!wipe && !store.get().intro) store.set({ revealed: true });
};
