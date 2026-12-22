import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import api from '../../utils/api';
import { education } from '../../data/content';
import { experienceFrom } from '../../data/live';
import Page from './Page';
import { Label } from '../ui';
import { useMedia, useTitle } from '../lib';

// The copy bundled with the site, for when the CMS can't be reached.
const BUNDLED = '/Shubhanshu_Pandey_Resume.pdf';

// Phones hardly ever show a PDF inside a page. There the main lines of it are typed out.
const Digest = ({ jobs }) => (
    <div className="digest" data-in="kids">
        <p>
            <Label>In short</Label>
        </p>
        <ol>
            {jobs.map((job) => (
                <li key={job.company + job.start}>
                    <span className="pw-typed">
                        {job.start} to {job.end.toLowerCase() === 'present' ? 'now' : job.end}
                    </span>
                    <b>{job.role}</b>
                    <span>{job.company}</span>
                </li>
            ))}
            {education.map((e) => (
                <li key={e.school}>
                    <span className="pw-typed">{e.years}</span>
                    <b>{e.degree}</b>
                    <span>{e.school}</span>
                </li>
            ))}
        </ol>
    </div>
);

const ResumeViewer = () => {
    const [url, setUrl] = useState('');
    const [jobs, setJobs] = useState(() => experienceFrom());
    const inline = useMedia('(min-width: 721px)');
    useTitle('Résumé');

    useEffect(() => {
        let alive = true;
        api.get('/about')
            .then(({ data }) => alive && setUrl(data?.resumeUrl || BUNDLED))
            .catch(() => alive && setUrl(BUNDLED));
        api.get('/experience')
            .then(({ data }) => alive && setJobs(experienceFrom(data)))
            .catch(() => {});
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
            watch={`${url}${jobs.length}${inline}`}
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
            {inline ? (
                <div className="cv" data-in="sheet">
                    {url ? <iframe title="Résumé (PDF)" src={url} /> : <p className="page__wait pw-typed">Fetching the PDF…</p>}
                </div>
            ) : (
                <Digest jobs={jobs} />
            )}
        </Page>
    );
};

export default ResumeViewer;
