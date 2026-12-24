import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Page from './Page';
import { excerpt, noteDate, readTime, useTitle } from '../lib';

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
        <Page>
            <p className="vl-hand">pinned up at the shrine</p>
            <h1 className="vl-h2">Notes</h1>
            <p className="vl-lede">Things learned building and running software, written down along the way.</p>
            {loading ? (
                <p className="vl-muted" role="status">
                    Fetching the notes
                </p>
            ) : blogs.length === 0 ? (
                <p>Nothing is published yet. Until then, the work in the valley says plenty.</p>
            ) : (
                <ul className="vl-notes">
                    {blogs.map((post) => (
                        <li key={post._id || post.slug}>
                            <Link to={`/blog/${post.slug}`}>
                                <span className="vl-muted">
                                    {noteDate(post.createdAt)} · {readTime(post)}
                                </span>
                                <strong>{post.title}</strong>
                                <span>{excerpt(post)}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Page>
    );
};

export default BlogPage;
