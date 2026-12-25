import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import Page from '../Page';
import { useTitle } from '../lib';

// A plain apology and the ways back, in the same rows as the rest of the site.
const WAYS = [
    { to: '/', label: 'The profile', note: 'Who I am and what I do' },
    { to: { pathname: '/', hash: '#work' }, label: 'Projects', note: 'Live sites and source' },
    { to: { pathname: '/', hash: '#experience' }, label: 'Experience', note: 'Every role so far' },
    { to: '/resume', label: 'Résumé', note: 'One page, PDF' },
    { to: { pathname: '/', hash: '#contact' }, label: 'Contact', note: 'Email and profiles' },
];

const NotFound = () => {
    useTitle('Page not found');
    return (
        <Page back={null}>
            <div className="fo-lost">
                <p className="fo-lost__code">Error 404</p>
                <h1 className="fo-pagehead__title">There’s no page at this address.</h1>
                <p className="fo-pagehead__lede">It may have moved, or the link may have a typo. One of these will get you where you meant to go.</p>
                <ul className="fo-lost__ways">
                    {WAYS.map((way) => (
                        <li key={way.label}>
                            <Link to={way.to}>
                                {way.label}
                                <span>
                                    {way.note} <FiArrowRight aria-hidden="true" />
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </Page>
    );
};

export default NotFound;
