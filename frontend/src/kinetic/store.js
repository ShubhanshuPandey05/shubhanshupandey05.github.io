import { useSyncExternalStore } from 'react';
import { reducedMotion } from './lib';

/*
 * The little bit of state every Kinetic page and the site-wide chrome share:
 *
 * - intro:    the counting preloader is playing (first visit of a session, home only)
 * - revealed: entrance animations may play (after the intro, or once a page cut opens)
 * - cut:      a page transition in flight ({ to, label, phase: 'in' | 'hold' | 'out' })
 * - stage:    the transition overlay is mounted and can carry a navigation
 * - menu:     the full-screen menu is open
 * - toast:    a short message in the corner
 */
const INTRO_KEY = 'kn_intro_v1';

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
let state = { intro, revealed: !intro, cut: null, stage: false, menu: false, toast: null };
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

export const finishIntro = () => {
    try {
        sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
        /* private mode: the intro may play again next time, which is fine */
    }
    store.set({ intro: false, revealed: true });
};

// A short message in the corner ("Email copied"), read out by screen readers too.
let toastTimer = 0;
export const say = (msg) => {
    clearTimeout(toastTimer);
    store.set({ toast: { msg, id: Date.now() } });
    toastTimer = setTimeout(() => store.set({ toast: null }), 2400);
};

// A page announces it has rendered, so a cut that is holding the screen can open on it.
export const pageReady = () => {
    const { cut } = store.get();
    if (cut && cut.phase === 'hold') store.set({ cut: { ...cut, phase: 'out' } });
    else if (!cut && !store.get().intro) store.set({ revealed: true });
};
