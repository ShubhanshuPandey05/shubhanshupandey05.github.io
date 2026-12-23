import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiGithub } from 'react-icons/fi';
import Sheet from './Sheet';
import { Beads, Block, Tag } from '../ui';
import { PROJECT_HASH, host, typing } from '../lib';
import { stage } from '../stage';

/*
 * A case study. The hash says which one (#project/geojobs), so it can be linked, and the
 * browser's back button closes it. The arrow keys go to the next building; the camera, and
 * the ride behind it, follow.
 */
const CaseSheet = ({ projects }) => {
    const { hash, state } = useLocation();
    const navigate = useNavigate();
    const key = hash.startsWith(PROJECT_HASH) ? decodeURIComponent(hash.slice(PROJECT_HASH.length)) : null;
    const index = useMemo(() => (key ? projects.findIndex((p) => p.k === key) : -1), [projects, key]);
    const open = index >= 0;
    const [shown, setShown] = useState(index);
    const body = useRef(null);
    if (open && index !== shown) setShown(index); // keep the last one while the slats turn back
    const i = Math.max(0, shown);
    const p = projects[i];

    const go = (n) => {
        const next = projects[(n + projects.length) % projects.length];
        navigate({ hash: `${PROJECT_HASH}${next.k}` }, { replace: true, state: { rk: 'keep' } });
        stage.goTo(`project:${next.k}`, { immediate: true });
    };
    const close = () => {
        if (state?.rk === 'keep' && window.history.state?.idx > 0) navigate(-1);
        else navigate({ hash: '' }, { replace: true, state: { rk: 'keep' } });
    };

    useEffect(() => {
        if (open) body.current?.parentElement?.scrollTo({ top: 0 });
    }, [open, index]);

    if (!p) return null;
    const next = projects[(i + 1) % projects.length];
    return (
        <Sheet
            open={open}
            focus={open ? `project:${p.k}` : null}
            labelledby="rk-case-title"
            onClose={close}
            onKey={(e) => {
                if (typing(e)) return;
                if (e.key === 'ArrowRight') go(i + 1);
                if (e.key === 'ArrowLeft') go(i - 1);
            }}
        >
            <div className="rk-case" ref={body} key={p.k}>
                <Tag>{[p.kicker, p.year].filter(Boolean).join(', ')}</Tag>
                <h2 id="rk-case-title" className={`rk-title ${p.title.length > 20 ? 'rk-title--long' : ''}`}>
                    {p.title}
                </h2>
                {p.deck && <p className="rk-case__deck">{p.deck}</p>}
                <div className="rk-row">
                    {p.liveUrl && (
                        <Block as="a" tone="red" href={p.liveUrl} target="_blank" rel="noreferrer">
                            {host(p.liveUrl).length > 26 ? 'Visit it live' : host(p.liveUrl)} <FiArrowUpRight aria-hidden="true" />
                        </Block>
                    )}
                    {p.githubUrl && (
                        <Block as="a" tone="paper" href={p.githubUrl} target="_blank" rel="noreferrer">
                            <FiGithub aria-hidden="true" /> Source
                        </Block>
                    )}
                    {!p.liveUrl && !p.githubUrl && <p className="rk-case__private">Private client work, so there is no public link.</p>}
                </div>
                <div className="rk-text">
                    {(p.body?.length ? p.body : []).map((para, n) => (
                        <p key={n}>{para}</p>
                    ))}
                </div>
                {p.techStack?.length > 0 && (
                    <div className="rk-case__made">
                        <h3>Built with</h3>
                        <Beads items={p.techStack} />
                    </div>
                )}
                {projects.length > 1 && (
                    <nav className="rk-case__nav" aria-label="More projects">
                        <Block tone="paper" onClick={() => go(i - 1)} aria-label="Previous project">
                            <FiArrowLeft aria-hidden="true" />
                        </Block>
                        <Block tone="yellow" onClick={() => go(i + 1)}>
                            Next: {next.title} <FiArrowRight aria-hidden="true" />
                        </Block>
                    </nav>
                )}
            </div>
        </Sheet>
    );
};

export default CaseSheet;
