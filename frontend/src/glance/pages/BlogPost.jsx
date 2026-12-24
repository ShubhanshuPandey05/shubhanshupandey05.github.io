import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Page, { PageHead } from '../Page';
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
            .catch(() => alive && setLoaded({ slug, post: null }));
        return () => {
            alive = false;
        };
    }, [slug]);

    const date = post?.createdAt
        ? new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
        : '';

    return (
        <Page narrow back={{ to: '/blog', label: 'All notes' }}>
            {loading ? (
                <p className="gl-wait">Loading the note…</p>
            ) : !post ? (
                <PageHead title="Note not found.">
                    <p>The link may be old, or the note may have been taken down.</p>
                </PageHead>
            ) : (
                <article className="gl-article">
                    <PageHead
                        q={
                            <>
                                {date && <time dateTime={post.createdAt}>{date}</time>}
                                {post.tags?.map((t) => (
                                    <span key={t} className="gl-article__tag">
                                        #{t}
                                    </span>
                                ))}
                            </>
                        }
                        title={post.title}
                    />
                    {post.coverImage && <img className="gl-article__cover" src={post.coverImage} alt="" />}
                    <div className="gl-prose">{renderMarkdown(post.content)}</div>
                </article>
            )}
        </Page>
    );
};

export default BlogPost;
