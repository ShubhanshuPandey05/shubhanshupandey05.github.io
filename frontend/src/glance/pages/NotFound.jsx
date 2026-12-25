import { Link } from 'react-router-dom';
import { FiArrowRight, FiFileText, FiHome, FiMail } from 'react-icons/fi';
import Page, { PageHead } from '../Page';
import { useTitle } from '../lib';
import { profile } from '../../data/content';

// A 404 that answers its own question and offers the three ways forward.
const NotFound = () => {
    useTitle('Page not found');
    return (
        <Page>
            <div className="gl-lost">
                <p className="gl-lost__code" aria-hidden="true">
                    404
                </p>
                <PageHead q="Where did this page go?" title="This page isn’t here.">
                    <p>The address may be mistyped, or the page has moved. One of these will get you where you meant to go.</p>
                </PageHead>
                <ul className="gl-lost__ways">
                    <li>
                        <Link to="/" className="gl-way">
                            <FiHome aria-hidden="true" />
                            <span>
                                <strong>Home</strong> Who I am, at a glance
                            </span>
                            <FiArrowRight aria-hidden="true" className="gl-way__go" />
                        </Link>
                    </li>
                    <li>
                        <Link to="/resume" className="gl-way">
                            <FiFileText aria-hidden="true" />
                            <span>
                                <strong>Résumé</strong> Everything on one page
                            </span>
                            <FiArrowRight aria-hidden="true" className="gl-way__go" />
                        </Link>
                    </li>
                    <li>
                        <a href={`mailto:${profile.email}`} className="gl-way">
                            <FiMail aria-hidden="true" />
                            <span>
                                <strong>Email</strong> {profile.email}
                            </span>
                            <FiArrowRight aria-hidden="true" className="gl-way__go" />
                        </a>
                    </li>
                </ul>
            </div>
        </Page>
    );
};

export default NotFound;
