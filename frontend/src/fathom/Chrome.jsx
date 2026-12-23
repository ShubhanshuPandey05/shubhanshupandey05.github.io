import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiMoon, FiSun, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { role } from '../data/content';
import { depthStore, useDepth } from './depth';
import { fmtDepth, fmtLight, fmtPressure, fmtTemp, zoneAt } from './lib';
import { sound } from './sound';
import './fonts';
import './fathom.css';

// The sections of the home page, top to bottom. Ids are the anchors every design uses.
export const SECTIONS = [
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'experience', label: 'Experience' },
    { id: 'stack', label: 'Stack' },
    { id: 'contact', label: 'Contact' },
];

const useSelect = (select) => useSyncExternalStore(depthStore.subscribe, () => select(depthStore.get()), () => select(depthStore.get()));

/* ----------------------------------------------------------------------- */

export const ThemeToggle = ({ label = false, className = '' }) => {
    const { theme, toggleTheme } = useTheme();
    const day = theme === 'light';
    return (
        <button
            type="button"
            className={`fx-tool ${className}`}
            onClick={toggleTheme}
            aria-label={day ? 'Switch to night' : 'Switch to day'}
            title={day ? 'Polar night' : 'Daylight'}
        >
            {day ? <FiMoon aria-hidden="true" /> : <FiSun aria-hidden="true" />}
            {label && <span>{day ? 'Night' : 'Day'}</span>}
        </button>
    );
};

export const SoundToggle = ({ label = false, className = '' }) => {
    const on = useSyncExternalStore(sound.subscribe, sound.isOn, sound.isOn);
    if (!sound.supported()) return null;
    return (
        <button
            type="button"
            className={`fx-tool ${className}`}
            onClick={() => (on ? sound.stop() : sound.start())}
            aria-pressed={on}
            aria-label={on ? 'Turn the ocean sound off' : 'Turn the ocean sound on'}
            title={on ? 'Sound on' : 'Sound off'}
        >
            {on ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
            {label && <span>{on ? 'Sound on' : 'Sound off'}</span>}
        </button>
    );
};

const Mark = () => (
    <svg className="fx-mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <circle cx="20" cy="20" r="18.5" />
        <path d="M1.5 22.5h37" className="fx-mark__line" />
        <text x="20" y="20.6" textAnchor="middle">
            SP
        </text>
    </svg>
);

/* -----------------------------------------------------------------------
   Top bar. Over the sky it is ink on air; once the waterline has passed
   under it, it turns into frosted water.
   ----------------------------------------------------------------------- */

const TopBar = ({ home, depth: fixedDepth }) => {
    const { pathname, hash } = useLocation();
    const [open, setOpen] = useState(false);
    const under = useSelect((s) => s.waterline < 70);
    const depth = useSelect((s) => Math.round(s.depth));
    const shown = fixedDepth ?? depth;
    const zone = zoneAt(shown);
    const active = useSelect((s) => (home ? zoneSection(s.depth) : null));

    // Close the menu when the location changes (adjusted during render, not in an effect).
    const here = `${pathname}${hash}`;
    const [lastHere, setLastHere] = useState(here);
    if (here !== lastHere) {
        setLastHere(here);
        setOpen(false);
    }

    useEffect(() => {
        document.documentElement.classList.toggle('fx-menu-open', open);
        if (!open) return undefined;
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('keydown', onKey);
            document.documentElement.classList.remove('fx-menu-open');
        };
    }, [open]);

    const to = (id) => ({ pathname: '/', hash: `#${id}` });
    const notesActive = pathname.startsWith('/blog') || active === 'notes';

    return (
        <>
            <a href="#main" className="fx-skip">
                Skip to content
            </a>
            <header className={`fx-bar ${under ? 'is-under' : ''} ${open ? 'is-open' : ''}`}>
                <Link to="/" className="fx-bar__home" aria-label="Shubhanshu Pandey, home">
                    <Mark />
                    <span className="fx-bar__name">
                        Shubhanshu Pandey
                        <small>{role}</small>
                    </span>
                </Link>

                <nav className="fx-bar__nav" aria-label="Sections">
                    {SECTIONS.map((s) => (
                        <Link key={s.id} to={to(s.id)} aria-current={active === s.id ? 'true' : undefined}>
                            {s.label}
                        </Link>
                    ))}
                    <Link to="/blog" aria-current={notesActive ? 'true' : undefined}>
                        Notes
                    </Link>
                </nav>

                <span className="fx-bar__depth" aria-hidden="true">
                    <i className="fx-bar__dot" />
                    <span className="fx-num">{fmtDepth(shown)}</span>
                    <span className="fx-bar__zone">{zone.name}</span>
                </span>

                <div className="fx-bar__tools">
                    <SoundToggle />
                    <ThemeToggle />
                    <Link to="/resume" className="fx-bar__cv">
                        Résumé
                    </Link>
                </div>

                <button
                    type="button"
                    className="fx-bar__menu"
                    onClick={() => setOpen((v) => !v)}
                    aria-expanded={open}
                    aria-controls="fx-menu"
                >
                    <span className="fx-sr">{open ? 'Close menu' : 'Open menu'}</span>
                    <i aria-hidden="true" />
                    <i aria-hidden="true" />
                </button>
            </header>

            <div id="fx-menu" className={`fx-menu ${open ? 'is-open' : ''}`} inert={!open}>
                <p className="fx-menu__title">Dive plan</p>
                <nav aria-label="Menu">
                    <ol>
                        {SECTIONS.map((s, i) => (
                            <li key={s.id} style={{ '--i': i }}>
                                <Link to={to(s.id)} onClick={() => setOpen(false)}>
                                    <span className="fx-menu__depth">{PLAN[s.id]}</span>
                                    <span className="fx-menu__label">{s.label}</span>
                                </Link>
                            </li>
                        ))}
                        <li style={{ '--i': SECTIONS.length }}>
                            <Link to="/blog">
                                <span className="fx-menu__depth">log</span>
                                <span className="fx-menu__label">Notes</span>
                            </Link>
                        </li>
                        <li style={{ '--i': SECTIONS.length + 1 }}>
                            <Link to="/resume">
                                <span className="fx-menu__depth">pdf</span>
                                <span className="fx-menu__label">Résumé</span>
                            </Link>
                        </li>
                    </ol>
                </nav>
                <div className="fx-menu__tools">
                    <ThemeToggle label />
                    <SoundToggle label />
                </div>
            </div>
        </>
    );
};

// Where each section sits on the way down.
const PLAN = { about: 'Sunlight', work: 'Twilight', experience: 'Midnight', stack: 'Abyss', contact: 'Sea floor' };

// Which section a depth falls in, for the top bar's current-section mark.
const zoneSection = (depth) => {
    if (depth < 20) return null;
    const ids = ['about', 'work', 'experience', 'stack', 'notes', 'contact'];
    let current = null;
    ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5) current = id;
    });
    return current;
};

/* -----------------------------------------------------------------------
   Depth gauge: a fixed instrument on the right edge of wide screens. The
   scale marks where each section begins; the probe is the reader.
   ----------------------------------------------------------------------- */

const Gauge = ({ sections }) => {
    const { depth, progress, waterline } = useDepth();
    // The instrument wakes once the surface has scrolled up under the top bar.
    const dived = waterline < 150 || depth > 60;
    const [stops, setStops] = useState([]);
    const pingRef = useRef(null);
    const zone = zoneAt(depth);

    useLayoutEffect(() => {
        const measure = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            if (max <= 0) return;
            const next = sections
                .map((s) => {
                    const el = document.getElementById(s.id);
                    if (!el) return null;
                    const top = el.getBoundingClientRect().top + window.scrollY;
                    return { ...s, at: Math.max(0, Math.min(1, (top - window.innerHeight * 0.5) / max)) };
                })
                .filter(Boolean);
            setStops((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(document.body);
        return () => ro.disconnect();
    }, [sections]);

    // A sonar ping rings out from the probe.
    useEffect(() => {
        const onPing = () => {
            const el = pingRef.current;
            if (!el) return;
            el.classList.remove('is-pinging');
            void el.offsetWidth;
            el.classList.add('is-pinging');
        };
        window.addEventListener('fx:ping', onPing);
        return () => window.removeEventListener('fx:ping', onPing);
    }, []);

    const current = [...stops].reverse().find((s) => progress >= s.at - 0.002)?.id;

    return (
        <aside className={`fx-gauge ${dived ? 'is-under' : ''}`} aria-label="Depth gauge">
            <div className="fx-gauge__readout">
                <span className="fx-gauge__label">Depth</span>
                <span className="fx-gauge__depth fx-num">{fmtDepth(depth)}</span>
                <span className="fx-gauge__zone">{zone.name}</span>
            </div>
            <div className="fx-gauge__track">
                <ol>
                    {stops.map((s) => (
                        <li key={s.id} style={{ top: `${s.at * 100}%` }} className={current === s.id ? 'is-current' : ''}>
                            <a href={`#${s.id}`}>
                                <span className="fx-gauge__tick" aria-hidden="true" />
                                <span className="fx-gauge__name">{s.label}</span>
                                <span className="fx-gauge__at fx-num">{s.depthLabel}</span>
                            </a>
                        </li>
                    ))}
                </ol>
                <span className="fx-gauge__probe" style={{ top: `${progress * 100}%` }} aria-hidden="true">
                    <i ref={pingRef} />
                </span>
            </div>
            <dl className="fx-gauge__env">
                <div>
                    <dt>Pressure</dt>
                    <dd className="fx-num">{fmtPressure(depth)}</dd>
                </div>
                <div>
                    <dt>Water</dt>
                    <dd className="fx-num">{fmtTemp(depth)}</dd>
                </div>
                <div>
                    <dt>Sunlight</dt>
                    <dd className="fx-num">{fmtLight(depth)}</dd>
                </div>
            </dl>
        </aside>
    );
};

/* -----------------------------------------------------------------------
   Everything a Fathom page wears around its content.
   `home` adds the gauge; other pages sit at one fixed depth.
   ----------------------------------------------------------------------- */

const Chrome = ({ home = false, sections = [], depth = null }) => {
    useLayoutEffect(() => {
        const root = document.documentElement;
        root.classList.add('fx-on');
        return () => {
            root.classList.remove('fx-on');
            // Moving between Fathom pages remounts this; leaving the design
            // for good (the CMS, another design) turns the sea off.
            setTimeout(() => {
                if (!root.classList.contains('fx-on')) sound.stop();
            }, 400);
        };
    }, []);

    useLayoutEffect(() => {
        depthStore.pin(home ? null : depth ?? 0);
        return () => depthStore.pin(null);
    }, [home, depth]);

    // The browser's own chrome (mobile address bar) darkens as the page dives.
    const band = useSelect((s) => (s.waterline > 60 ? 0 : Math.min(4, Math.floor(Math.log10(Math.max(1, s.depth)) + (s.depth > 0 ? 1 : 0)))));
    const { theme } = useTheme();
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) return undefined;
        const previous = meta.getAttribute('content');
        const day = theme === 'light';
        const colors = day ? ['#dbe8ee', '#1d6886', '#0d3f5a', '#06233a', '#020c16'] : ['#0a1528', '#0f3a52', '#0a2c44', '#051a2c', '#020a12'];
        meta.setAttribute('content', home ? colors[band] : colors[3]);
        return () => meta.setAttribute('content', previous);
    }, [band, theme, home]);

    return (
        <>
            <TopBar home={home} depth={home ? null : depth} />
            {home && <Gauge sections={sections} />}
        </>
    );
};

export default Chrome;
