import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiArrowUp, FiMoon, FiSearch, FiSun } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import CommandMenu from './CommandMenu';
import { modKey, reducedMotion, typing, uiStore, useActiveSection, useUi } from './lib';
import './fonts';
import './mosaic.css';

// The home page's sections, in order. The ids are the anchors every design uses.
export const NAV = [
    { id: 'work', label: 'Work' },
    { id: 'experience', label: 'Experience' },
    { id: 'toolbox', label: 'Toolbox' },
    { id: 'notes', label: 'Notes' },
    { id: 'contact', label: 'Contact' },
];

export const ThemeToggle = ({ label = false, className = '' }) => {
    const { theme, toggleTheme } = useTheme();
    const light = theme === 'light';
    return (
        <button
            type="button"
            className={`mo-icon-btn ${className}`}
            onClick={toggleTheme}
            aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
            title={light ? 'Dark mode' : 'Light mode'}
        >
            {light ? <FiMoon aria-hidden="true" /> : <FiSun aria-hidden="true" />}
            {label && <span>{light ? 'Dark mode' : 'Light mode'}</span>}
        </button>
    );
};

/*
 * The links share one highlight that slides to whichever link is under the
 * pointer, and rests on the section being read (after Corentin Bernadou's nav).
 */
const Links = ({ items, current, linkTo }) => {
    const navRef = useRef(null);
    const indRef = useRef(null);
    const [hover, setHover] = useState(null);
    const target = hover ?? current;

    useLayoutEffect(() => {
        const nav = navRef.current;
        const ind = indRef.current;
        if (!nav || !ind) return undefined;
        const place = () => {
            const el = target ? nav.querySelector(`[data-id="${target}"]`) : null;
            if (!el) {
                ind.style.opacity = '0';
                return;
            }
            ind.style.opacity = '1';
            ind.style.setProperty('--x', `${el.offsetLeft}px`);
            ind.style.setProperty('--w', `${el.offsetWidth}px`);
        };
        place();
        // Widths change once the web fonts arrive.
        document.fonts?.ready.then(place);
        window.addEventListener('resize', place);
        return () => window.removeEventListener('resize', place);
    }, [target]);

    return (
        <nav className="mo-links" aria-label="Sections" ref={navRef} onPointerLeave={() => setHover(null)}>
            <span className="mo-links__ind" ref={indRef} aria-hidden="true" />
            {items.map((item) => (
                <Link
                    key={item.id}
                    to={linkTo(item)}
                    data-id={item.id}
                    aria-current={current === item.id ? 'true' : undefined}
                    onPointerEnter={() => setHover(item.id)}
                    onFocus={() => setHover(item.id)}
                    onBlur={() => setHover(null)}
                >
                    {item.label}
                </Link>
            ))}
        </nav>
    );
};

const Bar = ({ home, sections }) => {
    const { pathname, hash } = useLocation();
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const active = useActiveSection(home ? sections : []);
    const current = home ? active : pathname.startsWith('/blog') ? 'notes' : null;
    const mod = modKey();

    // Close the sheet whenever the location changes (adjusted while rendering, not in an effect).
    const here = `${pathname}${hash}`;
    const [lastHere, setLastHere] = useState(here);
    if (here !== lastHere) {
        setLastHere(here);
        setOpen(false);
    }

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!open) return undefined;
        const root = document.documentElement;
        root.classList.add('mo-lock-sheet');
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => {
            root.classList.remove('mo-lock-sheet');
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    // Notes is a section on home once something is published; otherwise it is its own page.
    const linkTo = (item) => {
        if (item.id === 'notes' && !(home && sections.includes('notes'))) return '/blog';
        return { pathname: '/', hash: `#${item.id}` };
    };

    return (
        <header className={`mo-bar ${open ? 'is-open' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
            <div className="mo-bar__pill">
                <Link to="/" className="mo-bar__home" aria-label="Shubhanshu Pandey, home">
                    <span className="mo-mark" aria-hidden="true">
                        SP
                    </span>
                    <span className="mo-bar__name" aria-hidden="true">
                        Shubhanshu
                    </span>
                </Link>

                <Links items={NAV} current={current} linkTo={linkTo} />

                <div className="mo-bar__tools">
                    <button
                        type="button"
                        className="mo-bar__k"
                        onClick={() => uiStore.set({ menu: true })}
                        aria-label="Search and jump (command menu)"
                        aria-keyshortcuts="Meta+K Control+K"
                    >
                        <FiSearch aria-hidden="true" />
                        <kbd aria-hidden="true">
                            {mod === '⌘' ? '⌘' : 'Ctrl'} K
                        </kbd>
                    </button>
                    <ThemeToggle className="mo-bar__theme" />
                    <Link to="/resume" className="mo-bar__cv">
                        Résumé
                    </Link>
                    <button
                        type="button"
                        className="mo-bar__menu"
                        onClick={() => setOpen((v) => !v)}
                        aria-expanded={open}
                        aria-controls="mo-sheet"
                    >
                        <span className="mo-bar__burger" aria-hidden="true">
                            <i />
                            <i />
                        </span>
                        <span>{open ? 'Close' : 'Menu'}</span>
                    </button>
                </div>
            </div>

            <div id="mo-sheet" className="mo-sheet" inert={!open}>
                <nav aria-label="Menu">
                    <ol>
                        {NAV.map((item, i) => (
                            <li key={item.id} style={{ '--i': i }}>
                                <Link to={linkTo(item)} onClick={() => setOpen(false)} aria-current={current === item.id ? 'true' : undefined}>
                                    <span className="mo-sheet__n">{String(i + 1).padStart(2, '0')}</span>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                        <li style={{ '--i': NAV.length }}>
                            <Link to="/resume" onClick={() => setOpen(false)}>
                                <span className="mo-sheet__n">PDF</span>
                                Résumé
                            </Link>
                        </li>
                    </ol>
                </nav>
                <div className="mo-sheet__tools">
                    <ThemeToggle label className="mo-icon-btn--wide" />
                    <button
                        type="button"
                        className="mo-icon-btn mo-icon-btn--wide"
                        onClick={() => {
                            setOpen(false);
                            uiStore.set({ menu: true });
                        }}
                    >
                        <FiSearch aria-hidden="true" />
                        <span>Search</span>
                    </button>
                </div>
            </div>
            <div className="mo-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
        </header>
    );
};

// Press G: the 12-column grid every page is built on (after Corentin Bernadou's guides).
const GridOverlay = () => (
    <div className="mo-guides" aria-hidden="true">
        <div className="mo-wrap mo-guides__cols">
            {Array.from({ length: 12 }, (_, i) => (
                <span key={i}>
                    <b>{i + 1}</b>
                </span>
            ))}
        </div>
        <p className="mo-guides__note">12 columns · 12 px gutter · G to hide</p>
    </div>
);

const Toast = () => {
    const { toast } = useUi();
    return (
        <div className={`mo-toast ${toast ? 'is-on' : ''}`} role="status" aria-live="polite">
            {toast?.msg}
        </div>
    );
};

export const Footer = () => {
    const mod = modKey();
    return (
        <footer className="mo-foot">
            <div className="mo-wrap mo-foot__row">
                <p>© {new Date().getFullYear()} Shubhanshu Pandey</p>
                <p className="mo-foot__keys">
                    <span>
                        <kbd>{mod}</kbd>
                        <kbd>K</kbd> jump anywhere
                    </span>
                    <span>
                        <kbd>G</kbd> layout grid
                    </span>
                </p>
                <button
                    type="button"
                    className="mo-link"
                    onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })}
                >
                    Back to top <FiArrowUp aria-hidden="true" />
                </button>
            </div>
        </footer>
    );
};

/*
 * Everything a Mosaic page wears around its content: the floating nav, the
 * command menu, the layout grid and the toast.
 */
const Chrome = ({ home = false, sections = [], projects = [], socials = [], email = '' }) => {
    const ui = useUi();
    const { theme } = useTheme();

    useLayoutEffect(() => {
        const root = document.documentElement;
        root.classList.add('mo-on');
        return () => {
            root.classList.remove('mo-on', 'mo-lock-case', 'mo-lock-menu', 'mo-lock-sheet');
            uiStore.set({ menu: false });
        };
    }, []);

    // The browser's own chrome (mobile address bar) matches the page.
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) return undefined;
        const previous = meta.getAttribute('content');
        meta.setAttribute('content', theme === 'light' ? '#ecece7' : '#0b0b0a');
        return () => meta.setAttribute('content', previous);
    }, [theme]);

    // ⌘K (or Ctrl K, or /) opens the command menu; G shows the grid.
    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                uiStore.set({ menu: !uiStore.get().menu });
                return;
            }
            if (e.metaKey || e.ctrlKey || e.altKey || typing(e) || uiStore.get().menu) return;
            if (document.documentElement.classList.contains('mo-lock-case')) return;
            if (e.key === '/') {
                e.preventDefault();
                uiStore.set({ menu: true });
            } else if (e.key === 'g' || e.key === 'G') {
                uiStore.set({ grid: !uiStore.get().grid });
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    return (
        <>
            <a href="#main" className="mo-skip">
                Skip to content
            </a>
            <Bar home={home} sections={sections} />
            {ui.grid && <GridOverlay />}
            <CommandMenu
                open={ui.menu}
                grid={ui.grid}
                onClose={() => uiStore.set({ menu: false })}
                projects={projects}
                socials={socials}
                email={email}
                home={home}
            />
            <Toast />
        </>
    );
};

export default Chrome;
