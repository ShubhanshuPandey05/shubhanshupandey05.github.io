import { useEffect, useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import api from '../../utils/api';
import Page, { PageHead } from './Page';
import { NoteList } from '../sections/Notes';
import { TLink } from '../Cut';
import { MagnetButton } from '../Shell';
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
        <Page watch={`${loading}-${blogs.length}`}>
            <PageHead label="Notes" title="Written *down*.">
                <p>Queues, scrapers, real-time systems and the occasional production fire, written down so the next one goes faster.</p>
            </PageHead>
            {loading ? (
                <p className="kn-status">
                    Loading notes<span className="kn-dots" aria-hidden="true" />
                </p>
            ) : blogs.length === 0 ? (
                <div className="kn-empty" data-rv="fade">
                    <p className="kn-label">Nothing published yet</p>
                    <p>The first notes are being written. In the meantime, the work says plenty.</p>
                    <MagnetButton as={TLink} to={{ pathname: '/', hash: '#work' }} label="Work" className="kn-btn kn-btn--accent">
                        See the work <FiArrowRight aria-hidden="true" />
                    </MagnetButton>
                </div>
            ) : (
                <NoteList posts={blogs} long />
            )}
        </Page>
    );
};

export default BlogPage;
