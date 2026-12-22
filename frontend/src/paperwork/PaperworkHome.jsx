import { useMemo, useRef } from 'react';
import './css/form.css';
import Shell from './Shell';
import Hero from './sections/Hero';
import About from './sections/About';
import Project from './sections/Project';
import { withPapers } from './sections/papers';
import { useEntrances, usePadEdges } from './motion';
import { useHashScroll } from './hash';
import { useTitle } from './lib';
import { useHomeData } from '../data/useHomeData';
import { education } from '../data/content';

/*
 * Paperwork: the portfolio as a pad of forms. README.md says what is where and why.
 */
const PaperworkHome = () => {
    const data = useHomeData();
    const root = useRef(null);
    const projects = useMemo(() => withPapers(data.projects), [data.projects]);
    const total = 3 + projects.length;
    useTitle();
    useHashScroll();
    useEntrances(root, data);
    usePadEdges(root, data);

    return (
        <Shell home>
            <main id="main" ref={root}>
                <Hero profile={data.profile} />
                <About order={1} sheet={[2, total]} profile={data.profile} preface={data.preface} experience={data.experience} education={education} />
                {projects.map((p, i) => (
                    <Project key={p.id} project={p} n={i + 1} order={3 + i} sheet={[4 + i, total]} />
                ))}
            </main>
        </Shell>
    );
};

export default PaperworkHome;
