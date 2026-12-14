import { useEffect, useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import api from '../../utils/api';
import Page, { PageHead } from './Page';
import { Slide } from '../sections/Notes';
import { Glass } from '../Shell';
import { TLink } from '../Wipe';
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
            <PageHead band="notes" label="Notes" title="Under the microscope">
                <p>Queues, scrapers, real-time systems and the occasional production fire, written down so the next one goes faster.</p>
            </PageHead>
            {loading ? (
                <p className="pr-status">
                    <span className="pr-status__dot" aria-hidden="true" /> Loading notes
                </p>
            ) : blogs.length === 0 ? (
                <div className="pr-empty" data-rv="rise">
                    <p className="pr-label">Nothing published yet</p>
                    <p>The first notes are being written. In the meantime, the work says plenty.</p>
                    <Glass as={TLink} tone="ink" to={{ pathname: '/', hash: '#work' }} label="Work">
                        See the work <FiArrowRight aria-hidden="true" />
                    </Glass>
                </div>
            ) : (
                <ul className="pr-slides" data-rv="kids">
                    {blogs.map((post, i) => (
                        <li key={post._id || post.slug}>
                            <Slide post={post} index={i} />
                        </li>
                    ))}
                </ul>
            )}
        </Page>
    );
};

export default BlogPage;
