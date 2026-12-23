import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Chrome, { Footer } from './Chrome';
import Bento from './sections/Bento';
import Work from './sections/Work';
import CaseDrawer from './sections/CaseDrawer';
import Experience from './sections/Experience';
import Toolbox from './sections/Toolbox';
import Notes from './sections/Notes';
import Contact from './sections/Contact';
import { useHomeData } from '../data/useHomeData';
import { useSettings } from '../context/SettingsContext';
import { PROJECT_HASH, useHashScroll, useTitle } from './lib';
import * as content from '../data/content';

/*
 * Mosaic: a portfolio assembled from the best ideas in other people's.
 * A bento profile up top, a Swiss project index with a trailing preview,
 * case studies in a side panel, a split experience list, a ⌘K menu, and the
 * layout grid one key away. See README.md for where each idea comes from.
 */
const MosaicHome = () => {
    const data = useHomeData();
    const { portrait } = useSettings();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const hasNotes = data.blogs.length > 0;
    useTitle();
    useHashScroll();

    const sections = useMemo(() => ['work', 'experience', 'toolbox', hasNotes && 'notes', 'contact'].filter(Boolean), [hasNotes]);
    const n = (id) => String(sections.indexOf(id) + 2).padStart(2, '0');
    const openProject = (key) => navigate({ pathname, hash: `${PROJECT_HASH}${key}` }, { state: { mo: 'case' } });
    const lede = data.preface.paragraphs.at(-1)?.match(/I’m looking for[^.]*\./)?.[0] || 'I’m looking for software and forward-deployed engineering roles.';

    return (
        <div className="mo mo-home">
            <Chrome home sections={sections} projects={data.projects} socials={data.socials} email={data.profile.email} />
            <main id="main" className="mo-main">
                <Bento
                    profile={data.profile}
                    statement={data.preface.statement}
                    experience={data.experience}
                    projects={data.projects}
                    skills={data.skills}
                    portrait={portrait}
                    onOpen={openProject}
                />
                <Work projects={data.projects} github={data.github} n={n('work')} onOpen={openProject} />
                <Experience experience={data.experience} education={content.education} n={n('experience')} />
                <Toolbox skills={data.skills} groups={content.skillGroups} n={n('toolbox')} />
                {hasNotes && <Notes blogs={data.blogs} n={n('notes')} />}
                <Contact
                    email={data.profile.email}
                    socials={data.socials}
                    n={n('contact')}
                    lede={`${lede} Tell me what you’re building, and I’ll get back to you.`}
                />
            </main>
            <Footer />
            <CaseDrawer projects={data.projects} />
        </div>
    );
};

export default MosaicHome;
