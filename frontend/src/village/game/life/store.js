import { useSyncExternalStore } from 'react';

/*
 * What the village-life layer shows on the page (coins, the bag, the fishing line's strain,
 * the panels), kept apart from the game's own HUD store so an update here never touches it.
 */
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

export const lifeStore = make({
    ready: false,
    coins: 0,
    bag: {}, // id -> how many
    log: {}, // fish id -> { n, best }
    plots: 0, // open garden beds
    upgrades: {},
    requests: [],
    feed: [], // [{ key, text, tone }] things just picked up or earned
    fishing: null, // { phase, tension, dist, pulling, bite } while a line is out
    card: null, // the fish (or junk) just landed
    panel: null, // { kind: 'market' | 'cook' | 'board' | 'bag' | 'seeds', ... }
    build: null, // { open, pick, ok, why, rot, canPick } while building
    busy: null, // what the player is doing: 'fish', 'sit', 'dance', ...
    hint: null, // a line of keys for what's going on
});

export const useLife = (pick) => useSyncExternalStore(lifeStore.subscribe, () => pick(lifeStore.get()));
