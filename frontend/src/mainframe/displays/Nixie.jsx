import { useEffect, useRef, useState } from 'react';
import { usePower } from '../Rack';
import { reducedMotion } from '../lib';

/*
 * Neon counting tubes. Each holds ten wire digits one behind the other; only one glows, and
 * the others stay visible as dark wires in front of it, which is most of the charm.
 */
const DIGITS = [
    'M20 4C8 4 6 18 6 35s2 31 14 31 14-14 14-31S32 4 20 4Z',
    'M14 13 21 4v62',
    'M7 18C7 9 13 4 20 4s13 5 13 14c0 15-25 28-26 48h27',
    'M8 4h25L18 28c10-1 16 7 16 18 0 12-6 20-15 20-7 0-12-4-13-12',
    'M26 66V4L5 48h30',
    'M32 4H11L9 31c3-3 7-4 11-4 9 0 14 8 14 19 0 12-6 20-15 20-7 0-12-4-13-11',
    'M29 4C17 14 6 30 6 47c0 12 5 19 14 19s14-7 14-18-5-17-14-17c-7 0-12 5-14 13',
    'M6 4h28L16 66',
    'M20 31c-8 0-12-6-12-13S13 4 20 4s12 5 12 14-4 13-12 13C11 31 6 38 6 48c0 11 5 18 14 18s14-7 14-18c0-10-5-17-14-17Z',
    'M11 66C23 56 34 40 34 23 34 11 29 4 20 4S6 11 6 22s5 17 14 17c7 0 12-5 14-13',
];

const Tube = ({ digit, dot, delay, on }) => {
    const [shown, setShown] = useState(null);

    // Lighting up runs through the digits, as these tubes did to keep every wire clean.
    useEffect(() => {
        if (!on) {
            setShown(null);
            return undefined;
        }
        if (reducedMotion()) {
            setShown(digit);
            return undefined;
        }
        let i = 0;
        let timer = 0;
        const total = 9 + Math.round(delay / 60);
        const next = () => {
            i += 1;
            setShown(i >= total ? digit : (digit + total - i) % 10);
            if (i < total) timer = setTimeout(next, 46 + i * 5);
        };
        timer = setTimeout(next, 260);
        return () => clearTimeout(timer);
    }, [on, digit, delay]);

    return (
        <span className={`mf-nixie__tube ${shown === null ? '' : 'is-lit'}`}>
            <svg viewBox="-6 -6 52 82">
                {DIGITS.map((d, i) => i !== shown && <path key={i} className="mf-nixie__wire" d={d} />)}
                {shown !== null && (
                    <g className="mf-nixie__glow">
                        <path d={DIGITS[shown]} />
                        <path d={DIGITS[shown]} />
                        <path d={DIGITS[shown]} />
                    </g>
                )}
                {dot && <circle className={`mf-nixie__dot ${shown === null ? '' : 'is-lit'}`} cx="41" cy="65" r="2.6" />}
            </svg>
        </span>
    );
};

// "1.5" is two tubes, the first with its decimal point lit. Single digits get a leading zero.
const tubes = (value) => {
    const text = String(value ?? '').replace(/[^\d.]/g, '');
    const list = [];
    [...text].forEach((c) => {
        if (c === '.') {
            if (list.length) list[list.length - 1].dot = true;
        } else list.push({ digit: Number(c), dot: false });
    });
    if (list.length === 1) list.unshift({ digit: 0, dot: false });
    return list.slice(-6);
};

const Nixie = ({ value, label }) => {
    const { on } = usePower();
    const ref = useRef(null);
    return (
        <div className="mf-nixie" ref={ref}>
            <dt className="mf-label">{label}</dt>
            <dd>
                <span className="mf-sr">{value}</span>
                <span className="mf-nixie__row" aria-hidden="true">
                    {tubes(value).map((t, i) => (
                        <Tube key={i} {...t} delay={i * 180} on={on} />
                    ))}
                </span>
            </dd>
        </div>
    );
};

export default Nixie;
