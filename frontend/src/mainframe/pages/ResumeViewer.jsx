import { useEffect, useState } from 'react';
import api from '../../utils/api';
import Page from './Page';
import { Unit } from '../Rack';
import { Arrow, Key } from '../controls';
import { useTitle } from '../lib';

// The copy bundled with the site, for when the CMS can't be reached.
const BUNDLED = '/Shubhanshu_Pandey_Resume.pdf';
// Most phones can't show a PDF inside a page, and say so.
const SHOWS_PDF = typeof navigator === 'undefined' || navigator.pdfViewerEnabled !== false;

/* The résumé on a document viewer. */
const ResumeViewer = () => {
    const [url, setUrl] = useState('');
    useTitle('Résumé');

    useEffect(() => {
        let alive = true;
        api.get('/about')
            .then(({ data }) => alive && setUrl(data?.resumeUrl || BUNDLED))
            .catch(() => alive && setUrl(BUNDLED));
        return () => {
            alive = false;
        };
    }, []);

    return (
        <Page>
            <Unit id="resume" model="SP-42" name="Document viewer" finish="sea" fill u={6} early powered={false} labelledby="resume-title" watch={url}>
                <div className="mf-viewer">
                    <div className="mf-viewer__top">
                        <h1 id="resume-title" className="mf-title">
                            The manual.
                        </h1>
                        <p>My résumé, as a PDF.</p>
                        {url && (
                            <div className="mf-viewer__keys">
                                <Key as="a" tone="red" href={url} target="_blank" rel="noreferrer">
                                    Open in a new tab <Arrow dir="out" />
                                </Key>
                                <Key as="a" href={url} download="Shubhanshu_Pandey_Resume.pdf">
                                    Download PDF <Arrow dir="down" />
                                </Key>
                            </div>
                        )}
                    </div>
                    <div className="mf-viewer__glass">
                        {!SHOWS_PDF ? (
                            <p>This browser won’t show a PDF inside a page. The red key opens it on its own.</p>
                        ) : url ? (
                            <iframe title="Résumé (PDF)" src={url} />
                        ) : (
                            <p role="status">Fetching the PDF…</p>
                        )}
                    </div>
                </div>
            </Unit>
        </Page>
    );
};

export default ResumeViewer;
