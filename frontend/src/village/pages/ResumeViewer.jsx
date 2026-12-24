import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import api from '../../utils/api';
import Page from './Page';
import { useTitle } from '../lib';

const BUNDLED = '/Shubhanshu_Pandey_Resume.pdf';

const ResumeViewer = () => {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(true);
    const touch = typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;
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
            <p className="vl-hand">his papers</p>
            <h1 className="vl-h2">Résumé</h1>
            <p className="vl-lede">The jobs, the projects and the degree, on one page.</p>
            <div className="vl-row">
                <a className="vl-btn vl-btn--red" href={url || BUNDLED} target="_blank" rel="noreferrer">
                    Open the PDF <FiArrowUpRight aria-hidden="true" />
                </a>
                <a className="vl-btn" href={url || BUNDLED} download="Shubhanshu_Pandey_Resume.pdf">
                    <FiDownload aria-hidden="true" /> Download
                </a>
            </div>
            {!touch && (
                <div className="vl-pdf">
                    {loading ? (
                        <p className="vl-muted" role="status">
                            Fetching the PDF
                        </p>
                    ) : (
                        <iframe title="Résumé (PDF)" src={url} />
                    )}
                </div>
            )}
        </Page>
    );
};

export default ResumeViewer;
