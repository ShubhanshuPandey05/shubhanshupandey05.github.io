import { useMemo, useRef } from 'react';
import './css/form.css';
import Shell from './Shell';
import Hero from './sections/Hero';
import About from './sections/About';
import Work from './sections/Work';
import Project from './sections/Project';
import Experience from './sections/Experience';
import Stack from './sections/Stack';
import Notes from './sections/Notes';
import Contact from './sections/Contact';
import Backing from './sections/Backing';
import { withPapers } from './sections/papers';
import { useEntrances, usePadEdges } from './motion';
import { HashScroll } from './hash';
import { useTitle } from './lib';
import { useHomeData } from '../data/useHomeData';
import { education, skillGroups } from '../data/content';

/*
 * Paperwork: the portfolio as a pad of forms. README.md says what is where and why.
 */
const PaperworkHome = () => {
    const data = useHomeData();
    const root = useRef(null);
    useTitle();
    useEntrances(root, data);
    usePadEdges(root, data);

    const projects = useMemo(() => withPapers(data.projects), [data.projects]);
    const groupOf = (name) => data.skills.find((s) => s.name === name)?.category;
    const hasNotes = data.blogs.length > 0;
    const total = 6 + projects.length + (hasNotes ? 1 : 0);
    // Every sheet lies under the one before it, and says which one it is.
    let n = 0;
    const next = () => {
        n += 1;
        return { order: n - 1, sheet: [n, total] };
    };

    return (
        <Shell home>
            <HashScroll />
            <main id="main" ref={root}>
                <Hero profile={data.profile} {...next()} />
                <About profile={data.profile} preface={data.preface} experience={data.experience} education={education} {...next()} />
                <Work projects={projects} {...next()} />
                {projects.map((p, i) => (
                    <Project key={p.id} project={p} n={i + 1} {...next()} />
                ))}
                <Experience jobs={data.experience} {...next()} />
                <Stack skills={data.skills} groups={skillGroups} {...next()} />
                {hasNotes && <Notes posts={data.blogs} {...next()} />}
                <Contact email={data.profile.email} socials={data.socials} groupOf={groupOf} {...next()} />
                <Backing github={data.github} order={n} />
            </main>
        </Shell>
    );
};

export default PaperworkHome;
