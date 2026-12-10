import { useId, useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { iceberg, ramp } from './ice';

// Day: sunlit snow above, clear turquoise ice below. Night: moonlight and deep teal.
const PALETTES = {
    day: {
        tip: ramp(['#7fa9be', '#b9d6e3', '#e4f1f6', '#ffffff']),
        mass: ramp(['#16607f', '#2a7c9c', '#4b9ebb', '#8ccbdd']),
    },
    night: {
        tip: ramp(['#4b6d83', '#86a9bd', '#c4dbe6', '#eef7fa']),
        mass: ramp(['#0b3448', '#145068', '#24708a', '#4e97ae']),
    },
};

/*
 * One iceberg, drawn in two parts so a layout can hang them on a waterline:
 * part="tip" is what floats above it, part="mass" what hangs below, and
 * part="whole" draws both. The drawing is decorative.
 */
const Iceberg = ({ seed, width = 600, tip = 120, depth = 700, span = 0.4, offset = 0, detail = 1, peaks = 2, part = 'whole', fade = 0.15, className = '' }) => {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const { theme } = useTheme();
    const colors = PALETTES[theme === 'light' ? 'day' : 'night'];
    const ice = useMemo(() => iceberg({ seed, width, tip, depth, span, offset, detail, peaks }), [seed, width, tip, depth, span, offset, detail, peaks]);

    const top = part === 'mass' ? 0 : -tip;
    const height = part === 'tip' ? tip : part === 'mass' ? depth : tip + depth;
    // A facet that crosses the waterline is drawn on both sides and clipped there.
    const above = ice.facets.filter((f) => f.top < 0);
    const below = ice.facets.filter((f) => f.bottom > 0);

    return (
        <svg
            className={`fx-ice ${className}`}
            viewBox={`0 ${top} ${width} ${height}`}
            preserveAspectRatio="xMidYMax meet"
            aria-hidden="true"
            focusable="false"
        >
            <defs>
                <clipPath id={`${uid}-shape`}>
                    <polygon points={ice.outline} />
                </clipPath>
                <clipPath id={`${uid}-air`}>
                    <rect x="0" y={-tip - 2} width={width} height={tip + 2} />
                </clipPath>
                <clipPath id={`${uid}-sea`}>
                    <rect x="0" y="0" width={width} height={depth + 2} />
                </clipPath>
                <linearGradient id={`${uid}-fade`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.96" />
                    <stop offset={fade} stopColor="#fff" stopOpacity="0.82" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <mask id={`${uid}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={depth}>
                    <rect x="0" y="0" width={width} height={depth} fill={`url(#${uid}-fade)`} />
                </mask>
            </defs>
            <g clipPath={`url(#${uid}-shape)`}>
                {part !== 'mass' && (
                    <g className="fx-ice__tip" clipPath={`url(#${uid}-air)`}>
                        {above.map((f, i) => {
                            const c = colors.tip(f.lit);
                            return <polygon key={i} points={f.points} fill={c} stroke={c} strokeWidth="0.7" strokeLinejoin="round" />;
                        })}
                        <polygon className="fx-ice__edge" points={ice.outline} fill="none" strokeWidth="2" />
                    </g>
                )}
                {part !== 'tip' && (
                    <g className="fx-ice__mass" clipPath={`url(#${uid}-sea)`} mask={`url(#${uid}-mask)`}>
                        {below.map((f, i) => {
                            const c = colors.mass(f.lit);
                            return <polygon key={i} points={f.points} fill={c} stroke={c} strokeWidth="0.7" strokeLinejoin="round" />;
                        })}
                    </g>
                )}
            </g>
        </svg>
    );
};

export default Iceberg;
