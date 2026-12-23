import { useLocation } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import Page from './Page';
import Stamp from '../kit/Stamp';
import { TLink } from '../Turn';
import { Label } from '../ui';
import { useTitle } from '../lib';

const REASONS = ['Moved, left no address', 'No such address', 'Not called for'];

// Wrong address: the letter comes back.
const NotFound = () => {
    const { pathname } = useLocation();
    useTitle('Not found');
    return (
        <Page stock="pink" code="SP‑0" title="Undelivered" copy="Pink copy: return to sender" className="page--lost">
            <div className="lost">
                <div className="lost__letter" data-stock="white" data-in="sheet">
                    <h1 className="pw-sr">Page not found</h1>
                    <p className="lost__to">
                        <Label hindi="सेवा में">To</Label>
                        <span className="pw-typed">
                            The page at
                            <br />
                            <b>{pathname}</b>
                        </span>
                    </p>
                    <div className="lost__label">
                        <Label hindi="लौटाएँ">Return to sender</Label>
                        <ul className="pw-typed">
                            {REASONS.map((reason, i) => (
                                <li key={reason}>
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path className="lost__box" d="M3 3h18v18H3z" />
                                        {i === 1 && <path className="lost__tick" d="M4.500 12.500c3 2 4.300 4 5.500 7C13 12 17 6 24.500-0.500" />}
                                    </svg>
                                    {reason}
                                    {i === 1 && <span className="pw-sr"> (ticked)</span>}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <span className="lost__stamp">
                        <Stamp lines={['404']} />
                    </span>
                </div>
                <div className="lost__ways">
                    <TLink to="/" className="pw-btn">
                        <FiArrowLeft aria-hidden="true" /> Back to the pad
                    </TLink>
                    <TLink to={{ pathname: '/', hash: '#work' }} className="pw-btn pw-btn--line">
                        See the work
                    </TLink>
                </div>
            </div>
        </Page>
    );
};

export default NotFound;
