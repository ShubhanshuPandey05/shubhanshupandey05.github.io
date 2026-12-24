import { useMemo } from 'react';
import Chrome, { Footer } from './Chrome';
import Hero from './sections/Hero';
import Work from './sections/Work';
import Experience from './sections/Experience';
import Skills from './sections/Skills';
import Notes from './sections/Notes';
import Contact from './sections/Contact';
import { useHomeData } from '../data/useHomeData';
import { useSettings } from '../context/SettingsContext';
import { useHashScroll, useTitle } from './lib';
import * as content from '../data/content';

/*
 * Glance: everything a visitor came for on the first screen, in plain words
 * and bold type. Name, role and what he does on the left; six straight
 * answers on the blue panel; then one section per question for the detail.
 * No games, nothing to operate. See README.md.
 */
const GlanceHome = () => {
    const data = useHomeData();
    const { portrait } = useSettings();
    const hasNotes = data.blogs.length > 0;
    useTitle();
    useHashScroll();

    const hasWork = data.projects.length > 0;
    const hasJobs = data.experience.length > 0;
    const hasSkills = data.skills.length > 0;
    const sections = useMemo(
        () => [hasWork && 'work', hasJobs && 'experience', hasSkills && 'skills', hasNotes && 'notes', 'contact'].filter(Boolean),
        [hasWork, hasJobs, hasSkills, hasNotes],
    );
    const n = (id) => String(sections.indexOf(id) + 1).padStart(2, '0');

    return (
        <div className="gl gl-home">
            <Chrome home sections={sections} />
            <main id="main">
                <Hero
                    profile={data.profile}
                    preface={data.preface}
                    experience={data.experience}
                    projects={data.projects}
                    skills={data.skills}
                    socials={data.socials}
                    education={content.education}
                    portrait={portrait}
                />
                {hasWork && <Work projects={data.projects} github={data.github} n={n('work')} />}
                {hasJobs && <Experience experience={data.experience} education={content.education} n={n('experience')} />}
                {hasSkills && <Skills skills={data.skills} groups={content.skillGroups} n={n('skills')} />}
                {hasNotes && <Notes blogs={data.blogs} n={n('notes')} />}
                <Contact email={data.profile.email} socials={data.socials} preface={data.preface} n={n('contact')} />
            </main>
            <Footer />
        </div>
    );
};

export default GlanceHome;
