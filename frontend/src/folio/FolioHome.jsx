import { useMemo } from 'react';
import Frame from './Frame';
import Intro from './sections/Intro';
import About from './sections/About';
import Experience from './sections/Experience';
import Projects from './sections/Projects';
import Skills from './sections/Skills';
import Education from './sections/Education';
import Writing from './sections/Writing';
import Contact from './sections/Contact';
import { useHomeData } from '../data/useHomeData';
import { useSettings } from '../context/SettingsContext';
import * as content from '../data/content';
import { openTo, useHashScroll, useLocalTime, useTitle } from './lib';

/*
 * Folio: the portfolio as one calm, well-set page that reads top to bottom like a
 * good profile. Who Shubhanshu is and how to get in touch on the first screen, then about,
 * experience, projects, skills, education and contact, each in plain words on the
 * same two columns. No tricks to learn and nothing to play: see README.md.
 */
const FolioHome = () => {
    const data = useHomeData();
    const { portrait } = useSettings();
    const time = useLocalTime();
    const lookingFor = openTo(data.preface.paragraphs);
    const hasWriting = data.blogs.length > 0;
    useTitle();
    useHashScroll();

    const sections = useMemo(
        () => ['about', 'experience', 'work', 'skills', hasWriting && 'writing', 'contact'].filter(Boolean),
        [hasWriting]
    );

    return (
        <Frame home sections={sections}>
            <Intro
                profile={data.profile}
                statement={data.preface.statement}
                lookingFor={lookingFor}
                experience={data.experience}
                skills={data.skills}
                education={content.education}
                socials={data.socials}
                portrait={portrait}
                time={time}
            />
            <About paragraphs={data.preface.paragraphs} />
            <Experience experience={data.experience} />
            <Projects projects={data.projects} github={data.github} />
            <Skills skills={data.skills} groups={content.skillGroups} />
            <Education education={content.education} />
            <Writing blogs={data.blogs} />
            <Contact email={data.profile.email} socials={data.socials} lookingFor={lookingFor} time={time} />
        </Frame>
    );
};

export default FolioHome;
