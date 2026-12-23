import { useRef, useState } from 'react';
import { Unit, useRack } from '../Rack';
import { Arrow, Key } from '../controls';
import { TLink } from '../Shutter';
import { reducedMotion } from '../lib';
import { play } from '../sound';
import { scrollToEl } from '../scroll';
import { store } from '../store';

/*
 * The bottom of the rack, and the end of the page. The red knob is the one every mainframe
 * had: pull it and everything stops. On those machines it could not be pushed back in until
 * a customer engineer had reset it, so here it needs an engineer too (see Blackout).
 */
const Power = ({ profile, role }) => {
    const { total } = useRack();
    const [out, setOut] = useState(false);
    const start = useRef(null);

    const pull = () => {
        if (out) return;
        setOut(true);
        play('breaker');
        setTimeout(
            () => {
                play('off');
                store.set({ down: true });
                setOut(false);
            },
            reducedMotion() ? 0 : 340
        );
    };

    return (
        <Unit id="power" as="footer" model="SP-808" name="Power supply" finish="steel" u={2} powered={false} className="mf-power" watch={total}>
            <div className="mf-power__main">
                <div className="mf-serial">
                    <p className="mf-serial__name">{profile.name}</p>
                    <dl>
                        <div>
                            <dt>Model</dt>
                            <dd>{role}</dd>
                        </div>
                        <div>
                            <dt>Built in</dt>
                            <dd>{profile.location}</dd>
                        </div>
                        <div>
                            <dt>Height</dt>
                            <dd>{total ? `${total}U` : ''}</dd>
                        </div>
                        <div>
                            <dt>Year</dt>
                            <dd>{new Date().getFullYear()}</dd>
                        </div>
                    </dl>
                </div>
                <div className="mf-power__keys">
                    <Key onClick={() => scrollToEl(0)}>
                        Back to the top <Arrow dir="up" />
                    </Key>
                    <Key as={TLink} to="/resume" tone="black" label="Résumé">
                        Résumé <Arrow dir="out" />
                    </Key>
                </div>
                <div className={`mf-pull ${out ? 'is-out' : ''}`}>
                    <button
                        type="button"
                        aria-label="Emergency pull: shuts the whole site down until somebody resets it"
                        onPointerDown={(e) => {
                            start.current = [e.clientX, e.clientY];
                        }}
                        onClick={pull}
                    >
                        <svg viewBox="0 0 200 200" aria-hidden="true">
                            <defs>
                                <path id="mf-pull-ring" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1 -152 0" />
                            </defs>
                            <text>
                                <textPath href="#mf-pull-ring" startOffset="25%">
                                    Emergency pull
                                </textPath>
                            </text>
                        </svg>
                        <span className="mf-pull__knob" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </Unit>
    );
};

export default Power;
