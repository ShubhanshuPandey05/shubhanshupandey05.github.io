import { useEffect, useMemo } from 'react';
import Shell from './Shell';
import Preloader from './Preloader';
import Hero from './sections/Hero';
import Statement from './sections/Statement';
import About from './sections/About';
import Reel from './sections/Reel';
import CaseStudy from './sections/CaseStudy';
import Chapters from './sections/Chapters';
import Stack from './sections/Stack';
import Notes from './sections/Notes';
import Credits from './sections/Credits';
import { useHashScroll } from './hash';
import { ScrollTrigger } from './motion';
import { pad, statementParts, useTitle } from './lib';
import { useStore } from './store';
import { useHomeData } from '../data/useHomeData';
import { useSettings } from '../context/SettingsContext';
import * as content from '../data/content';

/*
 * Kinetic: a portfolio that moves like a title sequence. A counting iris opens on the
 * portrait, the name breathes under the pointer, the statement's words fly through a
 * held screen, the work turns on a 3D reel and opens into case studies, the career
 * stacks up in cards, the stack is a box of physics, and the page changes colour as
 * each scene takes the middle of the screen. README.md lists whose ideas it borrows.
 */
const KineticHome = () => {
    const data = useHomeData();
    const { portrait } = useSettings();
    const intro = useStore((s) => s.intro);
    const hasNotes = data.blogs.length > 0;
    useTitle();
    useHashScroll();

    const order = useMemo(() => ['about', 'work', 'experience', 'stack', hasNotes && 'notes', 'contact'].filter(Boolean), [hasNotes]);
    const n = (id) => pad(order.indexOf(id) + 1);
    const ticker = useMemo(() => {
        const { words } = statementParts(data.preface.statement);
        return [data.profile.title, ...words, `Based in ${data.profile.location}`];
    }, [data.preface.statement, data.profile.title, data.profile.location]);

    // Positions change when the real type arrives and when live content replaces the curated copy.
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
        <Shell home sceneKey={order.join(',')}>
            <main id="main" className="kn-main">
                <Hero profile={data.profile} preface={data.preface} portrait={portrait} ticker={ticker} />
                <Statement statement={data.preface.statement} />
                <About preface={data.preface} profile={data.profile} portrait={portrait} n={n('about')} />
                <Reel projects={data.projects} github={data.github} n={n('work')} />
                <Chapters experience={data.experience} education={content.education} n={n('experience')} />
                <Stack skills={data.skills} groups={content.skillGroups} n={n('stack')} />
                {hasNotes && <Notes blogs={data.blogs} n={n('notes')} />}
                <Credits email={data.profile.email} socials={data.socials} n={n('contact')} />
            </main>
            <CaseStudy projects={data.projects} />
            {intro && <Preloader />}
        </Shell>
    );
};

export default KineticHome;
