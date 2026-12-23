import { Block, Pop, Stop, Tag } from '../ui';
import { TLink } from '../Wipe';
import { noteDate, readTime } from '../lib';

/* The latest notes, over a glass of chai. */
const Notes = ({ blogs }) => (
    <Stop id="notes" anchor="notes" aria-labelledby="notes-title">
        <Tag tone="green" data-skip="1">
            Tea break
        </Tag>
        <h2 id="notes-title" className="rk-title">
            <Pop>Notes over chai</Pop>
        </h2>
        <ul className="rk-notes" data-few="2">
            {blogs.slice(0, 3).map((post) => (
                <li key={post._id || post.slug}>
                    <TLink to={`/blog/${post.slug}`} label="Note">
                        <strong>{post.title}</strong>
                        <span>
                            {noteDate(post.createdAt)}, {readTime(post)}
                        </span>
                    </TLink>
                </li>
            ))}
        </ul>
        <div className="rk-row">
            <Block as={TLink} to="/blog" tone="red">
                {blogs.length > 3 ? `All ${blogs.length} notes` : 'Open the notes'}
            </Block>
        </div>
    </Stop>
);

export default Notes;
