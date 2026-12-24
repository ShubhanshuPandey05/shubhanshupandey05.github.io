import { useSyncExternalStore } from 'react';

/* A small shared store for the heads-up display, so a HUD update never re-renders the page. */
const make = (initial) => {
    let state = initial;
    const subs = new Set();
    return {
        get: () => state,
        set: (patch) => {
            state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
            subs.forEach((f) => f());
        },
        subscribe: (f) => {
            subs.add(f);
            return () => subs.delete(f);
        },
    };
};

export const hud = make({ x: 0, z: 0, heading: 0, facing: 0, mode: 'walk', vehicle: null, speed: 0, alt: 0, prompt: null, weather: 'Fair', wind: 0, view: 'third', locked: false });
export const notes = make({ message: null, messageKey: 0, toasts: [], talk: null });

export const useHud = (pick) => useSyncExternalStore(hud.subscribe, () => pick(hud.get()));
export const useNotes = (pick) => useSyncExternalStore(notes.subscribe, () => pick(notes.get()));
