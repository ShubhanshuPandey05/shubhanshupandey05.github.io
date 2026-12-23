import { useSyncExternalStore } from 'react';

/*
 * What every Paperwork page and the site-wide chrome share:
 *
 * - turn:   a page change in flight ({ to, label, stock, phase: 'in' | 'hold' | 'out', id })
 * - ready:  entrances may play (straight away, or once a page turn has passed)
 * - index:  the card index (the phone menu) is open
 * - toast:  a short message at the bottom of the screen
 * - picks:  the stamps a visitor has torn off the stack sheet, kept for the reply envelope
 * - letter: what they have written on the reply so far, kept while they look at other pages
 * - sheets: how many sheets have been torn off the pad in the hero
 */
const PICKS_KEY = 'pw_picks_v1';

const readPicks = () => {
    try {
        const list = JSON.parse(sessionStorage.getItem(PICKS_KEY) || '[]');
        return Array.isArray(list) ? list.filter((s) => typeof s === 'string').slice(0, 60) : [];
    } catch {
        return [];
    }
};

let state = { turn: null, ready: true, index: false, toast: null, picks: readPicks(), letter: '', sheets: 0 };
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

export const togglePick = (name) => {
    const { picks } = state;
    const next = picks.includes(name) ? picks.filter((p) => p !== name) : [...picks, name];
    store.set({ picks: next });
    try {
        sessionStorage.setItem(PICKS_KEY, JSON.stringify(next));
    } catch {
        /* storage blocked: the picks last until the page is closed */
    }
    return next.includes(name);
};

let toastTimer = 0;
export const say = (msg) => {
    clearTimeout(toastTimer);
    store.set({ toast: { msg, id: Date.now() } });
    toastTimer = setTimeout(() => store.set({ toast: null }), 2800);
};

// A page says it has rendered, so a page turn that is holding the screen can move on.
export const pageReady = () => {
    const { turn } = state;
    if (turn && turn.phase === 'hold') store.set({ turn: { ...turn, phase: 'out' } });
    else if (!turn) store.set({ ready: true });
};
