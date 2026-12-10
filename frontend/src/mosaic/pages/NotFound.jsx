import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiHome, FiSearch } from 'react-icons/fi';
import Page from '../Page';
import { modKey, uiStore, useSpotlight, useTitle } from '../lib';

// A 404 that is still a bento: the error in the big tile, the ways out in the small ones.
const NotFound = () => {
    useTitle('Not found');
    const ref = useSpotlight();
    const mod = modKey();
    return (
        <Page>
            <div className="mo-lost" ref={ref}>
                <div className="mo-tile mo-lost__main mo-in" style={{ '--i': 0 }}>
                    <div className="mo-tile__head">
                        <span className="mo-label">Error</span>
                        <span className="mo-label mo-label--meta">HTTP 404</span>
                    </div>
                    <p className="mo-lost__code" aria-hidden="true">
                        404
                    </p>
                    <h1 className="mo-lost__title">This tile is missing from the mosaic.</h1>
                    <p className="mo-lost__text">The address may be mistyped, or the page may have moved. One of these will get you back.</p>
                </div>
                <Link to="/" className="mo-tile mo-lost__way mo-tile--acc mo-in" style={{ '--i': 1 }}>
                    <FiHome aria-hidden="true" />
                    <span>Home</span>
                    <FiArrowUpRight aria-hidden="true" className="mo-lost__go" />
                </Link>
                <Link to={{ pathname: '/', hash: '#work' }} className="mo-tile mo-lost__way mo-in" style={{ '--i': 2 }}>
                    <span className="mo-label">Selected work</span>
                    <span>The projects</span>
                    <FiArrowRight aria-hidden="true" className="mo-lost__go" />
                </Link>
                <button type="button" className="mo-tile mo-tile--inv mo-lost__way mo-in" style={{ '--i': 3 }} onClick={() => uiStore.set({ menu: true })}>
                    <FiSearch aria-hidden="true" />
                    <span>
                        Search everything <kbd>{mod}</kbd>
                        <kbd>K</kbd>
                    </span>
                </button>
            </div>
        </Page>
    );
};

export default NotFound;
