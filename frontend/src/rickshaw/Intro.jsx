import { useEffect, useRef, useState } from 'react';
import AutoIcon from './AutoIcon';
import { gsap } from './motion';
import { stage } from './stage';
import { finishIntro, rememberIntro, store, useStore } from './store';

/*
 * The opening. While the planet is being turned (there is nothing to download, it is made
 * here, so the figure is real progress), the auto drives round the rim of its rings. Then
 * the rings grow into the planet itself, toys pop up all over it, the camera comes down to
 * the road, and the name lands one letter at a time.
 *
 * Plays once a session, on the home page. Any key, click or scroll skips ahead.
 */
const LINES = [
    [0, 'Turning the planet'],
    [0.2, 'Painting the lanes'],
    [0.42, 'Planting palm trees'],
    [0.66, 'Filling the tank'],
    [0.86, 'Checking the mirrors'],
];
const TONES = ['#e2341d', '#fff3d6', '#ffb515', '#0f9150', '#fff3d6', '#1f4fd8', '#ffd02e', '#e2186c'];

const Intro = () => {
    const root = useRef(null);
    const shown = useRef({ v: 0 });
    const [percent, setPercent] = useState(0);
    const built = useStore((s) => s.built);
    const world = useStore((s) => s.world);
    const playing = useRef(false);

    // The number and the auto follow the real progress, a little smoothed.
    useEffect(() => {
        const t = gsap.to(shown.current, {
            v: world === 'ready' ? 1 : built,
            duration: world === 'ready' ? 0.35 : 0.7,
            ease: 'power2.out',
            onUpdate: () => {
                const { v } = shown.current;
                root.current?.style.setProperty('--built', v.toFixed(4));
                setPercent(Math.round(v * 100));
            },
        });
        return () => t.kill();
    }, [built, world]);

    useEffect(() => {
        if (world === 'flat') {
            finishIntro();
            return undefined;
        }
        if (world !== 'ready') return undefined;
        const timer = setTimeout(() => {
            if (playing.current || !root.current) return;
            playing.current = true;
            rememberIntro();
            const globe = stage.open(finishIntro);
            if (globe) {
                // The rings grow until they cover the planet exactly, and then run into its pole.
                const disc = root.current.querySelector('.rk-intro__disc');
                const r = disc.getBoundingClientRect();
                const size = globe.r / (r.width * 0.46);
                const set = (name, value) => disc.style.setProperty(name, value);
                set('--to-x', `${(globe.x - r.left - r.width / 2).toFixed(1)}px`);
                set('--to-y', `${(globe.y - r.top - r.height / 2).toFixed(1)}px`);
                set('--to', size.toFixed(4));
                set('--lean', `${globe.lean.toFixed(4)}rad`);
                set('--pole', `${(((globe.pole - globe.y) / globe.r) * 92).toFixed(1)}px`);
            }
            root.current.classList.add('is-open');
        }, 420);
        return () => clearTimeout(timer);
    }, [world]);

    useEffect(() => {
        // Whatever happens, nobody waits at a loader for long.
        const timer = setTimeout(() => {
            if (!stage.opening && store.get().world !== 'ready') finishIntro();
        }, 14000);
        const skip = (e) => {
            if (e.key === 'Tab') return;
            if (stage.opening) stage.skipOpening();
            else if (e.type === 'keydown' && e.key === 'Escape') finishIntro();
        };
        window.addEventListener('keydown', skip);
        window.addEventListener('wheel', skip, { passive: true });
        window.addEventListener('touchmove', skip, { passive: true });
        window.addEventListener('pointerdown', skip);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', skip);
            window.removeEventListener('wheel', skip);
            window.removeEventListener('touchmove', skip);
            window.removeEventListener('pointerdown', skip);
        };
    }, []);

    const line = [...LINES].reverse().find(([from]) => percent / 100 >= from)[1];
    return (
        <div className="rk-intro" ref={root} role="status" aria-label="Loading">
            <div className="rk-intro__disc">
                <svg viewBox="-100 -100 200 200" aria-hidden="true">
                    {TONES.map((c, i) => (
                        <circle key={i} className="rk-intro__ring" r={92 - i * 11.5} fill={c} style={{ '--i': i }} />
                    ))}
                    {TONES.map((_, i) => (
                        <path key={i} className="rk-intro__mark" d={`M0 ${-(92 - i * 11.5)}v5`} style={{ '--i': i }} />
                    ))}
                </svg>
                <span className="rk-intro__ride">
                    <AutoIcon className="rk-rolls" />
                </span>
            </div>
            <p className="rk-intro__text">
                <b>{percent}</b>
                <span>{line}</span>
            </p>
        </div>
    );
};

export default Intro;
