import { useEffect, useRef } from 'react';
import AutoIcon from './AutoIcon';
import { Ashoka, Cow, Hut, Palm, Stone } from './drawings';
import { stage } from './stage';

/*
 * No WebGL, no 3D: the planet is a turned disc instead, seen from the end of the axle, and
 * the auto rides round its rim as the page scrolls. Every word of the page is still there.
 */
const TURN = 340; // how far the disc turns over the whole page, in degrees
const WALLS = [{}, { wall: '#7fd0c4', side: '#0f9f96', awning: '#e2341d' }, { wall: '#ffd873', side: '#ff7a1a', awning: '#1f4fd8' }];

// One milestone and a few neighbours for every eighteenth of the way round.
const toys = Array.from({ length: 18 }, (_, i) => {
    const at = i * 20;
    return [
        { at: at + 11, size: 4.6, toy: <Stone>{i + 1}</Stone> },
        { at: at + 5.2 + (i % 3), size: 11, toy: <Palm /> },
        i % 3 === 0 && { at: at - 5, size: 13, toy: <Hut {...WALLS[(i / 3) % 3]} /> },
        i % 3 === 1 && { at: at - 5.5, size: 5.4, toy: <Ashoka /> },
        i % 3 === 1 && { at: at - 2.6, size: 4.4, toy: <Ashoka /> },
        i % 3 === 2 && { at: at - 4, size: 10, toy: <Cow /> },
    ];
})
    .flat()
    .filter(Boolean);

const FlatPlanet = () => {
    const planet = useRef(null);
    useEffect(
        () =>
            stage.onFrame(({ share }) => {
                if (planet.current) planet.current.style.transform = `rotate(${(-share * TURN).toFixed(2)}deg)`;
            }),
        []
    );
    return (
        <div className="rk-flat" aria-hidden="true">
            <div className="rk-flat__planet" ref={planet}>
                {toys.map(({ at, size, toy }, i) => (
                    <span key={i} className="rk-flat__toy" style={{ '--at': `${at}deg`, '--size': size }}>
                        {toy}
                    </span>
                ))}
                <span className="rk-flat__disc" />
            </div>
            <AutoIcon className="rk-rolls" />
        </div>
    );
};

export default FlatPlanet;
