import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Page from './Page';
import { renderMarkdown } from '../../utils/markdown';
import { noteDate, readTime, useTitle } from '../lib';

const BlogPost = () => {
    const { slug } = useParams();
    const [loaded, setLoaded] = useState({ slug: null, post: null });
    const loading = loaded.slug !== slug;
    const post = loading ? null : loaded.post;
    useTitle(post?.title || (loading ? 'Notes' : 'Note not found'));
    useEffect(() => {
        let alive = true;
        api.get(`/blogs/${slug}`)
            .then((res) => alive && setLoaded({ slug, post: res.data || null }))
            .catch(() => alive && setLoaded({ slug, post: null }));
        return () => {
            alive = false;
        };
    }, [slug]);
    return (
        <Page back={{ to: '/blog', label: 'All notes' }}>
            {loading ? (
                <p className="vl-muted" role="status">
                    Fetching the note
                </p>
            ) : !post ? (
                <>
                    <h1 className="vl-h2">That note isn’t here</h1>
                    <p className="vl-lede">The link may be old, or the note may have been taken down.</p>
                </>
            ) : (
                <article>
                    <p className="vl-muted">
                        {noteDate(post.createdAt)} · {readTime(post)}
                    </p>
                    <h1 className="vl-h2">{post.title}</h1>
                    {post.coverImage && <img className="vl-cover" src={post.coverImage} alt="" />}
                    <div className="vl-prose">{renderMarkdown(post.content)}</div>
                </article>
            )}
        </Page>
    );
};

export default BlogPost;
