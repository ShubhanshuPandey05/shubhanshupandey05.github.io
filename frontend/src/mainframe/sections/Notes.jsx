import { Unit, usePower } from '../Rack';
import { Arrow, Dots, Key } from '../controls';
import { TLink } from '../Shutter';
import { noteDate, readTime } from '../lib';

/* The latest notes on a vacuum fluorescent display: every line is a link. */
const Lines = ({ blogs }) => {
    const { on } = usePower();
    return (
        <div className="mf-notes__main">
            <div className="mf-notes__side">
                <h2 id="notes-title" className="mf-title">
                    Messages.
                </h2>
                <p>Things I worked out while building, written down before I forgot them.</p>
                <Key as={TLink} to="/blog" label="Notes" tone="cream">
                    All {blogs.length} notes <Arrow />
                </Key>
            </div>
            <div className={`mf-vfd ${on ? 'is-on' : ''}`}>
                <ol>
                    {blogs.slice(0, 3).map((b, i) => (
                        <li key={b._id || b.slug} style={{ '--i': i }}>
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
                            </TLink>
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    );
};

const Notes = ({ blogs }) => {
    if (!blogs.length) return null;
    return (
        <Unit id="notes" model="SP-606" name="Message centre" finish="black" u={3} labelledby="notes-title" className="mf-notes" watch={blogs.length}>
            <Lines blogs={blogs} />
        </Unit>
    );
};

export default Notes;
