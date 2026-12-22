import { useEffect, useRef, useState } from 'react';
import Shell from '../Shell';
import Rim from './Rim';
import AutoIcon from '../AutoIcon';
import { Cow } from '../drawings';
import { Block, Pop } from '../ui';
import { TLink } from '../Wipe';
import { useTitle } from '../lib';
import { horn } from '../sound';
import { usePaintedSky } from './Page';

/*
 * No such page: there is a cow on the road. The horn works. The cow has heard it before.
 */
const REPLIES = ['She heard you.', 'She has heard horns before.', 'She is thinking about it.', 'Thank you for your patience. Off she goes.'];

const NotFound = () => {
    const canvas = useRef(null);
    const [honks, setHonks] = useState(0);
    const [noisy, setNoisy] = useState(false);
    const [ready, setReady] = useState(false);
    const gone = honks >= REPLIES.length;
    usePaintedSky(canvas, 'about');
    useTitle('Not found');

    useEffect(() => {
        const id = requestAnimationFrame(() => setReady(true));
        return () => cancelAnimationFrame(id);
    }, []);
    useEffect(() => {
        if (!noisy) return undefined;
        const t = setTimeout(() => setNoisy(false), 620);
        return () => clearTimeout(t);
    }, [noisy, honks]);

    const honk = () => {
        horn();
        setNoisy(true);
        setHonks((n) => Math.min(REPLIES.length, n + 1));
    };

    return (
        <Shell sky="about">
            <canvas className="rk-sky" ref={canvas} aria-hidden="true" />
            <main id="main" className={`rk-lost ${ready ? 'is-in' : ''}`}>
                <p className="rk-lost__code">404</p>
                <h1 className="rk-title">
                    <Pop>There’s a cow on this road</Pop>
                </h1>
                <p className="rk-lede" aria-live="polite">
                    {honks ? REPLIES[honks - 1] : 'The page you’re after is behind her, or it was never built. You can sound the horn, or take the way home.'}
                </p>
                <div className="rk-row">
                    <Block as={TLink} to="/" label="Home" tone="red">
                        Take me home
                    </Block>
                    <Block tone="paper" onClick={honk}>
                        Sound the horn
                    </Block>
                </div>
            </main>
            <Rim progress={false}>
                <span className={`rk-rim__at rk-rim__ride rk-lost__auto ${gone ? 'is-off' : ''} ${noisy ? 'is-loud' : ''}`}>
                    <button type="button" onClick={honk} aria-label="Sound the horn">
                        <AutoIcon className={gone ? 'rk-rolls' : ''} />
                    </button>
                </span>
                <span className={`rk-rim__at rk-lost__cow ${gone ? 'is-off' : ''} ${noisy ? 'is-loud' : ''}`} aria-hidden="true">
                    <Cow />
                </span>
            </Rim>
        </Shell>
    );
};

export default NotFound;
