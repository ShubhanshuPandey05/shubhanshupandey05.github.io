import { createHeroGlass } from './hero';
import { paint } from './text';
import { pointer } from '../motion';
import { clamp, damp, palette } from '../lib';

/*
 * The hero's behaviour around the shaders: where the glass sits (the page decides, from
 * where the name landed), the drop that chases the pointer and stretches with its speed,
 * the light that turns toward the pointer, and the name repainted whenever the page lays
 * it out again.
 *
 * host = { lines(), layout(cssW, cssH, seconds, scroll, still), expose(), drop }
 */
export const heroScene = (host) => (canvas, { still }) => {
    const glass = createHeroGlass(canvas, { taps: host.taps || 6 });
    if (!glass) return null;
    const textCanvas = document.createElement('canvas');
    let W = 0;
    let H = 0;
    let dpr = 1;
    let cw = 0;
    let ch = 0;
    let textDirty = true;
    const drop = { x: 0, y: 0, px: 0, py: 0, tx: 0, ty: 0, r: 0, ready: false };
    const light = { x: -0.62, y: 0.78, a: 2.25 };

    const toGL = (x, y) => [x * dpr, (ch - y) * dpr];

    return {
        resize(w, h, d, cssW, cssH) {
            W = w;
            H = h;
            dpr = d;
            cw = cssW;
            ch = cssH;
            glass.resize(w, h);
            textDirty = true;
        },
        refresh() {
            textDirty = true;
        },
        frame(t, dt) {
            if (textDirty) {
                const lines = host.lines();
                if (lines && lines.length) {
                    glass.setText(paint(lines, W, H, dpr, textCanvas));
                    textDirty = false;
                    host.painted?.();
                }
            }
            const pal = palette();
            const rect = canvas.getBoundingClientRect();
            const scroll = clamp(-rect.top / Math.max(1, rect.height), 0, 1);
            const L = host.layout(cw, ch, t, scroll, still);

            // The pointer, in this canvas.
            const px = pointer.x - rect.left;
            const py = pointer.y - rect.top;
            const inside = pointer.active && px >= 0 && py >= 0 && px <= cw && py <= ch;
            const wantDrop = inside && host.drop && !still;
            if (wantDrop) {
                drop.tx = px;
                drop.ty = py;
                if (!drop.ready || drop.r < 1) {
                    drop.x = px;
                    drop.y = py;
                    drop.ready = true;
                }
            }
            drop.px = drop.x;
            drop.py = drop.y;
            const k = 1 - Math.exp(-dt * 15);
            drop.x += (drop.tx - drop.x) * k;
            drop.y += (drop.ty - drop.y) * k;
            const vx = (drop.x - drop.px) / Math.max(dt, 1e-3);
            const vy = (drop.y - drop.py) / Math.max(dt, 1e-3);
            drop.r = damp(drop.r, wantDrop ? L.drop : 0, wantDrop ? 9 : 6, dt);
            // The drop trails a tail behind it while it moves, like a bead of liquid.
            let tx = -vx * 0.04;
            let ty = -vy * 0.04;
            const tl = Math.hypot(tx, ty);
            const maxTail = L.drop * 1.5;
            if (tl > maxTail) {
                tx *= maxTail / tl;
                ty *= maxTail / tl;
            }

            // The light turns toward the pointer; left alone, it drifts across the top.
            let lx;
            let ly;
            if (inside && !still) {
                lx = px - cw * 0.5;
                ly = -(py - ch * 0.42);
            } else {
                light.a = still ? 2.25 : 2.25 + Math.sin(t * 0.16) * 0.5;
                lx = Math.cos(light.a);
                ly = Math.sin(light.a);
            }
            const ll = Math.hypot(lx, ly) || 1;
            light.x = still ? lx / ll : damp(light.x, lx / ll, 4, dt);
            light.y = still ? ly / ll : damp(light.y, ly / ll, 4, dt);
            const ln = Math.hypot(light.x, light.y) || 1;

            const [prx, pry] = toGL(L.prism.x, L.prism.y);
            const [lnx, lny] = toGL(L.lens.x, L.lens.y);
            const [plx, ply] = toGL(L.pill.x, L.pill.y);
            const [dx, dy] = toGL(drop.x, drop.y);
            const u = L.unit * dpr;

            glass.render({
                time: still ? 4 : t,
                paper: pal.paper,
                ink: pal.ink,
                dark: pal.dark,
                tint: pal.tint,
                grid: Math.max(18, Math.round(L.unit * 0.16)) * dpr,
                dpr,
                expose: host.expose ? host.expose() : 1,
                light: [light.x / ln, light.y / ln],
                prism: [prx, pry, L.prism.s * dpr, -L.prism.rot],
                lens: [lnx, lny, L.lens.r * dpr, 0],
                pill: [plx, ply, L.pill.h * dpr, -L.pill.rot],
                drop: [dx, dy, drop.r > 1 ? drop.r * dpr : 0, 0],
                tail: [dx + tx * dpr, dy - ty * dpr],
                melt: u * 0.22,
                bevel: u * 0.55,
                depth: u * 0.5,
                thick: u * 0.55,
                ior: 1.5,
                disp: 0.1,
                shadow: u * 0.24,
            });
        },
        destroy() {
            glass.destroy();
        },
    };
};
