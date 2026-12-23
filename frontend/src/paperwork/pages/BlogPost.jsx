import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import api from '../../utils/api';
import { renderMarkdown } from '../../utils/markdown';
import Page from './Page';
import { TLink } from '../Turn';
import { NAME, noteDate, readTime, useTitle } from '../lib';

// Long lines of code scroll inside their own block, so the keyboard has to be able to get there.
const reachable = (text) => {
    text?.querySelectorAll('pre').forEach((block) => {
        block.tabIndex = 0;
    });
};

const BlogPost = () => {
    const { slug } = useParams();
    // The note that was loaded, and for which address: another address means it is still coming.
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
        <Page stock="green" code="SP‑7" title="Note" hindi="टिप्पणी" copy="Green copy: file for later" className="page--post" watch={`${slug}-${loading}-${!!post}`}>
            <div className="post__desk">
                <TLink to="/blog" className="post__back pw-btn pw-btn--line">
                    <FiArrowLeft aria-hidden="true" /> All notes
                </TLink>
                {loading ? (
                    <p className="page__wait pw-typed" role="status">
                        Looking in the file…
                    </p>
                ) : !post ? (
                    <article className="post" data-stock="white">
                        <h1 className="post__title">This note isn’t in the file</h1>
                        <p className="post__lead">The link may be old, or the note may have been taken out.</p>
                    </article>
                ) : (
                    <article className="post" data-stock="white" data-in="sheet">
                        <header className="post__head">
                            <p className="post__meta pw-typed">
                                <span>{noteDate(post.createdAt)}</span>
                                <span>{readTime(post)}</span>
                            </p>
                            <h1 className="post__title">{post.title}</h1>
                            {post.tags?.length > 0 && <p className="post__tags pw-typed">{post.tags.join(', ')}</p>}
                        </header>
                        {post.coverImage && (
                            <figure className="post__cover">
                                <img src={post.coverImage} alt="" />
                            </figure>
                        )}
                        <div className="post__text" ref={reachable}>
                            {renderMarkdown(post.content)}
                        </div>
                        <p className="post__sign pw-pen" aria-label={NAME}>
                            Shubhanshu
                        </p>
                    </article>
                )}
            </div>
        </Page>
    );
};

export default BlogPost;
