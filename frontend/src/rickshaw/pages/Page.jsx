import { useEffect, useLayoutEffect, useRef } from 'react';
import { FiArrowLeft, FiArrowUp } from 'react-icons/fi';
import Shell from '../Shell';
import Rim from './Rim';
import { Block, Pop } from '../ui';
import { TLink } from '../Wipe';
import { reducedMotion, useClock } from '../lib';
import { scrollTo } from '../motion';
import { quietSky } from '../stage';

/*
 * The frame of every page that isn't home: the same painted sky with its turned sun, and
 * the edge of the planet along the bottom, where the auto keeps pace with the reading.
 */
export const usePaintedSky = (canvas, id) => {
    useLayoutEffect(() => quietSky(canvas.current, id), [canvas, id]);
};

// Boards swing down from their hooks as they come into view.
const useRise = (root, watch) => {
    useEffect(() => {
        const nodes = [...root.current.querySelectorAll('[data-rise]:not(.is-in)')];
        if (reducedMotion()) {
            nodes.forEach((n) => n.classList.add('is-in'));
            return undefined;
        }
        const io = new IntersectionObserver(
            (entries) =>
                entries.forEach((e) => {
                    if (!e.isIntersecting) return;
                    e.target.classList.add('is-in');
                    io.unobserve(e.target);
                }),
            { rootMargin: '0px 0px -9% 0px' }
        );
        nodes.forEach((n) => io.observe(n));
        return () => io.disconnect();
    }, [root, watch]);
};

export const PageHead = ({ title, children }) => (
    <header className="rk-head">
        <h1 className={`rk-title ${title.length > 34 ? 'rk-title--long' : ''}`} data-rise>
            <Pop>{title}</Pop>
        </h1>
        {children}
    </header>
);

const Page = ({ sky = 'notes', back = { to: '/', label: 'Home' }, watch, marks, className = '', children }) => {
    const canvas = useRef(null);
    const root = useRef(null);
    const time = useClock();
    usePaintedSky(canvas, sky);
    useRise(root, watch);
    return (
        <Shell sky={sky}>
            <canvas className="rk-sky" ref={canvas} aria-hidden="true" />
            <main id="main" className={`rk-sub ${className}`} ref={root}>
                <Block as={TLink} to={back.to} label={back.label} size="s" className="rk-back">
                    <FiArrowLeft aria-hidden="true" /> {back.label}
                </Block>
                {children}
            </main>
            <footer className="rk-foot">
                <p>
                    © {new Date().getFullYear()} Shubhanshu Pandey, in Surat, where it is <time>{time}</time>
                </p>
                <button type="button" onClick={() => scrollTo(0)}>
                    Back to the top <FiArrowUp aria-hidden="true" />
                </button>
            </footer>
            <Rim key={watch} marks={marks} />
        </Shell>
    );
};

export default Page;
