import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import api from '../../utils/api';
import Page from '../Page';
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
        <Page depth={0} surface>
            <header className="fx-head fx-page__head fx-resume__head">
                <p className="fx-head__label">Résumé</p>
                <h1 className="fx-head__title">The whole iceberg, on one page.</h1>
                {url && (
                    <div className="fx-resume__actions">
                        <a className="fx-btn fx-btn--ink" href={url} target="_blank" rel="noreferrer">
                            Open in a new tab <FiArrowUpRight aria-hidden="true" />
                        </a>
                        <a className="fx-btn fx-btn--line" href={url} download="Shubhanshu_Pandey_Resume.pdf">
                            <FiDownload aria-hidden="true" /> Download PDF
                        </a>
                    </div>
                )}
            </header>
            <div className="fx-resume__frame">
                {loading ? (
                    <p className="fx-status">
                        Fetching the PDF<span className="fx-dots" aria-hidden="true" />
                    </p>
                ) : (
                    <iframe title="Résumé (PDF)" src={url} />
                )}
            </div>
        </Page>
    );
};

export default ResumeViewer;
