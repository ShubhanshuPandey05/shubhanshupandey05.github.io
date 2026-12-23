import { useEffect, useRef } from 'react';
import { Key, Well } from './controls';
import { reducedMotion, trapTab } from './lib';
import { play } from './sound';
import { say, store, useStore } from './store';

/*
 * Somebody pulled the emergency knob. The rack goes dark and stays that way until an engineer
 * resets it, or until the visitor calls one.
 */
const Blackout = ({ email }) => {
    const down = useStore((s) => s.down);
    const ref = useRef(null);

    const reset = () => {
        const html = document.documentElement;
        play('breaker');
        store.set({ down: false });
        say('Welcome back, engineer');
        if (reducedMotion()) return;
        html.classList.add('mf-strike');
        setTimeout(() => html.classList.remove('mf-strike'), 900);
    };

    useEffect(() => {
        if (!down) return undefined;
        const html = document.documentElement;
        const back = document.activeElement;
        html.classList.add('mf-lock');
        const timer = setTimeout(() => ref.current?.querySelector('button')?.focus({ preventScroll: true }), 700);
        const onKey = (e) => {
            if (e.key === 'Escape') reset();
            trapTab(e, ref.current);
        };
        window.addEventListener('keydown', onKey);
        return () => {
            clearTimeout(timer);
            html.classList.remove('mf-lock');
            window.removeEventListener('keydown', onKey);
            if (back?.isConnected) back.focus({ preventScroll: true });
        };
    }, [down]);

    if (!down) return null;
    return (
        <div className="mf-blackout" ref={ref} role="dialog" aria-modal="true" aria-labelledby="mf-blackout-title">
            <span className="mf-blackout__beam" aria-hidden="true" />
            <div className="mf-blackout__say">
                <h2 id="mf-blackout-title">You pulled the red knob.</h2>
                <p>Everything is off. On a real mainframe it stays off until a customer engineer comes to reset it, and I happen to know one.</p>
                <Well>
                    <Key onClick={reset}>I am an engineer, reset it</Key>
                    <Key as="a" tone="red" href={`mailto:${email}?subject=${encodeURIComponent('Your machine is down')}`}>
                        Call Shubhanshu
                    </Key>
                </Well>
            </div>
        </div>
    );
};

export default Blackout;
