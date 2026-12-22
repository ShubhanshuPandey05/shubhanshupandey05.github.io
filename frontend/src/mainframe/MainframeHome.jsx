import Shell from './Shell';
import Hero from './sections/Hero';
import About from './sections/About';
import Work from './sections/Work';
import { useHashScroll } from './scroll';
import { useTitle } from './lib';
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
            </main>
        </Shell>
    );
};

export default MainframeHome;
