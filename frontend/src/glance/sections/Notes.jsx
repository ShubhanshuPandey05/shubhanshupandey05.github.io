import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import Head from './Head';

export const noteDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export const excerpt = (post, length = 180) => {
    if (post.excerpt) return post.excerpt;
    const text = (post.content || '')
        .replace(/[#>*`_[\]()-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    return text.length > length ? `${text.slice(0, length).trim()}…` : text;
};

export const NoteList = ({ posts }) => (
    <ol className="gl-notes">
        {posts.map((post) => (
            <li key={post._id || post.slug}>
                <Link to={`/blog/${post.slug}`} className="gl-note">
                    <span className="gl-note__date">{noteDate(post.createdAt)}</span>
                    <span className="gl-note__body">
                        <span className="gl-note__title">{post.title}</span>
                        <span className="gl-note__excerpt">{excerpt(post)}</span>
                    </span>
                    <FiArrowRight aria-hidden="true" className="gl-note__go" />
                </Link>
            </li>
        ))}
    </ol>
);

// Only on the home page once something is published.
const Notes = ({ blogs, n }) => (
    <section id="notes" className="gl-sec gl-notes-sec" aria-labelledby="notes-title">
        <div className="gl-wrap">
            <Head n={n} q="Do you write?" id="notes-title" title="Notes from the work.">
                <p>
                    <Link to="/blog" className="gl-link">
                        All notes <FiArrowRight aria-hidden="true" />
                    </Link>
                </p>
            </Head>
            <NoteList posts={blogs.slice(0, 3)} />
        </div>
    </section>
);

export default Notes;
