/*
 * Flat drawings, in the manner of AutoIcon, for the pages that have no planet to show:
 * plain shapes in the same few colours of lacquer.
 */

// A small ribbed glass of tea, as every stall in Surat serves it.
export const Chai = ({ className = '' }) => (
    <svg className={`rk-chai ${className}`} viewBox="0 0 120 150" aria-hidden="true">
        <g className="rk-chai__steam" fill="none" strokeWidth="6" strokeLinecap="round">
            <path d="M42 44c-9-9 9-15 0-26" />
            <path d="M61 38c-9-9 9-16 0-29" />
            <path d="M80 44c-9-9 9-15 0-26" />
        </g>
        <ellipse cx="60" cy="141" rx="44" ry="7" fill="#8f1230" />
        <ellipse cx="60" cy="138" rx="44" ry="7" fill="#e2341d" />
        <path d="M24 54h72l-9 76c-.6 5-4 8-9 8H42c-5 0-8.4-3-9-8Z" fill="#fff7ea" />
        <path d="M27 72h66l-6.8 57c-.5 4-3 6.5-7 6.5H40.8c-4 0-6.5-2.5-7-6.5Z" fill="#c9702c" />
        <path d="M27 72h66l-1 8H28Z" fill="#e39a4f" />
        <path d="M43 60l5 72M60 60v72M77 60l-5 72" stroke="#fff7ea" strokeOpacity=".5" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M24 54h72" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
    </svg>
);

// The one animal nobody overtakes. Horns painted blue and orange, a bell, no hurry.
export const Cow = ({ className = '' }) => (
    <svg className={`rk-cow ${className}`} viewBox="0 0 230 170" aria-hidden="true">
        <g className="rk-cow__tail">
            <path d="M206 62c16 6 14 34 12 56" fill="none" stroke="#ead2ae" strokeWidth="7" strokeLinecap="round" />
            <path d="M218 112c6 8 5 18 0 25-6-7-7-17 0-25Z" fill="#27121d" />
        </g>
        <path d="M176 100h17v52c0 6-17 6-17 0Z" fill="#dcbf97" />
        <path d="M92 100h17v52c0 6-17 6-17 0Z" fill="#dcbf97" />
        <path d="M70 70c0-20 18-26 46-26h60c24 0 36 12 36 34 0 26-14 38-40 38h-58c-28 0-44-14-44-46Z" fill="#fff3dc" />
        <path d="M150 44h28c20 0 32 9 34 26-12 14-40 14-54 2-8-7-12-20-8-28Z" fill="#a8622f" />
        <path d="M98 92c10-9 28-7 34 3 3 7-3 17-12 20h-6c-14-2-24-12-16-23Z" fill="#a8622f" />
        <path d="M190 104h17v48c0 6-17 6-17 0Z" fill="#fff3dc" />
        <path d="M76 100h17v52c0 6-17 6-17 0Z" fill="#fff3dc" />
        <path d="M76 146h17v6c0 6-17 6-17 0ZM92 146h17v6c0 6-17 6-17 0ZM176 146h17v6c0 6-17 6-17 0ZM190 146h17v6c0 6-17 6-17 0Z" fill="#27121d" />
        <g className="rk-cow__head">
            <path d="M46 32C36 28 32 18 35 8c4 8 11 12 20 14Z" fill="#1f4fd8" />
            <path d="M74 30c10-4 14-14 11-24-4 8-11 12-20 14Z" fill="#ff7a1a" />
            <path d="M34 40c-10-6-20-4-24 3 7 6 17 7 26 5ZM84 38c10-6 20-4 24 3-7 6-17 7-26 5Z" fill="#e8c79c" />
            <path d="M36 34c0-10 10-15 23-15s23 5 23 15l-3 30c-1 14-9 22-20 22s-19-8-20-22Z" fill="#fff3dc" />
            <path d="M59 19c13 0 23 5 23 15l-2 20c-10-2-18-12-21-35Z" fill="#a8622f" />
            <path d="M38 66c0-8 9-13 21-13s21 5 21 13c0 12-9 21-21 21s-21-9-21-21Z" fill="#f7a08f" />
            <circle cx="51" cy="68" r="2.8" fill="#8f1230" />
            <circle cx="67" cy="68" r="2.8" fill="#8f1230" />
            <path d="M51 78c5 3 11 3 16 0" fill="none" stroke="#8f1230" strokeWidth="2.6" strokeLinecap="round" />
            <g className="rk-cow__eyes" fill="#27121d">
                <circle cx="46" cy="44" r="4" />
                <circle cx="72" cy="44" r="4" />
            </g>
        </g>
        <path d="M66 84c8 8 20 10 30 6" fill="none" stroke="#e2341d" strokeWidth="6" strokeLinecap="round" />
        <path d="M78 92h14l3 15H75Z" fill="#ffb515" />
        <circle cx="85" cy="109" r="4" fill="#b36a00" />
    </svg>
);

export const Palm = ({ className = '' }) => (
    <svg className={className} viewBox="0 0 90 120" aria-hidden="true">
        <path d="M40 120c0-30 2-54 10-78l7 2c-6 24-7 48-5 76Z" fill="#c98a4b" />
        <path d="M41 104l12-1M42 88l11-1M44 72l10 0M47 58l9 1" stroke="#8a5628" strokeWidth="3" />
        <path d="M53 42C40 22 20 20 4 34c16-3 32 0 49 8ZM53 42C50 20 34 8 16 8c14 8 26 18 37 34ZM53 42C54 20 66 6 84 8 70 14 60 26 53 42ZM53 42c12-14 28-14 35 0-12-4-22-3-35 0Z" fill="#0f9150" />
        <path d="M53 42c-12 0-24 8-26 26 10-8 18-16 26-26ZM53 42c12 2 22 10 22 26-10-6-18-14-22-26Z" fill="#0a5a3c" />
        <circle cx="50" cy="46" r="5" fill="#8a5628" />
        <circle cx="59" cy="47" r="5" fill="#a86a34" />
    </svg>
);

export const Ashoka = ({ className = '' }) => (
    <svg className={className} viewBox="0 0 44 120" aria-hidden="true">
        <path d="M19 96h7v24h-7z" fill="#8a5628" />
        <path d="M22 2l9 24H13ZM22 18l12 28H10ZM22 38l15 32H7ZM22 60l18 40H4Z" fill="#0f9150" />
        <path d="M22 2l9 24h-9ZM22 18l12 28H22ZM22 38l15 32H22ZM22 60l18 40H22Z" fill="#0b7a43" />
    </svg>
);

export const Hut = ({ className = '', wall = '#ff8db0', side = '#e2186c', awning = '#ffb515' }) => (
    <svg className={className} viewBox="0 0 110 100" aria-hidden="true">
        <path d="M10 18h90v82H10z" fill={wall} />
        <path d="M84 18h16v82H84z" fill={side} fillOpacity=".5" />
        <path d="M5 10h100v11H5z" fill="#fff7ea" />
        <path d="M22 100V66c0-14 24-14 24 0v34Z" fill="#1f4fd8" />
        <circle cx="41" cy="82" r="2.2" fill="#ffd02e" />
        <path d="M58 72V52c0-9 18-9 18 0v20Z" fill="#bfe8f7" stroke="#fff7ea" strokeWidth="4" />
        <path d="M54 38h28l5 11H49z" fill={awning} />
    </svg>
);

// A highway milestone with a number on it.
export const Stone = ({ children }) => (
    <svg viewBox="0 0 48 60" aria-hidden="true">
        <path d="M4 58V24a20 20 0 0 1 40 0v34Z" fill="#fff7ea" />
        <path d="M4 30v-6a20 20 0 0 1 40 0v6Z" fill="#ffb515" />
        <path d="M4 29h40v3H4z" fill="#27121d" />
        <path d="M0 54h48v6H0z" fill="#8c7a80" />
        <text x="24" y="49" textAnchor="middle" fontSize="18" fill="#cf2a14">
            {children}
        </text>
    </svg>
);
