import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import api from '../../utils/api';
import Page from '../Page';
import { useTitle } from '../lib';
import { excerpt, noteDate } from '../sections/Notes';

const BlogPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    useTitle('Notes');

    useEffect(() => {
        let alive = true;
        api.get('/blogs')
            .then((res) => alive && setBlogs((Array.isArray(res.data) ? res.data : []).filter((b) => b.published !== false)))
            .catch((err) => console.error('Error loading notes:', err))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, []);

    return (
        <Page depth={6000}>
            <header className="fx-head fx-page__head">
                <p className="fx-head__label">Notes</p>
                <h1 className="fx-head__title">Field notes</h1>
                <div className="fx-head__lede">
                    <p>Write-ups from the work: queues, scrapers, real-time systems and the occasional production fire.</p>
                </div>
            </header>

            {loading ? (
                <p className="fx-status">
                    Sounding the depths<span className="fx-dots" aria-hidden="true" />
                </p>
            ) : blogs.length === 0 ? (
                <div className="fx-empty">
                    <p className="fx-status">Nothing logged yet. The first notes are on their way down.</p>
                    <Link to={{ pathname: '/', hash: '#work' }} className="fx-btn fx-btn--line">
                        See the work instead <FiArrowRight aria-hidden="true" />
                    </Link>
                </div>
            ) : (
                <ol className="fx-entries fx-entries--page">
                    {blogs.map((post) => (
                        <li key={post._id || post.slug}>
                            <Link to={`/blog/${post.slug}`}>
                                <span className="fx-entries__meta fx-num">
                                    {noteDate(post.createdAt)}
                                    {post.tags?.slice(0, 3).map((t) => (
                                        <span key={t}>#{t}</span>
                                    ))}
                                </span>
                                <span className="fx-entries__title">{post.title}</span>
                                <span className="fx-entries__excerpt">{excerpt(post, 200)}</span>
                            </Link>
                        </li>
                    ))}
                </ol>
            )}
        </Page>
    );
};

export default BlogPage;
