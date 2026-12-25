import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import api from '../../utils/api';
import Page, { PageHead } from '../Page';
import { useTitle } from '../lib';

// The copy bundled with the site, for when the CMS can't be reached.
const BUNDLED = '/Shubhanshu_Pandey_Resume.pdf';

const ResumeViewer = () => {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(true);
    useTitle('Résumé');

    useEffect(() => {
        let alive = true;
        api.get('/about')
            .then(({ data }) => alive && setUrl(data?.resumeUrl || BUNDLED))
            .catch(() => alive && setUrl(BUNDLED))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, []);

    return (
        <Page>
            <PageHead
                title="Résumé"
                actions={
                    url && (
                        <>
                            <a className="fo-btn fo-btn--ink" href={url} download="Shubhanshu_Pandey_Resume.pdf">
                                <FiDownload aria-hidden="true" /> Download the PDF
                            </a>
                            <a className="fo-btn fo-btn--line" href={url} target="_blank" rel="noreferrer">
                                Open in a new tab <FiArrowUpRight aria-hidden="true" />
                            </a>
                        </>
                    )
                }
            >
                <p>Everything on the profile, on one page, as a PDF.</p>
            </PageHead>
            {loading ? (
                <p className="fo-status-line" role="status">
                    Fetching the PDF…
                </p>
            ) : (
                <div className="fo-resume">
                    <iframe title="Résumé of Shubhanshu Pandey (PDF)" src={url} />
                </div>
            )}
        </Page>
    );
};

export default ResumeViewer;
