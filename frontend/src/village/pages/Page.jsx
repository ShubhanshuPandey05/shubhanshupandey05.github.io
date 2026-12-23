import { Link } from 'react-router-dom';
import '@fontsource/nanum-pen-script/400.css';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/national-park';
import '../village.css';

/* The Village's other pages: the same painted sky and meadow, with a paper card in front. */
const Page = ({ children, back = { to: '/', label: 'Back to the valley' } }) => (
    <div className="vl-page">
        <div className="vl-page__sky" aria-hidden="true">
            <span className="vl-cloud vl-cloud--a" />
            <span className="vl-cloud vl-cloud--b" />
            <span className="vl-cloud vl-cloud--c" />
        </div>
        <div className="vl-page__meadow" aria-hidden="true" />
        <header className="vl-page__top">
            <Link to="/" className="vl-name vl-name--small">
                <span className="vl-name__mark">SP</span>
                <span className="vl-name__text">
                    <strong>Shubhanshu Pandey</strong>
                    <small>Software engineer</small>
                </span>
            </Link>
            <Link to={back.to} className="vl-btn">
                {back.label}
            </Link>
        </header>
        <main id="main" className="vl-page__card">
            {children}
        </main>
    </div>
);

export default Page;
