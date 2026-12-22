import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import { renderMarkdown } from '../../utils/markdown';
import Page from './Page';
import { Unit } from '../Rack';
import { Arrow, Key } from '../controls';
import { TLink } from '../Shutter';
import { noteDate, readTime, useTitle } from '../lib';

const Back = () => (
    <Key as={TLink} to="/blog" label="Notes" className="mf-note__back">
        <Arrow dir="left" /> All notes
    </Key>
);

const BlogPost = () => {
    const { slug } = useParams();
    // The note that was loaded, and for which slug: a different slug means it is still loading.
    const [loaded, setLoaded] = useState({ slug: null, post: null });
    const [images, setImages] = useState(0); // pictures change the height of the panel as they arrive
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
        <Page>
            <Unit
                id="note"
                as={post ? 'article' : 'section'}
                model="SP-606"
                name="Message"
                finish="cream"
                fill
                early
                powered={false}
                labelledby={loading ? undefined : 'note-title'}
                watch={`${slug}-${loading}-${!!post}-${images}`}
            >
                {loading ? (
                    <p className="mf-note__wait" role="status">
                        Receiving…
                    </p>
                ) : !post ? (
                    <div className="mf-note__none">
                        <h1 id="note-title" className="mf-title">
                            That message never arrived.
                        </h1>
                        <p className="mf-copy">The link may be old, or the note may have been taken down.</p>
                        <Back />
                    </div>
                ) : (
                    <div className="mf-note" onLoadCapture={() => setImages((n) => n + 1)}>
                        <header className="mf-note__head">
                            <h1 id="note-title" className="mf-title">
                                {post.title}
                            </h1>
                            <p>
                                {post.createdAt && <time dateTime={new Date(post.createdAt).toISOString()}>{noteDate(post.createdAt, true)}</time>}
                                <span>{readTime(post)}</span>
                            </p>
                            {post.tags?.length > 0 && (
                                <ul aria-label="Tags">
                                    {post.tags.map((t) => (
                                        <li key={t}>{t}</li>
                                    ))}
                                </ul>
                            )}
                            <Back />
                        </header>
                        <div className="mf-note__body">
                            {post.coverImage && (
                                <figure className="mf-note__cover">
                                    <img src={post.coverImage} alt="" />
                                </figure>
                            )}
                            <div className="mf-prose">{renderMarkdown(post.content)}</div>
                        </div>
                    </div>
                )}
            </Unit>
        </Page>
    );
};

export default BlogPost;
