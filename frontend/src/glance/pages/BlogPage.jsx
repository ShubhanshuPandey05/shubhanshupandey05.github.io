import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import api from '../../utils/api';
import Page, { PageHead } from '../Page';
import { NoteList } from '../sections/Notes';
import { useTitle } from '../lib';

const BlogPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [state, setState] = useState('loading');
    useTitle('Notes');

    useEffect(() => {
        let alive = true;
        api.get('/blogs')
            .then((res) => {
                if (!alive) return;
                setBlogs((Array.isArray(res.data) ? res.data : []).filter((b) => b.published !== false));
                setState('ready');
            })
            .catch(() => alive && setState('failed'));
        return () => {
            alive = false;
        };
    }, []);

    return (
        <Page>
            <PageHead q="Do you write?" title="Notes from the work.">
                <p>Write-ups on apps, APIs and voice AI: what I built, what broke and what I’d do again.</p>
            </PageHead>
            {state === 'loading' ? (
                <p className="gl-wait">Loading notes…</p>
            ) : state === 'failed' ? (
                <div className="gl-empty">
                    <p className="gl-empty__title">The notes couldn’t be loaded.</p>
                    <p>Check your connection and try again in a moment.</p>
                    <button type="button" className="gl-btn gl-btn--line" onClick={() => window.location.reload()}>
                        Try again
                    </button>
                </div>
            ) : blogs.length === 0 ? (
                <div className="gl-empty">
                    <p className="gl-empty__title">Nothing published yet.</p>
                    <p>The first notes are being written. Until then, the projects say the most.</p>
                    <Link to={{ pathname: '/', hash: '#work' }} className="gl-btn gl-btn--ink">
                        See the projects <FiArrowRight aria-hidden="true" />
                    </Link>
                </div>
            ) : (
                <NoteList posts={blogs} />
            )}
        </Page>
    );
};

export default BlogPage;
