import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useSheet } from './useSheet';

/*
 * A canvas with a paper scene in it. A scene that has scrolled far away gives its memory
 * back; a canvas can't be used again after that, so the next visit gets a fresh one.
 */
const Paper = ({ scene, className = '', options, onStatus, control, ...rest }) => {
    const ref = useRef(null);
    const [generation, setGeneration] = useState(0);
    const [status, handle] = useSheet(ref, scene, { ...options, key: generation, onGone: () => setGeneration((g) => g + 1) });

    useEffect(() => {
        onStatus?.(status);
    }, [status, onStatus]);
    // `control` is a ref to the running scene, for a page that wants to pull at the paper.
    useImperativeHandle(control, () => handle.current, [handle]);

    return <canvas key={generation} ref={ref} className={`pw-canvas ${status === 'live' ? 'is-live' : ''} ${className}`} aria-hidden="true" {...rest} />;
};

export default Paper;
