/*
 * The auto as a flat drawing, for everywhere the planet isn't: the logo, the loader, the
 * notes, the lost page, and browsers without WebGL. Its wheels turn when it has `rk-rolls`.
 */
const Wheel = ({ x }) => (
    <g className="rk-auto__wheel" style={{ transformOrigin: `${x}px 74px` }}>
        <circle cx={x} cy="74" r="10.5" fill="#27121d" />
        <circle cx={x} cy="74" r="6" fill="#ffd02e" />
        <circle cx={x} cy="74" r="2.8" fill="#e2341d" />
        <circle cx={x} cy="69.6" r="0.9" fill="#8f1230" />
        <circle cx={x + 3.8} cy="76.2" r="0.9" fill="#8f1230" />
        <circle cx={x - 3.8} cy="76.2" r="0.9" fill="#8f1230" />
    </g>
);

const AutoIcon = ({ className = '', title }) => (
    <svg className={`rk-auto ${className}`} viewBox="0 -6 122 92" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
        <g className="rk-auto__body">
            {/* who is on board */}
            <path d="M52 34h11v26H52z" fill="#8f1230" />
            <rect x="60" y="37" width="15" height="23" rx="6" fill="#fff7ea" />
            <path d="M60 46h15v5H60z" fill="#1f4fd8" />
            <circle cx="68" cy="29" r="8" fill="#bd7d52" />
            <path d="M59.6 28c-1-8 4-11 9-11 6 0 8.6 4 7.4 7-4-1.5-8 .5-10.5 0-1 1-2 3-5.9 4Z" fill="#27121d" />
            <path d="M68.5 27.5h8v2.3a2.6 2.6 0 0 1-5 .6l-3-.6Z" fill="#12080e" />
            <path d="M73 43c5 1 9 .5 13-3" fill="none" stroke="#fff7ea" strokeWidth="4.4" strokeLinecap="round" />
            <circle cx="87" cy="39.5" r="2.6" fill="#bd7d52" />
            {/* the hood */}
            <path d="M8 48V27C8 14 16 8 29 8h45c9 0 13 5 16.5 14L95 35l-6 2.5L83.5 21C82 17.5 80 16 76 16H55c-3 0-4.5 1.5-4.5 4.5V48Z" fill="#ffb515" />
            <path d="M8 27C8 14 16 8 29 8h45c9 0 13 5 16.5 14" fill="none" stroke="#e2341d" strokeWidth="3" strokeLinecap="round" />
            <rect x="15" y="22" width="22" height="12" rx="4" fill="#1c2a78" />
            <path d="M84 20l7.5 18.5 4-3.5L88 17.5Z" fill="#bfe8f7" />
            {/* the green half */}
            <path d="M7 47h45v12h28l7-20c1.5-4 5-5.5 9-3.5 11 5.5 18 15 18.5 25 .3 5-2.5 8.5-7.5 8.5H17c-6.5 0-10-3.5-10-9.5Z" fill="#0f9150" />
            <path d="M7 47h45v4.5H7z" fill="#ffd02e" />
            <circle cx="16" cy="58.5" r="1.7" fill="#fff7ea" />
            <circle cx="24" cy="58.5" r="1.7" fill="#e2341d" />
            <circle cx="32" cy="58.5" r="1.7" fill="#fff7ea" />
            <circle cx="40" cy="58.5" r="1.7" fill="#e2341d" />
            <path d="M94 52c3-1.6 6-1 8 1" fill="none" stroke="#0a5a3c" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="112.5" cy="56" rx="3.6" ry="5.4" fill="#fff7ea" />
            <path d="M88 71a12.5 12.5 0 0 1 25 0Z" fill="#0a5a3c" />
            {/* what he does, on the roof */}
            <path d="M24 8V4M60 8V4" stroke="#27121d" strokeWidth="2.4" />
            <rect x="14" y="-4" width="56" height="10" rx="3" fill="#e2341d" />
            <path d="M20 1h12M36 1h28" stroke="#fff7ea" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <Wheel x={27} />
        <Wheel x={100} />
    </svg>
);

export default AutoIcon;
