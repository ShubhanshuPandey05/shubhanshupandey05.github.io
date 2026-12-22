/*
 * One sheet of the pad. The page is a stack: every sheet lies still under the one before it
 * and is uncovered as that one slides off the top. It is done with sticky positioning alone,
 * so it keeps up with the finger on a phone. `hold` keeps the sheet in place a little longer
 * (in hundredths of the screen) when there is something on it worth watching.
 */
const Sheet = ({ id, stock = 'white', order = 1, hold = 0, first = false, last = false, className = '', slotRef, labelledby, label, children, ...rest }) => (
    <div
        className={`pw-slot ${first ? 'pw-slot--first' : ''}`}
        style={{ zIndex: 60 - order, '--hold': `${hold}vh` }}
        data-stock={stock}
        ref={slotRef}
    >
        {id && <span id={id} className="pw-slot__mark" />}
        <section className={`pw-sheet ${className}`} aria-labelledby={labelledby} aria-label={label} {...rest}>
            {children}
            {!last && (
                <>
                    <span className="pw-sheet__lip" aria-hidden="true" />
                    <span className="pw-sheet__perf" aria-hidden="true" />
                </>
            )}
        </section>
        <span className="pw-slot__rest" aria-hidden="true" />
    </div>
);

export default Sheet;
