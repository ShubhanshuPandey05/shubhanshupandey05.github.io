/* Pieces every form is made of. */

// The small print beside a field: its number, what it asks, and the same again in Hindi.
export const Label = ({ n, hindi, className = '', as: Tag = 'span', id, children }) => (
    <Tag className={`pw-label ${className}`} id={id} data-ink="form">
        {n && <b>{n}</b>}
        {children}
        {hindi && <span lang="hi"> {hindi}</span>}
    </Tag>
);

// The strip along the top of a sheet: which form it is, whose copy, and where in the pad.
export const FormHead = ({ code, title, hindi, copy, sheet, id, as: Tag = 'h2' }) => (
    <header className="fh">
        <Tag className="fh__title" id={id}>
            <b>{code}</b> {title}
            {hindi && <span lang="hi"> {hindi}</span>}
        </Tag>
        {copy && <p className="fh__copy">{copy}</p>}
        {sheet && (
            <p className="fh__sheet">
                Sheet {sheet[0]} of {sheet[1]}
            </p>
        )}
    </header>
);

// One box of a form.
export const Cell = ({ n, label, hindi, className = '', as: Tag = 'div', children, ...rest }) => (
    <Tag className={`cell ${className}`} {...rest}>
        {label && (
            <Label n={n} hindi={hindi}>
                {label}
            </Label>
        )}
        {children}
    </Tag>
);

export const External = ({ href, className = '', children, ...rest }) => (
    <a href={href} target="_blank" rel="noreferrer" className={className} {...rest}>
        {children}
        <span className="pw-sr"> (opens in a new tab)</span>
    </a>
);
