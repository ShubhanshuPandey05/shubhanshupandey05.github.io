import { HALF, layout, paddyLevel } from './world';
import { makeNoise, clamp, smoothstep } from './noise';

/*
 * Two pictures of the valley seen from straight above, painted once at start-up:
 * - the colour map, which the ground is painted with (and the map screen shows);
 * - the grass mask, which tells the grass where to grow, how thick, and what kind
 *   (meadow, wheat, vegetable rows or rice), and where flowers are.
 * The broad colours come from the heights; roads, fields and shadows are painted on
 * top with brushes, which is what keeps their edges soft.
 */
const { noise, fbm } = makeNoise(99);

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const C = {
    meadowDark: hex('#3f8f2c'),
    meadow: hex('#63b538'),
    meadowLight: hex('#9fd64c'),
    meadowSun: hex('#c4e35a'),
    forest: hex('#2f6e2a'),
    slope: hex('#3d7a33'),
    alpine: hex('#5d8e5e'),
    rock: hex('#7c8a8c'),
    rockBlue: hex('#8a9bb0'),
    snow: hex('#eef4f8'),
    sand: hex('#e2d6a2'),
    bed: hex('#c9c28f'),
    deep: hex('#4d7d6c'),
};

const lerp3 = (a, b, t, out) => {
    out[0] = a[0] + (b[0] - a[0]) * t;
    out[1] = a[1] + (b[1] - a[1]) * t;
    out[2] = a[2] + (b[2] - a[2]) * t;
    return out;
};

export const KIND = { meadow: 0, forest: 80, wheat: 150, veg: 205, rice: 240 };

export const paintBase = (world, res) => {
    const { heights, side, step } = world;
    const n = side - 1;
    const base = document.createElement('canvas');
    base.width = base.height = n;
    const bctx = base.getContext('2d');
    const img = bctx.createImageData(n, n);
    const maskImg = bctx.createImageData(n, n);
    const c = [0, 0, 0];
    const tmp = [0, 0, 0];
    for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
            const k = j * side + i;
            const h = heights[k];
            const sx = (heights[k + 1] - heights[k]) / step;
            const sz = (heights[k + side] - heights[k]) / step;
            const slope = Math.hypot(sx, sz);
            const x = -HALF + i * step;
            const z = -HALF + j * step;
            const n1 = fbm(x * 0.008, z * 0.008, 3) * 0.5 + 0.5;
            const n2 = noise(x * 0.05, z * 0.05) * 0.5 + 0.5;
            const sun = smoothstep(0.62, 0.8, fbm(x * 0.004 + 9, z * 0.004, 3) * 0.5 + 0.5);

            // Grass first, then everything that replaces it.
            lerp3(C.meadowDark, C.meadow, smoothstep(0.15, 0.6, n1), c);
            lerp3(c, C.meadowLight, smoothstep(0.55, 0.95, n1) * 0.8, c);
            lerp3(c, C.meadowSun, sun * 0.55, c);
            lerp3(c, C.slope, smoothstep(0.35, 0.8, slope), c);
            lerp3(c, lerp3(C.alpine, C.forest, n2, tmp), smoothstep(60, 160, h) * 0.8, c);
            const rocky = smoothstep(0.85, 1.25, slope + n2 * 0.25) * smoothstep(8, 40, h);
            lerp3(c, lerp3(C.rock, C.rockBlue, smoothstep(120, 280, h), tmp), rocky, c);
            lerp3(c, C.snow, smoothstep(250, 300, h + n2 * 30) * (1 - smoothstep(1.1, 1.6, slope)), c);
            const shore = 1 - smoothstep(0.2, 1.3, h + n2 * 0.4);
            lerp3(c, C.sand, shore, c);
            if (h < -0.1) lerp3(C.bed, C.deep, smoothstep(0.2, 4, -h), c);

            const p = (j * n + i) * 4;
            img.data[p] = c[0];
            img.data[p + 1] = c[1];
            img.data[p + 2] = c[2];
            img.data[p + 3] = 255;

            // Grass grows on land that is neither too steep, too high nor wet.
            let grass = smoothstep(0.35, 0.9, h) * (1 - smoothstep(0.55, 0.95, slope)) * (1 - smoothstep(110, 170, h)) * (1 - rocky);
            grass *= 0.75 + 0.25 * n2;
            const flowers = smoothstep(0.45, 0.8, noise(x * 0.012 + 40, z * 0.012) * 0.5 + 0.5 + n2 * 0.15) * grass;
            maskImg.data[p] = clamp(grass) * 255;
            maskImg.data[p + 1] = smoothstep(40, 90, h) > 0.5 ? KIND.forest : KIND.meadow;
            maskImg.data[p + 2] = flowers * 255;
            maskImg.data[p + 3] = 255;
        }
    }
    bctx.putImageData(img, 0, 0);
    const mbase = document.createElement('canvas');
    mbase.width = mbase.height = n;
    mbase.getContext('2d').putImageData(maskImg, 0, 0);

    const color = document.createElement('canvas');
    color.width = color.height = res;
    const ctx = color.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(base, 0, 0, res, res);

    const mask = document.createElement('canvas');
    mask.width = mask.height = res;
    const mctx = mask.getContext('2d');
    mctx.imageSmoothingEnabled = true;
    mctx.drawImage(mbase, 0, 0, res, res);

    const P = res / (HALF * 2); // pixels per metre
    const px = (x) => (x + HALF) * P;

    // Brush strokes over the meadow: lighter and darker swathes, like a painted background.
    for (let s = 0; s < 1800; s++) {
        const x = (world.rand() - 0.5) * HALF * 1.6;
        const z = (world.rand() - 0.5) * HALF * 1.6;
        if (world.heightAt(x, z) > 90 || world.heightAt(x, z) < 1) continue;
        const len = (6 + world.rand() * 18) * P;
        ctx.strokeStyle = world.rand() < 0.5 ? 'rgba(190,230,90,0.10)' : 'rgba(30,90,30,0.10)';
        ctx.lineWidth = (2 + world.rand() * 4) * P;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px(x), px(z));
        ctx.lineTo(px(x) + len, px(z) + len * 0.2 * (world.rand() - 0.5));
        ctx.stroke();
    }

    // Fields.
    for (const f of layout.farms) {
        const x0 = px(f.x0);
        const z0 = px(f.z0);
        const w = (f.x1 - f.x0) * P;
        const d = (f.z1 - f.z0) * P;
        if (f.kind === 'wheat') {
            const g = ctx.createLinearGradient(x0, z0, x0 + w, z0 + d);
            g.addColorStop(0, '#e9cf6a');
            g.addColorStop(0.5, '#d9b14a');
            g.addColorStop(1, '#e4c45c');
            ctx.fillStyle = g;
            ctx.fillRect(x0, z0, w, d);
            mctx.fillStyle = `rgb(255,${KIND.wheat},40)`;
            mctx.fillRect(x0, z0, w, d);
        } else if (f.kind === 'veg') {
            ctx.fillStyle = '#7a5b3a';
            ctx.fillRect(x0, z0, w, d);
            ctx.fillStyle = '#4f9a34';
            for (let r = 0; r < (f.x1 - f.x0) / 2.2; r++) ctx.fillRect(x0 + r * 2.2 * P + 0.4 * P, z0 + 1 * P, 1.0 * P, d - 2 * P);
            mctx.fillStyle = `rgb(255,${KIND.veg},0)`;
            mctx.fillRect(x0, z0, w, d);
        } else if (f.kind === 'paddy') {
            const cw = (f.x1 - f.x0) / f.cols;
            const ch = (f.z1 - f.z0) / f.rows;
            for (let r = 0; r < f.rows; r++) {
                for (let q = 0; q < f.cols; q++) {
                    const ax = f.x0 + q * cw + 0.9;
                    const az = f.z0 + r * ch + 0.9;
                    ctx.fillStyle = '#6fa98f';
                    ctx.fillRect(px(ax), px(az), (cw - 1.8) * P, (ch - 1.8) * P);
                    mctx.fillStyle = `rgb(255,${KIND.rice},0)`;
                    mctx.fillRect(px(ax), px(az), (cw - 1.8) * P, (ch - 1.8) * P);
                }
            }
            // The bunds between paddies keep a little short grass.
            ctx.strokeStyle = 'rgba(90,150,60,0.9)';
            ctx.lineWidth = 1.6 * P;
            for (let q = 0; q <= f.cols; q++) {
                ctx.beginPath();
                ctx.moveTo(px(f.x0 + q * cw), px(f.z0));
                ctx.lineTo(px(f.x0 + q * cw), px(f.z1));
                ctx.stroke();
            }
            for (let r = 0; r <= f.rows; r++) {
                ctx.beginPath();
                ctx.moveTo(px(f.x0), px(f.z0 + r * ch));
                ctx.lineTo(px(f.x1), px(f.z0 + r * ch));
                ctx.stroke();
            }
        }
    }

    // The plaza: packed earth with a few flagstones.
    {
        const g = ctx.createRadialGradient(px(layout.plaza.x), px(layout.plaza.z), 0, px(layout.plaza.x), px(layout.plaza.z), (layout.plaza.r + 6) * P);
        g.addColorStop(0, 'rgba(214,202,160,1)');
        g.addColorStop(0.8, 'rgba(206,193,150,1)');
        g.addColorStop(1, 'rgba(206,193,150,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px(layout.plaza.x), px(layout.plaza.z), (layout.plaza.r + 6) * P, 0, Math.PI * 2);
        ctx.fill();
        const mg = mctx.createRadialGradient(px(layout.plaza.x), px(layout.plaza.z), 0, px(layout.plaza.x), px(layout.plaza.z), (layout.plaza.r + 4) * P);
        mg.addColorStop(0, 'rgba(0,0,0,1)');
        mg.addColorStop(0.85, 'rgba(0,0,0,1)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        mctx.fillStyle = mg;
        mctx.beginPath();
        mctx.arc(px(layout.plaza.x), px(layout.plaza.z), (layout.plaza.r + 4) * P, 0, Math.PI * 2);
        mctx.fill();
        for (let s = 0; s < 140; s++) {
            const a = world.rand() * Math.PI * 2;
            const rr = Math.sqrt(world.rand()) * layout.plaza.r;
            ctx.fillStyle = world.rand() < 0.5 ? 'rgba(170,160,130,0.55)' : 'rgba(230,220,185,0.6)';
            ctx.beginPath();
            ctx.ellipse(px(Math.cos(a) * rr), px(Math.sin(a) * rr), (0.4 + world.rand() * 0.6) * P, (0.3 + world.rand() * 0.4) * P, world.rand() * 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Roads and paths, with a soft verge.
    const stroke = (g, pts, width, style) => {
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.strokeStyle = style;
        g.lineWidth = width * P;
        g.beginPath();
        pts.forEach(([x, z], i) => (i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))));
        g.stroke();
    };
    for (const r of layout.roads) {
        stroke(ctx, r.pts, r.w * 2 + 2.4, 'rgba(170,190,110,0.45)');
        stroke(ctx, r.pts, r.w * 2 + 0.6, 'rgba(205,192,146,0.95)');
        stroke(ctx, r.pts, r.w * 2 - 0.4, 'rgba(222,212,168,1)');
        if (r.w > 2) {
            // Wheel ruts, and grass down the middle.
            stroke(ctx, r.pts, 3.2, 'rgba(190,176,132,0.7)');
            stroke(ctx, r.pts, 0.9, 'rgba(150,180,90,0.55)');
        }
        stroke(mctx, r.pts, r.w * 2 + 1.0, 'rgba(0,0,0,1)');
    }

    return { color, ctx, mask, mctx, P, px };
};

// Soft shadows under trees and houses, offset away from the sun, and petals under cherry trees.
export const paintGround = (paint, things, sun) => {
    const { ctx, mctx, P, px } = paint;
    const ox = -sun.x / Math.max(0.3, sun.y);
    const oz = -sun.z / Math.max(0.3, sun.y);
    for (const t of things.trees) {
        const r = t.canopy * 1.1;
        const cx = px(t.x + ox * t.height * 0.35);
        const cz = px(t.z + oz * t.height * 0.35);
        const g = ctx.createRadialGradient(cx, cz, 0, cx, cz, r * P);
        g.addColorStop(0, 'rgba(20,60,30,0.42)');
        g.addColorStop(1, 'rgba(20,60,30,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - r * P, cz - r * P, r * 2 * P, r * 2 * P);
        if (t.kind === 'cherry') {
            for (let s = 0; s < 60; s++) {
                const a = Math.random() * Math.PI * 2;
                const rr = Math.sqrt(Math.random()) * r * 1.6;
                ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,190,210,0.85)' : 'rgba(250,215,228,0.85)';
                ctx.beginPath();
                ctx.arc(px(t.x + Math.cos(a) * rr), px(t.z + Math.sin(a) * rr), (0.2 + Math.random() * 0.25) * P, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    for (const b of things.footprints) {
        ctx.save();
        ctx.translate(px(b.x + ox * b.h * 0.3), px(b.z + oz * b.h * 0.3));
        ctx.rotate(-b.rot);
        ctx.fillStyle = 'rgba(30,50,30,0.35)';
        ctx.filter = 'blur(2px)';
        ctx.fillRect(-b.hw * P * 1.15, -b.hd * P * 1.15, b.hw * 2.3 * P, b.hd * 2.3 * P);
        ctx.restore();
        mctx.save();
        mctx.translate(px(b.x), px(b.z));
        mctx.rotate(-b.rot);
        mctx.fillStyle = 'rgba(0,0,0,1)';
        mctx.fillRect(-b.hw * P - 1, -b.hd * P - 1, b.hw * 2 * P + 2, b.hd * 2 * P + 2);
        mctx.restore();
    }
    ctx.filter = 'none';
};

// The mask, read back so the CPU can ask "what grows here?" (footsteps, placing trees).
export const readMask = (paint) => {
    const { mask, P } = paint;
    const res = mask.width;
    const data = mask.getContext('2d').getImageData(0, 0, res, res).data;
    return (x, z) => {
        const i = clamp(Math.floor((x + HALF) * P), 0, res - 1);
        const j = clamp(Math.floor((z + HALF) * P), 0, res - 1);
        const p = (j * res + i) * 4;
        return { grass: data[p] / 255, kind: data[p + 1], flowers: data[p + 2] / 255 };
    };
};

export { paddyLevel };
