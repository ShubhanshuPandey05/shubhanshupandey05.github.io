import { Bits, Block, Pop, Stop, Tag } from '../ui';
import { TLink } from '../Wipe';

const STATS = [
    ['yearsOfExperience', 'years building'],
    ['projectsCompleted', 'projects shipped'],
    ['technologiesUsed', 'tools in the box'],
    ['codeCommits', 'commits on GitHub'],
];

// A number on drums: it rolls up to its value when the auto pulls in.
const Roll = ({ value }) => (
    <span className="rk-roll">
        <span className="rk-sr">{value}</span>
        <span aria-hidden="true">
            {[...String(value)].map((ch, i) =>
                /\d/.test(ch) ? (
                    <span key={i} className="rk-roll__drum">
                        <span style={{ '--n': Number(ch), '--i': i }}>
                            {'0123456789'.split('').map((d) => (
                                <i key={d}>{d}</i>
                            ))}
                        </span>
                    </span>
                ) : (
                    <span key={i} className="rk-roll__dot">
                        {ch}
                    </span>
                )
            )}
        </span>
    </span>
);

const About = ({ profile, preface, onMore }) => {
    const stats = STATS.filter(([k]) => profile.stats?.[k] != null);
    return (
        <Stop id="about" anchor="about" kind="read" aria-labelledby="about-title">
            <Tag data-skip="1">About me</Tag>
            <h2 id="about-title" className="rk-title">
                <Pop>Meet your driver</Pop>
            </h2>
            <div className="rk-text" data-few="1">
                {preface.paragraphs.map((p, i) => (
                    <p key={i}>
                        <Bits>{p}</Bits>
                    </p>
                ))}
            </div>
            <dl className="rk-stats" data-skip="6">
                {stats.map(([k, label]) => (
                    <div key={k}>
                        <dt>{label}</dt>
                        <dd>
                            <Roll value={profile.stats[k]} />
                        </dd>
                    </div>
                ))}
            </dl>
            <div className="rk-row">
                <Block as={TLink} to="/resume" tone="red">
                    Read my résumé
                </Block>
                <Block tone="paper" onClick={onMore} aria-haspopup="dialog" data-more hidden>
                    More about me
                </Block>
            </div>
        </Stop>
    );
};

export default About;
