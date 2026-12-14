import { createContext, createProgram, createTarget, createTexture, destroyTarget, draw, upload, bind } from './core';
import { COMMON, GLASS } from './glsl';
import { pointer } from '../motion';
import { clamp, damp, palette } from '../lib';

/*
 * The work stage: one piece of glass that changes shape for every project, over a poster
 * of the project's name. After Houmahani Kane's portfolio (one object wears a different
 * shape per project and morphs between them on an eased progress, its colour blending
 * along) and Arnaud Rocca's "leftovers" (the outgoing title breaks up along noise while
 * the next one forms). The shapes say what each project is: a bar chart of glass for the
 * analytics SaaS, a bottle for the recycling plant, pins for the job map, rings of sound
 * for the voice engine, form fields for FormsFlow.
 */

export const SHAPES = { prime: 0, alpha: 1, geojobs: 2, voice: 3, forms: 4 };
export const GENERIC = 5;

const SCENE = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform sampler2D uPosterA;
uniform sampler2D uPosterB;
uniform float uMix;
uniform vec3 uGelA;
uniform vec3 uGelB;
uniform float uGrid;
uniform float uDpr;
uniform vec2 uLight;
${COMMON}

void main() {
    vec2 p = vUv * uRes;
    vec2 uv = vUv;
    vec3 gel = mix(uGelA, uGelB, smoothstep(0.0, 1.0, uMix));

    // Paper lit by a coloured gel from the light's side.
    vec3 col = uPaper;
    float side = dot(uv - 0.5, uLight) * 0.8 + 0.5;
    float pool = smoothstep(1.15, 0.0, length((uv - 0.5 - uLight * 0.32) * vec2(1.0, 1.2)));
    col = mix(col, col * mix(vec3(1.0), gel * 1.3 + 0.12, 0.26), pool * (1.0 - uDark));
    col += gel * pool * 0.16 * uDark;
    col *= mix(mix(0.95, 1.02, side), 1.0, uDark);

    // Dot grid.
    vec2 g = (mod(p + uGrid * 0.5, uGrid) - uGrid * 0.5) / uDpr;
    float grid = 1.0 - smoothstep(0.5, 1.3, length(g));
    col = mix(col, uInk, grid * mix(0.1, 0.14, uDark));

    // The poster: the outgoing name breaks up along noise as the next one forms.
    float w = sin(uMix * PI);
    float n = fbm(p / (90.0 * uDpr) + vec2(uTime * 0.05, 0.0));
    vec2 warp = (vec2(fbm(p / (70.0 * uDpr) + 3.1), fbm(p / (70.0 * uDpr) + 7.7)) - 0.5) * 60.0 * uDpr * w;
    float a = texture(uPosterA, (p + warp) / uRes).a;
    float b = texture(uPosterB, (p - warp) / uRes).a;
    float m = smoothstep(n - 0.1, n + 0.1, uMix * 1.3 - 0.15);
    float ink = mix(a, b, m);
    col = mix(col, uInk, ink * 0.94);
    outColor = vec4(col, 1.0);
}
`;

const glassShader = (taps) => /* glsl */ `#version 300 es
precision highp float;
#define TAPS ${taps}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uScene;
uniform vec2 uCenter;
uniform float uS;      // size unit (px)
uniform float uA;      // shape now
uniform float uB;      // shape next
uniform float uT;      // morph, 0..1
uniform float uTime;
uniform vec2 uDrop;    // the pointer's drop
uniform float uDropR;
${COMMON}

float bars(vec2 p, float S, float t) {
    float d = 1e5;
    for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float x = (fi - 1.5) * 0.78 * S;
        float h = S * (0.55 + 0.42 * (0.5 + 0.5 * sin(t * 0.9 + fi * 1.7)) + fi * 0.16);
        float base = -1.15 * S;
        d = smin(d, sdBox(p - vec2(x, base + h * 0.5), vec2(0.27 * S, h * 0.5), 0.22 * S), 0.12 * S);
    }
    return d;
}

float bottle(vec2 p, float S, float t) {
    p = rot(0.22 + sin(t * 0.6) * 0.06) * p;
    float body = sdBox(p - vec2(0.0, -0.4 * S), vec2(0.6 * S, 0.88 * S), 0.42 * S);
    float shoulder = sdCircle(p - vec2(0.0, 0.42 * S), 0.46 * S);
    float neck = sdBox(p - vec2(0.0, 0.92 * S), vec2(0.21 * S, 0.34 * S), 0.1 * S);
    float cap = sdBox(p - vec2(0.0, 1.3 * S), vec2(0.27 * S, 0.12 * S), 0.06 * S);
    float d = smin(body, shoulder, 0.3 * S);
    d = smin(d, neck, 0.22 * S);
    return smin(d, cap, 0.06 * S);
}

float pins(vec2 p, float S, float t) {
    float d = sdPin(p - vec2(0.0, 0.18 * S + sin(t * 1.1) * 0.06 * S), 0.72 * S);
    d = smin(d, sdPin(p - vec2(-1.42 * S, -0.62 * S + sin(t * 1.1 + 2.0) * 0.07 * S), 0.38 * S), 0.1 * S);
    d = smin(d, sdPin(p - vec2(1.38 * S, -0.42 * S + sin(t * 1.1 + 4.0) * 0.07 * S), 0.44 * S), 0.1 * S);
    return d;
}

float rings(vec2 p, float S, float t) {
    float d = sdCircle(p, 0.42 * S * (1.0 + 0.06 * sin(t * 2.4)));
    for (int i = 0; i < 2; i++) {
        float fi = float(i);
        float r = (0.92 + fi * 0.56) * S + sin(t * 1.6 - fi * 1.2) * 0.07 * S;
        d = smin(d, sdRing(p, r, 0.09 * S), 0.08 * S);
    }
    return d;
}

float form(vec2 p, float S, float t) {
    float d = 1e5;
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float y = (0.78 - fi * 0.72) * S;
        float len = (fi == 1.0 ? 0.55 : 1.0) * S;
        d = smin(d, sdSegment(p, vec2(-1.2 * S, y), vec2(-1.2 * S + len + 0.6 * S, y), 0.2 * S), 0.04 * S);
    }
    vec2 c = p - vec2(1.0 * S, -0.66 * S);
    float button = sdCircle(c, 0.34 * S * (1.0 + 0.04 * sin(t * 2.0)));
    return smin(d, button, 0.05 * S);
}

float lens(vec2 p, float S, float t) {
    float d = sdCircle(p - vec2(-0.35 * S, 0.1 * S), 0.78 * S);
    return smin(d, sdRing(p - vec2(0.75 * S, -0.35 * S), 0.62 * S, 0.12 * S), 0.2 * S);
}

float shape(float id, vec2 p, float S, float t) {
    if (id < 0.5) return bars(p, S, t);
    if (id < 1.5) return bottle(p, S, t);
    if (id < 2.5) return pins(p, S, t);
    if (id < 3.5) return rings(p, S, t);
    if (id < 4.5) return form(p, S, t);
    return lens(p, S, t);
}

float map(vec2 p) {
    vec2 q = p - uCenter;
    // Mid-morph the glass gathers itself a little, like liquid finding its new shape.
    float squeeze = 1.0 - 0.12 * sin(uT * PI);
    q /= squeeze;
    float e = uT * uT * (3.0 - 2.0 * uT);
    float d = mix(shape(uA, q, uS, uTime), shape(uB, q, uS, uTime), e) * squeeze;
    if (uDropR > 0.5) d = smin(d, sdCircle(p - uDrop, uDropR), uS * 0.35);
    return d;
}
${GLASS}

void main() {
    vec2 p = vUv * uRes;
    outColor = vec4(composite(p), 1.0);
}
`;

// A poster of the project's name, white on transparent, to be inked by the scene shader.
const drawPoster = (canvas, words, w, h, dpr, font) => {
    canvas.width = Math.max(2, Math.round(w));
    canvas.height = Math.max(2, Math.round(h));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    const lines = words.length ? words : ['—'];
    const pad = w * 0.06;
    const maxW = w - pad * 2;
    // As large as the longest line allows, and no taller than the stage.
    let size = h * 0.42;
    ctx.font = `800 ${size}px ${font}`;
    const spacing = -0.045;
    const width = (s) => {
        ctx.font = `800 ${s}px ${font}`;
        return Math.max(...lines.map((l) => ctx.measureText(l).width + l.length * s * spacing));
    };
    size = Math.min(size, (size * maxW) / Math.max(1, width(size)));
    size = Math.min(size, (h * 0.8) / (lines.length * 0.86));
    const widest = width(size);
    const indent = Math.max(0, Math.min(w * 0.12, maxW - widest));
    ctx.font = `800 ${size}px ${font}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${size * spacing}px`;
    const lh = size * 0.86;
    const block = lh * lines.length;
    let y = (h - block) / 2 + size * 0.74;
    lines.forEach((l, i) => {
        // Lines step in from the left, as on a poster.
        ctx.fillText(l, pad + (i % 2) * indent, y);
        y += lh;
    });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    return canvas;
};

/*
 * host = { projects: [{ shape, words, gel }], progress(), font, taps }
 * progress() is the scroll position in projects (0 = the first, 1.5 = halfway to the third).
 */
export const workScene = (host) => (canvas, { still }) => {
    const gl = createContext(canvas, { alpha: false });
    if (!gl) return null;
    const scene = createProgram(gl, SCENE);
    const glass = createProgram(gl, glassShader(host.taps || 6));
    const posters = host.projects.map(() => ({ tex: createTexture(gl), canvas: document.createElement('canvas') }));
    let target = null;
    let W = 2;
    let H = 2;
    let dpr = 1;
    let cw = 1;
    let ch = 1;
    let dirty = true;
    let shown = 0;
    const light = { x: -0.6, y: 0.8 };
    const drop = { x: 0, y: 0, r: 0 };

    const paintPosters = () => {
        if (!document.fonts?.check(`800 100px ${host.font}`)) return false;
        host.projects.forEach((p, i) => {
            drawPoster(posters[i].canvas, p.words, W, H, dpr, host.font);
            upload(gl, posters[i].tex, posters[i].canvas);
        });
        return true;
    };

    return {
        resize(w, h, d, cssW, cssH) {
            W = w;
            H = h;
            dpr = d;
            cw = cssW;
            ch = cssH;
            canvas.width = w;
            canvas.height = h;
            destroyTarget(gl, target);
            target = createTarget(gl, w, h, { float: false });
            dirty = true;
        },
        refresh() {
            dirty = true;
        },
        frame(t, dt) {
            if (dirty && paintPosters()) dirty = false;
            const pal = palette();
            const count = host.projects.length;
            const want = clamp(host.progress(), 0, Math.max(0, count - 1));
            shown = still ? Math.round(want) : damp(shown, want, 7, dt);
            const i = clamp(Math.floor(shown), 0, count - 1);
            const j = clamp(i + 1, 0, count - 1);
            const k = shown - i;
            // The morph happens in the middle of the scroll between two projects.
            const mt = clamp((k - 0.18) / 0.64, 0, 1);
            const A = host.projects[i];
            const B = host.projects[j];

            const rect = canvas.getBoundingClientRect();
            const px = pointer.x - rect.left;
            const py = pointer.y - rect.top;
            const inside = pointer.active && !pointer.touch && px >= 0 && py >= 0 && px <= cw && py <= ch;
            let lx = -0.62;
            let ly = 0.78;
            if (inside && !still) {
                lx = px - cw * 0.5;
                ly = -(py - ch * 0.45);
            } else if (!still) {
                const a = 2.25 + Math.sin(t * 0.2) * 0.45;
                lx = Math.cos(a);
                ly = Math.sin(a);
            }
            const ll = Math.hypot(lx, ly) || 1;
            light.x = damp(light.x, lx / ll, 4, dt);
            light.y = damp(light.y, ly / ll, 4, dt);
            const ln = Math.hypot(light.x, light.y) || 1;
            const S = Math.min(cw, ch * 1.25) * 0.19;
            drop.x = damp(drop.x, px, 14, dt);
            drop.y = damp(drop.y, py, 14, dt);
            drop.r = damp(drop.r, inside && !still ? S * 0.3 : 0, inside ? 9 : 6, dt);

            bind(gl, scene, {
                uRes: [W, H],
                uTime: still ? 3 : t,
                uPaper: pal.paper,
                uInk: pal.ink,
                uDark: pal.dark,
                uPosterA: { tex: posters[i].tex, unit: 0 },
                uPosterB: { tex: posters[j].tex, unit: 1 },
                uMix: mt,
                uGelA: A.gel,
                uGelB: B.gel,
                uGrid: Math.max(16, Math.round(S * 0.16)) * dpr,
                uDpr: dpr,
                uLight: [light.x / ln, light.y / ln],
            });
            draw(gl, target);
            const u = S * dpr;
            bind(gl, glass, {
                uRes: [W, H],
                uScene: { tex: target.tex, unit: 2 },
                uCenter: [W * 0.5, H * 0.47],
                uS: u,
                uA: A.shape,
                uB: B.shape,
                uT: mt,
                uTime: still ? 3 : t,
                uDrop: [drop.x * dpr, (ch - drop.y) * dpr],
                uDropR: drop.r > 1 ? drop.r * dpr : 0,
                uBevel: u * 0.42,
                uDepth: u * 0.42,
                uThick: u * 0.5,
                uIor: 1.5,
                uDisp: 0.12,
                uLight: [light.x / ln, light.y / ln],
                uDark: pal.dark,
                uShadow: u * 0.22,
                uTint: pal.tint,
            });
            draw(gl, null, W, H);
        },
        destroy() {
            destroyTarget(gl, target);
            posters.forEach((p) => gl.deleteTexture(p.tex));
            gl.deleteProgram(scene.program);
            gl.deleteProgram(glass.program);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        },
    };
};
