import { useEffect, useState } from 'react';
import api from '../../utils/api';
import Page from './Page';
import { Unit, usePower } from '../Rack';
import { Arrow, Key } from '../controls';
import { TLink } from '../Shutter';
import { dots, excerpt, noteDate, readTime, useTitle } from '../lib';

/* The message log: every note, newest first, on the fluorescent display. */
const Log = ({ blogs, loading }) => {
    const { on } = usePower();
    return (
        <div className={`mf-vfd mf-log ${on ? 'is-on' : ''}`} aria-busy={loading}>
            {loading ? (
                <p className="mf-log__wait" role="status">
                    Receiving…
                </p>
            ) : blogs.length === 0 ? (
                <div className="mf-log__none">
                    <p>No messages yet.</p>
                    <Key as={TLink} to={{ pathname: '/', hash: '#work' }} label="Work">
                        See the work instead <Arrow />
                    </Key>
                </div>
            ) : (
                <ol>
                    {blogs.map((b, i) => (
                        <li key={b._id || b.slug} style={{ '--i': Math.min(i, 8) }}>
                            <TLink to={`/blog/${b.slug}`} label={b.title}>
                                <span className="mf-vfd__meta">
                                    <span>{dots(noteDate(b.createdAt))}</span>
                                    <span>{dots(readTime(b))}</span>
                                </span>
                                <b>{dots(b.title)}</b>
                                <span className="mf-log__line">{dots(excerpt(b))}</span>
                            </TLink>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
};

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
            <Unit id="log" model="SP-606" name="Message centre" finish="black" fill early labelledby="log-title" watch={`${loading}-${blogs.length}`}>
                <div className="mf-log__main">
                    <div className="mf-log__top">
                        <h1 id="log-title" className="mf-title">
                            Messages.
                        </h1>
                        <p>Queues, scrapers, real-time systems and the occasional production fire, written down so the next one goes faster.</p>
                    </div>
                    <Log blogs={blogs} loading={loading} />
                </div>
            </Unit>
        </Page>
    );
};

export default BlogPage;
