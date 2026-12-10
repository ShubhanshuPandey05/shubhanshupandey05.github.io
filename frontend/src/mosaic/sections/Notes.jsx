import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import SectionHead from './Head';
import { useSeen } from '../lib';

export const noteDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export const excerpt = (post, length = 160) =>
    post.excerpt || `${(post.content || '').replace(/[#>*`_[\]()-]/g, '').replace(/\s+/g, ' ').trim().slice(0, length)}…`;

export const NoteList = ({ posts, long = false }) => (
    <ol className="mo-notes">
        {posts.map((post) => (
            <li key={post._id || post.slug}>
                <Link to={`/blog/${post.slug}`} className="mo-note">
                    <span className="mo-note__date">{noteDate(post.createdAt)}</span>
                    <span className="mo-note__title">{post.title}</span>
                    <span className="mo-note__excerpt">{excerpt(post, long ? 220 : 160)}</span>
                    <span className="mo-note__tags">
                        {post.tags?.slice(0, 3).map((t) => (
                            <span key={t}>#{t}</span>
                        ))}
                    </span>
                    <span className="mo-row__go" aria-hidden="true">
                        <FiArrowUpRight />
                    </span>
                </Link>
            </li>
        ))}
    </ol>
);

// Only rendered once something is published.
const Notes = ({ blogs, n }) => {
    const [ref, seen] = useSeen();
    return (
        <section id="notes" className="mo-sec mo-notes-sec" aria-labelledby="notes-title">
            <div className="mo-wrap">
                <SectionHead
                    n={n}
                    label="Notes"
                    titleId="notes-title"
                    title="Write-ups from the work."
                    aside={
                        <Link to="/blog" className="mo-link">
                            All notes <FiArrowRight aria-hidden="true" />
                        </Link>
                    }
                />
                <div className={`mo-rise ${seen ? 'is-seen' : ''}`} ref={ref}>
                    <NoteList posts={blogs.slice(0, 3)} />
                </div>
            </div>
        </section>
    );
};

export default Notes;
