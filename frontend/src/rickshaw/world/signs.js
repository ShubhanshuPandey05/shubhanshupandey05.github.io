import { BufferAttribute, BufferGeometry, CanvasTexture, Matrix3, SRGBColorSpace, Vector3 } from 'three';
import { variant } from './material';

/*
 * The sign painter. Every word that comes from the CMS (company names, skills, project
 * titles) is painted onto one big sheet, and panels on the planet show their part of it.
 * Words that never change are carved instead (see word() in kit.js).
 */
export const FACE = '"Shrikhand", "Anek Latin Variable", serif';
export const PLAIN = '"Anek Latin Variable", "Anek Latin", sans-serif';

export const createSigns = (size = 2048) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    let x = 0;
    let y = 0;
    let row = 0;
    const gap = 4;

    return {
        texture,
        // Paint a w × h patch; returns the panel to hang somewhere, `wide` units wide.
        paint(w, h, wide, draw) {
            if (x + w > size) {
                x = 0;
                y += row + gap;
                row = 0;
            }
            if (y + h > size) return null; // the sheet is full: the sign stays blank
            ctx.save();
            ctx.beginPath();
            ctx.rect(x, y, w, h);
            ctx.clip();
            ctx.translate(x, y);
            draw(ctx, w, h);
            ctx.restore();
            const uv = [x / size, 1 - (y + h) / size, (x + w) / size, 1 - y / size];
            x += w + gap;
            row = Math.max(row, h);
            texture.needsUpdate = true;
            return { uv, w: wide, h: (wide * h) / w };
        },
        dispose() {
            texture.dispose();
        },
    };
};

// Fit a line of text into a width: returns the font size that makes it fit.
export const fit = (ctx, text, face, max, width, weight = 400) => {
    ctx.font = `${weight} ${max}px ${face}`;
    const w = ctx.measureText(text).width;
    return w > width ? Math.floor((max * width) / w) : max;
};

// Break a phrase into at most `lines` lines of similar length.
export const breakLines = (text, lines = 2) => {
    const words = String(text).split(/\s+/).filter(Boolean);
    if (words.length < 2 || lines < 2) return [words.join(' ')];
    let best = null;
    for (let i = 1; i < words.length; i++) {
        const a = words.slice(0, i).join(' ');
        const b = words.slice(i).join(' ');
        const worst = Math.max(a.length, b.length);
        if (!best || worst < best.worst) best = { worst, out: [a, b] };
    }
    return best.out;
};

const _n = new Matrix3();
const _v = new Vector3();

// All of a place's panels in one geometry. A panel lies in x and y, centred, facing +z.
export const signGeometry = (panels) => {
    const n = panels.length * 4;
    const pos = new Float32Array(n * 3);
    const nor = new Float32Array(n * 3);
    const col = new Float32Array(n * 3).fill(1);
    const uv = new Float32Array(n * 2);
    const base = new Float32Array(n * 4);
    const look = new Float32Array(n * 4);
    const idx = [];
    panels.forEach((p, i) => {
        _n.getNormalMatrix(p.m);
        [
            [-0.5, -0.5, 0, 1],
            [0.5, -0.5, 2, 1],
            [0.5, 0.5, 2, 3],
            [-0.5, 0.5, 0, 3],
        ].forEach(([px, py, u, v], k) => {
            const at = i * 4 + k;
            _v.set(px * p.w, py * p.h, 0).applyMatrix4(p.m).toArray(pos, at * 3);
            _v.set(0, 0, 1).applyMatrix3(_n).normalize().toArray(nor, at * 3);
            uv.set([p.uv[u], p.uv[v]], at * 2);
            base.set(p.base || [0, 0, 0, 0], at * 4);
            look.set([p.gloss ?? 0.7, p.glow ?? 0.5, 0, 0], at * 4);
        });
        const q = i * 4;
        idx.push(q, q + 1, q + 2, q, q + 2, q + 3);
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('uv', new BufferAttribute(uv, 2));
    g.setAttribute('aBase', new BufferAttribute(base, 4));
    g.setAttribute('aLook', new BufferAttribute(look, 4));
    g.setIndex(idx);
    return g;
};

export const signMaterial = (texture, extra = {}) => variant({ map: texture, transparent: true, alphaTest: 0.02, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...extra });
