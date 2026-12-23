import { useRef } from 'react';
import '../css/form.css';
import '../css/pages.css';
import Kit from '../kit/Kit';
import Shell from '../Shell';
import { TLink } from '../Turn';
import { FormHead } from '../ui';
import { useEntrances } from '../motion';
import { NAME, ROLE } from '../lib';

/*
 * The frame of every page that isn't the pad: one loose sheet, with the same strip along the
 * top, a line in big letters and a short imprint at the foot.
 */
const Page = ({ stock, code, title, hindi, copy, word, wordClass = '', lead, aside, watch, className = '', children }) => {
    const root = useRef(null);
    useEntrances(root, watch);
    return (
        <Shell>
            <main id="main" className={`page ${className}`} data-stock={stock} ref={root}>
                <div className="pw-wrap page__in">
                    <div className="form page__form">
                        <FormHead as="p" code={code} title={title} hindi={hindi} copy={copy} />
                        {(word || aside) && (
                            <header className="page__head">
                                {word && (
                                    <h1 className={`page__word ${wordClass}`}>
                                        <Kit tight data-in="print">
                                            {word}
                                        </Kit>
                                    </h1>
                                )}
                                {aside}
                                {lead && (
                                    <p className="page__lead" data-in="rise">
                                        {lead}
                                    </p>
                                )}
                            </header>
                        )}
                        {children}
                    </div>
                    <footer className="page__foot">
                        <p>
                            © {new Date().getFullYear()} {NAME}, {ROLE.toLowerCase()}
                        </p>
                        <TLink to="/" className="pw-link">
                            Back to the pad
                        </TLink>
                    </footer>
                </div>
            </main>
        </Shell>
    );
};

export default Page;
