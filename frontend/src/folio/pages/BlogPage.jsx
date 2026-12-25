import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Page, { PageHead } from '../Page';
import { PostList } from '../sections/Writing';
import { useTitle } from '../lib';

const BlogPage = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    useTitle('Writing');

    useEffect(() => {
        let alive = true;
        api.get('/blogs')
            .then((res) => {
                if (!alive) return;
                const list = (Array.isArray(res.data) ? res.data : []).filter((b) => b.published !== false);
                setPosts(list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)));
            })
            .catch((err) => console.error('Error loading posts:', err))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, []);

    return (
        <Page>
            <PageHead title="Writing">
                <p>Notes from the work: apps, APIs, voice AI, and what went wrong on the way.</p>
            </PageHead>
            {loading ? (
                <p className="fo-status-line" role="status">
                    Loading posts…
                </p>
            ) : posts.length === 0 ? (
                <div className="fo-empty">
                    <p>Nothing is published yet.</p>
                    <p>Until the first post is out, the projects say the most about the work.</p>
                    <Link to={{ pathname: '/', hash: '#work' }} className="fo-btn fo-btn--line">
                        See the projects
                    </Link>
                </div>
            ) : (
                <PostList posts={posts} />
            )}
        </Page>
    );
};

export default BlogPage;
