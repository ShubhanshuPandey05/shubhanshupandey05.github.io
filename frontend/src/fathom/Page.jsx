import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import Chrome from './Chrome';
import Water from './Water';
import { fmtDepth, zoneAt } from './lib';
import * as content from '../data/content';

/*
 * The frame for every page that isn't home. Each one lives at a single depth:
 * the résumé at the surface, notes down in the trenches, the 404 page at 404 m.
 */
const Page = ({ depth = 0, surface = false, narrow = false, back = { to: '/', label: 'Back to the surface' }, children }) => {
    const zone = zoneAt(depth);
    return (
        <div className={`fx fx-page ${surface ? 'fx-page--surface' : ''}`} style={{ '--page-depth': depth }}>
            <Chrome depth={depth} />
            {!surface && <Water />}
            <main id="main" className={`fx-page__main ${narrow ? 'is-narrow' : ''}`}>
                <div className="fx-page__top">
                    <Link to={back.to} className="fx-back">
                        <FiArrowLeft aria-hidden="true" /> {back.label}
                    </Link>
                    <span className="fx-page__depth fx-num" aria-hidden="true">
                        {fmtDepth(depth)} · {zone.name}
                    </span>
                </div>
                {children}
            </main>
            <footer className="fx-pagefoot">
                <div className="fx-wrap fx-pagefoot__row">
                    <p>© {new Date().getFullYear()} Shubhanshu Pandey</p>
                    <ul>
                        <li>
                            <Link to="/">Home</Link>
                        </li>
                        <li>
                            <Link to={{ pathname: '/', hash: '#work' }}>Work</Link>
                        </li>
                        <li>
                            <Link to="/blog">Notes</Link>
                        </li>
                        <li>
                            <Link to="/resume">Résumé</Link>
                        </li>
                        {content.socials.map((s) => (
                            <li key={s.platform}>
                                <a href={s.url} target="_blank" rel="noreferrer">
                                    {s.platform}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </footer>
        </div>
    );
};

export default Page;
