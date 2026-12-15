import { useRef } from 'react';
import { FiArrowLeft, FiArrowUp } from 'react-icons/fi';
import Shell from '../Shell';
import { TLink } from '../Wipe';
import { Band } from '../ui';
import { scrollTo } from '../motion';
import { useReveals } from '../reveal';
import { useClock } from '../lib';

/*
 * The frame for every page that isn't home: the same top bar, menu and glass wipes, a
 * headline that comes into focus, a band of the spectrum for a label and a short footer.
 * A soft leak of coloured light sits at the top of the page, as if a prism were just out
 * of frame.
 */
export const PageHead = ({ band, label, title, children, aside }) => (
    <header className="pr-pagehead">
        <Band id={band} label={label} />
        <h1 className="pr-pagehead__title" data-rv="focus">
            {title}
        </h1>
        {children && (
            <div className="pr-pagehead__lede" data-rv="rise" style={{ '--d': 2 }}>
                {children}
            </div>
        )}
        {aside && (
            <div className="pr-pagehead__aside" data-rv="rise" style={{ '--d': 3 }}>
                {aside}
            </div>
        )}
    </header>
);

export const PageFoot = () => {
    const { time } = useClock();
    return (
        <footer className="pr-foot">
            <div className="pr-wrap pr-foot__in">
                <p>© {new Date().getFullYear()} Shubhanshu Pandey</p>
                <p className="pr-foot__colophon">
                    Surat, India · <time>{time}</time> IST
                </p>
                <button type="button" className="pr-foot__top" onClick={() => scrollTo(0)}>
                    Back to the top <FiArrowUp aria-hidden="true" />
                </button>
            </div>
        </footer>
    );
};

const Page = ({ back = { to: '/', label: 'Home' }, narrow = false, watch, children }) => {
    const root = useRef(null);
    useReveals(root, watch);
    return (
        <Shell>
            <main id="main" className="pr-pagemain" ref={root}>
                <span className="pr-pagemain__leak" aria-hidden="true" />
                <div className={`pr-wrap ${narrow ? 'pr-wrap--narrow' : ''}`}>
                    <TLink to={back.to} label={back.label} className="pr-back" data-rv="rise">
                        <FiArrowLeft aria-hidden="true" /> {back.label}
                    </TLink>
                    {children}
                </div>
            </main>
            <PageFoot />
        </Shell>
    );
};

export default Page;
