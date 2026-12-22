import { useCallback, useEffect, useId, useImperativeHandle, useRef } from 'react';
import { clamp, dots, reducedMotion } from './lib';
import { play } from './sound';
import { spring } from './ticker';

/*
 * The hardware every module is built from. Everything a visitor can operate is a real
 * button, switch or slider underneath, so it works with a keyboard and a screen reader;
 * the metal, bakelite and springs are only how it looks and moves.
 */

/* ---------- Fixings and labels ---------- */

export const Screw = ({ turn = 0, className = '' }) => (
    <span className={`mf-screw ${className}`} style={{ '--turn': `${turn}deg` }} aria-hidden="true">
        <i />
    </span>
);

// A black phenolic plate with the module's number and name cut into it.
export const ModelPlate = ({ model, name }) => (
    <p className="mf-model">
        <b>{model}</b>
        <span>{name}</span>
    </p>
);

export const Label = ({ as: Tag = 'span', className = '', children, ...rest }) => (
    <Tag className={`mf-label ${className}`} {...rest}>
        {children}
    </Tag>
);

// Text on a dot display, where a zero is drawn as a letter O. Screen readers get the zero.
export const Dots = ({ children = '' }) =>
    children.includes('0') ? (
        <>
            <span className="mf-sr">{children}</span>
            <span aria-hidden="true">{dots(children)}</span>
        </>
    ) : (
        children
    );

/* ---------- Lamps ---------- */

export const Lamp = ({ color = 'amber', on = false, blink = false, size = 'm', label, className = '' }) => (
    <span className={`mf-lamp mf-lamp--${size} ${on ? 'is-on' : ''} ${blink ? 'is-blink' : ''} ${className}`} data-lamp={color}>
        <span className="mf-lamp__jewel" aria-hidden="true" />
        {label && <span className="mf-label">{label}</span>}
    </span>
);

/* ---------- Keys: sculpted push buttons that sit in a well ---------- */

export const Well = ({ as: Tag = 'div', className = '', children, ...rest }) => (
    <Tag className={`mf-well ${className}`} {...rest}>
        {children}
    </Tag>
);

export const Key = ({ as: Tag = 'button', tone = 'cream', lit, className = '', children, onPointerDown, onClick, quiet = false, ...rest }) => {
    const extra = Tag === 'button' && !rest.type ? { type: 'button' } : {};
    return (
        <Tag
            className={`mf-key mf-key--${tone} ${lit ? 'is-lit' : ''} ${className}`}
            onPointerDown={(e) => {
                if (!quiet) play('key');
                onPointerDown?.(e);
            }}
            onClick={onClick}
            {...extra}
            {...rest}
        >
            <span className="mf-key__cap">{children}</span>
        </Tag>
    );
};

/* ---------- A bat-handle toggle switch ---------- */

export const Toggle = ({ on, onChange, label, up, down, className = '', sound = 'toggle', size = 'm', hideLabel = false }) => (
    <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        className={`mf-toggle mf-toggle--${size} ${on ? 'is-on' : ''} ${className}`}
        onClick={(e) => {
            play(sound);
            onChange(!on, e);
        }}
    >
        {up && <span className="mf-toggle__pos">{up}</span>}
        <span className="mf-toggle__body" aria-hidden="true">
            <svg viewBox="0 0 44 64" className="mf-toggle__base">
                <polygon className="mf-toggle__nut" points="22,17.5 34.6,24.8 34.6,39.2 22,46.5 9.4,39.2 9.4,24.8" />
                <circle className="mf-toggle__ring" cx="22" cy="32" r="9.6" />
                <circle className="mf-toggle__hole" cx="22" cy="32" r="6.4" />
            </svg>
            <span className="mf-toggle__bat">
                <i />
            </span>
        </span>
        {down && <span className="mf-toggle__pos">{down}</span>}
        {!hideLabel && !up && !down && <span className="mf-label">{label}</span>}
    </button>
);

/* ---------- Knobs ---------- */

/*
 * A pointer knob on a skirt. Drag up or right to turn it up (or around it, like the real
 * thing), use the wheel over it, or the arrow keys. `steps` makes it a rotary switch that
 * clicks from one engraved position to the next.
 */
export const Knob = ({ value, min = 0, max = 1, onChange, label, text, steps, sweep = 270, size = 'm', ticks = 11, marks, className = '', children }) => {
    const ref = useRef(null);
    const dial = useRef(null);
    const drag = useRef(null);
    const sp = useRef(null);
    const step = steps ? (max - min) / (steps - 1) : (max - min) / 40;
    const angle = (v) => -sweep / 2 + ((v - min) / (max - min || 1)) * sweep;

    useEffect(() => {
        const s = spring({
            x: angle(value),
            k: 620,
            c: 30,
            draw: (x) => dial.current && (dial.current.style.transform = `rotate(${x.toFixed(2)}deg)`),
        });
        s.set(angle(value));
        sp.current = s;
        return () => s.destroy();
        // The spring is built once; the next effect keeps it pointing at the value.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        const a = angle(value);
        if (steps && !reducedMotion()) sp.current?.to(a);
        else sp.current?.set(a);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, min, max]);

    const set = useCallback(
        (v) => {
            let next = clamp(v, min, max);
            if (steps) next = min + Math.round((next - min) / step) * step;
            if (Math.abs(next - value) < 1e-6) return;
            if (steps) play('detent');
            onChange(next);
        },
        [min, max, onChange, step, steps, value]
    );

    // The wheel turns the knob under it instead of the page, but only once it has been touched
    // or focused: a page scrolling past must not catch on the hardware.
    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const onWheel = (e) => {
            if (document.activeElement !== el) return;
            e.preventDefault();
            set(value - Math.sign(e.deltaY) * step);
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, [set, step, value]);

    const onPointerDown = (e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, v: value, moved: 0 };
        ref.current.classList.add('is-held');
    };
    const onPointerMove = (e) => {
        const d = drag.current;
        if (!d) return;
        const delta = e.clientX - d.x - (e.clientY - d.y);
        d.moved = Math.max(d.moved, Math.abs(delta));
        if (d.moved < 4) return;
        set(d.v + (delta / (steps ? 26 * (steps - 1) : 190)) * (max - min));
    };
    const onPointerUp = (e) => {
        const d = drag.current;
        drag.current = null;
        ref.current.classList.remove('is-held');
        if (!d || d.moved >= 4) return;
        // A plain click: a rotary switch goes to the next position, a knob turns toward the pointer.
        if (steps) {
            const next = value + step > max + 1e-6 ? min : value + step;
            play('detent');
            onChange(next);
            return;
        }
        const r = ref.current.getBoundingClientRect();
        const a = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
        set(min + ((clamp(a, -sweep / 2, sweep / 2) + sweep / 2) / sweep) * (max - min));
    };
    const onKeyDown = (e) => {
        const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
        if (by) {
            e.preventDefault();
            set(value + by * step);
        } else if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            set(e.key === 'Home' ? min : max);
        }
    };

    const count = steps || ticks;
    return (
        <span className={`mf-knob mf-knob--${size} ${steps ? 'mf-knob--steps' : ''} ${className}`}>
            <span className="mf-knob__scale" aria-hidden="true">
                {Array.from({ length: count }, (_, i) => (
                    <i key={i} style={{ '--a': `${-sweep / 2 + (i / (count - 1 || 1)) * sweep}deg` }} />
                ))}
            </span>
            {marks}
            <span
                ref={ref}
                className="mf-knob__grip"
                role="slider"
                tabIndex={0}
                aria-label={label}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={Math.round(value * 100) / 100}
                aria-valuetext={text}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={() => {
                    drag.current = null;
                    ref.current?.classList.remove('is-held');
                }}
                onKeyDown={onKeyDown}
            >
                <span className="mf-knob__skirt" ref={dial} aria-hidden="true">
                    <i />
                </span>
                <span className="mf-knob__cap" aria-hidden="true" />
            </span>
            {children}
        </span>
    );
};

/* ---------- A moving-coil panel meter ---------- */

const polar = (cx, cy, r, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const arc = (cx, cy, r, from, to) => {
    const [x1, y1] = polar(cx, cy, r, from);
    const [x2, y2] = polar(cx, cy, r, to);
    return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

/*
 * `ref` hands back { set(0..1), kick(v) }: the needle has mass, so it swings past the mark
 * and settles, and a kick makes it jump.
 */
export const Meter = ({ ref, label, unit, scale = [0, 20, 40, 60, 80, 100], red = 0.8, className = '', lit = true }) => {
    const needle = useRef(null);
    const sp = useRef(null);
    const id = useId();
    const [cx, cy, r, span] = [110, 132, 96, 46];
    const at = (v) => -span + v * span * 2;

    useEffect(() => {
        const s = spring({
            k: 70,
            c: 7.5,
            draw: (x) => needle.current?.setAttribute('transform', `rotate(${at(clamp(x, -0.05, 1.08)).toFixed(2)} ${cx} ${cy})`),
        });
        s.set(0);
        sp.current = s;
        return () => s.destroy();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useImperativeHandle(ref, () => ({
        set: (v) => sp.current?.to(clamp(v, 0, 1)),
        kick: (v) => sp.current?.kick(v),
        jump: (v) => sp.current?.set(v),
    }));

    return (
        <span className={`mf-meter ${lit ? 'is-lit' : ''} ${className}`} aria-hidden="true">
            <svg viewBox="0 0 220 150">
                <defs>
                    <clipPath id={`${id}c`}>
                        <rect x="9" y="9" width="202" height="104" rx="5" />
                    </clipPath>
                </defs>
                <rect className="mf-meter__case" x="0.5" y="0.5" width="219" height="149" rx="11" />
                <rect className="mf-meter__face" x="9" y="9" width="202" height="104" rx="5" />
                <g clipPath={`url(#${id}c)`}>
                    <path className="mf-meter__arc" d={arc(cx, cy, r - 14, -span, span)} />
                    <path className="mf-meter__red" d={arc(cx, cy, r - 11, at(red), span)} />
                    {Array.from({ length: (scale.length - 1) * 5 + 1 }, (_, i) => {
                        const v = i / ((scale.length - 1) * 5);
                        const big = i % 5 === 0;
                        const [x1, y1] = polar(cx, cy, r - 14, at(v));
                        const [x2, y2] = polar(cx, cy, r - (big ? 4 : 8), at(v));
                        return <line key={i} className={`mf-meter__tick ${v >= red - 0.001 ? 'is-red' : ''}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={big ? 1.8 : 1} />;
                    })}
                    {scale.map((s, i) => {
                        const v = i / (scale.length - 1);
                        const [x, y] = polar(cx, cy, r + 6, at(v));
                        return (
                            <text key={s} className={`mf-meter__num ${v >= red - 0.001 ? 'is-red' : ''}`} x={x} y={y + 3} transform={`rotate(${at(v) * 0.9} ${x} ${y})`}>
                                {s}
                            </text>
                        );
                    })}
                    {unit && (
                        <text className="mf-meter__unit" x={cx} y="86">
                            {unit}
                        </text>
                    )}
                    <g ref={needle} transform={`rotate(${at(0)} ${cx} ${cy})`}>
                        <line className="mf-meter__shadow" x1={cx + 2.5} y1={cy + 2} x2={cx + 2.5} y2={cy - r + 8} />
                        <line className="mf-meter__needle" x1={cx} y1={cy} x2={cx} y2={cy - r + 5} />
                    </g>
                </g>
                <path className="mf-meter__glass" d="M14 9h118L92 113H14a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5Z" />
                <rect className="mf-meter__rim" x="9" y="9" width="202" height="104" rx="5" />
                <path className="mf-meter__boss" d="M94 113a16 16 0 0 1 32 0Z" />
                <text className="mf-meter__label" x={cx} y="135">
                    {label}
                </text>
            </svg>
        </span>
    );
};

/* ---------- Silk-screened arrow, for keys and links ---------- */

export const Arrow = ({ dir = 'right', className = '' }) => (
    <svg className={`mf-arrow mf-arrow--${dir} ${className}`} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3 10h13M10.5 4.5 16 10l-5.5 5.5" />
    </svg>
);
