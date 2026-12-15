import { createContext, createProgram, createTarget, createTexture, destroyTarget, draw, upload, bind } from './core';
import { COMMON, GLASS } from './glsl';

/*
 * The hero: your name, set in ink on a sheet of light, under a prism, a lens and a
 * capsule of glass. A drop of glass follows the pointer and melts into whichever piece
 * it touches. Two passes: the scene (light, dot grid, name) into a texture, then the
 * glass, which looks up that texture through its own shape.
 */

const SCENE = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform sampler2D uText;
uniform float uGrid;   // px between dots
uniform float uDpr;
uniform float uExpose; // 1 = lit; above 1 the light is still settling after the intro's flash
uniform vec2 uLight;
${COMMON}

// The sheet: a slow wash of light, a faint dot grid, and the name in ink.
vec3 field(vec2 p) {
    vec3 col = uPaper;
    vec2 uv = p / uRes;

    // A large, slow wash, warmer on the side the light comes from, so the white is never flat.
    float w1 = fbm(uv * vec2(1.4, 1.0) + vec2(uTime * 0.016, -uTime * 0.011));
    float side = dot(uv - 0.5, uLight) * 0.9 + 0.5;
    vec3 warm = vec3(1.035, 0.995, 0.955);
    vec3 cool = vec3(0.955, 0.975, 1.035);
    vec3 wash = mix(cool, warm, smoothstep(0.15, 0.95, side * 0.8 + w1 * 0.45));
    col *= mix(wash, vec3(1.0), uDark);
    vec3 glow = mix(vec3(0.25, 0.3, 1.0), vec3(1.0, 0.3, 0.55), smoothstep(0.2, 0.8, uv.x + (w1 - 0.5) * 0.6));
    col += uDark * 0.045 * glow * smoothstep(0.25, 0.85, w1) * (0.6 + 0.4 * side);

    // Dot grid, so the glass has something to bend even where there are no letters.
    vec2 g = (mod(p + uGrid * 0.5, uGrid) - uGrid * 0.5) / uDpr;
    float grid = 1.0 - smoothstep(0.5, 1.3, length(g));
    col = mix(col, uInk, grid * mix(0.12, 0.16, uDark));
    return col;
}

void main() {
    vec2 p = vUv * uRes;
    vec3 col = field(p);
    float ink = texture(uText, vUv).a;
    col = mix(col, uInk, ink);
    // Just after the intro's white flash, the sheet is overexposed and settles, like eyes adjusting.
    col = mix(col, vec3(1.0), clamp(uExpose - 1.0, 0.0, 1.0));
    outColor = vec4(col, 1.0);
}
`;

const glassShader = (taps) => /* glsl */ `#version 300 es
precision highp float;
#define TAPS ${taps}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uScene;
uniform vec4 uPrism;    // x, y, size, rotation
uniform vec4 uLens;     // x, y, radius, -
uniform vec4 uPill;     // x, y, half length, rotation
uniform vec4 uDrop;     // x, y, radius, -
uniform vec2 uTail;     // where the drop is stretching from
uniform float uMelt;    // how readily pieces melt together (px)
${COMMON}

float map(vec2 p) {
    vec2 q = rot(uPrism.w) * (p - uPrism.xy);
    float d = sdTri(q, uPrism.z) - uPrism.z * 0.16;
    d = smin(d, sdCircle(p - uLens.xy, uLens.z), uMelt);
    vec2 c = rot(uPill.w) * (p - uPill.xy);
    d = smin(d, sdSegment(c, vec2(-uPill.z, 0.0), vec2(uPill.z, 0.0), uPill.z * 0.46), uMelt);
    if (uDrop.z > 0.5) {
        float drop = sdSegment(p, uDrop.xy, uTail, uDrop.z);
        d = smin(d, drop, uMelt * 1.6);
    }
    return d;
}
${GLASS}

void main() {
    vec2 p = vUv * uRes;
    outColor = vec4(composite(p), 1.0);
}
`;

export const createHeroGlass = (canvas, { taps = 6 } = {}) => {
    const gl = createContext(canvas, { alpha: false });
    if (!gl) return null;
    const scene = createProgram(gl, SCENE);
    const glass = createProgram(gl, glassShader(taps));
    const text = createTexture(gl);
    let target = null;
    let w = 0;
    let h = 0;

    return {
        gl,
        get size() {
            return [w, h];
        },
        resize(width, height) {
            if (width === w && height === h) return;
            w = Math.max(2, Math.round(width));
            h = Math.max(2, Math.round(height));
            canvas.width = w;
            canvas.height = h;
            destroyTarget(gl, target);
            target = createTarget(gl, w, h, { float: false });
        },
        setText(source) {
            upload(gl, text, source);
        },
        render(s) {
            if (!target) return;
            bind(gl, scene, {
                uRes: [w, h],
                uTime: s.time,
                uPaper: s.paper,
                uInk: s.ink,
                uDark: s.dark,
                uText: { tex: text, unit: 0 },
                uGrid: s.grid,
                uDpr: s.dpr,
                uExpose: s.expose,
                uLight: s.light,
            });
            draw(gl, target);
            bind(gl, glass, {
                uRes: [w, h],
                uScene: { tex: target.tex, unit: 1 },
                uPrism: s.prism,
                uLens: s.lens,
                uPill: s.pill,
                uDrop: s.drop,
                uTail: s.tail,
                uMelt: s.melt,
                uBevel: s.bevel,
                uDepth: s.depth,
                uThick: s.thick,
                uIor: s.ior,
                uDisp: s.disp,
                uLight: s.light,
                uDark: s.dark,
                uShadow: s.shadow,
                uTint: s.tint,
            });
            draw(gl, null, w, h);
        },
        destroy() {
            destroyTarget(gl, target);
            gl.deleteTexture(text);
            gl.deleteProgram(scene.program);
            gl.deleteProgram(glass.program);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        },
    };
};
