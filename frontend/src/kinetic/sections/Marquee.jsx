import { useEffect, useRef } from 'react';
import { gsap, velocity } from '../motion';
import { clamp, reducedMotion } from '../lib';

/*
 * A band of words that never stops: it drifts on its own, races when you scroll, turns
 * around when you scroll back up, and leans into the speed (the velocity marquee found
 * on Dennis Snellenberg's and many Awwwards portfolios).
 */
export const Star = ({ className = 'kn-star' }) => (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5" />
    </svg>
);

const Marquee = ({ items, speed = 46, className = '' }) => {
    const root = useRef(null);
    const track = useRef(null);

    useEffect(() => {
        const el = track.current;
        const host = root.current;
        if (!el || !host || reducedMotion()) return undefined;
        let x = 0;
        let dir = 1;
        let w = 0;
        let seen = true;
        const set = el.firstElementChild;
        const measure = () => {
            w = set.offsetWidth;
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(set);
        const io = new IntersectionObserver(([e]) => {
            seen = e.isIntersecting;
        });
        io.observe(host);
        const tick = (time, dt) => {
            if (!seen || !w) return;
            const v = velocity();
            if (v > 0.4) dir = 1;
            else if (v < -0.4) dir = -1;
            x -= (speed + Math.abs(v) * 22) * (Math.min(dt, 50) / 1000) * dir;
            x = ((x % w) - w) % w;
            el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) skewX(${clamp(-v * 0.3, -14, 14).toFixed(2)}deg)`;
        };
        gsap.ticker.add(tick);
        return () => {
            gsap.ticker.remove(tick);
            ro.disconnect();
            io.disconnect();
            el.style.transform = '';
        };
    }, [speed]);

    // Three runs of the words per copy keep even a short list wider than any screen.
    const run = [...items, ...items, ...items];
    return (
        <div className={`kn-marquee ${className}`} ref={root} aria-hidden="true">
            <div className="kn-marquee__track" ref={track}>
                {[0, 1].map((copy) => (
                    <div className="kn-marquee__set" key={copy}>
                        {run.map((t, i) => (
                            <span className="kn-marquee__item" key={i}>
                                {t}
                                <Star />
                            </span>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Marquee;
