import { useMemo } from 'react';
import { METRICS, PARTS, setLine } from './alphabet';

/*
 * A rubber stamp: a frame and one or two lines of the kit's letters, all in one colour. The
 * colour is two inks printed on top of each other, so it belongs with everything around it.
 */
const { rect, poly } = PARTS;
const PAD_X = 1.7;
const PAD_Y = 1.45;
const GAP = 1.5;

const frame = (w, h, t) => rect(0, 0, w, h) + poly([t, t], [t, h - t], [w - t, h - t], [w - t, t]);

// Every line is made as wide as the widest one, like type locked up in a frame.
const lockUp = (lines) => {
    const set = lines.map((text) => setLine(text));
    const width = Math.max(...set.map((l) => l.width));
    const rows = [];
    let y = PAD_Y;
    for (const line of set.reverse()) {
        const k = width / line.width;
        rows.push({ ...line, k, y });
        y += METRICS.ascender * k + GAP;
    }
    const h = y - GAP + PAD_Y;
    const w = width + PAD_X * 2;
    return { w, h, rows, frame: frame(w, h, 0.62) };
};

const Stamp = ({ lines, plates = '1+2', className = '', ...rest }) => {
    const key = lines.join('|');
    const s = useMemo(() => lockUp(key.split('|')), [key]);
    return (
        <svg className={`stamp ${className}`} viewBox={`0 ${-s.h} ${s.w} ${s.h}`} aria-hidden="true" focusable="false" {...rest}>
            <path d={s.frame} data-plate={plates} />
            {s.rows.map((row, i) =>
                row.parts.map((p, n) => <path key={`${i}-${n}`} d={p.d} data-plate={plates} transform={`translate(${PAD_X + p.x * row.k} ${-row.y}) scale(${row.k})`} />)
            )}
        </svg>
    );
};

export default Stamp;
