import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { usePower } from '../Rack';
import { Dots } from '../controls';
import { TLink } from '../Shutter';
import { excerpt, noteDate, readTime } from '../lib';

export const useNotes = () => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let alive = true;
        api.get('/blogs')
            .then((res) => alive && setNotes((Array.isArray(res.data) ? res.data : []).filter((b) => b.published !== false)))
            .catch((err) => console.error('Error loading notes:', err))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, []);
    return { notes, loading };
};

/* The message log: every note, newest first, on the fluorescent display. */
const Log = ({ notes, loading }) => {
    const { on } = usePower();
    return (
        <div className={`mf-vfd mf-log ${on ? 'is-on' : ''}`} aria-busy={loading}>
            {loading || !notes.length ? (
                <p className={`mf-log__line mf-log__line--big ${loading ? 'is-waiting' : ''}`} role="status">
                    {loading ? 'Receiving…' : 'No messages yet.'}
                </p>
            ) : (
                <ol>
                    {notes.map((b, i) => (
                        <li key={b._id || b.slug} style={{ '--i': Math.min(i, 8) }}>
                            <TLink to={`/blog/${b.slug}`} label={b.title}>
                                <span className="mf-vfd__meta">
                                    <span>
                                        <Dots>{noteDate(b.createdAt)}</Dots>
                                    </span>
                                    <span>
                                        <Dots>{readTime(b)}</Dots>
                                    </span>
                                </span>
                                <b>
                                    <Dots>{b.title}</Dots>
                                </b>
                                <span className="mf-log__line">
                                    <Dots>{excerpt(b)}</Dots>
                                </span>
                            </TLink>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
};

export default Log;
