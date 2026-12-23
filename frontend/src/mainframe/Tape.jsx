/*
 * A tape cartridge: a coloured shell, a paper-white label and a window onto two reels.
 * `side` turns it over; the reels turn while it plays, and --wound (0 to 1) moves the tape
 * from one to the other.
 */
export const TAPE_COLORS = ['yellow', 'red', 'green', 'blue', 'orange', 'cream'];

const Reel = ({ className }) => (
    <span className={`mf-reel ${className}`}>
        <svg viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="11.5" />
            <path d="M20 5.5v7M20 27.5v7M32.6 12.8l-6.1 3.5M13.5 23.7l-6.1 3.5M7.4 12.8l6.1 3.5M26.5 23.7l6.1 3.5" />
        </svg>
    </span>
);

const Face = ({ side, number, lines }) => (
    <span className={`mf-tape__face mf-tape__face--${side}`}>
        <span className="mf-tape__label">
            <span className="mf-tape__no">
                {number}
                <i>{side.toUpperCase()}</i>
            </span>
            <b>
                {lines.map((l) => (
                    <span key={l}>{l}</span>
                ))}
            </b>
        </span>
        <span className="mf-tape__window">
            <Reel className="mf-reel--l" />
            <Reel className="mf-reel--r" />
        </span>
    </span>
);

const Tape = ({ project, index, side = 'a', className = '' }) => {
    const words = project.stage?.length ? project.stage : project.title.toUpperCase().split(/\s+/);
    const lines = words.length > 2 ? [words[0], words.slice(1).find((w) => w.length > 2) || words[1]] : words;
    const number = String(index + 1).padStart(2, '0');
    // A long word is set smaller rather than cut off.
    const fit = Math.min(1, 10 / Math.max(...lines.map((l) => l.length)));
    return (
        <span className={`mf-tape mf-tape--${TAPE_COLORS[index % TAPE_COLORS.length]} ${side === 'b' ? 'is-b' : ''} ${className}`} style={{ '--fit': fit }} aria-hidden="true">
            <span className="mf-tape__shell">
                <Face side="a" number={number} lines={lines} />
                <Face side="b" number={number} lines={lines} />
            </span>
        </span>
    );
};

export default Tape;
