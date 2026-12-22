import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Page, { PageHead } from './Page';
import { Beads, Tag } from '../ui';
import { renderMarkdown } from '../../utils/markdown';
import { noteDate, readTime, useTitle } from '../lib';

const BlogPost = () => {
    const { slug } = useParams();
    const body = useRef(null);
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

    return (
        <Page sky="notes" back={{ to: '/blog', label: 'All notes' }} watch={`${slug}-${loading}-${!!post}`} marks={body} className="rk-sub--note">
            {loading ? (
                <p className="rk-wait" role="status">
                    Fetching the note
                </p>
            ) : !post ? (
                <PageHead title="That note isn’t here">
                    <p className="rk-lede" data-rise>
                        The link may be old, or the note may have been taken down. The others are one stop back.
                    </p>
                </PageHead>
            ) : (
                <article>
                    <PageHead title={post.title}>
                        <div className="rk-byline" data-rise>
                            <Tag tone="green">{[noteDate(post.createdAt, 'long'), readTime(post)].filter(Boolean).join(', ')}</Tag>
                            {post.tags?.length > 0 && <Beads items={post.tags} label="Tags" />}
                        </div>
                    </PageHead>
                    <div className="rk-board rk-board--paper rk-board--long" data-rise>
                        <div className="rk-board__in">
                            {post.coverImage && <img className="rk-cover" src={post.coverImage} alt="" />}
                            <div className="rk-prose" ref={body}>
                                {renderMarkdown(post.content)}
                            </div>
                        </div>
                    </div>
                </article>
            )}
        </Page>
    );
};

export default BlogPost;
