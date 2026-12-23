import { useEffect, useMemo, useRef, useState } from 'react';
import { createTube, drawPicture, FIELD } from './crt';
import { Key, Knob, Label } from '../controls';
import { usePower } from '../Rack';
import { LETTERING } from '../fonts';
import { clamp, damp, range, reducedMotion } from '../lib';
import { play } from '../sound';
import { tick } from '../ticker';

const loadImage = (src) =>
    new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });

/*
 * The monitor on the About panel. Every control does what it did on a real set. The pointer
 * is a magnet: hold it near the glass and it bends the picture and leaves a colour stain, and
 * only the Degauss key clears it, by swinging the field to and fro until it dies.
 */
const Crt = ({ photos, name, role }) => {
    const { on } = usePower();
    const [bright, setBright] = useState(0.5);
    const [contrast, setContrast] = useState(0.5);
    const [hold, setHold] = useState(0.5);
    const [channel, setChannel] = useState(1);
    const [plain, setPlain] = useState(false); // no WebGL: a photo behind glass
    const [stained, setStained] = useState(false);
    const screen = useRef(null);
    const tube = useRef(null);
    const live = useRef(null);
    const channels = photos.length + 1;
    const card = channel === channels;
    const photo = photos[channel - 1];

    // Everything the frame loop reads, kept outside React.
    const s = useMemo(
        () => ({ power: 0, target: 0, bright: 0.5, contrast: 0.5, roll: 0, off: 0, tear: 0, snow: 0, wobble: 0, pull: 0, reach: 0, magnet: [0.5, 0.5], last: null, field: new Float32Array(FIELD.w * FIELD.h * 2), dirty: false, gauss: 0, frame: 0 }),
        []
    );
    useEffect(() => {
        s.bright = bright;
        s.contrast = contrast;
        s.off = Math.abs(hold - 0.5) < 0.045 ? 0 : hold - 0.5;
        s.target = on ? 1 : 0;
        live.current?.();
    }, [s, bright, contrast, hold, on]);

    /* ---------- The tube ---------- */

    useEffect(() => {
        // A fresh canvas each time: a WebGL context that has been given up cannot be used again.
        const canvas = document.createElement('canvas');
        const t = createTube(canvas);
        if (!t) {
            setPlain(true);
            return undefined;
        }
        screen.current.prepend(canvas);
        tube.current = t;
        // A phone short of memory takes the context back: show the photo instead of a dead tube.
        let alive = true;
        canvas.addEventListener('webglcontextlost', () => alive && setPlain(true));
        const calm = reducedMotion();
        let ratio = 1;
        const size = () => {
            const r = screen.current.getBoundingClientRect();
            const w = screen.current.clientWidth;
            const h = screen.current.clientHeight;
            if (!r.width || !w) return;
            ratio = Math.min(window.devicePixelRatio || 1, 2);
            t.resize(Math.round(w * ratio), Math.round(h * ratio));
            live.current?.();
        };
        const draw = (time) =>
            t.draw({
                time: time % 600,
                lines: Math.floor(canvas.height / (ratio > 1.4 ? 4 : 3)),
                bright: range(s.bright, 0, 1, -0.55, 0.5),
                contrast: range(s.contrast, 0, 1, 0.25, 2.1),
                roll: s.roll,
                tear: s.tear,
                pull: s.pull,
                wobble: s.wobble,
                power: s.power,
                snow: s.snow,
                still: calm ? 1 : 0,
                magnet: s.magnet,
            });

        const step = (time, dt) => {
            s.power = s.target ? Math.min(1, s.power + dt * 1.9) : Math.max(0, s.power - dt * 2.7);
            s.tear = damp(s.tear, Math.min(1, Math.abs(s.off) * 1.2), 8, dt);
            // Off the hold the picture climbs or falls; back on it, it snaps to the frame.
            if (s.off) s.roll += s.off * dt * 2.4;
            else {
                const home = Math.round(s.roll);
                s.roll = damp(s.roll, home, 7, dt);
            }
            s.snow = damp(s.snow, 0, 9, dt);
            s.wobble = damp(s.wobble, 0, 3.4, dt);
            s.pull = damp(s.pull, s.reach, 9, dt);
            if (s.gauss > 0) {
                // An alternating field that shrinks: the stain flips colour and fades.
                s.gauss = Math.max(0, s.gauss - dt / 1.15);
                t.stain(s.field, s.gauss * Math.cos((1 - s.gauss) * 58));
                if (!s.gauss) s.field.fill(0);
            } else if (s.dirty) {
                s.dirty = false;
                t.stain(s.field, 1);
            }
            // Thirty frames a second is what a set would have shown; moving parts get sixty.
            s.frame++;
            const busy = s.off || s.wobble > 0.01 || s.pull > 0.01 || s.power < 1 || s.gauss > 0 || s.snow > 0.01;
            if (busy || s.frame % 2 === 0) draw(time);
        };

        let stop = null;
        let near = false;
        const run = () => {
            const want = near && !document.hidden && (s.target > 0 || s.power > 0);
            if (calm) {
                // The still version: a steady picture, redrawn when a control changes.
                s.power = s.target;
                s.roll = 0;
                s.tear = 0;
                draw(1);
            } else if (want && !stop) {
                stop = tick((time, dt) => {
                    step(time, dt);
                    if (!s.target && s.power <= 0) {
                        stop?.();
                        stop = null;
                    }
                });
            } else if (!want && stop) {
                stop();
                stop = null;
            }
        };
        live.current = run;
        const io = new IntersectionObserver(([e]) => {
            near = e.isIntersecting;
            run();
        });
        io.observe(screen.current);
        const ro = new ResizeObserver(size);
        ro.observe(screen.current);
        document.addEventListener('visibilitychange', run);
        size();
        return () => {
            alive = false;
            live.current = null;
            stop?.();
            io.disconnect();
            ro.disconnect();
            document.removeEventListener('visibilitychange', run);
            t.destroy();
            canvas.remove();
            tube.current = null;
        };
    }, [s]);

    /* ---------- What is on ---------- */

    useEffect(() => {
        if (plain) return undefined;
        let alive = true;
        Promise.all([card ? null : loadImage(photo), document.fonts?.load(`760 40px ${LETTERING}`)]).then(([img]) => {
            if (!alive || !tube.current) return;
            tube.current.picture(drawPicture(document.createElement('canvas'), { photo: img, card, name, role, channel }));
            s.snow = reducedMotion() ? 0 : 1;
            live.current?.();
        });
        return () => {
            alive = false;
        };
    }, [plain, card, photo, name, role, channel, s]);

    /* ---------- The magnet ---------- */

    const onMove = (e) => {
        if (reducedMotion() || !on || plain) return;
        const r = screen.current.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width, 0, 1);
        const y = 1 - clamp((e.clientY - r.top) / r.height, 0, 1);
        const dx = s.last ? x - s.last[0] : 0;
        const dy = s.last ? y - s.last[1] : 0;
        s.last = [x, y];
        s.magnet = [x, y];
        s.reach = 1;
        const speed = Math.min(1, Math.hypot(dx, dy) * 14);
        if (speed < 0.02) return;
        const size = 0.16;
        for (let j = 0; j < FIELD.h; j++) {
            for (let i = 0; i < FIELD.w; i++) {
                const ox = (i + 0.5) / FIELD.w - x;
                const oy = ((j + 0.5) / FIELD.h - y) * 0.75;
                const d = (ox * ox + oy * oy) / (size * size);
                if (d > 4) continue;
                const k = Math.exp(-d * 1.6) * speed * 0.22;
                const n = (j * FIELD.w + i) * 2;
                s.field[n] = clamp(s.field[n] + Math.sign(dx || 1) * k + ox * k * 2, -0.62, 0.62);
                s.field[n + 1] = clamp(s.field[n + 1] + Math.sign(dy || 1) * k + oy * k * 2, -0.62, 0.62);
            }
        }
        s.dirty = true;
        if (!stained) setStained(true);
    };
    const onLeave = () => {
        s.reach = 0;
        s.last = null;
    };

    const degauss = () => {
        play('degauss');
        setStained(false);
        if (reducedMotion()) return;
        s.gauss = 1;
        s.wobble = 1;
        s.reach = 0;
    };

    const look = plain ? { filter: `brightness(${range(bright, 0, 1, 0.4, 1.6)}) contrast(${range(contrast, 0, 1, 0.5, 1.5)})` } : undefined;
    const pct = (v) => `${Math.round(v * 100)} percent`;

    return (
        <div className={`mf-crt ${on ? 'is-on' : ''}`}>
            <div className="mf-crt__bezel">
                <div className="mf-crt__screen" ref={screen} onPointerMove={onMove} onPointerLeave={onLeave} onPointerCancel={onLeave}>
                    {plain && <img src={photo || photos[0]} alt="" style={look} />}
                    <span className="mf-crt__glass" aria-hidden="true" />
                </div>
                <p className="mf-crt__make" aria-hidden="true">
                    <span>SP Monitor</span>
                    <span>{stained ? 'Your pointer is a magnet. Try Degauss.' : 'Solid state'}</span>
                </p>
                <span className="mf-crt__grille" aria-hidden="true" />
                <p className="mf-sr">{card ? 'The monitor shows a test card.' : `The monitor shows a black and white portrait of ${name}.`}</p>
            </div>
            <div className="mf-crt__desk">
                <div className="mf-dial">
                    <Knob size="s" value={bright} onChange={setBright} label="Brightness" text={pct(bright)} />
                    <Label>Brightness</Label>
                </div>
                <div className="mf-dial">
                    <Knob size="s" value={contrast} onChange={setContrast} label="Contrast" text={pct(contrast)} />
                    <Label>Contrast</Label>
                </div>
                <div className="mf-dial">
                    <Knob size="s" value={hold} onChange={setHold} label="Vertical hold" text={Math.abs(hold - 0.5) < 0.045 ? 'Holding' : hold > 0.5 ? 'Rolling up' : 'Rolling down'} />
                    <Label>V-Hold</Label>
                </div>
                <div className="mf-dial">
                    <Knob size="s" steps={channels} min={1} max={channels} sweep={channels > 2 ? 120 : 70} value={channel} onChange={setChannel} label="Channel" text={card ? `${channel}, test card` : `${channel}, portrait`} />
                    <Label>Channel {channel}</Label>
                </div>
                <div className="mf-dial mf-dial--key">
                    <Key tone="yellow" className="mf-crt__gauss" onClick={degauss} quiet>
                        <span className="mf-sr">Degauss the screen</span>
                    </Key>
                    <Label aria-hidden="true">Degauss</Label>
                </div>
            </div>
        </div>
    );
};

export default Crt;
