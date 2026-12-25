import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import Frame from './Frame';

/*
 * The frame for every page that isn't home (writing, a post, the résumé, the 404 page):
 * the same bar and footer, a way back, and a plain title.
 */
const Page = ({ back = { to: '/', label: 'Back to the profile' }, children }) => (
    <Frame>
        <div className="fo-wrap fo-page">
            {back && (
                <Link to={back.to} className="fo-back">
                    <FiArrowLeft aria-hidden="true" /> {back.label}
                </Link>
            )}
            {children}
        </div>
    </Frame>
);

export const PageHead = ({ meta, title, children, actions }) => (
    <header className="fo-pagehead">
        {meta && <p className="fo-pagehead__meta">{meta}</p>}
        <h1 className="fo-pagehead__title">{title}</h1>
        {children && <div className="fo-pagehead__lede">{children}</div>}
        {actions && <div className="fo-pagehead__actions">{actions}</div>}
    </header>
);

export default Page;
