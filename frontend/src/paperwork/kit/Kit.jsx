import { useMemo } from 'react';
import { METRICS, setLine } from './alphabet';

/*
 * A line set in the kit's letters. Two plates, printed one over the other in see-through
 * ink. Screen readers get the word itself. The parts carry their letter number, so they can
 * slide into register one after another (data-in="print" on this or any parent).
 */
const Kit = ({ children, as = 'span', className = '', gap, sr = true, tight = false, align = 'left', ...rest }) => {
    const Tag = as;
    const text = String(children);
    const line = useMemo(() => setLine(text, gap === undefined ? {} : { gap }), [text, gap]);
    const has = (chars) => [...text.toLowerCase()].some((c) => chars.includes(c));
    // `tight` trims the box to the letters that are there; otherwise every line is as tall as the next.
    const top = tight && !has('bdfhijklté0123456789!?') ? METRICS.x : METRICS.ascender;
    const bottom = tight && !has('gjpqy') ? 0 : METRICS.descender;
    const box = `0 ${-top} ${line.width.toFixed(3)} ${(top - bottom).toFixed(3)}`;
    const fit = { left: 'xMinYMid', center: 'xMidYMid', right: 'xMaxYMid', bottom: 'xMinYMax' }[align];
    return (
        <Tag className={`kit ${className}`} style={{ '--kit-ratio': (line.width / (top - bottom)).toFixed(4), '--kit-w': line.width.toFixed(3), ...rest.style }} data-in={rest['data-in']} id={rest.id}>
            {sr && <span className="pw-sr">{text}</span>}
            <span className="kit__plates" aria-hidden="true">
                {[1, 0].map((plate) => (
                    <svg key={plate} className={`kit__plate kit__plate--${plate}`} viewBox={box} preserveAspectRatio={`${fit} meet`} focusable="false">
                        {line.parts.map((p, i) =>
                            p.plate === plate ? (
                                <g key={i} transform={`translate(${p.x} 0)`}>
                                    <path d={p.d} data-plate={plate} style={{ '--n': p.letter, '--k': (p.letter * 7 + i * 3) % 5 }} />
                                </g>
                            ) : null
                        )}
                    </svg>
                ))}
            </span>
        </Tag>
    );
};

export default Kit;
