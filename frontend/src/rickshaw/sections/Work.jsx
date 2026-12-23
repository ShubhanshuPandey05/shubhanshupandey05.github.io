import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import { Beads, Block, Pop, Stop, Tag } from '../ui';
import { host } from '../lib';

/*
 * The projects, one stop each. The building tells what it is; the text says why it was
 * worth building, and the door leads to the whole story.
 */
const TONES = ['maroon', 'blue', 'green', 'rani', 'maroon'];

const Work = ({ projects, onOpen }) => (
    <section id="work" aria-label="Work">
        <h2 className="rk-sr">Work</h2>
        {projects.map((p, i) => (
            <Stop key={p.k} as="article" id={`project:${p.k}`} aria-labelledby={`project-${p.k}`}>
                <Tag tone={TONES[i % TONES.length]}>{[p.kicker, p.year].filter(Boolean).join(', ')}</Tag>
                <h3 id={`project-${p.k}`} className={`rk-title ${p.title.length > 20 ? 'rk-title--long' : ''}`}>
                    <Pop>{p.title}</Pop>
                </h3>
                {p.deck && <p className="rk-lede">{p.deck}</p>}
                {p.techStack?.length > 0 && <Beads items={p.techStack} max={7} label="Built with" data-skip="6" />}
                <div className="rk-row">
                    <Block tone="red" onClick={() => onOpen(p.k)} aria-haspopup="dialog">
                        Look inside
                    </Block>
                    {p.liveUrl ? (
                        <Block as="a" tone="paper" href={p.liveUrl} target="_blank" rel="noreferrer" title={host(p.liveUrl)}>
                            Visit it live <FiArrowUpRight aria-hidden="true" />
                        </Block>
                    ) : (
                        p.githubUrl && (
                            <Block as="a" tone="paper" href={p.githubUrl} target="_blank" rel="noreferrer">
                                <FiGithub aria-hidden="true" /> Source
                            </Block>
                        )
                    )}
                </div>
            </Stop>
        ))}
    </section>
);

export default Work;
