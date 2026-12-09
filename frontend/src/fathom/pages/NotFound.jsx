import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUp } from 'react-icons/fi';
import Page from '../Page';
import { useTitle } from '../lib';

// The 404 page lives, of course, at 404 m.
const NotFound = () => {
    useTitle('Not found');
    return (
        <Page depth={404}>
            <header className="fx-head fx-page__head fx-lost">
                <p className="fx-head__label">404 m · Twilight zone</p>
                <h1 className="fx-head__title">Nothing lives at this depth.</h1>
                <div className="fx-head__lede">
                    <p>
                        This page doesn’t exist. The address may be mistyped, or the page may have drifted off. Either way, you’ve sunk
                        to 404 metres. Let’s bring you back up.
                    </p>
                </div>
                <div className="fx-ctas">
                    <Link to="/" className="fx-btn fx-btn--buoy">
                        Back to the surface <FiArrowUp aria-hidden="true" />
                    </Link>
                    <Link to={{ pathname: '/', hash: '#work' }} className="fx-btn fx-btn--line">
                        See the work <FiArrowRight aria-hidden="true" />
                    </Link>
                </div>
            </header>
        </Page>
    );
};

export default NotFound;
