import { useState } from 'react';
import Sheet from './Sheet';
import { Beads, Block, Tag } from '../ui';
import { TLink } from '../Wipe';
import { stretch } from '../lib';

/*
 * The sky only has room for so much, most of all on a phone. What did not fit (the rest of
 * a job's details, the longer about text) opens in the same panel as the case studies.
 */
const MoreSheet = ({ more, jobs, preface, onClose }) => {
    const [shown, setShown] = useState(more);
    if (more && more !== shown) setShown(more);
    const job = shown?.job != null ? jobs[shown.job] : null;
    return (
        <Sheet open={!!more} focus={more ? (more.job != null ? `job:${more.job}` : 'about') : null} labelledby="rk-more-title" onClose={onClose}>
            {job ? (
                <div className="rk-case">
                    <Tag tone="blue">{stretch(job)}</Tag>
                    <h2 id="rk-more-title" className="rk-title rk-title--long">
                        {job.company}
                    </h2>
                    <p className="rk-job__role">{[job.role, job.place].filter(Boolean).join(', ')}</p>
                    <ul className="rk-points">
                        {job.points?.map((p) => (
                            <li key={p}>{p}</li>
                        ))}
                    </ul>
                    {job.tags?.length > 0 && <Beads items={job.tags} />}
                </div>
            ) : (
                <div className="rk-case">
                    <Tag>About me</Tag>
                    <h2 id="rk-more-title" className="rk-title rk-title--long">
                        Meet your driver
                    </h2>
                    <div className="rk-text">
                        {preface.paragraphs.map((p, i) => (
                            <p key={i}>{p}</p>
                        ))}
                    </div>
                    <div className="rk-row">
                        <Block as={TLink} to="/resume" tone="red">
                            Read my résumé
                        </Block>
                    </div>
                </div>
            )}
        </Sheet>
    );
};

export default MoreSheet;
