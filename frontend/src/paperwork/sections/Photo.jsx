import { useEffect, useRef, useState } from 'react';
import { portraitUrl } from '../../ascii/portraits';
import { useSettings } from '../../context/SettingsContext';
import { useTheme } from '../../context/ThemeContext';
import { halftone, loadImage } from '../press/halftone';
import { clamp, reducedMotion } from '../lib';
import { pointer } from '../motion';

// Where the face is in each photo the CMS offers.
const FRAMES = {
    sunset: { zoom: 1.24, x: 0.34, y: 0.02 },
    blazer: { zoom: 1.16, x: 0.42, y: 0.06 },
};

const curve = (from, to, most = 1) => (light) => clamp((from - light) / (from - to)) * most;
const PLATES = {
    light: ({ a, b, c }, w, h) => [
        { ink: c, under: (ctx) => disc(ctx, w * 0.5, h * 0.42, w * 0.41) },
        { ink: b, angle: 0.26, pitch: w / 62, cover: curve(0.98, 0.28, 0.9) },
        { ink: a, angle: 1.05, pitch: w / 62, cover: curve(0.62, 0.06, 0.96) },
    ],
    // On carbon paper the inks are the light, so the picture is printed the other way round.
    dark: ({ a, b, c }, w, h) => [
        { ink: c, under: (ctx) => ring(ctx, w * 0.5, h * 0.42, w * 0.38, w * 0.05) },
        { ink: b, angle: 0.26, pitch: w / 62, cover: curve(0.12, 0.95, 0.94) },
        { ink: a, angle: 1.05, pitch: w / 62, cover: curve(0.42, 1, 0.8) },
    ],
};
const disc = (ctx, x, y, r) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
};
const ring = (ctx, x, y, r, t) => {
    ctx.lineWidth = t;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.stroke();
};

/*
 * The photograph asked for in the box, printed as a halftone in the pad's own inks. The
 * three plates are separate, and drift a little apart as the pointer moves.
 */
const Photo = ({ alt }) => {
    const { portrait } = useSettings();
    const { theme } = useTheme();
    const box = useRef(null);
    const plates = useRef([]);
    const [done, setDone] = useState(false);

    useEffect(() => {
        const el = box.current;
        if (!el) return undefined;
        let alive = true;
        const print = async () => {
            const img = await loadImage(portraitUrl(portrait));
            if (!alive || !el.clientWidth) return;
            const css = getComputedStyle(el);
            const inks = Object.fromEntries(['a', 'b', 'c'].map((k) => [k, css.getPropertyValue(`--${k}`).trim()]));
            const [width, height] = [el.clientWidth, el.clientHeight];
            const mode = theme === 'light' ? 'light' : 'dark';
            const made = halftone(img, { width, height, dpr: Math.min(2, window.devicePixelRatio || 1) * 1.25, frame: FRAMES[portrait] || FRAMES.sunset, plates: PLATES[mode](inks, width, height) });
            made.forEach((c) => c.setAttribute('aria-hidden', 'true'));
            el.replaceChildren(...made);
            plates.current = made;
            setDone(true);
        };
        print().catch(() => {});
        let width = el.clientWidth;
        const ro = new ResizeObserver(() => {
            if (Math.abs(el.clientWidth - width) < 3) return;
            width = el.clientWidth;
            print().catch(() => {});
        });
        ro.observe(el);
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [portrait, theme]);

    const slip = () => {
        if (reducedMotion() || !pointer.active) return;
        const r = box.current.getBoundingClientRect();
        const x = (pointer.x - r.left) / r.width - 0.5;
        const y = (pointer.y - r.top) / r.height - 0.5;
        plates.current.forEach((c, i) => {
            const k = [-9, 7, 0][i];
            c.style.transform = `translate(${(x * k).toFixed(1)}px, ${(y * k).toFixed(1)}px)`;
        });
    };
    const settle = () => plates.current.forEach((c) => (c.style.transform = ''));

    return (
        <div className={`photo ${done ? 'is-printed' : ''}`} data-stock="white" role="img" aria-label={alt} onPointerMove={slip} onPointerLeave={settle}>
            <div className="photo__print" ref={box} />
            <svg className="photo__clip" viewBox="0 0 44 116" aria-hidden="true">
                <path d="M13 30v58a11 11 0 0 0 22 0V22a16 16 0 0 0-32 0v72" />
            </svg>
        </div>
    );
};

export default Photo;
