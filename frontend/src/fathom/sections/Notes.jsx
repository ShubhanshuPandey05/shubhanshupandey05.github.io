import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { Isobath, SectionHead } from './Head';
import { ZONES, useSeen } from '../lib';

export const noteDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const excerpt = (post, length = 170) =>
    post.excerpt || `${(post.content || '').replace(/[#>*`_[\]()-]/g, '').replace(/\s+/g, ' ').trim().slice(0, length)}…`;

// Only rendered when at least one note is published.
const Notes = ({ blogs, n }) => {
    const [ref, seen] = useSeen();
    return (
        <section id="notes" className="fx-sec fx-notes" data-depth="6000" aria-labelledby="notes-title">
            <Isobath zone={{ ...ZONES[4], to: 8000 }} />
            <div className={`fx-wrap fx-reveal ${seen ? 'is-seen' : ''}`} ref={ref}>
                <SectionHead id="notes" n={n} label="Notes" title="Field notes">
                    <p>Write-ups from the work: queues, scrapers, real-time systems and the occasional production fire.</p>
                </SectionHead>
                <ol className="fx-entries">
                    {blogs.slice(0, 3).map((post) => (
                        <li key={post._id || post.slug}>
                            <Link to={`/blog/${post.slug}`}>
                                <span className="fx-entries__meta fx-num">
                                    {noteDate(post.createdAt)}
                                    {post.tags?.slice(0, 2).map((t) => (
                                        <span key={t}>#{t}</span>
                                    ))}
                                </span>
                                <span className="fx-entries__title">{post.title}</span>
                                <span className="fx-entries__excerpt">{excerpt(post)}</span>
                            </Link>
                        </li>
                    ))}
                </ol>
                <p className="fx-work__more">
                    <Link to="/blog" className="fx-link">
                        All notes <FiArrowRight aria-hidden="true" />
                    </Link>
                </p>
            </div>
        </section>
    );
};

export default Notes;
