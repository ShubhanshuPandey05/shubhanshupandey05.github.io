import '../css/about.css';
import Kit from '../kit/Kit';
import Sheet from '../Sheet';
import Photo from './Photo';
import { Cell, FormHead } from '../ui';
import { NAME, introduce, isCurrent } from '../lib';

/*
 * The statement comes back from the proofreader. What the typewriter said is struck out and
 * put right in blue pencil while you watch; screen readers get the corrected sentence.
 */
const Fix = ({ from, to, n }) => (
    <span className="fix" style={{ '--n': n }}>
        {from}
        <svg className="fix__strike" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 12C14 7 30 13 46 9.500S80 7.500 100 10.500" />
        </svg>
        <svg className="fix__loop" viewBox="0 0 40 40">
            <path d="M0 21c9-1 16-3 21-9 4-5 1-11-4-9-6 3-4 13 1 18 5 6 12 8 20 6" />
        </svg>
        <span className="fix__new">{to}</span>
    </span>
);

const Statement = () => (
    <p className="proof" data-in="proof">
        <span className="pw-sr">I build software and keep it running.</span>
        <span className="proof__line" aria-hidden="true">
            I <Fix from="write code" to="build software" n={0} />
        </span>
        <span className="proof__line" aria-hidden="true">
            <Fix from="for a living" to="and keep it running" n={1} />.
        </span>
        <span className="proof__ok" aria-hidden="true">
            <svg viewBox="0 0 150 78" preserveAspectRatio="none">
                <path d="M20 46C8 22 48 6 86 7s60 18 55 37-46 28-80 26S6 58 13 36" />
            </svg>
            OK to print
        </span>
    </p>
);

const figure = (n) => (Number.isFinite(Number(n)) ? String(Number(n)) : null);

const About = ({ profile, preface, experience, education, sheet, order }) => {
    const { stats } = profile;
    const facts = [
        [figure(stats.yearsOfExperience), 'Years at work', 'अनुभव'],
        [figure(stats.projectsCompleted), 'Systems delivered', 'कार्य'],
        [figure(stats.technologiesUsed), 'Tools in daily use', 'कौशल'],
        [figure(stats.codeCommits), 'Commits on GitHub', ''],
    ].filter(([value]) => value && value !== '0');
    const now = experience.filter((job) => isCurrent(job.end));
    const school = education[0];
    return (
        <Sheet id="about" stock="canary" order={order} hold={18} className="about" labelledby="about-title">
            <div className="pw-wrap">
                <div className="form">
                    <FormHead id="about-title" code="SP‑2" title="Statement of the applicant" hindi="आवेदक का कथन" copy="Canary copy: proof, please correct" sheet={sheet} />
                    <div className="about__grid">
                        <Cell n="7" label="In one sentence" className="about__say">
                            <Statement />
                        </Cell>
                        <Cell className="about__photo">
                            <p className="about__affix" aria-hidden="true">
                                Affix recent photograph here <span lang="hi">फोटो यहाँ चिपकाएँ</span>
                            </p>
                            <div className="about__print" data-in="photo">
                                <Photo alt={`Portrait of ${NAME}, printed as a halftone`} />
                            </div>
                        </Cell>
                        <Cell n="8" label="In a few more" className="about__more">
                            <div className="about__text" data-in="kids">
                                {preface.paragraphs.map((p) => (
                                    <p key={p.slice(0, 40)}>{introduce(p)}</p>
                                ))}
                            </div>
                        </Cell>
                        <ul className="about__facts">
                            {facts.map(([value, label, hindi], i) => (
                                <Cell as="li" key={label} n={`9${'abcd'[i]}`} label={label} hindi={hindi}>
                                    <Kit className="about__figure" data-in="print">
                                        {value}
                                    </Kit>
                                </Cell>
                            ))}
                        </ul>
                        <Cell n="10" label="At present" className="about__now">
                            <ul className="pw-typed" data-in="kids">
                                {now.map((job) => (
                                    <li key={job.company}>
                                        {job.role}, {job.company}
                                    </li>
                                ))}
                            </ul>
                        </Cell>
                        {school && (
                            <Cell n="11" label="Education" hindi="शिक्षा" className="about__school">
                                <p className="pw-typed" data-in="rise">
                                    {school.degree}
                                    <br />
                                    {school.school}, {school.years}
                                    <br />
                                    {school.note?.match(/CGPA [\d.]+/)?.[0]}
                                </p>
                            </Cell>
                        )}
                    </div>
                </div>
            </div>
        </Sheet>
    );
};

export default About;
