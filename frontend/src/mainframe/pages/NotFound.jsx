import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Page from './Page';
import { Unit } from '../Rack';
import { Arrow, Key, Lamp, Well } from '../controls';
import { TLink } from '../Shutter';
import { BPM, GROOVE, PADS, STEPS, createLoop, hitPad } from '../drums';
import { dots, typing, useTitle } from '../lib';

/*
 * The page that is not there, and the machine that was missing from the rack: the SP-404, a
 * sampler with sixteen pads. It plays a groove, records over it, and works from the keyboard.
 */
const NotFound = () => {
    const { pathname } = useLocation();
    const [pattern, setPattern] = useState(GROOVE);
    const [playing, setPlaying] = useState(false);
    const [rec, setRec] = useState(false);
    const [word, setWord] = useState('');
    const pads = useRef([]);
    const steps = useRef(null);
    const loop = useRef(null);
    const now = useRef({ pattern, playing, rec });
    const wordTimer = useRef(0);
    useTitle('Page not found');

    useEffect(() => {
        now.current = { pattern, playing, rec };
    }, [pattern, playing, rec]);

    const flash = useCallback((i) => {
        const el = pads.current[i];
        if (!el) return;
        el.classList.remove('is-hit');
        void el.offsetWidth;
        el.classList.add('is-hit');
    }, []);

    useEffect(() => {
        const l = createLoop({
            read: () => now.current.pattern,
            onHit: flash,
            onStep: (n) => {
                const row = steps.current;
                if (!row) return;
                row.querySelector('.is-on')?.classList.remove('is-on');
                row.children[Math.floor(n / 2)]?.classList.add('is-on');
            },
        });
        loop.current = l;
        const hush = () => document.hidden && setPlaying(false);
        document.addEventListener('visibilitychange', hush);
        return () => {
            l.stop();
            document.removeEventListener('visibilitychange', hush);
        };
    }, [flash]);

    useEffect(() => {
        const row = steps.current;
        if (!playing) return undefined;
        if (!loop.current.start()) return undefined;
        const l = loop.current;
        return () => {
            l.stop();
            row?.querySelector('.is-on')?.classList.remove('is-on');
        };
    }, [playing]);

    const hit = useCallback(
        (i) => {
            hitPad(i);
            flash(i);
            setWord(PADS[i].name);
            clearTimeout(wordTimer.current);
            wordTimer.current = setTimeout(() => setWord(''), 900);
            if (!now.current.rec || !now.current.playing) return;
            const at = loop.current.nearest();
            setPattern((p) => ((p[i] || []).includes(at) ? p : { ...p, [i]: [...(p[i] || []), at] }));
        },
        [flash]
    );
    useEffect(() => () => clearTimeout(wordTimer.current), []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
            const i = PADS.findIndex((p) => p.key === e.key.toUpperCase());
            if (i >= 0) hit(i);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [hit]);

    const record = () => {
        if (!rec && !playing) setPlaying(true);
        setRec((v) => !v);
    };
    const erase = () => {
        setPattern({});
        setWord('Erased');
        clearTimeout(wordTimer.current);
        wordTimer.current = setTimeout(() => setWord(''), 900);
    };

    return (
        <Page>
            <Unit id="lost" model="SP-404" name="Sampler" finish="cream" fill early powered={false} labelledby="lost-title" watch={pathname}>
                <div className="mf-sampler">
                    <div className="mf-sampler__side">
                        <div className="mf-led" aria-hidden="true">
                            <b>{word ? dots(word) : '4O4'}</b>
                            <span ref={steps}>
                                {Array.from({ length: STEPS / 2 }, (_, i) => (
                                    <i key={i} />
                                ))}
                            </span>
                        </div>
                        <div>
                            <h1 id="lost-title" className="mf-title">
                                Page not found. Sampler found.
                            </h1>
                            <p className="mf-copy">
                                There is nothing at <b className="mf-sampler__path">{pathname}</b>, but this is where the SP-404 went. Play it while you remember what you were looking for.
                            </p>
                        </div>
                        <div className="mf-sampler__keys">
                            <Well role="group" aria-label="Loop">
                                <Key tone="cream" onClick={() => setPlaying((v) => !v)} aria-pressed={playing}>
                                    {playing ? 'Stop' : 'Play'}
                                </Key>
                                <Key tone="red" onClick={record} aria-pressed={rec} className={rec ? 'is-down' : ''}>
                                    {rec ? 'Recording' : 'Record'}
                                </Key>
                                <Key tone="black" onClick={erase}>
                                    Erase
                                </Key>
                            </Well>
                            <Lamp color="red" on={rec} blink={rec && playing} label={`${BPM} BPM`} />
                        </div>
                        <Key as={TLink} tone="yellow" to="/" label="Front panel" className="mf-sampler__home">
                            <Arrow dir="left" /> Back to the front panel
                        </Key>
                    </div>
                    <div className="mf-padbed" role="group" aria-label="Pads">
                        {PADS.map((p, i) => (
                            <button
                                key={p.name}
                                ref={(el) => (pads.current[i] = el)}
                                type="button"
                                className="mf-drum"
                                // Sound on the way down, as a pad should; a click without a pointer comes from the keyboard.
                                onPointerDown={(e) => {
                                    if (!e.button) hit(i);
                                }}
                                onClick={(e) => {
                                    if (e.detail === 0) hit(i);
                                }}
                                onAnimationEnd={(e) => e.currentTarget.classList.remove('is-hit')}
                            >
                                <span>{p.name}</span>
                                <kbd aria-hidden="true">{p.key}</kbd>
                            </button>
                        ))}
                    </div>
                </div>
            </Unit>
        </Page>
    );
};

export default NotFound;
