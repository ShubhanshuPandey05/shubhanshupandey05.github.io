import { useMemo, useRef, useState } from 'react';
import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import '../css/project.css';
import Kit from '../kit/Kit';
import { setLine } from '../kit/alphabet';
import Sheet from '../Sheet';
import Paper from '../press/Paper';
import { canPress } from '../press/press';
import { SAMPLE } from '../press/scenes/copies';
import { External, FormHead, Label } from '../ui';
import { host } from '../lib';

// The form in triplicate is a real one: what is typed here goes through to all three copies.
const TopCopy = ({ control }) => {
    const [text, setText] = useState('');
    return (
        <label className="topcopy" data-in="rise">
            <Label>Write on the top copy</Label>
            <input
                className="pw-typed"
                type="text"
                maxLength={88}
                autoComplete="off"
                placeholder={SAMPLE}
                value={text}
                onChange={(e) => {
                    setText(e.target.value);
                    control.current?.scene?.scene?.write(e.target.value || SAMPLE);
                }}
            />
        </label>
    );
};

/*
 * One project, one sheet. The paper it replaced lies on the sheet as a real object (see
 * press/scenes); the form around it says what was built instead.
 */
const Project = ({ project, n, order, sheet }) => {
    const { paper, title } = project;
    const slot = useRef(null);
    const control = useRef(null);
    const [status, setStatus] = useState(() => (canPress() ? 'idle' : 'failed'));
    const scene = useMemo(() => paper.scene({ slot: () => slot.current, project }), [paper, project]);
    const widest = Math.max(1, ...paper.lines.map((line) => setLine(line).width));
    const titleId = `project-title-${project.id}`;
    const live = project.liveUrl && host(project.liveUrl);
    const source = project.githubUrl && host(project.githubUrl);

    return (
        <Sheet
            id={`project-${project.id}`}
            stock={paper.stock}
            order={order}
            hold={paper.hold}
            slotRef={slot}
            className={`project project--${paper.kind} ${status === 'failed' ? 'is-flat' : ''}`}
            labelledby={titleId}
        >
            <Paper className="project__paper" scene={scene} onStatus={setStatus} control={control} options={{ maxDpr: 2 }} />
            <div className="pw-wrap">
                <div className="form">
                    <FormHead as="p" code={`SP‑4/${n}`} title={`Used in place of ${paper.paper}`} hindi={paper.hindi} copy={project.kicker} sheet={sheet} />
                    <div className="project__text">
                        <h3 id={titleId} className={`project__name project__name--${paper.lines.length}`} style={{ '--widest': widest }} data-in="print">
                            <span className="pw-sr">{title}</span>
                            {(status === 'failed' || paper.kind !== 'leaflet') && paper.lines.map((line) => (
                                <Kit key={line} sr={false} tight>
                                    {line}
                                </Kit>
                            ))}
                        </h3>
                        <p className="project__deck" data-in="rise">
                            {project.deck}
                        </p>
                        {project.body.length > 0 && (
                            <div className="project__body" data-in="kids">
                                {project.body.map((p) => (
                                    <p key={p.slice(0, 40)}>{p}</p>
                                ))}
                            </div>
                        )}
                        {paper.kind === 'copies' && status !== 'failed' && <TopCopy control={control} />}
                        <dl className="project__facts" data-in="rise">
                            {project.techStack.length > 0 && (
                                <div>
                                    <dt>
                                        <Label>Built with</Label>
                                    </dt>
                                    <dd className="pw-typed">{project.techStack.join(', ')}</dd>
                                </div>
                            )}
                            {project.year && (
                                <div>
                                    <dt>
                                        <Label>Year</Label>
                                    </dt>
                                    <dd className="pw-typed">{project.year}</dd>
                                </div>
                            )}
                        </dl>
                        {(live || source) && (
                            <p className="project__links" data-in="rise">
                                {live && (
                                    <External href={project.liveUrl} className="pw-btn">
                                        Open {live} <FiArrowUpRight aria-hidden="true" />
                                    </External>
                                )}
                                {source && (
                                    <External href={project.githubUrl} className="pw-btn pw-btn--line">
                                        <FiGithub aria-hidden="true" /> Source
                                    </External>
                                )}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </Sheet>
    );
};

export default Project;
