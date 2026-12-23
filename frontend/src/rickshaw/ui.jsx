import { Fragment } from 'react';
import { sentences } from './lib';

/*
 * The small parts. Everything you can press is a block of lacquered wood: it has a side,
 * it catches the light along its top edge, and it goes down when you press it.
 */
export const Block = ({ as: Tag = 'button', tone = 'paper', size = '', className = '', children, ...rest }) => {
    const extra = Tag === 'button' && !rest.type ? { type: 'button' } : {};
    return (
        <Tag className={`rk-block rk-block--${tone} ${size ? `rk-block--${size}` : ''} ${className}`} {...extra} {...rest}>
            <span className="rk-block__face">{children}</span>
        </Tag>
    );
};

// A headline whose letters pop up out of the line like toys out of the planet. Screen
// readers get the plain text.
export const Pop = ({ children: text, from = 0 }) => {
    let i = from;
    const words = String(text).split(' ');
    return (
        <>
            <span className="rk-sr">{text}</span>
            <span className="rk-pop" aria-hidden="true">
                {words.map((word, w) => (
                    <Fragment key={w}>
                        {w > 0 && ' '}
                        <span className="rk-pop__word">
                            {[...word].map((ch, k) => (
                                <span key={k} className="rk-pop__ch" style={{ '--i': i++ }}>
                                    {ch}
                                </span>
                            ))}
                        </span>
                    </Fragment>
                ))}
            </span>
        </>
    );
};

// Text that can give way one sentence at a time where there is little room (see fitText).
export const Bits = ({ children: text }) =>
    sentences(text).map((s, i) => (
        <span key={i} data-bit>
            {i > 0 && ' '}
            {s}
        </span>
    ));

// A little enamel sign on two hooks that swings into place.
export const Tag = ({ children, tone = 'maroon', ...rest }) => (
    <p className={`rk-tag rk-tag--${tone}`} {...rest}>
        <span>{children}</span>
    </p>
);

const BEADS = ['red', 'marigold', 'green', 'blue', 'rani', 'teal', 'orange'];

// A row of beads on a wire: they slide in from the right and click against each other.
export const Beads = ({ items, max = 0, label, ...rest }) => {
    const list = max ? items.slice(0, max) : items;
    const more = items.length - list.length;
    return (
        <ul className="rk-beads" aria-label={label} {...rest}>
            {list.map((t, i) => (
                <li key={t} style={{ '--i': i }}>
                    <i className={`rk-bead rk-bead--${BEADS[i % BEADS.length]}`} aria-hidden="true" />
                    {t}
                </li>
            ))}
            {more > 0 && (
                <li style={{ '--i': list.length }}>
                    <i className="rk-bead" aria-hidden="true" />
                    {more} more
                </li>
            )}
        </ul>
    );
};

// One stop on the ride: its text waits in the sky while the auto is parked there.
export const Stop = ({ id, anchor, kind = '', as: Tag = 'section', children, ...rest }) => (
    <Tag className={`rk-stop ${kind ? `rk-stop--${kind}` : ''}`} id={anchor} data-stop={id} {...rest}>
        <div className="rk-stop__in">{children}</div>
    </Tag>
);

// Concentric turned rings, for wherever something round is needed.
export const Turned = ({ className = '', tones = ['#8f1230', '#e2341d', '#ffb515', '#fff7ea', '#0f9150', '#ffd02e', '#1f4fd8'] }) => (
    <svg className={`rk-turned ${className}`} viewBox="-50 -50 100 100" aria-hidden="true">
        {tones.map((c, i) => (
            <circle key={i} r={49 - (i * 47) / tones.length} fill={c} />
        ))}
    </svg>
);
