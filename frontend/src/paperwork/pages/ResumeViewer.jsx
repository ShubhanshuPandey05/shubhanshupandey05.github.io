import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import api from '../../utils/api';
import Page from './Page';
import { useMedia, useTitle } from '../lib';

// The copy bundled with the site, for when the CMS can't be reached.
const BUNDLED = '/Shubhanshu_Pandey_Resume.pdf';

const ResumeViewer = () => {
    const [url, setUrl] = useState('');
    // Phones hardly ever show a PDF inside a page, so there it is a link.
    const inline = useMedia('(min-width: 721px)');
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
        <Page
            stock="blue"
            code="SP‑9"
            title="Curriculum vitae"
            hindi="जीवनवृत्त"
            copy="Blue copy: take it with you"
            word="résumé"
            wordClass="page__word--accents"
            watch={url}
            aside={
                url && (
                    <div className="page__ctas" data-in="rise">
                        <a className="pw-btn" href={url} target="_blank" rel="noreferrer">
                            Open in a new tab <FiArrowUpRight aria-hidden="true" />
                        </a>
                        <a className="pw-btn pw-btn--line" href={url} download="Shubhanshu_Pandey_Resume.pdf">
                            <FiDownload aria-hidden="true" /> Download the PDF
                        </a>
                    </div>
                )
            }
        >
            {inline && (
                <div className="cv" data-in="sheet">
                    {url ? <iframe title="Résumé (PDF)" src={url} /> : <p className="page__wait pw-typed">Fetching the PDF…</p>}
                </div>
            )}
        </Page>
    );
};

export default ResumeViewer;
