import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiGithub, FiX } from 'react-icons/fi';
import { Glass } from '../Shell';
import { gsap, lockScroll } from '../motion';
import { PROJECT_HASH, host, pad, reducedMotion, typing, wavelength } from '../lib';
import { gelOf, posterWords, withKeys } from './Work';

/*
 * A case study, on a sheet of frosted glass that rises over the page and settles with a
 * little give, like a pane set down on a cushion of air. The page behind goes out of focus.
 * The hash says which project is open (#project/geojobs), so a case study can be linked,
 * and the browser's back button closes it. Esc closes it; the arrow keys turn the page.
 */
const CaseSheet = ({ projects }) => {
    const { hash, state } = useLocation();
    const navigate = useNavigate();
    const list = useMemo(() => withKeys(projects), [projects]);
    const key = hash.startsWith(PROJECT_HASH) ? decodeURIComponent(hash.slice(PROJECT_HASH.length)) : null;
    const index = key ? list.findIndex((p) => p.k === key) : -1;
    const open = index >= 0;
    const [shownIndex, setShownIndex] = useState(index);
    const root = useRef(null);
    const sheet = useRef(null);
    const body = useRef(null);
    const lastFocus = useRef(null);
    const wasOpen = useRef(false);

    // Keep the last project on the sheet while it slides away.
    if (open && index !== shownIndex) setShownIndex(index);
    const p = list[open ? index : shownIndex];

    const go = (i) => {
        const next = list[(i + list.length) % list.length];
        navigate({ hash: `${PROJECT_HASH}${next.k}` }, { replace: true, state: { pr: 'keep' } });
    };
    const close = () => {
        if (state?.pr === 'keep' && window.history.length > 1 && window.history.state?.idx > 0) navigate(-1);
        else navigate({ hash: '' }, { replace: true, state: { pr: 'keep' } });
    };

    // Rise and settle; sink when closed.
    useLayoutEffect(() => {
        const el = root.current;
        const pane = sheet.current;
        if (!el || !pane) return undefined;
        const calm = reducedMotion();
        if (open && !wasOpen.current) {
            wasOpen.current = true;
            lastFocus.current = document.activeElement;
            lockScroll(true);
            el.classList.add('is-open');
            pane.scrollTop = 0;
            const kids = pane.querySelectorAll('[data-case-in]');
            if (calm) {
                gsap.set(pane, { yPercent: 0, opacity: 1 });
                gsap.set(kids, { opacity: 1, y: 0, filter: 'none' });
            } else {
                gsap.fromTo(pane, { yPercent: 104 }, { yPercent: 0, duration: 1.05, ease: 'pr-glass' });
                gsap.fromTo(
                    kids,
                    { opacity: 0, y: 30, filter: 'blur(10px)' },
                    { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'pr-out', stagger: 0.06, delay: 0.25 }
                );
            }
            requestAnimationFrame(() => pane.querySelector('.pr-case__close')?.focus({ preventScroll: true }));
        } else if (!open && wasOpen.current) {
            wasOpen.current = false;
            lockScroll(false);
            gsap.to(pane, {
                yPercent: 104,
                duration: calm ? 0 : 0.7,
                ease: 'power3.in',
                onComplete: () => el.classList.remove('is-open'),
            });
            if (lastFocus.current?.isConnected) lastFocus.current.focus({ preventScroll: true });
        }
        return undefined;
    }, [open]);

    useEffect(
        () => () => {
            if (wasOpen.current) lockScroll(false);
        },
        []
    );

    // Turning the page: the new project comes into focus.
    useEffect(() => {
        if (!open || reducedMotion() || !body.current) return;
        sheet.current.scrollTo({ top: 0 });
        gsap.fromTo(
            body.current.querySelectorAll('[data-case-in]'),
            { opacity: 0, filter: 'blur(8px)', x: 16 },
            { opacity: 1, filter: 'blur(0px)', x: 0, duration: 0.6, ease: 'pr-out', stagger: 0.04 }
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [index]);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (typing(e)) return;
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowRight') go(index + 1);
            if (e.key === 'ArrowLeft') go(index - 1);
            if (e.key === 'Tab') {
                const f = [...sheet.current.querySelectorAll('a, button')].filter((n) => !n.disabled);
                if (!f.length) return;
                if (e.shiftKey && document.activeElement === f[0]) {
                    e.preventDefault();
                    f[f.length - 1].focus();
                } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
                    e.preventDefault();
                    f[0].focus();
                }
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    const i = open ? index : Math.max(0, shownIndex);
    const prev = list[(i - 1 + list.length) % list.length];
    const next = list[(i + 1) % list.length];
    const nm = p ? gelOf(p, i) : 500;

    return (
        <div className="pr-case" ref={root} inert={!open} aria-hidden={!open}>
            <div className="pr-case__veil" onClick={close} />
            <article
                className="pr-case__sheet pr-rim"
                ref={sheet}
                role="dialog"
                aria-modal="true"
                aria-labelledby="pr-case-title"
                style={{ '--c': wavelength(nm) }}
            >
                {p && (
                    <div className="pr-case__in" ref={body}>
                        <header className="pr-case__bar">
                            <span className="pr-label">
                                Case study {pad(i + 1)} / {pad(list.length)} · {nm} nm
                            </span>
                            <button type="button" className="pr-case__close" onClick={close} aria-label="Close the case study">
                                <FiX aria-hidden="true" />
                                <span>Esc</span>
                            </button>
                        </header>
                        <div className="pr-case__hero">
                            <p className="pr-case__kicker" data-case-in>
                                <i aria-hidden="true" />
                                {p.kicker}
                                {p.year && <span>{p.year}</span>}
                            </p>
                            <h2 id="pr-case-title" className="pr-case__title" data-case-in>
                                {p.title}
                            </h2>
                            {p.deck && (
                                <p className="pr-case__deck" data-case-in>
                                    {p.deck}
                                </p>
                            )}
                        </div>
                        <div className="pr-case__plate" data-case-in aria-hidden="true">
                            {posterWords(p).map((w) => (
                                <span key={w}>{w}</span>
                            ))}
                        </div>
                        <div className="pr-case__grid">
                            <div className="pr-case__body">
                                {(p.body?.length ? p.body : [p.deck]).filter(Boolean).map((para, k) => (
                                    <p key={k} data-case-in>
                                        {para}
                                    </p>
                                ))}
                            </div>
                            <aside className="pr-case__spec" data-case-in>
                                <dl>
                                    {p.year && (
                                        <div>
                                            <dt>Year</dt>
                                            <dd>{p.year}</dd>
                                        </div>
                                    )}
                                    {p.category && (
                                        <div>
                                            <dt>Kind</dt>
                                            <dd>{p.category}</dd>
                                        </div>
                                    )}
                                    {p.techStack?.length > 0 && (
                                        <div>
                                            <dt>Built with</dt>
                                            <dd>
                                                <ul className="pr-case__chips">
                                                    {p.techStack.map((t) => (
                                                        <li key={t}>{t}</li>
                                                    ))}
                                                </ul>
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                                <div className="pr-case__links">
                                    {p.liveUrl && (
                                        <Glass as="a" tone="ink" href={p.liveUrl} target="_blank" rel="noreferrer">
                                            Visit {host(p.liveUrl)} <FiArrowUpRight aria-hidden="true" />
                                        </Glass>
                                    )}
                                    {p.githubUrl && (
                                        <Glass as="a" href={p.githubUrl} target="_blank" rel="noreferrer">
                                            <FiGithub aria-hidden="true" /> Source
                                        </Glass>
                                    )}
                                    {!p.liveUrl && !p.githubUrl && <p className="pr-case__private">Private client work: no public link.</p>}
                                </div>
                            </aside>
                        </div>
                        {list.length > 1 && (
                            <nav className="pr-case__nav" aria-label="More case studies">
                                <button type="button" onClick={() => go(i - 1)}>
                                    <span className="pr-label">
                                        <FiArrowLeft aria-hidden="true" /> Previous
                                    </span>
                                    <strong>{prev.title}</strong>
                                </button>
                                <button type="button" onClick={() => go(i + 1)}>
                                    <span className="pr-label">
                                        Next <FiArrowRight aria-hidden="true" />
                                    </span>
                                    <strong>{next.title}</strong>
                                </button>
                            </nav>
                        )}
                    </div>
                )}
            </article>
        </div>
    );
};

export default CaseSheet;
