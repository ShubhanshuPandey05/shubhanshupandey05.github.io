import { useEffect, useMemo } from 'react';
import Shell from './Shell';
import Hero from './sections/Hero';
import Statement from './sections/Statement';
import About from './sections/About';
import Work from './sections/Work';
import CaseSheet from './sections/CaseSheet';
import Experience from './sections/Experience';
import Stack from './sections/Stack';
import Notes from './sections/Notes';
import Contact from './sections/Contact';
import Intro from './Intro';
import { useHashScroll } from './hash';
import { ScrollTrigger } from './motion';
import { useTitle } from './lib';
import { useStore } from './store';
import { useHomeData } from '../data/useHomeData';
import { useSettings } from '../context/SettingsContext';
import * as content from '../data/content';

/*
 * Prism: a portfolio made of light and glass. README.md lists whose ideas it borrows.
 */
const PrismHome = () => {
    const data = useHomeData();
    const { portrait } = useSettings();
    const hasNotes = data.blogs.length > 0;
    const intro = useStore((s) => s.intro);
    useTitle();
    useHashScroll();

    const order = useMemo(() => ['about', 'work', 'experience', 'stack', hasNotes && 'notes', 'contact'].filter(Boolean), [hasNotes]);

    const n = (id) => order.indexOf(id) + 1;

    useEffect(() => {
        let alive = true;
        document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());
        return () => {
            alive = false;
        };
    }, []);
    useEffect(() => {
        const id = requestAnimationFrame(() => ScrollTrigger.refresh());
        return () => cancelAnimationFrame(id);
    }, [data]);

    return (
        <Shell home>
            <main id="main" className="pr-main">
                <Hero profile={data.profile} preface={data.preface} />
                <Statement statement={data.preface.statement} />
                <About preface={data.preface} profile={data.profile} experience={data.experience} education={content.education} portrait={portrait} n={n('about')} />
                <Work projects={data.projects} github={data.github} n={n('work')} />
                <Experience experience={data.experience} n={n('experience')} />
                <Stack skills={data.skills} groups={content.skillGroups} n={n('stack')} />
                {hasNotes && <Notes blogs={data.blogs} n={n('notes')} />}
                <Contact profile={data.profile} socials={data.socials} n={n('contact')} />
            </main>
            <CaseSheet projects={data.projects} />
            {intro && <Intro />}
        </Shell>
    );
};

export default PrismHome;
