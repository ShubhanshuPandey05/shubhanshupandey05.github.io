import { gsap } from './motion';

/*
 * A box of tools with gravity in it (Matter.js). The chips are ordinary DOM elements;
 * the engine only moves them. Drag one to throw it, press on empty space to kick the
 * pile, switch a group and the old chips drop through the floor while the new ones
 * fall in from the top. The simulation sleeps whenever the box is off screen.
 */
const WALL = 400;
const CEILING = 1200;

export const createPit = (Matter, root) => {
    const { Engine, Bodies, Body, Composite, Constraint } = Matter;
    const engine = Engine.create();
    engine.gravity.y = 1.05;
    const world = engine.world;
    let W = root.clientWidth;
    let H = root.clientHeight;

    const floor = Bodies.rectangle(W / 2, H + WALL / 2, W * 4, WALL, { isStatic: true });
    const left = Bodies.rectangle(-WALL / 2, H / 2 - CEILING / 2, WALL, H + CEILING * 2, { isStatic: true });
    const right = Bodies.rectangle(W + WALL / 2, H / 2 - CEILING / 2, WALL, H + CEILING * 2, { isStatic: true });
    const ceiling = Bodies.rectangle(W / 2, -CEILING - WALL / 2, W * 4, WALL, { isStatic: true });
    Composite.add(world, [floor, left, right, ceiling]);

    const chips = new Map(); // element -> { body, w, h, leaving }
    const queue = [];
    // Simulated time: it only moves while the box is on screen, so chips queued while it
    // was hidden still fall in one after another instead of all at once.
    let clock = 0;
    let drag = null;
    let running = false;
    let visible = false;

    const rand = (a, b) => a + Math.random() * (b - a);

    const paint = (el, c) => {
        const { x, y } = c.body.position;
        el.style.transform = `translate3d(${(x - c.w / 2).toFixed(1)}px, ${(y - c.h / 2).toFixed(1)}px, 0) rotate(${c.body.angle.toFixed(4)}rad)`;
    };

    const spawn = (el) => {
        el.classList.add('is-active');
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const x = rand(w / 2 + 8, Math.max(w / 2 + 9, W - w / 2 - 8));
        const body = Bodies.rectangle(x, -h - rand(20, 260), w, h, {
            chamfer: { radius: h / 2 - 0.5 },
            restitution: 0.38,
            friction: 0.12,
            frictionAir: 0.014,
            density: 0.0015,
            angle: rand(-0.6, 0.6),
        });
        Body.setVelocity(body, { x: rand(-2.5, 2.5), y: rand(1, 5) });
        Body.setAngularVelocity(body, rand(-0.06, 0.06));
        Composite.add(world, body);
        const c = { body, w, h, leaving: false };
        chips.set(el, c);
        paint(el, c);
    };

    const drop = (el, c) => {
        c.leaving = true;
        c.body.collisionFilter = { ...c.body.collisionFilter, mask: 0 };
        Body.setVelocity(c.body, { x: rand(-3, 3), y: rand(-7, -3) });
        Body.setAngularVelocity(c.body, rand(-0.15, 0.15));
        if (drag?.el === el) release();
    };

    const forget = (el, c) => {
        Composite.remove(world, c.body);
        chips.delete(el);
        el.classList.remove('is-active', 'is-held');
        el.style.transform = '';
    };

    // Show exactly these chips (by data-k), dropping the rest.
    const show = (keys) => {
        const want = new Set(keys);
        chips.forEach((c, el) => {
            if (!want.has(el.dataset.k) && !c.leaving) drop(el, c);
        });
        queue.length = 0;
        let at = clock + 120;
        root.querySelectorAll('.kn-chip').forEach((el) => {
            if (!want.has(el.dataset.k)) return;
            const c = chips.get(el);
            if (c && !c.leaving) return;
            if (c) forget(el, c);
            queue.push({ el, at });
            at += 55;
        });
        wake();
    };

    const local = (e) => {
        const r = root.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const release = () => {
        if (!drag) return;
        Composite.remove(world, drag.con);
        drag.el.classList.remove('is-held');
        drag = null;
    };

    const onDown = (e) => {
        if (e.button !== 0) return;
        const el = e.target.closest?.('.kn-chip');
        const p = local(e);
        const c = el && chips.get(el);
        if (c && !c.leaving) {
            e.preventDefault();
            const con = Constraint.create({
                pointA: p,
                bodyB: c.body,
                pointB: { x: p.x - c.body.position.x, y: p.y - c.body.position.y },
                stiffness: 0.16,
                damping: 0.1,
                length: 0,
            });
            Composite.add(world, con);
            drag = { con, el, id: e.pointerId };
            el.classList.add('is-held');
            root.setPointerCapture?.(e.pointerId);
        } else if (!el) {
            // A kick: everything near the press jumps away from it.
            chips.forEach((ch) => {
                if (ch.leaving) return;
                const dx = ch.body.position.x - p.x;
                const dy = ch.body.position.y - p.y;
                const d = Math.hypot(dx, dy) || 1;
                if (d > 260) return;
                const f = (1 - d / 260) * 0.045 * ch.body.mass;
                Body.applyForce(ch.body, ch.body.position, { x: (dx / d) * f, y: (dy / d) * f - 0.03 * ch.body.mass });
            });
        }
        wake();
    };
    const onMove = (e) => {
        if (drag && e.pointerId === drag.id) drag.con.pointA = local(e);
    };
    const onUp = (e) => {
        if (drag && e.pointerId === drag.id) release();
    };
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);

    const tick = (time, dt) => {
        const step = Math.min(Math.max(dt, 8), 34);
        clock += step;
        while (queue.length && queue[0].at <= clock) spawn(queue.shift().el);
        // Matter is happiest at 60 Hz or finer: slow frames are split into sub-steps.
        const n = Math.ceil(step / 16.667);
        for (let i = 0; i < n; i += 1) Engine.update(engine, step / n);
        chips.forEach((c, el) => {
            const { x, y } = c.body.position;
            if (c.leaving) {
                if (y > H + 300) forget(el, c);
                else paint(el, c);
                return;
            }
            // Thrown hard enough to tunnel out: put it back in the box.
            if (x < -60 || x > W + 60 || y > H + 60) {
                Body.setPosition(c.body, { x: Math.min(Math.max(x, c.w), W - c.w), y: Math.min(y, H - c.h) - 20 });
                Body.setVelocity(c.body, { x: 0, y: 0 });
            }
            paint(el, c);
        });
    };

    const start = () => {
        if (running) return;
        running = true;
        gsap.ticker.add(tick);
    };
    const stop = () => {
        if (!running) return;
        running = false;
        gsap.ticker.remove(tick);
    };
    function wake() {
        if (visible) start();
    }

    const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) start();
        else stop();
    });
    io.observe(root);

    const ro = new ResizeObserver(() => {
        const w = root.clientWidth;
        const h = root.clientHeight;
        if (w === W && h === H) return;
        W = w;
        H = h;
        Body.setPosition(floor, { x: W / 2, y: H + WALL / 2 });
        Body.setPosition(right, { x: W + WALL / 2, y: H / 2 - CEILING / 2 });
        Body.setPosition(left, { x: -WALL / 2, y: H / 2 - CEILING / 2 });
        chips.forEach((c) => {
            const { x, y } = c.body.position;
            if (x > W - c.w / 2 || y > H - c.h / 2) Body.setPosition(c.body, { x: Math.min(x, W - c.w / 2 - 4), y: Math.min(y, H - c.h / 2 - 4) });
        });
    });
    ro.observe(root);

    return {
        show,
        destroy() {
            stop();
            io.disconnect();
            ro.disconnect();
            root.removeEventListener('pointerdown', onDown);
            root.removeEventListener('pointermove', onMove);
            root.removeEventListener('pointerup', onUp);
            root.removeEventListener('pointercancel', onUp);
            chips.forEach((c, el) => {
                el.classList.remove('is-active', 'is-held');
                el.style.transform = '';
            });
            chips.clear();
            Composite.clear(world, false);
            Engine.clear(engine);
        },
    };
};
