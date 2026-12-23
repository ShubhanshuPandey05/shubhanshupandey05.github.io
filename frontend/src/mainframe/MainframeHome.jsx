import Shell from './Shell';
import Hero from './sections/Hero';
import About from './sections/About';
import Work from './sections/Work';
import Experience from './sections/Experience';
import Missing from './sections/Missing';
import Stack from './sections/Stack';
import Notes from './sections/Notes';
import Contact from './sections/Contact';
import Power from './sections/Power';
import Blackout from './Blackout';
import { useHashScroll } from './scroll';
import { roleFrom, useTitle } from './lib';
import { useHomeData } from '../data/useHomeData';

/*
 * Mainframe: the portfolio as a machine you operate. README.md says where the details come from.
 */
const MainframeHome = () => {
    const data = useHomeData();
    useTitle();
    useHashScroll();

    return (
        <Shell home>
            <main id="main">
                <Hero profile={data.profile} />
                <About profile={data.profile} preface={data.preface} />
                <Work projects={data.projects} />
                <Experience experience={data.experience} />
                <Missing />
                <Stack skills={data.skills} projects={data.projects} />
                <Notes blogs={data.blogs} />
                <Contact profile={data.profile} socials={data.socials} />
            </main>
            <Power profile={data.profile} role={roleFrom(data.profile.title)} />
            <Blackout email={data.profile.email} />
        </Shell>
    );
};

export default MainframeHome;
