import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiCopy } from 'react-icons/fi';
import { copyText } from './lib';

/*
 * Copies the email address. The button says what happened, and a hidden
 * live region says it to screen readers too.
 */
const Copy = ({ text, label = 'Copy', hint = ' email address', done = 'Copied', className = '' }) => {
    const [state, setState] = useState('idle');
    const timer = useRef(0);
    useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async () => {
        const ok = await copyText(text);
        setState(ok ? 'copied' : 'failed');
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setState('idle'), 2200);
    };

    return (
        <>
            <button type="button" className={className} onClick={copy}>
                {state === 'copied' ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                <span>{state === 'copied' ? done : label}</span>
                {hint && state !== 'copied' && <span className="gl-sr">{hint}</span>}
            </button>
            <span className="gl-sr" role="status">
                {state === 'copied' ? 'Email address copied.' : state === 'failed' ? `Couldn’t copy. The address is ${text}.` : ''}
            </span>
        </>
    );
};

export default Copy;
