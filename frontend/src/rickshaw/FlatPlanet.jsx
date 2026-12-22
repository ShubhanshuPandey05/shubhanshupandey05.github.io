import { useEffect, useRef } from 'react';
import AutoIcon from './AutoIcon';
import { stage } from './stage';

/*
 * No WebGL, no 3D: the planet is a turned disc instead, seen from the end of the axle, and
 * the auto rides round its rim as the page scrolls. Every word of the page is still there.
 */
const FlatPlanet = () => {
    const disc = useRef(null);
    useEffect(
        () =>
            stage.onFrame(({ share }) => {
                if (disc.current) disc.current.style.transform = `rotate(${(-share * 340).toFixed(2)}deg)`;
            }),
        []
    );
    return (
        <div className="rk-flat" aria-hidden="true">
            <span className="rk-flat__disc" ref={disc} />
            <AutoIcon className="rk-rolls" />
        </div>
    );
};

export default FlatPlanet;
