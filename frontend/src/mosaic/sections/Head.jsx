import { useSeen } from '../lib';

/*
 * A section's head on the 12-column grid: a numbered label in the first three
 * columns, the title across the middle, anything extra pinned to the right.
 */
const SectionHead = ({ n, label, title, titleId, children, aside }) => {
    const [ref, seen] = useSeen();
    return (
        <header className={`mo-head mo-rise ${seen ? 'is-seen' : ''}`} ref={ref}>
            <p className="mo-head__label">
                <span className="mo-head__n">({n})</span> {label}
            </p>
            <h2 id={titleId} className="mo-head__title">
                {title}
            </h2>
            {children && <div className="mo-head__lede">{children}</div>}
            {aside && <div className="mo-head__aside">{aside}</div>}
        </header>
    );
};

export default SectionHead;
