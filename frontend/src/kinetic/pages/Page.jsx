import { useRef } from 'react';
import { FiArrowLeft, FiArrowUp } from 'react-icons/fi';
import Shell from '../Shell';
import { TLink } from '../Cut';
import { scrollTo } from '../motion';
import { Roll, Split } from '../type';
import { useReveals } from '../reveal';
import { useClock } from '../lib';

/*
 * The frame for every page that isn't home: the same top bar, dock, menu and cuts, a
 * headline that sets itself letter by letter as the cut opens, and a short footer.
 */
export const PageHead = ({ label, title, children, aside }) => (
    <header className="kn-pagehead">
        <p className="kn-label kn-sec-label" data-rv="fade">
            {label}
        </p>
        <h1 className="kn-pagehead__title" data-rv="chars">
            <Split by="chars" text={title} />
        </h1>
        {children && (
            <div className="kn-pagehead__lede" data-rv="fade">
                {children}
            </div>
        )}
        {aside && (
            <div className="kn-pagehead__aside" data-rv="fade">
                {aside}
            </div>
        )}
    </header>
);

export const PageFoot = () => {
    const { time } = useClock();
    return (
        <footer className="kn-wrap kn-foot kn-foot--page">
            <p>© {new Date().getFullYear()} Shubhanshu Pandey</p>
            <p>
                Surat, India · <time>{time}</time> IST
            </p>
            <button type="button" className="kn-foot__top kn-roll-host" onClick={() => scrollTo(0)}>
                <Roll>Back to top</Roll> <FiArrowUp aria-hidden="true" />
            </button>
        </footer>
    );
};

const Page = ({ back = { to: '/', label: 'Home' }, narrow = false, watch, children }) => {
    const root = useRef(null);
    useReveals(root, watch);
    return (
        <Shell>
            <main id="main" className="kn-pagemain" ref={root} data-scene="base">
                <div className={`kn-wrap ${narrow ? 'kn-wrap--narrow' : ''}`}>
                    <TLink to={back.to} className="kn-back kn-roll-host" data-rv="fade">
                        <FiArrowLeft aria-hidden="true" /> <Roll>{back.label}</Roll>
                    </TLink>
                    {children}
                </div>
            </main>
            <PageFoot />
        </Shell>
    );
};

export default Page;
