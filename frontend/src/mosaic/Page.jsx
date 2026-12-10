import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import Chrome, { Footer } from './Chrome';
import * as content from '../data/content';

/*
 * The frame for every page that isn't home: the same floating nav, command
 * menu and footer, with a way back.
 */
const Page = ({ back = { to: '/', label: 'Home' }, narrow = false, children }) => (
    <div className="mo mo-page">
        <Chrome projects={content.projects} socials={content.socials} email={content.profile.email} />
        <main id="main" className="mo-page__main">
            <div className={`mo-wrap ${narrow ? 'mo-wrap--narrow' : ''}`}>
                <Link to={back.to} className="mo-back">
                    <FiArrowLeft aria-hidden="true" /> {back.label}
                </Link>
                {children}
            </div>
        </main>
        <Footer />
    </div>
);

export const PageHead = ({ label, title, children, aside }) => (
    <header className="mo-pagehead">
        <p className="mo-head__label">{label}</p>
        <h1 className="mo-pagehead__title">{title}</h1>
        {children && <div className="mo-pagehead__lede">{children}</div>}
        {aside && <div className="mo-pagehead__aside">{aside}</div>}
    </header>
);

export default Page;
