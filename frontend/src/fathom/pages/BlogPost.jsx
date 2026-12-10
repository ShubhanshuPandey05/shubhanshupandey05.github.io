import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Page from '../Page';
import { renderMarkdown } from '../../utils/markdown';
import { useTitle } from '../lib';

const BlogPost = () => {
    const { slug } = useParams();
    // The note that was loaded, and for which slug: a different slug means it is still loading.
    const [loaded, setLoaded] = useState({ slug: null, post: null });
    const loading = loaded.slug !== slug;
    const post = loading ? null : loaded.post;
    useTitle(post?.title || (loading ? 'Notes' : 'Note not found'));

    useEffect(() => {
        let alive = true;
        api.get(`/blogs/${slug}`)
            .then((res) => alive && setLoaded({ slug, post: res.data || null }))
            .catch((err) => {
                console.error('Error loading note:', err);
                if (alive) setLoaded({ slug, post: null });
            });
        return () => {
            alive = false;
        };
    }, [slug]);

    const date = post?.createdAt
        ? new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
        : '';

    return (
        <Page depth={6000} narrow back={{ to: '/blog', label: 'All notes' }}>
            {loading ? (
                <p className="fx-status">
                    Bringing the note up<span className="fx-dots" aria-hidden="true" />
                </p>
            ) : !post ? (
                <header className="fx-head fx-page__head">
                    <p className="fx-head__label">Notes</p>
                    <h1 className="fx-head__title">Note not found.</h1>
                    <div className="fx-head__lede">
                        <p>The link may be old, or the note may have been taken down.</p>
                    </div>
                </header>
            ) : (
                <article className="fx-article">
                    <header className="fx-head fx-page__head">
                        <p className="fx-head__label fx-num">
                            {date && <time dateTime={post.createdAt}>{date}</time>}
                            {post.tags?.map((t) => (
                                <span key={t} className="fx-article__tag">
                                    #{t}
                                </span>
                            ))}
                        </p>
                        <h1 className="fx-head__title">{post.title}</h1>
                    </header>
                    {post.coverImage && <img className="fx-article__cover" src={post.coverImage} alt="" />}
                    <div className="fx-prose fx-article__body">{renderMarkdown(post.content)}</div>
                </article>
            )}
        </Page>
    );
};

export default BlogPost;
