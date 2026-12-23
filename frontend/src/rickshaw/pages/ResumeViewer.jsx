import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import api from '../../utils/api';
import Page, { PageHead } from './Page';
import { Block } from '../ui';
import { ROLE, useMedia, useTitle } from '../lib';
import { useSettings } from '../../context/SettingsContext';
import { portraitUrl } from '../../ascii/portraits';
import { profile } from '../../data/content';

// The copy bundled with the site, for when the CMS can't be reached.
const BUNDLED = '/Shubhanshu_Pandey_Resume.pdf';

// The badge a driver wears on his shirt. It hangs here where a PDF cannot be shown.
const Badge = () => {
    const { portrait } = useSettings();
    return (
        <div className="rk-board rk-board--yellow rk-badge" data-rise>
            <div className="rk-board__in">
                <span className="rk-badge__photo">
                    <img src={portraitUrl(portrait)} alt="" />
                </span>
                <h2>{profile.name}</h2>
                <dl>
                    <div>
                        <dt>Drives as</dt>
                        <dd>{ROLE}</dd>
                    </div>
                    <div>
                        <dt>From</dt>
                        <dd>{profile.location}</dd>
                    </div>
                    <div>
                        <dt>For hire</dt>
                        <dd>Software and forward-deployed engineering roles</dd>
                    </div>
                </dl>
            </div>
        </div>
    );
};

const ResumeViewer = () => {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(true);
    // Phones do not show a PDF inside a page, or only its first page: they get the buttons.
    const touch = useMedia('(pointer: coarse)');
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
        <Page sky="contact" watch={`${loading}-${url}`} className="rk-sub--resume">
            <PageHead title="My papers are in order">
                <p className="rk-lede" data-rise>
                    Every driver carries them. This is my résumé: the jobs, the projects and the degree, on paper.
                </p>
                <div className="rk-row" data-rise>
                    <Block as="a" tone="red" href={url || BUNDLED} target="_blank" rel="noreferrer">
                        Open the PDF <FiArrowUpRight aria-hidden="true" />
                    </Block>
                    <Block as="a" tone="paper" href={url || BUNDLED} download="Shubhanshu_Pandey_Resume.pdf">
                        <FiDownload aria-hidden="true" /> Download
                    </Block>
                </div>
            </PageHead>
            {touch ? (
                <Badge />
            ) : (
                <div className="rk-board rk-board--paper rk-board--pdf" data-rise>
                    <div className="rk-board__in">
                        {loading ? (
                            <p className="rk-wait" role="status">
                                Fetching the PDF
                            </p>
                        ) : (
                            <iframe title="Résumé (PDF)" src={url} />
                        )}
                    </div>
                </div>
            )}
        </Page>
    );
};

export default ResumeViewer;
