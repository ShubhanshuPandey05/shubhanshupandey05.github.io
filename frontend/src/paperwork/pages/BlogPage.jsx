import { useEffect, useState } from 'react';
import api from '../../utils/api';
import Page from './Page';
import { NoteCard } from '../sections/Notes';
import { TLink } from '../Turn';
import { useTitle } from '../lib';

const BlogPage = () => {
    const [posts, setPosts] = useState(null);
    useTitle('Notes');

    useEffect(() => {
        let alive = true;
        api.get('/blogs')
            .then((res) => alive && setPosts((Array.isArray(res.data) ? res.data : []).filter((b) => b.published !== false)))
            .catch((err) => {
                console.error('Error loading notes:', err);
                if (alive) setPosts([]);
            });
        return () => {
            alive = false;
        };
    }, []);

    return (
        <Page
            stock="green"
            code="SP‑7"
            title="Notes"
            hindi="टिप्पणियाँ"
            copy="Green copy: file for later"
            word="notes"
            lead="Queues, real-time systems and the occasional night in production, written down so the next one goes faster."
            watch={posts}
        >
            {posts === null ? (
                <p className="page__wait pw-typed" role="status">
                    Looking in the file…
                </p>
            ) : posts.length ? (
                <div className="notes__cards" data-in="kids">
                    {posts.map((post, i) => (
                        <NoteCard key={post._id || post.slug} post={post} i={i} />
                    ))}
                </div>
            ) : (
                <div className="notes__cards">
                    <div className="note note--blank" style={{ '--r': -1.4 }} data-in="rise">
                        <span className="note__meta pw-typed">No date yet</span>
                        <span className="note__title">Nothing filed so far</span>
                        <span className="note__text">
                            The first notes are being written. Until then, <TLink to={{ pathname: '/', hash: '#work' }}>the work</TLink> says plenty.
                        </span>
                    </div>
                </div>
            )}
        </Page>
    );
};

export default BlogPage;
