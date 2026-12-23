import { useEffect, useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import api from '../../utils/api';
import Page, { PageHead } from './Page';
import { Chai } from '../drawings';
import { Block } from '../ui';
import { TLink } from '../Wipe';
import { excerpt, noteDate, readTime, useTitle } from '../lib';

/*
 * All notes: painted boards on ropes, one hanging from the other, the way shops in an old
 * bazaar stack their signs.
 */
const TONES = ['paper', 'rani', 'blue', 'yellow', 'green'];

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
        <Page sky="notes" watch={`${loading}-${blogs.length}`} className="rk-sub--notes">
            <div className="rk-notesintro">
                <PageHead title="Notes over chai">
                    <p className="rk-lede" data-rise>
                        Things I learned building and running software, written down while the tea was still hot.
                    </p>
                </PageHead>
                <Chai />
            </div>
            {loading ? (
                <p className="rk-wait" role="status">
                    Putting the kettle on
                </p>
            ) : blogs.length === 0 ? (
                <div className="rk-board rk-board--paper" data-rise>
                    <div className="rk-board__in">
                        <h2>The kettle is still on</h2>
                        <p>Nothing is published yet. Until then, the work says plenty.</p>
                        <Block as={TLink} to={{ pathname: '/', hash: '#work' }} label="Work" tone="red">
                            See the work <FiArrowRight aria-hidden="true" />
                        </Block>
                    </div>
                </div>
            ) : (
                <ul className="rk-boards">
                    {blogs.map((post, i) => (
                        <li key={post._id || post.slug} className={`rk-board rk-board--${TONES[i % TONES.length]}`} data-rise>
                            <TLink to={`/blog/${post.slug}`} label="Note" className="rk-board__in">
                                <span className="rk-board__date">
                                    {noteDate(post.createdAt, 'long')}, {readTime(post)}
                                </span>
                                <h2>{post.title}</h2>
                                <p>{excerpt(post)}</p>
                            </TLink>
                        </li>
                    ))}
                </ul>
            )}
        </Page>
    );
};

export default BlogPage;
