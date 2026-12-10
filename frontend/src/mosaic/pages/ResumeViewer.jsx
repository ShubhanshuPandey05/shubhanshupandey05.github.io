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
                label="Résumé"
                title="Everything, on one page."
                aside={
                    url && (
                        <div className="mo-ctas">
                            <a className="mo-btn mo-btn--ink" href={url} target="_blank" rel="noreferrer">
                                Open in a new tab <FiArrowUpRight aria-hidden="true" />
                            </a>
                            <a className="mo-btn mo-btn--line" href={url} download="Shubhanshu_Pandey_Resume.pdf">
                                <FiDownload aria-hidden="true" /> Download PDF
                            </a>
                        </div>
                    )
                }
            />
            <div className="mo-tile mo-resume">
                {loading ? (
                    <p className="mo-status-line">
                        Fetching the PDF<span className="mo-dots" aria-hidden="true" />
                    </p>
                ) : (
                    <iframe title="Résumé (PDF)" src={url} />
                )}
            </div>
        </Page>
    );
};

export default ResumeViewer;
