import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import api from '../../utils/api';
import Page, { PageHead } from '../Page';
import { NoteList } from '../sections/Notes';
import { useTitle } from '../lib';

const BlogPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    useTitle('Notes');

    useEffect(() => {
        let alive = true;
        api.get('/blogs')
            .then((res) => alive && setBlogs((Array.isArray(res.data) ? res.data : []).filter((b) => b.published !== false)))
            .catch((err) => console.error('Error loading notes:', err))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, []);

    return (
        <Page>
            <PageHead label="Notes" title="Write-ups from the work.">
                <p>Queues, scrapers, real-time systems and the occasional production fire, written down so the next one goes faster.</p>
            </PageHead>
            {loading ? (
                <p className="mo-status-line">
                    Loading notes<span className="mo-dots" aria-hidden="true" />
                </p>
            ) : blogs.length === 0 ? (
                <div className="mo-empty mo-tile">
                    <p className="mo-label">Nothing published yet</p>
                    <p>The first notes are being written. In the meantime, the work says plenty.</p>
                    <Link to={{ pathname: '/', hash: '#work' }} className="mo-btn mo-btn--ink">
                        See the work <FiArrowRight aria-hidden="true" />
                    </Link>
                </div>
            ) : (
                <NoteList posts={blogs} long />
            )}
        </Page>
    );
};

export default BlogPage;
