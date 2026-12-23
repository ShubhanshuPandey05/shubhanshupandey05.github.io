import '../css/notes.css';
import Kit from '../kit/Kit';
import Sheet from '../Sheet';
import { TLink } from '../Turn';
import { Cell, FormHead } from '../ui';
import { excerpt, noteDate, readTime } from '../lib';

// One note on a ruled index card.
export const NoteCard = ({ post, i = 0 }) => (
    <TLink to={`/blog/${post.slug}`} className="note" data-stock="white" style={{ '--r': [-1.6, 1.1, -0.7, 1.7][i % 4] }}>
        <span className="note__meta pw-typed">
            {noteDate(post.createdAt)}
            {readTime(post) && <span>{readTime(post)}</span>}
        </span>
        <span className="note__title">{post.title}</span>
        <span className="note__text">{excerpt(post, 150)}</span>
    </TLink>
);

// Only in the pad once something has been published.
const Notes = ({ posts, sheet, order }) => (
    <Sheet id="notes" stock="green" order={order} hold={6} className="notes" labelledby="notes-title">
        <div className="pw-wrap">
            <div className="form">
                <FormHead id="notes-title" code="SP‑7" title="Notes" hindi="टिप्पणियाँ" copy="Green copy: file for later" sheet={sheet} />
                <Cell className="notes__top">
                    <Kit className="notes__word" data-in="print" tight>
                        notes
                    </Kit>
                    <TLink to="/blog" className="pw-btn">
                        All {posts.length} {posts.length === 1 ? 'note' : 'notes'}
                    </TLink>
                </Cell>
                <div className="notes__cards" data-in="kids">
                    {posts.slice(0, 3).map((post, i) => (
                        <NoteCard key={post._id || post.slug} post={post} i={i} />
                    ))}
                </div>
            </div>
        </div>
    </Sheet>
);

export default Notes;
