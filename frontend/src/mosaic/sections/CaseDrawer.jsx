import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiGithub, FiX } from 'react-icons/fi';
import { useLive } from '../../hooks/useLive';
import Poster from '../Poster';
import { iconFor } from '../icons';
import { PROJECT_HASH, host, projectKey, typing } from '../lib';

const STATUS = {
    live: 'Answering right now',
    checking: 'Checking if it’s up…',
    silent: 'Didn’t answer just now (free hosting can take a moment to wake)',
};

const LiveLink = ({ url }) => {
    const status = useLive(url);
    if (!url) return null;
    return (
        <a className="mo-btn mo-btn--ink" href={url} target="_blank" rel="noreferrer" title={STATUS[status]}>
            <i className={`mo-dot mo-dot--${status}`} aria-hidden="true" />
            Visit {host(url)} <FiArrowUpRight aria-hidden="true" />
            <span className="mo-sr">({STATUS[status]})</span>
        </a>
    );
};

/*
 * A project's case study, in a panel that slides over the page. Its address is
 * /#project/<name>, so it can be linked to, and Back closes it.
 */
const CaseDrawer = ({ projects }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const panelRef = useRef(null);
    const closeRef = useRef(null);
    const restoreRef = useRef(null);

    const key = location.hash.startsWith(PROJECT_HASH) ? decodeURIComponent(location.hash.slice(PROJECT_HASH.length)) : null;
    const index = key ? projects.findIndex((p) => projectKey(p) === key) : -1;
    const project = index >= 0 ? projects[index] : null;
    const open = !!project;

    // The last project stays on screen while the panel slides away.
    const [last, setLast] = useState({ project, index });
    if (project && (project !== last.project || index !== last.index)) setLast({ project, index });
    const shown = project || last.project;
    const at = project ? index : last.index;
    const total = projects.length;
    const nextProject = total ? projects[(at + 1) % total] : null;

    // Opened from this page: Back is the way out. Opened from a link: stay on home.
    const close = () => {
        if (location.state?.mo === 'case') navigate(-1);
        else navigate({ pathname: '/', hash: '' }, { replace: true, state: { mo: 'keep' } });
    };
    const goTo = (i) => {
        const p = projects[(i + total) % total];
        if (p) navigate({ pathname: '/', hash: `${PROJECT_HASH}${projectKey(p)}` }, { replace: true, state: location.state });
    };

    useEffect(() => {
        if (!open) return undefined;
        const root = document.documentElement;
        root.classList.add('mo-lock-case');
        restoreRef.current = document.activeElement;
        closeRef.current?.focus({ preventScroll: true });
        return () => {
            root.classList.remove('mo-lock-case');
            const back = restoreRef.current;
            restoreRef.current = null;
            if (back && document.contains(back)) back.focus?.({ preventScroll: true });
        };
    }, [open]);

    // A new case starts at its top.
    useEffect(() => {
        if (key) panelRef.current?.scrollTo(0, 0);
    }, [key]);

    const onKeyDown = (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            close();
        } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !typing(e) && !e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            goTo(at + (e.key === 'ArrowRight' ? 1 : -1));
        } else if (e.key === 'Tab') {
            // Keep the keyboard inside the panel while it is open.
            const focusable = [...panelRef.current.querySelectorAll('a[href], button:not([disabled])')];
            if (!focusable.length) return;
            const first = focusable[0];
            const lastEl = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                lastEl.focus();
            } else if (!e.shiftKey && document.activeElement === lastEl) {
                e.preventDefault();
                first.focus();
            }
        }
    };

    return (
        <div
            className="mo-case"
            data-open={open}
            inert={!open}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) close();
            }}
        >
            <div
                className="mo-case__panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="mo-case-title"
                ref={panelRef}
                onKeyDown={onKeyDown}
            >
                <div className="mo-case__bar">
                    <span className="mo-label">
                        Case {String(at + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                    </span>
                    <div className="mo-case__nav">
                        <button type="button" className="mo-icon-btn" onClick={() => goTo(at - 1)} aria-label="Previous project">
                            <FiArrowLeft aria-hidden="true" />
                        </button>
                        <button type="button" className="mo-icon-btn" onClick={() => goTo(at + 1)} aria-label="Next project">
                            <FiArrowRight aria-hidden="true" />
                        </button>
                        <button type="button" className="mo-case__close" onClick={close} ref={closeRef}>
                            <FiX aria-hidden="true" /> Close <kbd aria-hidden="true">Esc</kbd>
                        </button>
                    </div>
                </div>

                {shown && (
                    <article className="mo-case__body" key={projectKey(shown)}>
                        <Poster project={shown} index={at} wide className="mo-case__poster" />
                        <p className="mo-case__kicker">
                            {shown.kicker}
                            {shown.year && <span> · {shown.year}</span>}
                        </p>
                        <h2 id="mo-case-title" className="mo-case__title">
                            {shown.title}
                        </h2>
                        {shown.deck && <p className="mo-case__deck">{shown.deck}</p>}
                        {(shown.liveUrl || shown.githubUrl) && (
                            <div className="mo-case__links">
                                <LiveLink url={shown.liveUrl} />
                                {shown.githubUrl && (
                                    <a className="mo-btn mo-btn--line" href={shown.githubUrl} target="_blank" rel="noreferrer">
                                        <FiGithub aria-hidden="true" /> Source
                                    </a>
                                )}
                            </div>
                        )}
                        {shown.body?.length > 0 && (
                            <div className="mo-case__text">
                                {shown.body.map((para, i) => (
                                    <p key={i}>{para}</p>
                                ))}
                            </div>
                        )}
                        {shown.techStack?.length > 0 && (
                            <>
                                <h3 className="mo-case__sub">Built with</h3>
                                <ul className="mo-chips">
                                    {shown.techStack.map((t) => {
                                        const Icon = iconFor(t);
                                        return (
                                            <li key={t} className="mo-chip">
                                                <Icon aria-hidden="true" /> {t}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </>
                        )}
                        {nextProject && total > 1 && (
                            <button type="button" className="mo-case__next" onClick={() => goTo(at + 1)}>
                                <span className="mo-label">Next case</span>
                                <span className="mo-case__next-title">{nextProject.title}</span>
                                <FiArrowRight aria-hidden="true" />
                            </button>
                        )}
                    </article>
                )}
            </div>
        </div>
    );
};

export default CaseDrawer;
