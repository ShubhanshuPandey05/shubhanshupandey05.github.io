import { useEffect, useRef, useState } from 'react';
import AutoIcon from '../AutoIcon';
import { Ashoka, Hut, Palm, Stone } from '../drawings';
import { clamp, reducedMotion } from '../lib';
import { gsap, scrollTo } from '../motion';
import { horn } from '../sound';

/*
 * The edge of the planet along the bottom of a page. The auto drives over it as you read,
 * so it doubles as a progress bar, and every heading of a note is a milestone on the way
 * that can be pressed. Pressing the auto sounds its horn.
 */

// How far to the left and right of the top the road can be seen, in degrees.
const reach = (el) => {
    const w = document.documentElement.clientWidth;
    return (Math.asin(clamp((w / 2 - (w < 700 ? 44 : 84)) / (el.offsetHeight / 2), 0, 1)) * 180) / Math.PI;
};

// Where something is on the page, also while the board it is on still swings.
const topOf = (el) => {
    let y = 0;
    for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
    return y;
};

const Rim = ({ marks = null, progress = true, children }) => {
    const ball = useRef(null);
    const ride = useRef(null);
    const [stones, setStones] = useState([]);

    useEffect(() => {
        const el = ride.current;
        if (!el || !progress) return undefined;
        const at = { v: null, want: 0, max: 14 };
        const still = reducedMotion();
        let rolling = false;
        const size = () => (at.max = reach(ball.current));
        const tick = () => {
            const long = document.documentElement.scrollHeight - window.innerHeight;
            at.want = long > 4 ? clamp(window.scrollY / long) : 0;
            const before = at.v;
            at.v = at.v == null || still ? at.want : at.v + (at.want - at.v) * 0.14;
            if (before != null && Math.abs(at.v - before) < 0.00002) {
                if (rolling) el.classList.remove('is-rolling');
                rolling = false;
                return;
            }
            if (!rolling) el.classList.add('is-rolling');
            rolling = true;
            if (before != null && Math.abs(at.v - before) > 0.0004) el.classList.toggle('is-back', at.v < before);
            el.style.transform = `rotate(${((at.v * 2 - 1) * at.max).toFixed(3)}deg)`;
        };
        size();
        gsap.ticker.add(tick);
        window.addEventListener('resize', size);
        return () => {
            gsap.ticker.remove(tick);
            window.removeEventListener('resize', size);
        };
    }, [progress]);

    // One stone per heading, as far along the road as the heading is down the page.
    useEffect(() => {
        const root = marks?.current;
        if (!root) return undefined;
        const measure = () => {
            const long = document.documentElement.scrollHeight - window.innerHeight;
            const max = reach(ball.current);
            const heads = [...root.querySelectorAll('h2, h3')].slice(0, 9);
            if (long < 200 || heads.length < 2) {
                setStones([]);
                return;
            }
            const list = heads.map((h) => {
                const top = topOf(h) - 110;
                return { top, label: h.textContent, angle: (clamp(top / long) * 2 - 1) * max };
            });
            // Short sections would stand on each other's toes: a stone's width between them.
            const gap = ((document.documentElement.clientWidth < 700 ? 31 : 42) / (ball.current.offsetHeight / 2)) * (180 / Math.PI);
            for (let i = 1; i < list.length; i++) list[i].angle = Math.max(list[i].angle, list[i - 1].angle + gap);
            for (let i = list.length - 1, end = max; i >= 0; i--, end -= gap) list[i].angle = Math.min(list[i].angle, end);
            setStones(list);
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(root);
        return () => ro.disconnect();
    }, [marks]);

    return (
        <div className="rk-rim">
            <div className="rk-rim__ball" ref={ball}>
                {[
                    [-13, Palm, 0.86],
                    [-11.7, Hut, 0.94],
                    [-10.5, Ashoka, 0.9],
                    [10.4, Palm, 1],
                    [11.8, Hut, 0.86],
                    [13.1, Ashoka, 1],
                ].map(([a, Toy, s], i) => (
                    <span key={i} className="rk-rim__at rk-rim__toy" style={{ '--a': `${a}deg`, '--s': s, '--i': i }} aria-hidden="true">
                        <Toy />
                    </span>
                ))}
                {stones.length > 0 && (
                    <ol className="rk-rim__stones" aria-label="In this note">
                        {stones.map((s, i) => (
                            <li key={`${i}-${s.label}`} className="rk-rim__at" style={{ '--a': `${s.angle}deg`, '--i': i }}>
                                <button type="button" onClick={() => scrollTo(s.top)} title={s.label} aria-label={s.label}>
                                    <Stone>{i + 1}</Stone>
                                </button>
                            </li>
                        ))}
                    </ol>
                )}
                {children}
                {progress && (
                    <span className="rk-rim__at rk-rim__ride" ref={ride}>
                        <button type="button" onClick={horn} aria-label="Sound the horn">
                            <AutoIcon />
                        </button>
                    </span>
                )}
            </div>
        </div>
    );
};

export default Rim;
