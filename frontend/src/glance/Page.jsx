import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import Chrome, { Footer } from './Chrome';

/*
 * The frame for every page that isn't home (notes, a note, the résumé and the
 * 404 page): the same bar and footer, and a way back.
 */
const Page = ({ back = { to: '/', label: 'Home' }, narrow = false, children }) => (
    <div className="gl gl-page">
        <Chrome />
        <main id="main" className="gl-page__main">
            <div className={`gl-wrap ${narrow ? 'gl-wrap--narrow' : ''}`}>
                <Link to={back.to} className="gl-back">
                    <FiArrowLeft aria-hidden="true" /> {back.label}
                </Link>
                {children}
            </div>
        </main>
        <Footer />
    </div>
);

export const PageHead = ({ q, title, children, aside }) => (
    <header className="gl-pagehead">
        {q && <p className="gl-head__q">{q}</p>}
        <h1 className="gl-pagehead__title">{title}</h1>
        {children && <div className="gl-pagehead__lede">{children}</div>}
        {aside && <div className="gl-pagehead__aside">{aside}</div>}
    </header>
);

export default Page;
