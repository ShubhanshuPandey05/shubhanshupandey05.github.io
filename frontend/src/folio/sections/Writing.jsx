import { Link } from 'react-router-dom';
import Section, { Row } from './Section';

export const postDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export const excerpt = (post, length = 180) => {
    if (post.excerpt) return post.excerpt;
    const text = (post.content || '')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[#>*`_~-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    return text.length > length ? `${text.slice(0, length).replace(/\s+\S*$/, '')}…` : text;
};

// One post per row, newest first: the date on the left, the title and a line of it on the right.
export const PostList = ({ posts }) => (
    <div className="fo-posts">
        {posts.map((post) => (
            <Row
                key={post._id || post.slug}
                as="article"
                className="fo-post"
                side={post.createdAt && <time className="fo-when" dateTime={post.createdAt}>{postDate(post.createdAt)}</time>}
            >
                <h3 className="fo-item__title">
                    <Link to={`/blog/${post.slug}`} className="fo-post__link">
                        {post.title}
                    </Link>
                </h3>
                <p className="fo-item__summary">{excerpt(post)}</p>
            </Row>
        ))}
    </div>
);

// Only on the page once something is published.
const Writing = ({ blogs }) => {
    if (!blogs.length) return null;
    const posts = [...blogs].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return (
        <Section
            id="writing"
            title="Writing"
            meta={
                <Link to="/blog" className="fo-link">
                    All {posts.length} {posts.length === 1 ? 'post' : 'posts'}
                </Link>
            }
        >
            <PostList posts={posts.slice(0, 3)} />
        </Section>
    );
};

export default Writing;
