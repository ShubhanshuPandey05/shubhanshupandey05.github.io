import { createElement } from 'react';
import { iconFor } from '../../mosaic/icons';
import { PARTS } from '../kit/alphabet';

/*
 * The stamps, one for every skill. A stamp is two flat inks and one of the kit's shapes; the
 * group decides the inks and the name decides the shape, so a sheet never looks repeated.
 */
const { ring, circle, arc, arch, bowl, rect, R } = PARTS;
const SHAPES = [
    circle(0, 0, 1.5),
    ring(0, 0, R),
    arc(0, 0, 0, 180, 2.1),
    arc(0, 0, 90, 270, 2.1),
    arch(-R),
    bowl(-R),
    rect(-2.4, -0.55, 2.4, 0.55),
    arc(0, 0, 0, 90, 2.5),
    circle(-0.8, -0.8, 1.15) + circle(1, 1, 1.15),
    rect(-0.55, -3, 0.55, 3),
];
const TURNS = [0, 90, 180, 270, 45];

const hash = (s) => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

// How each group of skills is printed: the ground, the shape over it, and whether the mark is reversed out.
const INKS = {
    Backend: ['yellow', 'pink'],
    Frontend: ['pink', 'yellow'],
    Database: ['green', 'yellow'],
    DevOps: ['blue', 'pink', true],
    Other: ['white', 'blue'],
    Tools: ['white', 'green'],
};

export const Stamp = ({ name, group = 'Other', className = '' }) => {
    const h = hash(name);
    const [ground, shape, light] = INKS[group] || INKS.Other;
    // Long words are set narrower, and then smaller, until they fit.
    const long = Math.max(...String(name).split(/\s+/).map((word) => word.length));
    return (
        <span className={`pstamp pstamp--${ground} ${light ? 'pstamp--light' : ''} ${className}`} style={{ '--shape': `var(--ink-${shape})`, '--long': long }}>
            <span className="pstamp__print">
                <svg className="pstamp__shape" viewBox="-3.1 -3.9 6.2 7.8" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <path d={SHAPES[h % SHAPES.length]} transform={`translate(${((h >>> 5) % 5) * 0.4 - 0.8} ${((h >>> 8) % 5) * 0.5 - 1}) rotate(${TURNS[(h >>> 11) % TURNS.length]}) scale(1.24)`} />
                </svg>
                {createElement(iconFor(name), { className: 'pstamp__icon', 'aria-hidden': true })}
                <span className={`pstamp__name ${long > 9 ? 'pstamp__name--long' : ''}`}>{name}</span>
            </span>
        </span>
    );
};
