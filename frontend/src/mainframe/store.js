import { useSyncExternalStore } from 'react';
import { reducedMotion } from './lib';

/*
 * The state every Mainframe page and the site-wide chrome share:
 *
 * - booting: the power-on sequence is running (first visit of a session, home page only)
 * - live:    entrances may play (after power-on, or once the shutter has passed)
 * - sound:   the visitor has turned the machine's sounds on
 * - menu:    the directory is open
 * - shutter: a page change in flight ({ to, label, phase: 'down' | 'hold' | 'up', id })
 * - down:    somebody pulled the red knob
 * - toast:   a short message at the bottom of the screen
 */
const BOOT_KEY = 'mf_booted_v1';
const SOUND_KEY = 'mf_sound_v1';

const read = (area, key) => {
    try {
        return window[area].getItem(key);
    } catch {
        return null;
    }
};
const write = (area, key, value) => {
    try {
        window[area].setItem(key, value);
    } catch {
        /* storage blocked: the machine simply forgets */
    }
};

const wantsBoot = () =>
    typeof window !== 'undefined' &&
    !reducedMotion() &&
    window.location.pathname === '/' &&
    !new URLSearchParams(window.location.search).has('nointro') &&
    read('sessionStorage', BOOT_KEY) !== '1';

const booting = wantsBoot();
let state = {
    booting,
    live: !booting,
    sound: typeof window !== 'undefined' && read('localStorage', SOUND_KEY) === '1',
    menu: false,
    shutter: null,
    stage: false,
    down: false,
    toast: null,
};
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

export const bootDone = () => {
    write('sessionStorage', BOOT_KEY, '1');
    if (state.booting || !state.live) store.set({ booting: false, live: true });
};

export const setSound = (on) => {
    write('localStorage', SOUND_KEY, on ? '1' : '0');
    store.set({ sound: on });
};

let toastTimer = 0;
export const say = (msg) => {
    clearTimeout(toastTimer);
    store.set({ toast: { msg, id: Date.now() } });
    toastTimer = setTimeout(() => store.set({ toast: null }), 2800);
};

// A page announces it has rendered, so a shutter that is holding the screen can lift.
export const pageReady = () => {
    const { shutter } = state;
    if (shutter && shutter.phase === 'hold') store.set({ shutter: { ...shutter, phase: 'up' } });
    else if (!shutter && !state.booting && !state.live) store.set({ live: true });
};
