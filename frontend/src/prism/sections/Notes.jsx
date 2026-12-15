import { useRef } from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import { SectionHead } from '../ui';
import { TLink } from '../Wipe';
import { useReveals } from '../reveal';
import { excerpt, hashString, noteDate } from '../lib';

/*
 * Notes, as slides under a microscope. Each one carries a specimen: Newton's rings, the
 * coloured bands thin films make in light (a soap bubble, oil on water), drawn from the
 * note's title so every note has its own. Pointing at a slide moves it under the lens and
 * the rings spread.
 */
export const Specimen = ({ seed = '' }) => {
    const h = hashString(seed);
    const style = {
        '--r0': `${5 + (h % 5)}px`,
        '--rot': `${h % 360}deg`,
        '--cx': `${40 + (h % 21)}%`,
        '--cy': `${38 + ((h >> 5) % 25)}%`,
    };
    return <span className="pr-specimen" style={style} aria-hidden="true" />;
};

export const readTime = (post) => {
    const words = String(post.content || post.excerpt || '').split(/\s+/).filter(Boolean).length;
    return `${Math.max(1, Math.round(words / 220))} min read`;
};

export const Slide = ({ post, index }) => (
    <TLink to={`/blog/${post.slug}`} label="Note" className="pr-slide">
        <span className="pr-slide__label" aria-hidden="true">
            <span>No. {String(index + 1).padStart(2, '0')}</span>
            <span>{noteDate(post.createdAt)}</span>
        </span>
        <span className="pr-slide__stage">
            <Specimen seed={post.title} />
        </span>
        <span className="pr-slide__text">
            <span className="pr-slide__meta">
                {noteDate(post.createdAt)} · {readTime(post)}
            </span>
            <strong className="pr-slide__title">{post.title}</strong>
            <span className="pr-slide__excerpt">{excerpt(post, 150)}</span>
        </span>
        <FiArrowUpRight className="pr-slide__go" aria-hidden="true" />
    </TLink>
);

const Notes = ({ blogs, n }) => {
    const root = useRef(null);
    useReveals(root, blogs);
    const latest = blogs.slice(0, 3);
    return (
        <section id="notes" ref={root} className="pr-section pr-notes" aria-labelledby="notes-title">
            <div className="pr-wrap">
                <SectionHead id="notes" n={n} label="Notes" title="Under the microscope" note="Things I wrote down while building, so the next person does not have to find them out the hard way." />
                <ul className="pr-slides" data-rv="kids">
                    {latest.map((post, i) => (
                        <li key={post._id || post.slug}>
                            <Slide post={post} index={i} />
                        </li>
                    ))}
                </ul>
                <p className="pr-notes__all">
                    <TLink to="/blog" label="Notes" className="pr-link">
                        All notes <FiArrowUpRight aria-hidden="true" />
                    </TLink>
                </p>
            </div>
        </section>
    );
};

export default Notes;
