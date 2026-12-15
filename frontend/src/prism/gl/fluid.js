import { createContext, createPingPong, createProgram, createTarget, createTexture, destroyTarget, draw, upload, bind } from './core';
import { COMMON } from './glsl';
import { pointer } from '../motion';
import { palette } from '../lib';

/*
 * The contact headline floats on a sheet of light you can stir. A small fluid simulation
 * (Jos Stam's "Stable Fluids", run on the GPU the way GPU Gems 3, chapter 38, and Pavel
 * Dobryakov's WebGL fluid do it: advect, add vorticity, solve for pressure, subtract its
 * gradient) carries colour through the frame, and its velocity bends the headline as it
 * passes, as Arnaud Rocca's portfolio distorts its scenes with a fluid between states.
 * The flow fades out at a rate that does not depend on the frame rate. Left alone, it
 * stirs itself, gently.
 */

const head = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
`;

const SPLAT = `${head}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;
void main() {
    vec2 p = vUv - uPoint;
    p.x *= uAspect;
    vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
    outColor = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`;

const ADVECT = `${head}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDissipation;
void main() {
    vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
    outColor = texture(uSource, coord) / (1.0 + uDissipation * uDt);
}`;

const NEIGHBOURS = /* glsl */ `
uniform vec2 uTexel;
vec2 L() { return vUv - vec2(uTexel.x, 0.0); }
vec2 R() { return vUv + vec2(uTexel.x, 0.0); }
vec2 T() { return vUv + vec2(0.0, uTexel.y); }
vec2 B() { return vUv - vec2(0.0, uTexel.y); }
`;

const DIVERGENCE = `${head}
uniform sampler2D uVelocity;
${NEIGHBOURS}
void main() {
    float l = texture(uVelocity, L()).x;
    float r = texture(uVelocity, R()).x;
    float t = texture(uVelocity, T()).y;
    float b = texture(uVelocity, B()).y;
    vec2 c = texture(uVelocity, vUv).xy;
    // Walls: the flow cannot leave the frame.
    if (L().x < 0.0) l = -c.x;
    if (R().x > 1.0) r = -c.x;
    if (T().y > 1.0) t = -c.y;
    if (B().y < 0.0) b = -c.y;
    outColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`;

const CURL = `${head}
uniform sampler2D uVelocity;
${NEIGHBOURS}
void main() {
    float l = texture(uVelocity, L()).y;
    float r = texture(uVelocity, R()).y;
    float t = texture(uVelocity, T()).x;
    float b = texture(uVelocity, B()).x;
    outColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}`;

const VORTICITY = `${head}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uCurlAmt;
uniform float uDt;
${NEIGHBOURS}
void main() {
    float l = texture(uCurl, L()).x;
    float r = texture(uCurl, R()).x;
    float t = texture(uCurl, T()).x;
    float b = texture(uCurl, B()).x;
    float c = texture(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
    force /= length(force) + 1e-4;
    force *= uCurlAmt * c;
    force.y *= -1.0;
    vec2 v = texture(uVelocity, vUv).xy + force * uDt;
    outColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`;

const PRESSURE = `${head}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
${NEIGHBOURS}
void main() {
    float l = texture(uPressure, L()).x;
    float r = texture(uPressure, R()).x;
    float t = texture(uPressure, T()).x;
    float b = texture(uPressure, B()).x;
    float d = texture(uDivergence, vUv).x;
    outColor = vec4((l + r + b + t - d) * 0.25, 0.0, 0.0, 1.0);
}`;

const GRADIENT = `${head}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
${NEIGHBOURS}
void main() {
    float l = texture(uPressure, L()).x;
    float r = texture(uPressure, R()).x;
    float t = texture(uPressure, T()).x;
    float b = texture(uPressure, B()).x;
    vec2 v = texture(uVelocity, vUv).xy - vec2(r - l, t - b);
    outColor = vec4(v, 0.0, 1.0);
}`;

const FADE = `${head}
uniform sampler2D uTarget;
uniform float uValue;
void main() {
    outColor = uValue * texture(uTarget, vUv);
}`;

const DISPLAY = `${head}
uniform vec2 uRes;
uniform sampler2D uDye;
uniform sampler2D uVelocity;
uniform sampler2D uText;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform float uWarp;
uniform float uDpr;
uniform float uGrid;
${COMMON}
void main() {
    vec2 p = vUv * uRes;
    vec2 vel = texture(uVelocity, vUv).xy;
    vec3 dye = texture(uDye, vUv).rgb;

    // The headline, carried a little by the flow, its colours parting where it moves fastest.
    vec2 shift = vel * uWarp / uRes;
    float r = texture(uText, vUv - shift * 1.18).a;
    float g = texture(uText, vUv - shift).a;
    float b = texture(uText, vUv - shift * 0.82).a;

    vec3 col = uPaper;
    vec2 gp = (mod(p + uGrid * 0.5, uGrid) - uGrid * 0.5) / uDpr;
    float grid = 1.0 - smoothstep(0.5, 1.3, length(gp));
    col = mix(col, uInk, grid * mix(0.08, 0.12, uDark));

    // Light mode: the colour is a wash of tinted light on paper. Dark mode: light on black.
    float amount = clamp(max(dye.r, max(dye.g, dye.b)), 0.0, 1.0);
    vec3 hue = dye / max(amount, 1e-3);
    vec3 washed = mix(col, col * (hue * 0.75 + 0.3), amount * 0.8);
    col = mix(washed, col + dye * 0.9, uDark);

    col.r = mix(col.r, uInk.r, r);
    col.g = mix(col.g, uInk.g, g);
    col.b = mix(col.b, uInk.b, b);
    outColor = vec4(col, 1.0);
}`;

const STILL = `${head}
uniform vec2 uRes;
uniform sampler2D uText;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform float uDpr;
uniform float uGrid;
void main() {
    vec2 p = vUv * uRes;
    vec3 col = uPaper;
    vec2 gp = (mod(p + uGrid * 0.5, uGrid) - uGrid * 0.5) / uDpr;
    float grid = 1.0 - smoothstep(0.5, 1.3, length(gp));
    col = mix(col, uInk, grid * mix(0.08, 0.12, uDark));
    col = mix(col, uInk, texture(uText, vUv).a);
    outColor = vec4(col, 1.0);
}`;

/*
 * host = { text(canvas, w, h, dpr) -> paints the headline, or false before its font
 * has arrived; small: a phone }
 */
export const fluidScene = (host) => (canvas, { still }) => {
    const gl = createContext(canvas, { alpha: false });
    if (!gl) return null;
    const live = gl.__float && !still;
    const text = createTexture(gl);
    const textCanvas = document.createElement('canvas');
    const display = createProgram(gl, live ? DISPLAY : STILL);
    const P = live
        ? {
              splat: createProgram(gl, SPLAT),
              advect: createProgram(gl, ADVECT),
              divergence: createProgram(gl, DIVERGENCE),
              curl: createProgram(gl, CURL),
              vorticity: createProgram(gl, VORTICITY),
              pressure: createProgram(gl, PRESSURE),
              gradient: createProgram(gl, GRADIENT),
              fade: createProgram(gl, FADE),
          }
        : null;

    let W = 2;
    let H = 2;
    let dpr = 1;
    let cw = 1;
    let ch = 1;
    let textDirty = true;
    let velocity = null;
    let dye = null;
    let pressure = null;
    let divergence = null;
    let curl = null;
    const last = { x: 0, y: 0, t: 0, inside: false };
    let auto = 0;
    let seeded = false;
    let hue = Math.random();

    const simSize = (base) => {
        const aspect = W / H;
        return aspect > 1 ? [Math.round(base * aspect), base] : [base, Math.round(base / aspect)];
    };

    const build = () => {
        const [sw, sh] = simSize(host.small ? 96 : 128);
        const [dw, dh] = simSize(host.small ? 320 : 512);
        // A change of sharpness alone keeps the flow where it is.
        if (velocity && velocity.width === sw && velocity.height === sh && dye.width === dw && dye.height === dh) return;
        [velocity, dye, pressure, divergence, curl].forEach((t) => destroyTarget(gl, t));
        seeded = false;
        velocity = createPingPong(gl, sw, sh, { channels: 2 });
        dye = createPingPong(gl, dw, dh, { channels: 4 });
        pressure = createPingPong(gl, sw, sh, { channels: 1 });
        divergence = createTarget(gl, sw, sh, { channels: 1 });
        curl = createTarget(gl, sw, sh, { channels: 1 });
    };

    const splat = (x, y, dx, dy, color, radius) => {
        const aspect = W / H;
        bind(gl, P.splat, { uTarget: { tex: velocity.read.tex, unit: 0 }, uAspect: aspect, uPoint: [x, y], uColor: [dx, dy, 0], uRadius: radius });
        draw(gl, velocity.write);
        velocity.swap();
        bind(gl, P.splat, { uTarget: { tex: dye.read.tex, unit: 0 }, uAspect: aspect, uPoint: [x, y], uColor: color, uRadius: radius });
        draw(gl, dye.write);
        dye.swap();
    };

    // A colour from the spectrum, a little at a time.
    const tint = (amt) => {
        hue = (hue + 0.071) % 1;
        const t = hue;
        const c = [Math.max(0, 1 - Math.abs(t * 3 - 2.6) * 1.4), Math.max(0, 1 - Math.abs(t * 3 - 1.5) * 1.3), Math.max(0, 1 - Math.abs(t * 3 - 0.4) * 1.3)];
        const m = Math.max(...c) || 1;
        return c.map((v) => (v / m) * amt);
    };

    const step = (dt) => {
        const texel = velocity.texel;
        bind(gl, P.curl, { uVelocity: { tex: velocity.read.tex, unit: 0 }, uTexel: texel });
        draw(gl, curl);
        bind(gl, P.vorticity, { uVelocity: { tex: velocity.read.tex, unit: 0 }, uCurl: { tex: curl.tex, unit: 1 }, uCurlAmt: 22, uDt: dt, uTexel: texel });
        draw(gl, velocity.write);
        velocity.swap();
        bind(gl, P.divergence, { uVelocity: { tex: velocity.read.tex, unit: 0 }, uTexel: texel });
        draw(gl, divergence);
        bind(gl, P.fade, { uTarget: { tex: pressure.read.tex, unit: 0 }, uValue: 0.8 });
        draw(gl, pressure.write);
        pressure.swap();
        for (let i = 0; i < 18; i++) {
            bind(gl, P.pressure, { uPressure: { tex: pressure.read.tex, unit: 0 }, uDivergence: { tex: divergence.tex, unit: 1 }, uTexel: texel });
            draw(gl, pressure.write);
            pressure.swap();
        }
        bind(gl, P.gradient, { uPressure: { tex: pressure.read.tex, unit: 0 }, uVelocity: { tex: velocity.read.tex, unit: 1 }, uTexel: texel });
        draw(gl, velocity.write);
        velocity.swap();
        bind(gl, P.advect, { uVelocity: { tex: velocity.read.tex, unit: 0 }, uSource: { tex: velocity.read.tex, unit: 0 }, uTexel: texel, uDt: dt, uDissipation: 0.9 });
        draw(gl, velocity.write);
        velocity.swap();
        bind(gl, P.advect, { uVelocity: { tex: velocity.read.tex, unit: 0 }, uSource: { tex: dye.read.tex, unit: 1 }, uTexel: texel, uDt: dt, uDissipation: 0.45 });
        draw(gl, dye.write);
        dye.swap();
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
            textDirty = true;
            if (live) build();
        },
        refresh() {
            textDirty = true;
        },
        frame(t, dtRaw) {
            if (textDirty && host.text(textCanvas, W, H, dpr)) {
                upload(gl, text, textCanvas);
                textDirty = false;
            }
            const pal = palette();
            const grid = Math.max(18, Math.round(cw / 60)) * dpr;
            if (!live) {
                bind(gl, display, { uRes: [W, H], uText: { tex: text, unit: 0 }, uPaper: pal.paper, uInk: pal.ink, uDark: pal.dark, uDpr: dpr, uGrid: grid });
                draw(gl, null, W, H);
                return;
            }
            const dt = Math.min(dtRaw, 1 / 30);
            const rect = canvas.getBoundingClientRect();
            const px = pointer.x - rect.left;
            const py = pointer.y - rect.top;
            const inside = pointer.active && px >= 0 && py >= 0 && px <= cw && py <= ch;
            if (inside) {
                if (last.inside) {
                    const dx = px - last.x;
                    const dy = py - last.y;
                    if (Math.abs(dx) + Math.abs(dy) > 0.5) {
                        splat(px / cw, 1 - py / ch, dx * 9, -dy * 9, tint(pointer.touch ? 0.55 : 0.4), 0.0024);
                    }
                }
                last.x = px;
                last.y = py;
            }
            last.inside = inside;
            // The light arrives already moving, and left alone it keeps stirring itself:
            // pairs of opposite pushes, which curl into eddies.
            const stir = (x, y, a, force, amt) => {
                const ox = Math.cos(a + Math.PI / 2) * 0.03;
                const oy = Math.sin(a + Math.PI / 2) * 0.03;
                splat(x + ox, y + oy, Math.cos(a) * force, Math.sin(a) * force, tint(amt), 0.006);
                splat(x - ox, y - oy, -Math.cos(a) * force * 0.6, -Math.sin(a) * force * 0.6, tint(amt * 0.8), 0.005);
            };
            if (!seeded) {
                seeded = true;
                for (let k = 0; k < 5; k++) stir(0.15 + Math.random() * 0.7, 0.2 + Math.random() * 0.6, Math.random() * 6.28, 380, 0.4);
            }
            auto -= dt;
            if (auto <= 0 && (!inside || performance.now() - pointer.moved > 1600)) {
                auto = 0.45 + Math.random() * 0.4;
                const a = t * 0.7 + Math.random() * 6.28;
                const x = 0.5 + Math.cos(t * 0.31) * 0.36;
                const y = 0.5 + Math.sin(t * 0.47) * 0.3;
                stir(x, y, a, 320, 0.36);
            }
            step(dt);
            bind(gl, display, {
                uRes: [W, H],
                uDye: { tex: dye.read.tex, unit: 0 },
                uVelocity: { tex: velocity.read.tex, unit: 1 },
                uText: { tex: text, unit: 2 },
                uPaper: pal.paper,
                uInk: pal.ink,
                uDark: pal.dark,
                uWarp: 0.012 * (W / Math.max(1, velocity.width)),
                uDpr: dpr,
                uGrid: grid,
            });
            draw(gl, null, W, H);
        },
        destroy() {
            [velocity, dye, pressure, divergence, curl].forEach((tg) => destroyTarget(gl, tg));
            gl.deleteTexture(text);
            gl.deleteProgram(display.program);
            if (P) Object.values(P).forEach((p) => gl.deleteProgram(p.program));
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        },
    };
};
