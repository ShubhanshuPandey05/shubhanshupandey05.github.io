import { useEffect } from 'react';

/* Small helpers shared by the Village pages. */
export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · Shubhanshu Pandey` : 'Shubhanshu Pandey · Software Engineer';
    }, [title]);
};

export const slug = (s = '') =>
    String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

export const noteDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export const readTime = (post) => {
    const words = String(post.content || post.excerpt || '').split(/\s+/).filter(Boolean).length;
    return `${Math.max(1, Math.round(words / 220))} min read`;
};

export const excerpt = (post, length = 160) => {
    if (post.excerpt) return post.excerpt;
    const text = (post.content || '').replace(/[#>*`_[\]()-]/g, '').replace(/\s+/g, ' ').trim();
    return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
};
