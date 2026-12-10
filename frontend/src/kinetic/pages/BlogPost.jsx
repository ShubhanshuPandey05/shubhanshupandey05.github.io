import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Page, { PageHead } from './Page';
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

    const date = post?.createdAt ? new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

    return (
        <Page narrow back={{ to: '/blog', label: 'All notes' }} watch={`${slug}-${loading}-${!!post}`}>
            {loading ? (
                <p className="kn-status">
                    Loading the note<span className="kn-dots" aria-hidden="true" />
                </p>
            ) : !post ? (
                <PageHead label="Notes" title="Note not found.">
                    <p>The link may be old, or the note may have been taken down.</p>
                </PageHead>
            ) : (
                <article className="kn-article">
                    <PageHead
                        label={
                            <>
                                {date && <time dateTime={post.createdAt}>{date}</time>}
                                {post.tags?.map((t) => (
                                    <span key={t} className="kn-article__tag">
                                        #{t}
                                    </span>
                                ))}
                            </>
                        }
                        title={post.title}
                    />
                    {post.coverImage && (
                        <figure className="kn-article__cover" data-rv="clip">
                            <img src={post.coverImage} alt="" />
                        </figure>
                    )}
                    <div className="kn-prose" data-rv="fade">
                        {renderMarkdown(post.content)}
                    </div>
                </article>
            )}
        </Page>
    );
};

export default BlogPost;
