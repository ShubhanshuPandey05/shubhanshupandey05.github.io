import { useRef } from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import { TLink } from '../Cut';
import { Roll, Split } from '../type';
import { useReveals } from '../reveal';
import { excerpt, noteDate } from '../lib';

// Rows that fill with colour from the left as the pointer arrives, title rolling over.
export const NoteList = ({ posts, long = false }) => (
    <ol className="kn-notes__list" data-rv="kids">
        {posts.map((post, i) => (
            <li key={post._id || post.slug}>
                <TLink to={`/blog/${post.slug}`} label="Note" className="kn-note kn-roll-host" data-cursor="Read">
                    <span className="kn-note__n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="kn-note__date">{noteDate(post.createdAt)}</span>
                    <span className="kn-note__title">
                        <Roll wrap>{post.title}</Roll>
                    </span>
                    <span className="kn-note__excerpt">{excerpt(post, long ? 220 : 150)}</span>
                    <span className="kn-note__go" aria-hidden="true">
                        <FiArrowUpRight />
                    </span>
                </TLink>
            </li>
        ))}
    </ol>
);

// Only rendered once something is published.
const Notes = ({ blogs, n }) => {
    const root = useRef(null);
    useReveals(root, blogs);
    return (
        <section id="notes" className="kn-notes" ref={root} data-scene="base" aria-labelledby="kn-notes-title">
            <div className="kn-wrap">
                <header className="kn-sec-head kn-sec-head--row">
                    <div>
                        <p className="kn-label kn-sec-label" data-rv="fade">
                            <span>({n})</span> Notes
                        </p>
                        <h2 id="kn-notes-title" className="kn-sec-title" data-rv="chars">
                            <Split by="chars" text="Written *down*" />
                        </h2>
                    </div>
                    <TLink to="/blog" className="kn-link kn-roll-host" data-rv="fade">
                        <Roll>All notes</Roll> <FiArrowUpRight aria-hidden="true" />
                    </TLink>
                </header>
                <NoteList posts={blogs.slice(0, 3)} />
            </div>
        </section>
    );
};

export default Notes;
