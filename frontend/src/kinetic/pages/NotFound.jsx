import { useRef } from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import Shell from '../Shell';
import { PageFoot } from './Page';
import { TLink } from '../Cut';
import { Roll } from '../type';
import { useReveals } from '../reveal';
import { useSwell } from '../swell';
import { useTitle } from '../lib';

const WAYS = [
    { to: '/', label: 'Home', note: 'Start over from the top' },
    { to: { pathname: '/', hash: '#work' }, label: 'Work', note: 'The projects, on the reel' },
    { to: '/blog', label: 'Notes', note: 'Write-ups from the work' },
    { to: '/resume', label: 'Résumé', note: 'Everything on one page' },
];

// A 404 whose digits swell under the pointer, and big rolling ways out.
const NotFound = () => {
    const root = useRef(null);
    const digits = useRef(null);
    useTitle('Not found');
    useReveals(root);
    useSwell(digits, { cells: '.kn-lost__d', rest: 900, near: 200, radius: 380 });
    return (
        <Shell>
            <main id="main" className="kn-pagemain kn-lost" ref={root} data-scene="base">
                <div className="kn-wrap">
                    <p className="kn-label kn-sec-label" data-rv="fade">
                        Error · HTTP 404
                    </p>
                    <p className="kn-lost__code" ref={digits} aria-hidden="true" data-rv="kids">
                        {[...'404'].map((d, i) => (
                            <span className="kn-lost__d" key={i}>
                                <span>{d}</span>
                            </span>
                        ))}
                    </p>
                    <h1 className="kn-lost__title" data-rv="fade">
                        This page took a wrong turn somewhere.
                    </h1>
                    <ul className="kn-lost__ways" data-rv="kids">
                        {WAYS.map((w) => (
                            <li key={w.label}>
                                <TLink to={w.to} label={w.label} className="kn-lost__way kn-roll-host">
                                    <Roll>{w.label}</Roll>
                                    <span className="kn-lost__note">{w.note}</span>
                                    <FiArrowUpRight aria-hidden="true" />
                                </TLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </main>
            <PageFoot />
        </Shell>
    );
};

export default NotFound;
