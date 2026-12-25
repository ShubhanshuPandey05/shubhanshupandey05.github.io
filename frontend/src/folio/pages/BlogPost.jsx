import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Page, { PageHead } from '../Page';
import { postDate } from '../sections/Writing';
import { renderMarkdown } from '../../utils/markdown';
import { useTitle } from '../lib';

const BlogPost = () => {
    const { slug } = useParams();
    // The post that was loaded, and for which slug: a different slug means it is still loading.
    const [loaded, setLoaded] = useState({ slug: null, post: null });
    const loading = loaded.slug !== slug;
    const post = loading ? null : loaded.post;
    useTitle(post?.title || (loading ? 'Writing' : 'Post not found'));

    useEffect(() => {
        let alive = true;
        api.get(`/blogs/${slug}`)
            .then((res) => alive && setLoaded({ slug, post: res.data || null }))
            .catch((err) => {
                console.error('Error loading post:', err);
                if (alive) setLoaded({ slug, post: null });
            });
        return () => {
            alive = false;
        };
    }, [slug]);

    return (
        <Page back={{ to: '/blog', label: 'All writing' }}>
            {loading ? (
                <p className="fo-status-line" role="status">
                    Loading the post…
                </p>
            ) : !post ? (
                <PageHead title="This post isn’t here.">
                    <p>The link may be old, or the post may have been taken down.</p>
                </PageHead>
            ) : (
                <article className="fo-article">
                    <PageHead
                        title={post.title}
                        meta={
                            (post.createdAt || post.tags?.length) && (
                                <>
                                    {post.createdAt && <time dateTime={post.createdAt}>{postDate(post.createdAt)}</time>}
                                    {post.tags?.map((t) => (
                                        <span key={t}>#{t}</span>
                                    ))}
                                </>
                            )
                        }
                    />
                    {post.coverImage && <img className="fo-article__cover" src={post.coverImage} alt="" />}
                    <div className="fo-prose">{renderMarkdown(post.content)}</div>
                </article>
            )}
        </Page>
    );
};

export default BlogPost;
