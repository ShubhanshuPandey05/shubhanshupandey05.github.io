import { useEffect, useRef, useState } from 'react';
import { createPen, SHEET } from './scope';
import { Knob, Label } from '../controls';
import { usePower } from '../Rack';
import { range, reducedMotion } from '../lib';
import { tick } from '../ticker';

/*
 * The vector display. `program` draws one frame; a new program is written stroke by stroke,
 * with the beam visible. `running` is the tape turning: a stopped tape holds its picture.
 */
const Scope = ({ program, running, onTime }) => {
    const { on } = usePower();
    const [speed, setSpeed] = useState(1);
    const [beam, setBeam] = useState(0.7);
    const box = useRef(null);
    const canvas = useRef(null);
    const s = useRef({ t: 0, write: 0, total: 0, light: 0 });
    const props = useRef({ program, running, onTime, on, speed, beam });
    const wake = useRef(null);

    useEffect(() => {
        props.current = { program, running, onTime, on, speed, beam };
        wake.current?.();
    }, [program, running, onTime, on, speed, beam]);

    // A new picture: the clock starts again and the beam writes it out.
    useEffect(() => {
        s.current.t = 0;
        s.current.write = 0;
        s.current.total = 0;
        wake.current?.();
    }, [program]);

    useEffect(() => {
        const g = canvas.current.getContext('2d');
        const pen = createPen();
        const calm = reducedMotion();
        let scale = 1;
        let origin = [0, 0];
        let near = false;
        let stop = null;

        const clear = (alpha) => {
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.globalCompositeOperation = 'source-over';
            g.fillStyle = `rgba(3,12,7,${alpha})`;
            g.fillRect(0, 0, canvas.current.width, canvas.current.height);
            g.translate(...origin);
        };
        const frame = (_, dt) => {
            const c = s.current;
            const p = props.current;
            c.light = p.on ? Math.min(1, c.light + dt * 3) : Math.max(0, c.light - dt * 5);
            if (p.program && p.running && p.on && c.write >= 1) c.t += dt * p.speed;
            if (p.on) c.write = Math.min(1, c.write + dt / 0.9);
            clear(1 - Math.exp(-dt * 15));
            if (p.program && c.light > 0.02) {
                // Until the first frame has been measured, guess its length.
                pen.begin(c.write < 1 ? c.write * (c.total || 9000) : Infinity);
                p.program({ pen, t: c.t });
                if (c.write >= 1 || !c.total) c.total = Math.max(c.total, pen.used());
                pen.flush(g, scale, c.light * range(p.beam, 0, 1, 0.12, 1.6));
            }
            p.onTime?.(c.t);
            if (!p.on && c.light <= 0) halt();
        };
        const still = () => {
            const p = props.current;
            clear(1);
            if (!p.program || !p.on) return;
            pen.begin();
            // A moment in the middle of the story, where everything is on the screen.
            p.program({ pen, t: 6.4 });
            pen.flush(g, scale, range(p.beam, 0, 1, 0.12, 1.6));
        };
        const halt = () => {
            stop?.();
            stop = null;
        };
        const run = () => {
            if (calm) {
                still();
                return;
            }
            if (near && !document.hidden && (props.current.on || s.current.light > 0)) {
                if (!stop) stop = tick(frame);
            } else halt();
        };
        wake.current = run;
        const size = () => {
            const w = box.current.clientWidth;
            const h = box.current.clientHeight;
            if (!w || !h) return;
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.current.width = Math.round(w * ratio);
            canvas.current.height = Math.round(h * ratio);
            // The sheet sits in the middle of the glass, whatever shape the panel gives it.
            scale = Math.min(canvas.current.width / SHEET.w, canvas.current.height / SHEET.h);
            origin = [(canvas.current.width - SHEET.w * scale) / 2, (canvas.current.height - SHEET.h * scale) / 2];
            clear(1);
            run();
        };
        const io = new IntersectionObserver(([e]) => {
            near = e.isIntersecting;
            run();
        });
        io.observe(box.current);
        const ro = new ResizeObserver(size);
        ro.observe(box.current);
        document.addEventListener('visibilitychange', run);
        size();
        return () => {
            wake.current = null;
            halt();
            io.disconnect();
            ro.disconnect();
            document.removeEventListener('visibilitychange', run);
        };
    }, []);

    return (
        <div className={`mf-scope ${on ? 'is-on' : ''}`}>
            <div className="mf-scope__tube" ref={box} aria-hidden="true">
                <canvas ref={canvas} />
                <span className="mf-scope__glass" />
            </div>
            <div className="mf-scope__desk">
                <p aria-hidden="true">
                    Vector display
                    <span>Drawn by a beam, one line at a time</span>
                </p>
                <div className="mf-dial">
                    <Knob size="s" min={0.25} max={2.5} value={speed} onChange={setSpeed} label="Tape speed" text={`${speed.toFixed(1)} times normal`} />
                    <Label aria-hidden="true">Speed</Label>
                </div>
                <div className="mf-dial">
                    <Knob size="s" value={beam} onChange={setBeam} label="Beam brightness" text={`${Math.round(beam * 100)} percent`} />
                    <Label aria-hidden="true">Beam</Label>
                </div>
            </div>
        </div>
    );
};

export default Scope;
