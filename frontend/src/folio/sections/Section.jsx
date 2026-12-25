/*
 * One chapter of the page: a serif title on a rule, a plain count or note on the
 * right, then the rows. Every section uses the same two columns below its title,
 * dates and labels on the left and the reading on the right, so the eye learns the
 * page once.
 */
const Section = ({ id, title, meta, className = '', children }) => (
    <section id={id} className={`fo-sec ${className}`} aria-labelledby={`${id}-title`}>
        <div className="fo-wrap">
            <header className="fo-sec__head">
                <h2 id={`${id}-title`} className="fo-sec__title">
                    {title}
                </h2>
                {meta && <p className="fo-sec__meta">{meta}</p>}
            </header>
            {children}
        </div>
    </section>
);

// A row: the side column (dates, a label) and the main column (what happened).
export const Row = ({ side, children, className = '', as: Tag = 'div', ...rest }) => (
    <Tag className={`fo-row ${className}`} {...rest}>
        <div className="fo-row__side">{side}</div>
        <div className="fo-row__main">{children}</div>
    </Tag>
);

export const Tags = ({ items, label }) =>
    items?.length ? (
        <ul className="fo-tags" aria-label={label}>
            {items.map((t) => (
                <li key={t}>{t}</li>
            ))}
        </ul>
    ) : null;

export default Section;
