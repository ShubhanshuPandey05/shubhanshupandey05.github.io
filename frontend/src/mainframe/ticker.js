/*
 * One animation frame loop for everything on the machine that moves by itself or on a spring.
 * It runs only while something is subscribed and stops with the tab. Subscribers get the
 * time in seconds and the length of the frame, capped so a stall never becomes a jump.
 */
const subs = new Set();
let raf = 0;
let last = 0;

const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    subs.forEach((fn) => fn(now / 1000, dt));
    raf = subs.size ? requestAnimationFrame(frame) : 0;
};

export const tick = (fn) => {
    subs.add(fn);
    if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
    }
    return () => {
        subs.delete(fn);
        if (!subs.size && raf) {
            cancelAnimationFrame(raf);
            raf = 0;
        }
    };
};

/*
 * A damped spring that only costs anything while it is moving. `to()` sets where it should
 * settle, `kick()` knocks it, `set()` moves it at once; `draw(x, v)` puts it on the screen.
 */
export const spring = ({ x = 0, k = 220, c = 18, draw, rest }) => {
    const s = { x, v: 0, target: x, stop: null };
    const step = (_, dt) => {
        // Two half steps keep stiff springs stable on slow frames.
        for (let i = 0; i < 2; i++) {
            s.v += (k * (s.target - s.x) - c * s.v) * (dt / 2);
            s.x += s.v * (dt / 2);
        }
        if (Math.abs(s.target - s.x) < 0.0005 && Math.abs(s.v) < 0.005) {
            s.x = s.target;
            s.v = 0;
            s.stop?.();
            s.stop = null;
            draw(s.x, 0);
            rest?.(s.x);
            return;
        }
        draw(s.x, s.v);
    };
    const wake = () => {
        if (!s.stop) s.stop = tick(step);
    };
    return {
        get: () => s.x,
        to(target) {
            s.target = target;
            wake();
        },
        kick(v) {
            s.v += v;
            wake();
        },
        set(value) {
            s.x = value;
            s.target = value;
            s.v = 0;
            s.stop?.();
            s.stop = null;
            draw(value, 0);
        },
        destroy() {
            s.stop?.();
            s.stop = null;
        },
    };
};
