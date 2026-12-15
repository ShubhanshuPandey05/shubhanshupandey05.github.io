import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Page, { PageHead } from './Page';
import { Specimen, readTime } from '../sections/Notes';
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
                <p className="pr-status">
                    <span className="pr-status__dot" aria-hidden="true" /> Loading the note
                </p>
            ) : !post ? (
                <PageHead band="notes" label="Notes" title="Note not found">
                    <p>The link may be old, or the note may have been taken down.</p>
                </PageHead>
            ) : (
                <article className="pr-article">
                    <div className="pr-article__specimen" aria-hidden="true">
                        <Specimen seed={post.title} />
                    </div>
                    <PageHead band="notes" label={[date, readTime(post)].filter(Boolean).join(' · ')} title={post.title}>
                        {post.tags?.length > 0 && (
                            <ul className="pr-article__tags">
                                {post.tags.map((t) => (
                                    <li key={t} className="pr-chip">
                                        {t}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </PageHead>
                    {post.coverImage && (
                        <figure className="pr-article__cover" data-rv="rise">
                            <img src={post.coverImage} alt="" />
                        </figure>
                    )}
                    <div className="pr-prose" data-rv="rise">
                        {renderMarkdown(post.content)}
                    </div>
                </article>
            )}
        </Page>
    );
};

export default BlogPost;
