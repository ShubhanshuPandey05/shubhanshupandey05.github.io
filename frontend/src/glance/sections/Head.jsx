/*
 * Every section opens the same way: the visitor's question, small and blue,
 * then the answer as the heading, in plain words.
 */
const Head = ({ n, q, id, title, children }) => (
    <header className="gl-head">
        <p className="gl-head__q">
            {n && <span className="gl-head__n">{n}</span>}
            {q}
        </p>
        <h2 id={id} className="gl-head__title">
            {title}
        </h2>
        {children && <div className="gl-head__sub">{children}</div>}
    </header>
);

export default Head;
