import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import api from '../../utils/api';
import Page, { PageHead } from './Page';
import { Glass } from '../Shell';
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
        <Page watch={`${loading}-${url}`}>
            <PageHead
                band="top"
                label="Résumé"
                title="Everything, on one page"
                aside={
                    url && (
                        <div className="pr-pagehead__ctas">
                            <Glass as="a" tone="ink" href={url} target="_blank" rel="noreferrer">
                                Open in a new tab <FiArrowUpRight aria-hidden="true" />
                            </Glass>
                            <Glass as="a" href={url} download="Shubhanshu_Pandey_Resume.pdf">
                                <FiDownload aria-hidden="true" /> Download PDF
                            </Glass>
                        </div>
                    )
                }
            />
            <div className="pr-resume pr-rim" data-rv="rise">
                {loading ? (
                    <p className="pr-status">
                        <span className="pr-status__dot" aria-hidden="true" /> Fetching the PDF
                    </p>
                ) : (
                    <iframe title="Résumé (PDF)" src={url} />
                )}
            </div>
        </Page>
    );
};

export default ResumeViewer;
