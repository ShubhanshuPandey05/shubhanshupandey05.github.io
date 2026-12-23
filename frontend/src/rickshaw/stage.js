import { fontsReady } from './fonts';
import { clamp, isLight, typing } from './lib';
import { gsap, lockScroll, scrollTo, smooth } from './motion';
import { createSky } from './sky/painter';
import { at, css } from './sky/colours';
import { horn, knock, thud } from './sound';
import { calmDown, store } from './store';
import { isWide, sunFor } from './world/layout';

/*
 * Where the page and the planet meet. The page is ordinary: a column of sections that
 * scrolls. This module reads how far it has scrolled and turns that into a ride: which
 * place the auto is at, how far along to the next one, what colour the sky is on the way.
 *
 * It works before the world exists (the sky and the text are there at once), after it
 * arrives, and if it never does (no WebGL).
 */

let el = null; // the elements of the mounted page: { root, host, sky }
let sky = null;
let still = false;
let stops = []; // the page's sections: { id, node, inner, top, end, on }
let world = null;
let making = null; // the one that is being built
let content = null;
let token = 0; // whose build is this? a newer one cancels the older
let kept = null; // a finished world, waiting for its page to come back
let W = 1;
let H = 1; // what the reader can see
let LH = 1; // the canvas: also what the phone's toolbars cover
let time = 0;
let night = 0;
let ripple = 9;
let jump = null;
let frameNo = 0;
let dirty = true;
let shown = -1;
let focused = null; // the building somebody is reading about
let opening = null;
let waited = 0; // how long the opening has truly been on
let popping = null;
let weary = false; // the computer cannot keep up: see rest()
let onOpen = () => {};
const tour = { from: 0, to: 0, mix: 0, hold: 0 };
const watchers = new Set();
const honkers = new Set();
const off = [];

const listen = (target, name, fn, options) => {
    target.addEventListener(name, fn, options);
    off.push(() => target.removeEventListener(name, fn, options));
};

/* ---------- Measuring the page ---------- */

/*
 * Every place has a piece of sky for its words. When they need more, things give way in
 * this order, and only as many as it takes:
 *
 *   [data-spare]     what the planet already shows is left to screen readers
 *   .is-tight        the type gets smaller
 *   [data-skip="1"]  small extras go, lowest number first
 *   [data-few="n"]   its items (or the [data-bit]s in it) go, last one first, down to n;
 *                    the [data-more] button that opens the rest of the story appears
 *   [data-skip="6"]  then the bigger extras, from number 5 up
 *
 * If even that is not enough, the text first scrolls through and then waits.
 */
const fitText = (node, space) => {
    const inner = node.firstElementChild;
    const all = (query) => [...inner.querySelectorAll(query)];
    const few = inner.querySelector('[data-few]');
    const least = Number(few?.dataset.few) || 0;
    const bits = all('[data-few] [data-bit]');
    const items = bits.length ? bits : few ? [...few.children] : [];
    const skips = all('[data-skip]').sort((a, b) => a.dataset.skip - b.dataset.skip);
    const more = all('[data-more]');
    const spare = inner.querySelector('[data-spare]');
    const over = () => Math.max(0, inner.offsetHeight - space);
    const skip = (from, to) => skips.forEach((x) => x.dataset.skip >= from && x.dataset.skip < to && over() && (x.hidden = true));
    // A paragraph goes with its last sentence, a list with its last item.
    const tidy = () => {
        if (bits.length) [...few.children].forEach((x) => (x.hidden = [...x.querySelectorAll('[data-bit]')].every((bit) => bit.hidden)));
        if (few) few.hidden = items.every((x) => x.hidden);
    };

    node.classList.remove('is-tight');
    spare?.classList.remove('rk-sr');
    [...items, ...skips].forEach((x) => (x.hidden = false));
    more.forEach((x) => (x.hidden = true));
    tidy();
    if (over()) spare?.classList.add('rk-sr');
    if (!over()) return 0;
    node.classList.add('is-tight');
    skip(0, 5);
    if (over() && items.length > least) {
        more.forEach((x) => (x.hidden = false));
        for (let i = items.length - 1; i >= least && over(); i--) items[i].hidden = true;
        tidy();
    }
    skip(5, 10);
    return over();
};

const measure = () => {
    if (!el) return;
    const probe = (unit) => {
        el.probe.style.height = `100${unit}`;
        return el.probe.offsetHeight;
    };
    const wide = document.documentElement.clientWidth;
    const small = probe('svh') || window.innerHeight;
    const large = probe('lvh') || small;
    const resized = wide !== W || large !== LH || small !== H;
    W = wide;
    H = small;
    LH = large;
    const y = window.scrollY;
    const nodes = [...el.root.querySelectorAll('[data-stop]')];
    nodes.forEach((node) => {
        const styles = getComputedStyle(node);
        const room = (parseFloat(styles.getPropertyValue('--room')) || 0.8) * H;
        const over = Math.round(fitText(node, room - (parseFloat(styles.paddingTop) || 96)));
        if (node.dataset.over !== String(over)) {
            node.dataset.over = String(over);
            node.style.setProperty('--over', `${over}px`);
        }
    });
    stops = nodes.map((node) => {
        const r = node.getBoundingClientRect();
        const top = r.top + y;
        const known = stops.find((s) => s.node === node);
        return { id: node.dataset.stop, node, top, end: Math.max(top, top + r.height - H), on: known?.on ?? null };
    });
    if (resized) {
        sky?.resize(W, LH);
        world?.resize(W, LH, H);
    }
    dirty = true;
};

let measureLater = 0;
const remeasure = () => {
    cancelAnimationFrame(measureLater);
    measureLater = requestAnimationFrame(measure);
};

/* ---------- Where are we? ---------- */

const read = (dt) => {
    if (!stops.length) return;
    if (jump) {
        jump.t = Math.min(1, jump.t + dt / jump.time);
        Object.assign(tour, { from: jump.from, to: jump.to, mix: jump.t, hold: 0 });
        if (jump.t >= 1) {
            jump = null;
            smooth.get()?.start();
        } else return;
    }
    const y = window.scrollY;
    let i = 0;
    while (i < stops.length - 1 && y >= stops[i + 1].top - 0.5) i++;
    const here = stops[i];
    if (y <= here.end || i === stops.length - 1) {
        const span = here.end - here.top;
        Object.assign(tour, { from: i, to: i, mix: 0, hold: span > 1 ? clamp(((y - here.top) / span) * 2 - 1, -1, 1) : 0 });
    } else {
        const next = stops[i + 1];
        Object.assign(tour, { from: i, to: i + 1, mix: clamp((y - here.end) / Math.max(1, next.top - here.end)), hold: 0 });
    }
    if (still) {
        // One picture per place, no travelling.
        const n = tour.mix < 0.5 ? tour.from : tour.to;
        Object.assign(tour, { from: n, to: n, mix: 0, hold: 0 });
    }
};

const panels = () => {
    const { from, to, mix: m } = tour;
    const { driving } = store.get();
    stops.forEach((s, i) => {
        const on = !driving && ((i === from && (from === to || m < 0.4)) || (i === to && from !== to && m > (jump ? 0.7 : 0.52)));
        if (on !== s.on) {
            s.on = on;
            s.node.classList.toggle('is-on', on);
        }
    });
    const now = m < 0.5 ? from : to;
    if (now !== shown) {
        shown = now;
        store.set({ stop: stops[now]?.id || 'home' });
    }
};

/* ---------- One frame ---------- */

const paintSky = () => {
    if (!sky || !stops.length) return;
    const a = stops[tour.from].id;
    const b = stops[tour.to].id;
    const afar = world?.state.ready ? world.state.afar : 0;
    sky.paint({
        from: a,
        to: b,
        t: tour.mix,
        sunA: sunFor(a, W, H),
        sunB: sunFor(b, W, H),
        night,
        travel: world?.state.ready ? world.state.angle : (tour.from + tour.mix) * 0.42,
        time,
        veil: Math.min(1, afar * 1.4),
        words: !isWide(W, H) ? 0 : (a === 'home' ? 0 : 1 - tour.mix) + (b === 'home' ? 0 : tour.mix),
        ripple: clamp(ripple / 1.1),
    });
};

const toWorld = () => {
    if (!world?.state.ready) return;
    const i = world.indexOf(stops[tour.from]?.id);
    const j = world.indexOf(stops[tour.to]?.id);
    if (i < 0 || j < 0) return;
    world.tour(i, j, tour.mix, tour.hold);
    if (!opening) world.state.whole = jump && Math.abs(jump.to - jump.from) > 1 ? Math.sin(jump.t * Math.PI) * 0.5 : 0;
};

const frame = (_, ms) => {
    if (!el || !stops.length) return;
    const dt = Math.min(0.1, (ms || 16) / 1000);
    frameNo += 1;
    const want = isLight() ? 0 : 1;
    if (still) {
        const before = shown;
        if (!dirty && night === want) return;
        dirty = false;
        night = want;
        read(0);
        panels();
        if (world?.state.ready) {
            world.setSky(css(at(stops[tour.from].id, 0)));
            world.setNight(want === 1, true);
            toWorld();
            world.redraw();
        }
        paintSky();
        if (before !== shown) watchers.forEach((fn) => fn(info()));
        return;
    }
    time += dt;
    ripple += dt;
    const real = (ms || 16) / 1000;
    if (opening) {
        // Its own clock: a slow computer sees the opening slower, not with pieces missing.
        // If that would make it a feature film, it is cut short.
        waited += Math.min(real, 0.4);
        opening.time(opening.time() + Math.min(dt, 0.05));
        if (opening && waited > 1.5 && opening.time() < waited * 0.42) stage.skipOpening();
    } else if (weary && !store.get().driving) {
        rest();
        return;
    }
    night += clamp(want - night, -dt / 1.1, dt / 1.1);
    read(dt);
    panels();
    coast(dt);
    if (world?.state.ready) {
        toWorld();
        if (frameNo % 6 === 0) world.setSky(css(at(stops[tour.mix < 0.5 ? tour.from : tour.to].id, 0)));
        world.setNight(want === 1);
        world.tick(dt, real);
        night = world.state.night;
        hover();
    }
    paintSky();
    watchers.forEach((fn) => fn(info()));
};

// This computer cannot keep a planet moving, whatever is left out. It gets what readers who
// prefer less motion get: one still picture for every place.
const rest = () => {
    weary = false;
    still = true;
    jump = null;
    dragging = null;
    popping?.kill();
    smooth.stop();
    calmDown();
    if (world) {
        world.state.still = true;
        Object.assign(world.state, { whole: 0, spin: 0 });
        world.pop(1);
    }
    dirty = true;
};

const about = { km: 0, share: 0, speed: 0, angle: 0, driving: false };
const info = () => {
    const s = world?.state;
    const N = Math.max(1, stops.length - 1);
    about.share = (tour.from + (tour.to - tour.from) * tour.mix) / N;
    if (s?.ready) {
        about.angle = s.drive ? about.angle : s.angle;
        about.km = s.drive ? about.km + (Math.abs(s.drive.v) * 0.016) / 10 : (s.angle * s.R) / 10;
        about.speed = s.drive ? s.drive.v : s.speed;
    } else {
        about.angle = about.share * Math.PI * 1.9;
        about.km = about.share * 12.6;
        about.speed = 0;
    }
    about.driving = !!s?.drive;
    return about;
};

/* ---------- Rolling on: let go halfway, and the auto drives to the nearest place ---------- */

let lastY = 0;
let calm = 0;
let heading = 1;
let coasting = false;
let touching = false;
const coast = (dt) => {
    const y = window.scrollY;
    const moved = y - lastY;
    lastY = y;
    if (Math.abs(moved) > 0.4) {
        heading = Math.sign(moved);
        calm = 0;
        return;
    }
    calm += dt;
    if (tour.from === tour.to) coasting = false;
    const s = store.get();
    if (calm < 0.22 || coasting || touching || jump || opening || s.driving || s.menu || dragging || !s.revealed) return;
    if (tour.from === tour.to || tour.mix < 0.015 || tour.mix > 0.985) return;
    const on = heading > 0 ? tour.mix > 0.16 : tour.mix > 0.84;
    coasting = true;
    const far = Math.abs(on ? 1 - tour.mix : tour.mix);
    scrollTo(on ? stops[tour.to].top + 1 : stops[tour.from].end, { duration: 0.6 + far * 1.1 });
};
const stopCoasting = () => {
    coasting = false;
    calm = 0;
};

/* ---------- Pointer: look around, spin the planet, press the toys ---------- */

const BUSY = 'a, button, input, textarea, iframe, [role="dialog"], [data-solid]';
const TEXT = 'p, h1, h2, h3, li, dt, dd, blockquote';
const mouse = { x: 0, y: 0, over: false, target: null, hot: null };
let dragging = null;

const hover = () => {
    if (!mouse.over || frameNo % 3 || dragging?.moved) return;
    const free = !mouse.target?.closest?.(BUSY) && !store.get().driving;
    const hot = free ? world.pick(mouse.x, mouse.y) : null;
    if (hot === mouse.hot) return;
    mouse.hot = hot;
    document.documentElement.classList.toggle('rk-hot', !!hot);
};

const act = (hot) => {
    if (!hot) return false;
    if (hot.startsWith('letter:')) {
        const i = Number(hot.slice(7));
        world.place('home')?.letters?.poke(i);
        knock(i);
    } else if (hot === 'auto') stage.honk();
    else if (hot !== stops[tour.mix < 0.5 ? tour.from : tour.to]?.id) stage.goTo(hot);
    else if (hot === 'about') world.place('about')?.flip?.();
    else if (hot === 'stack' || hot === 'contact') stage.honk();
    else onOpen(hot);
    return true;
};

const pointers = () => {
    listen(window, 'pointermove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.target = e.target;
        mouse.over = e.pointerType !== 'touch';
        if (mouse.over && !still && !opening) world?.look((e.clientX / W) * 2 - 1, (e.clientY / H) * 2 - 1);
        const d = dragging;
        if (!d || e.pointerId !== d.id) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        if (!d.moved && !d.onText && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2 && !store.get().driving) {
            d.moved = true;
            document.documentElement.classList.add('rk-drag');
            smooth.get()?.stop();
            jump = null;
        }
        if (d.moved && e.pointerType !== 'touch') window.scrollTo({ top: d.scroll - dx * 2.1, behavior: 'instant' });
    });
    listen(window, 'pointerdown', (e) => {
        stopCoasting();
        touching = e.pointerType === 'touch';
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        if (e.button !== 0 || e.target.closest?.(BUSY)) return;
        const onText = e.pointerType !== 'touch' && e.target.closest?.(TEXT);
        dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), scroll: window.scrollY, moved: false, onText };
    });
    const up = (e) => {
        touching = false;
        const d = dragging;
        dragging = null;
        document.documentElement.classList.remove('rk-drag');
        if (!d || e.pointerId !== d.id) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        if (d.moved) {
            if (!store.get().menu && !document.documentElement.classList.contains('rk-lock')) smooth.get()?.start();
            // A swipe with a thumb is one place further or back.
            if (e.type === 'pointerup' && e.pointerType === 'touch' && Math.abs(dx) > 44) stage.step(dx < 0 ? 1 : -1);
            return;
        }
        if (e.type !== 'pointerup' || Math.hypot(dx, dy) > 8 || performance.now() - d.at > 600 || String(window.getSelection())) return;
        if (!world?.state.ready || store.get().driving || opening) return;
        act(world.pick(e.clientX, e.clientY));
    };
    listen(window, 'pointerup', up);
    listen(window, 'pointercancel', up);
    listen(document.documentElement, 'pointerleave', () => (mouse.over = false));
    // Selecting text is still selecting text; dragging anywhere else turns the planet.
    listen(window, 'selectstart', (e) => {
        if (dragging && !dragging.onText) e.preventDefault();
    });
};

const keys = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
    const s = store.get();
    if (s.driving || s.menu || opening || document.documentElement.classList.contains('rk-lock')) return;
    if (e.key === 'ArrowRight') stage.step(1);
    else if (e.key === 'ArrowLeft') stage.step(-1);
    else if (e.key === 'h' || e.key === 'H') stage.honk();
    else return;
    e.preventDefault();
};

/* ---------- The world: building it, keeping it, letting it go ---------- */

const canUseWebGL = () => {
    try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2');
        if (!gl) return false;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return true;
    } catch {
        return false;
    }
};

const discard = (w) => {
    if (w.quiet) return;
    w.quiet = true;
    w.destroy();
    w.canvas.remove();
};

// The parts of the content that the planet is built from: if they change, so must it.
const keyOf = (c) => JSON.stringify({ ...c, portrait: null }); // a new portrait is just repainted

const build = async (next) => {
    const mine = ++token;
    const key = keyOf(next);
    if (making) discard(making);
    making = null;
    if (kept && kept.key === key) {
        clearTimeout(kept.timer);
        world = kept.world;
        kept = null;
        el.host.append(world.canvas);
        world.resize(W, LH, H);
        world.place('about')?.setPortrait?.(next.portrait);
        arrive();
        return;
    }
    const canvas = document.createElement('canvas');
    canvas.className = 'rk-world__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    let made = null;
    try {
        const [{ createWorld }] = await Promise.all([import('./world/engine'), fontsReady()]);
        if (mine !== token || !el) return;
        store.set({ world: world ? 'ready' : 'building' });
        made = createWorld(canvas, { night: !isLight(), still });
        making = made;
        made.key = key;
        made.resize(W, LH, H);
        await made.build(next, (p) => mine === token && !world && store.set({ built: p }));
    } catch (error) {
        console.error('The planet could not be built:', error);
        if (made) discard(made);
        if (mine === token && !world) store.set({ world: 'flat' });
        return;
    }
    // A newer planet waits until the opening is over, or whoever is driving gets out.
    while (mine === token && el && world && (opening || store.get().driving)) await new Promise((ok) => setTimeout(ok, 250));
    if (mine !== token || !el) {
        discard(made);
        return;
    }
    making = null;
    canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        if (made.quiet || world !== made) return;
        // The graphics card took everything back (it happens on phones): build it again.
        world = null;
        discard(made);
        if (el && content) {
            store.set({ world: 'building', built: 0 });
            build(content);
        }
    });
    const old = world;
    world = made;
    el.host.append(canvas);
    arrive(!old);
    if (old) discard(old);
};

// `first`: nobody has seen it yet, so its toys may pop up. A replacement just takes over.
const arrive = (first = true) => {
    const { state } = world;
    state.still = still;
    state.night = isLight() ? 0 : 1;
    night = state.night;
    world.on('near', (id) => store.set({ near: id }));
    world.on('bump', (power, solid) => (solid.note != null ? knock(solid.note, power / 2.4) : thud(power)));
    world.on('tired', () => (weary = true));
    world.on('home', () => {
        store.set({ driving: false, near: null });
        const { after } = stage;
        stage.after = null;
        after?.();
    });
    measure();
    read(0);
    toWorld();
    if (focused) {
        world.focus(focused);
        state.focusMix = 1;
    }
    world.snap();
    store.set({ world: 'ready', built: 1 });
    dirty = true;
    if (first && !store.get().intro && !still) {
        // No opening this time: the toys still pop up around the auto.
        const pop = { v: 0 };
        world.pop(0);
        popping = gsap.to(pop, { v: 1, duration: 1.5, ease: 'none', onUpdate: () => world?.pop(pop.v) });
    } else world.pop(first && store.get().intro ? 0 : 1);
};

/* ---------- What everything else may ask for ---------- */

export const stage = {
    after: null,

    mount(elements, { open }) {
        el = elements;
        onOpen = open;
        still = store.get().calm;
        weary = false;
        W = H = LH = 0;
        shown = -1;
        jump = null;
        opening = null;
        night = isLight() ? 0 : 1;
        sky = createSky(el.sky);
        measure();
        read(0);
        panels();
        paintSky();
        listen(window, 'resize', remeasure);
        listen(window, 'keydown', keys);
        listen(window, 'wheel', stopCoasting, { passive: true });
        listen(window, 'scroll', () => (dirty = true), { passive: true });
        pointers();
        const ro = new ResizeObserver(remeasure);
        ro.observe(el.root);
        off.push(() => ro.disconnect());
        listen(el.root, 'focusin', (e) => {
            // Somebody is tabbing through the page: bring them to where they are.
            const node = e.target.closest?.('[data-stop]');
            const s = node && stops.find((x) => x.node === node);
            if (!s || s.on || dragging) return;
            scrollTo(s.top + 1, { immediate: true });
        });
        // The theme can change without anything else moving.
        const mo = new MutationObserver(() => (dirty = true));
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        off.push(() => mo.disconnect());
        document.fonts?.ready.then(remeasure);
        gsap.ticker.add(frame);
    },

    unmount() {
        gsap.ticker.remove(frame);
        off.splice(0).forEach((fn) => fn());
        cancelAnimationFrame(measureLater);
        token += 1;
        if (making) discard(making);
        making = null;
        opening?.kill();
        opening = null;
        if (store.get().driving) {
            lockScroll(false);
            store.set({ driving: false, near: null });
        }
        document.documentElement.classList.remove('rk-hot', 'rk-drag');
        if (world?.state.ready && !world.state.drive) {
            // Reading a note and coming back should not mean building the planet again.
            if (kept) {
                clearTimeout(kept.timer);
                discard(kept.world);
            }
            const w = world;
            w.focus(null);
            w.state.focusMix = 0;
            Object.assign(w.state, { whole: 0, spin: 0 });
            w.canvas.remove();
            kept = { world: w, key: w.key };
            kept.timer = setTimeout(() => {
                if (kept?.world === w) kept = null;
                discard(w);
            }, 90000);
        } else if (world) discard(world);
        world = null;
        sky = null;
        stops = [];
        el = null;
        focused = null;
        store.set({ world: 'waiting', built: 0 });
    },

    // Build the planet from this, or rebuild it if what is on it has changed.
    load(next) {
        if (!el) return;
        if (store.get().world === 'flat') return;
        const same = content && keyOf(content) === keyOf(next);
        const started = world || store.get().world === 'building';
        content = next;
        if (started && same) {
            world?.place('about')?.setPortrait?.(next.portrait);
            return;
        }
        if (!world && !kept && !canUseWebGL()) {
            store.set({ world: 'flat' });
            return;
        }
        if (!world) store.set({ world: 'building', built: 0 });
        build(next);
    },

    remeasure,
    onFrame(fn) {
        watchers.add(fn);
        return () => watchers.delete(fn);
    },
    onHonk(fn) {
        honkers.add(fn);
        return () => honkers.delete(fn);
    },
    get world() {
        return world?.state.ready ? world : null;
    },
    place: (id) => (world?.state.ready ? world.place(id) : null),
    redraw() {
        dirty = true;
    },

    /* ----- Getting around ----- */

    ids: () => stops.map((s) => s.id),

    goTo(id, { immediate = false } = {}) {
        const j = stops.findIndex((s) => s.id === id);
        if (j < 0) return;
        const i = tour.mix < 0.5 ? tour.from : tour.to;
        stopCoasting();
        const target = stops[j].top + 1;
        if (still || immediate || !world) {
            scrollTo(target, { immediate: still || immediate });
            return;
        }
        if (Math.abs(j - i) <= 1) {
            scrollTo(target, { duration: 1.5 });
            return;
        }
        // Far away: lift off, let the planet turn underneath, and come down again.
        jump = { from: i, to: j, t: 0, time: 1.9 + Math.min(0.9, Math.abs(j - i) * 0.07) };
        smooth.get()?.stop();
        scrollTo(target, { immediate: true });
        window.scrollTo({ top: target, behavior: 'instant' });
    },
    step(by) {
        const i = jump ? jump.to : tour.mix < 0.5 ? tour.from : tour.to;
        const j = clamp(i + by, 0, stops.length - 1);
        if (jump) return;
        // Already on the way there: finish the trip.
        if (stops[j]) stage.goTo(stops[j].id);
    },
    // The end of the road is where it began.
    again() {
        if (!world || still) {
            scrollTo(0, { immediate: still });
            return;
        }
        world.state.angle -= Math.PI * 2;
        world.state.lastTravel = world.state.angle * world.state.R + world.state.car;
        jump = { from: stops.length - 1, to: 0, t: 0, time: 2.4 };
        smooth.get()?.stop();
        window.scrollTo({ top: 0, behavior: 'instant' });
    },
    focus(id) {
        focused = id;
        world?.focus(id);
        dirty = true;
    },

    /* ----- Noise ----- */

    honk() {
        horn();
        ripple = 0;
        if (world?.state.ready && !still) world.honk();
        honkers.forEach((fn) => fn());
    },

    /* ----- Behind the wheel ----- */

    drive(on, after = null) {
        if (!world?.state.ready || still) return;
        const { driving } = store.get();
        if (on && !driving) {
            stopCoasting();
            jump = null;
            lockScroll(true);
            store.set({ driving: true, near: null, menu: false, route: false });
            world.drive();
        } else if (!on && driving && !world.state.drive?.leaving) {
            // Hop off at the nearest place; the page is waiting there.
            stage.after = after;
            const id = store.get().near || world.state.drive.nearest();
            const s = stops.find((x) => x.id === id) || stops[0];
            lockScroll(false);
            smooth.get()?.scrollTo(s.top + 1, { immediate: true, force: true });
            window.scrollTo({ top: s.top + 1, behavior: 'instant' });
            read(0);
            toWorld();
            world.park();
        }
    },
    get wheel() {
        return world?.state.drive?.input || null;
    },

    /* ----- The opening ----- */

    // From far away: toys pop up all over the planet, the camera comes down, and the name
    // lands letter by letter. Answers with where the planet is on the screen, for the rings
    // of the loader to grow onto it first.
    open(done) {
        if (!world || opening) return null;
        const { state } = world;
        const { letters } = world.place('home');
        const v = { whole: 1, spin: -2.2, pop: 0 };
        const set = () => {
            state.whole = v.whole;
            state.spin = v.spin;
            world.pop(v.pop);
        };
        for (let i = 0; i < letters.count; i++) letters.fall(i, 0);
        set();
        waited = 0;
        const tl = gsap.timeline({
            paused: true,
            onUpdate: set,
            onComplete: () => {
                opening = null;
                state.whole = 0;
                state.spin = 0;
                world?.pop(1);
                done();
            },
        });
        const down = 2.7;
        tl.to(v, { pop: 1, duration: 1.7, ease: 'none' }, 0.62)
            .to(v, { spin: 0, duration: 3.3, ease: 'power2.inOut' }, 0.2)
            .to(v, { whole: 0, duration: 2, ease: 'power2.inOut' }, 1.5);
        for (let i = 0; i < letters.count; i++) {
            const at0 = down + i * 0.075;
            const f = { v: 0 };
            tl.to(f, { v: 1, duration: 0.42, ease: 'power2.in', onUpdate: () => letters.fall(i, f.v), onComplete: () => letters.land(i) }, at0);
        }
        const landed = down + letters.count * 0.075 + 0.36;
        tl.add(() => {
            ripple = 0;
            world?.honk();
        }, landed);
        tl.add(() => store.set({ revealed: true }), landed + 0.1);
        tl.to({}, { duration: 0.2 }, landed + 0.3);
        opening = tl;
        world.look(0, 0);
        return world.globe();
    },
    skipOpening() {
        if (!opening) return;
        const { letters } = world.place('home');
        opening.progress(1);
        for (let i = 0; i < letters.count; i++) letters.fall(i, 1);
    },
    get opening() {
        return !!opening;
    },
};

// Used by the pages that have a sky but no planet.
export const quietSky = (canvas, id) => {
    const painter = createSky(canvas);
    let t = 0;
    let n = isLight() ? 0 : 1;
    let count = 0;
    const calmly = store.get().calm;
    const size = () => {
        painter.resize(document.documentElement.clientWidth, window.innerHeight);
        paint();
    };
    const paint = () => {
        const w = document.documentElement.clientWidth;
        const h = window.innerHeight;
        painter.paint({ from: id, sunA: { x: w * (w < 900 ? 0.82 : 0.78), y: h * 0.2, r: Math.min(w, h) * (w < 900 ? 0.44 : 0.4) }, night: n, time: t, travel: window.scrollY / 2600, words: isWide(w, h) ? 0.8 : 0 });
    };
    const tick = (_, ms) => {
        const want = isLight() ? 0 : 1;
        const dt = Math.min(0.1, ms / 1000);
        if (calmly) {
            if (n === want) return;
            n = want;
            paint();
            return;
        }
        t += dt;
        n += clamp(want - n, -dt / 0.9, dt / 0.9);
        if (n !== want || ++count % 2 === 0) paint();
    };
    size();
    window.addEventListener('resize', size);
    gsap.ticker.add(tick);
    return () => {
        window.removeEventListener('resize', size);
        gsap.ticker.remove(tick);
    };
};
