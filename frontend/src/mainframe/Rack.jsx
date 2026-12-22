import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ModelPlate, Screw, Toggle } from './controls';
import { clamp, hashString } from './lib';
import { play } from './sound';
import { useStore } from './store';

/*
 * The page is an EIA-310 equipment rack at life size, as far as CSS is concerned: an inch is
 * 96 px, so a rack unit (1U, 1.75 in) is 168 px, a panel stops 1/32 in (3 px) short of its
 * space, the mounting holes sit 1/4, 7/8 and 1 1/2 in into every unit, and the rack stops
 * growing at 19 in (1824 px). Every section is a panel a whole number of units tall.
 */
export const UNIT = 168;
const SEAM = 3;

const RackContext = createContext({ total: 0 });
export const useRack = () => useContext(RackContext);

const Post = ({ side, total }) => (
    <div className={`mf-post mf-post--${side}`} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
            <span key={i} style={{ '--i': i }}>
                {total - i}
            </span>
        ))}
    </div>
);

export const Rack = ({ children, className = '' }) => {
    const ref = useRef(null);
    const [total, setTotal] = useState(0);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const measure = () => setTotal(Math.round(el.offsetHeight / UNIT));
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const value = useMemo(() => ({ total, rack: ref }), [total]);
    return (
        <RackContext.Provider value={value}>
            <div className={`mf-rack ${className}`} ref={ref}>
                <Post side="left" total={total} />
                <Post side="right" total={total} />
                {children}
            </div>
        </RackContext.Provider>
    );
};

/* ---------- Power ---------- */

/*
 * A module wakes up when it first comes into view: its relay pulls in, the pilot lamp
 * lights and its displays start. Its own switch turns it off and on again.
 */
const PowerContext = createContext({ on: true, seen: true });
export const usePower = () => useContext(PowerContext);

const useWake = (ref, early) => {
    const live = useStore((s) => s.live);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || seen || !live) return undefined;
        if (early || !('IntersectionObserver' in window)) {
            setSeen(true);
            return undefined;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                io.disconnect();
                play('relay');
                setSeen(true);
            },
            // Tall panels never show a third of themselves on a phone: a strip of the screen will do.
            { rootMargin: '-22% 0px -22% 0px' }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [ref, seen, live, early]);
    return seen;
};

/* ---------- A panel ---------- */

/*
 * `u` is the least number of units the panel takes; if the content needs more (narrow
 * screens, long copy from the CMS) it takes the next whole unit. `fill` makes it at least
 * as tall as the window, to the nearest unit. `behind` is what the rack holds behind the
 * panel, for a panel that swings open on its hinges (`open`).
 */
export const Unit = ({ as: Tag = 'section', id, model, name, finish = 'sea', u = 1, fill = false, watch, early = false, powered = true, className = '', labelledby, children, bare = false, behind, open = false }) => {
    const ref = useRef(null);
    const inner = useRef(null);
    const seen = useWake(ref, early);
    const [on, setOn] = useState(true);
    const [n, setN] = useState(u);

    const fit = useCallback(() => {
        const el = ref.current;
        const box = inner.current;
        if (!el || !box) return;
        const bar = 64;
        const wide = window.innerWidth >= 720;
        const least = fill ? clamp(Math.round((window.innerHeight - bar) / UNIT), wide ? 4 : 3, 7) : u;
        // Measure at the least height, where anything that does not fit overflows.
        const before = el.style.getPropertyValue('--n');
        el.style.setProperty('--n', String(least));
        const need = Math.ceil((box.scrollHeight + SEAM) / UNIT - 0.01);
        const next = Math.max(least, need);
        el.style.setProperty('--n', before || String(next));
        setN(next);
    }, [u, fill]);

    useLayoutEffect(() => {
        fit();
    }, [fit, watch]);
    useEffect(() => {
        const el = ref.current;
        let width = el?.offsetWidth;
        let height = window.innerHeight;
        const ro = new ResizeObserver(() => {
            // Phones resize the window when their toolbar hides; only a real change counts.
            const tall = fill && Math.abs(window.innerHeight - height) > 140;
            if (el.offsetWidth === width && !tall) return;
            width = el.offsetWidth;
            height = window.innerHeight;
            fit();
        });
        ro.observe(el);
        let alive = true;
        document.fonts?.ready.then(() => alive && fit());
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [fit, fill]);

    const h = hashString(id || model || name || 'panel');
    const power = useMemo(() => ({ on: on && seen, seen }), [on, seen]);

    return (
        <Tag
            id={id}
            ref={ref}
            className={`mf-unit ${bare ? 'mf-unit--bare' : ''} ${power.on ? 'is-on' : 'is-off'} ${open ? 'is-open' : ''} ${className}`}
            data-finish={finish}
            style={{ '--n': n }}
            aria-labelledby={labelledby}
        >
            <PowerContext.Provider value={power}>
                {behind && (
                    <div className="mf-unit__behind" inert={!open}>
                        {behind}
                    </div>
                )}
                <div className="mf-unit__face" inert={open}>
                    {[0, 1, 2, 3].map((i) => (
                        <Screw key={i} className={`mf-unit__screw mf-unit__screw--${i}`} turn={((h >> (i * 5)) % 180) - 90} />
                    ))}
                    <div className="mf-unit__in" ref={inner}>
                        {!bare && (
                            <div className="mf-unit__head">
                                <ModelPlate model={model} name={name} />
                                <span className="mf-unit__rule" aria-hidden="true" />
                                {powered && (
                                    <Toggle
                                        on={on}
                                        onChange={(v) => setOn(v)}
                                        label={`${name} panel power`}
                                        hideLabel
                                        size="s"
                                        className="mf-unit__power"
                                        sound={on ? 'toggle' : 'relay'}
                                    />
                                )}
                            </div>
                        )}
                        {children}
                    </div>
                </div>
            </PowerContext.Provider>
        </Tag>
    );
};

// Which panel the middle of the screen is on, for the navigation keys.
export const useCurrentUnit = (ids, enabled = true) => {
    const [current, setCurrent] = useState(null);
    const key = ids.join(',');
    useEffect(() => {
        if (!enabled) return undefined;
        const els = key
            .split(',')
            .map((id) => document.getElementById(id))
            .filter(Boolean);
        if (!els.length) return undefined;
        const seen = new Map();
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
                const first = els.find((el) => seen.get(el.id));
                setCurrent(first ? first.id : null);
            },
            { rootMargin: '-45% 0px -50% 0px' }
        );
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [key, enabled]);
    return current;
};
