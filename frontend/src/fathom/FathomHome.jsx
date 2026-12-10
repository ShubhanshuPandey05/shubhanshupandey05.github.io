import { useMemo } from 'react';
import Chrome from './Chrome';
import Water from './Water';
import Hero from './sections/Hero';
import About from './sections/About';
import Work from './sections/Work';
import Experience from './sections/Experience';
import Stack from './sections/Stack';
import Notes from './sections/Notes';
import Contact from './sections/Contact';
import { useHomeData } from '../data/useHomeData';
import { useHashScroll, useTitle } from './lib';
import * as content from '../data/content';

/*
 * Fathom: the portfolio as a dive. The hero floats at the waterline, and every
 * section below sits in a real ocean zone, from the sunlit surface to the floor
 * of the Mariana Trench. The scroll position is the depth.
 */
const FathomHome = () => {
    const data = useHomeData();
    const hasNotes = data.blogs.length > 0;
    useTitle();
    useHashScroll();

    const sections = useMemo(
        () =>
            [
                { id: 'about', label: 'About', depthLabel: '0 m' },
                { id: 'work', label: 'Work', depthLabel: '200 m' },
                { id: 'experience', label: 'Experience', depthLabel: '1,000 m' },
                { id: 'stack', label: 'Stack', depthLabel: '4,000 m' },
                hasNotes && { id: 'notes', label: 'Notes', depthLabel: '6,000 m' },
                { id: 'contact', label: 'Contact', depthLabel: hasNotes ? '8,000 m' : '6,000 m' },
            ].filter(Boolean),
        [hasNotes]
    );
    const n = (id) => String(sections.findIndex((s) => s.id === id) + 1).padStart(2, '0');

    return (
        <div className="fx fx-home">
            <Chrome home sections={sections} />
            <Water />
            <main id="main" className="fx-main">
                <Hero profile={data.profile} statement={data.preface.statement} />
                <About copy={data.preface} stats={data.profile.stats} education={content.education} n={n('about')} />
                <Work projects={data.projects} githubUrl={data.github} n={n('work')} />
                <Experience experience={data.experience} n={n('experience')} />
                <Stack skills={data.skills} groups={content.skillGroups} n={n('stack')} />
                {hasNotes && <Notes blogs={data.blogs} n={n('notes')} />}
                <Contact email={data.profile.email} socials={data.socials} n={n('contact')} depth={hasNotes ? 8000 : 6000} />
            </main>
        </div>
    );
};

export default FathomHome;
