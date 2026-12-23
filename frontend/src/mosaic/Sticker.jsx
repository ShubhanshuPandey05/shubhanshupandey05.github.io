import { useId } from 'react';
import { role } from '../data/content';

const ARROWS = {
    ne: 'M48 72 L72 48 M54 48 H72 V66',
    sw: 'M72 48 L48 72 M48 54 V72 H66',
};

// A round sticker whose text turns slowly around an arrow.
const Sticker = ({ text = `${role.toUpperCase()} ✦ OPEN TO WORK ✦`, arrow = 'ne', className = '' }) => {
    const id = useId();
    return (
        <svg className={`mo-sticker ${className}`} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <defs>
                <path id={`${id}-ring`} d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
            </defs>
            <circle cx="60" cy="60" r="59" className="mo-sticker__disc" />
            <g className="mo-sticker__spin">
                <text className="mo-sticker__text">
                    <textPath href={`#${id}-ring`} textLength="268" lengthAdjust="spacing">
                        {text}
                    </textPath>
                </text>
            </g>
            <path className="mo-sticker__arrow" d={ARROWS[arrow] || ARROWS.ne} />
        </svg>
    );
};

export default Sticker;
