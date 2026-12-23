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
    // Every sheet lies under the one before it, and says which one it is.
    const count = projects.length;
    const total = 6 + count + (hasNotes ? 1 : 0);
    const nth = (n) => ({ order: n - 1, sheet: [n, total] });

    return (
        <Shell home>
            <HashScroll />
            <main id="main" ref={root}>
                <Hero profile={data.profile} />
                <About profile={data.profile} preface={data.preface} experience={data.experience} education={education} {...nth(2)} />
                <Work projects={projects} {...nth(3)} />
                {projects.map((p, i) => (
                    <Project key={p.id} project={p} n={i + 1} {...nth(4 + i)} />
                ))}
                <Experience jobs={data.experience} {...nth(4 + count)} />
                <Stack skills={data.skills} groups={skillGroups} {...nth(5 + count)} />
                {hasNotes && <Notes posts={data.blogs} {...nth(6 + count)} />}
                <Contact email={data.profile.email} socials={data.socials} groupOf={groupOf} {...nth(total)} />
                <Backing github={data.github} order={total} />
            </main>
        </Shell>
    );
};

export default PaperworkHome;
