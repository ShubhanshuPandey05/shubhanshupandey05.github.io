import { createContext, createProgram, createTexture, draw, upload, bind } from './core';
import { COMMON } from './glsl';
import { pointer } from '../motion';
import { clamp, damp, palette } from '../lib';

/*
 * The portrait, behind a pane of reeded (fluted) glass. Every flute is a half cylinder that
 * squeezes a slice of the photo into a strip and splits its edges into colour; a clear lens
 * follows the pointer (on a phone, your finger; left alone, it wanders over the face) and
 * shows the photo as it is. The wall behind is lit by a soft band of spectrum.
 */

const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform vec2 uRes;
uniform sampler2D uImg;
uniform vec2 uImgSize;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform float uTime;
uniform vec4 uLens;   // x, y, radius (px, y up), amount
uniform float uRib;   // flute width (px)
uniform float uAmt;   // how strongly the flutes bend (0 = clear glass)
uniform vec2 uLight;
uniform float uReady; // the photo has arrived
${COMMON}

// The photo is fitted to the frame's height, standing on its bottom edge.
vec4 photoAt(vec2 p) {
    vec2 uv = p / uRes;
    float ca = uRes.x / uRes.y;
    float ia = uImgSize.x / uImgSize.y;
    float h = 0.97;
    vec2 size = vec2(h * ia / ca, h);
    vec2 iuv = vec2((uv.x - 0.5) / size.x + 0.5, uv.y / size.y);
    if (iuv.x < 0.0 || iuv.x > 1.0 || iuv.y < 0.0 || iuv.y > 1.0) return vec4(0.0);
    return texture(uImg, iuv) * uReady;
}

vec3 wall(vec2 p) {
    vec2 uv = p / uRes;
    vec3 col = uPaper;
    // Lit from the light's side, falling off toward the far corner.
    float lit = dot(uv - 0.5, uLight) * 0.5 + 0.5;
    col *= mix(mix(0.9, 1.03, lit), mix(0.85, 1.25, lit), uDark);
    // A band of spectrum thrown across the wall, as if from a prism out of shot.
    vec2 dir = normalize(vec2(0.82, -0.57));
    float across = dot(uv - vec2(0.5, 0.56), vec2(-dir.y, dir.x));
    float along = dot(uv - vec2(0.5, 0.56), dir);
    float band = exp(-pow(across * 3.2, 2.0));
    float t = clamp(along * 1.1 + 0.5 + sin(uTime * 0.2) * 0.03, 0.0, 1.0);
    vec3 gel = spectral(t);
    vec3 lightGel = mix(vec3(1.0), gel * 1.25 + 0.15, 0.55);
    col = mix(col, col * lightGel, band * 0.55 * (1.0 - uDark));
    col += gel * band * 0.2 * uDark;
    // Grain, so the wall reads as paper and not as a gradient.
    col += (hash12(p) - 0.5) * 0.018;
    return col;
}

vec3 sceneAt(vec2 p) {
    vec4 ph = photoAt(p);
    vec3 photo = ph.rgb;
    // The photo is black and white: hold its blacks at the page's ink.
    vec3 lifted = mix(uInk * (1.0 - uDark) + vec3(0.02) * uDark, vec3(1.0), clamp(photo / max(ph.a, 1e-3), 0.0, 1.0)) * ph.a;
    return lifted + wall(p) * (1.0 - ph.a);
}

void main() {
    vec2 p = vUv * uRes;

    // The lens: clear glass, magnifying a little, with a refracting rim.
    vec2 q = p - uLens.xy;
    float d = length(q);
    float R = max(uLens.z, 1.0);
    float inLens = (1.0 - smoothstep(R - 1.5, R + 1.5, d)) * uLens.w;
    float rim = smoothstep(R * 0.7, R, d);
    vec2 lensOff = -q * (0.09 + rim * rim * 0.3);

    // The flutes.
    float lx = fract(p.x / uRib) - 0.5;
    float nx = lx * 2.0;
    float slope = nx / sqrt(max(1.0 - nx * nx * 0.9, 0.1));
    float amt = uAmt * (1.0 - inLens);
    vec2 ribOff = vec2(-slope * uRib * 0.85 * amt, 0.0);

    vec2 off = ribOff + lensOff * inLens;
    float spread = 0.07 * (amt + inLens * rim * 1.6);
    vec3 col;
    col.r = sceneAt(p + off * (1.0 - spread)).r;
    col.g = sceneAt(p + off).g;
    col.b = sceneAt(p + off * (1.0 + spread)).b;

    // Light on the flutes: a darker seam where two meet, a highlight on the side toward the light.
    float seam = smoothstep(0.32, 0.5, abs(lx));
    col *= 1.0 - amt * seam * mix(0.09, 0.3, uDark);
    float hl = pow(max(0.0, 1.0 - abs(lx + 0.2 * sign(uLight.x + 1e-4)) * 4.5), 3.0);
    col += amt * hl * mix(0.07, 0.05, uDark);

    // The lens's rim catches the light on one side.
    float ring = 1.0 - smoothstep(0.0, 2.2, abs(d - R));
    float facing = dot(normalize(q + 1e-5), uLight) * 0.5 + 0.5;
    col += ring * uLens.w * mix(0.15, 0.85, facing) * mix(0.8, 0.6, uDark);
    col *= 1.0 - (1.0 - smoothstep(0.0, R * 0.12, abs(d - R - R * 0.05))) * uLens.w * 0.1 * (1.0 - facing);

    outColor = vec4(col, 1.0);
}
`;

// Where the face is in each photo (0–1, from the bottom left), for the lens to rest on.
const FACES = {
    sunset: [0.37, 0.8],
    blazer: [0.52, 0.85],
};

export const portraitScene = (host) => (canvas, { still, invalidate }) => {
    const gl = createContext(canvas, { alpha: false });
    if (!gl) return null;
    const prog = createProgram(gl, FRAG);
    const tex = createTexture(gl);
    const img = new Image();
    let ready = 0;
    let imgSize = [1, 1];
    img.decoding = 'async';
    img.onload = () => {
        upload(gl, tex, img);
        imgSize = [img.naturalWidth, img.naturalHeight];
        ready = 1;
        invalidate();
    };
    img.src = host.url;

    let W = 2;
    let H = 2;
    let dpr = 1;
    let cw = 1;
    let ch = 1;
    const lens = { x: 0, y: 0, r: 0, a: 0, ready: false };
    const light = { x: -0.6, y: 0.8 };
    let amt = still ? 1 : 1.9;

    // The face, in this canvas (CSS px, y down), from the photo's fit (see photoAt).
    const face = () => {
        const [fu, fv] = FACES[host.key] || FACES.sunset;
        const ia = imgSize[0] / imgSize[1];
        const h = 0.97 * ch;
        const w = h * ia;
        return [cw * 0.5 + (fu - 0.5) * w, ch - fv * h];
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
        },
        frame(t, dt) {
            const pal = palette();
            const rect = canvas.getBoundingClientRect();
            const seen = host.seen();
            const px = pointer.x - rect.left;
            const py = pointer.y - rect.top;
            const inside = pointer.active && px >= 0 && py >= 0 && px <= cw && py <= ch;
            const [fx, fy] = face();
            let tx = fx + (still ? 0 : Math.sin(t * 0.37) * cw * 0.07);
            let ty = fy + (still ? 0 : Math.sin(t * 0.53 + 1.2) * cw * 0.05);
            if (inside && !still) {
                tx = px;
                ty = py;
            }
            if (!lens.ready || still) {
                lens.x = tx;
                lens.y = ty;
                lens.ready = true;
            }
            lens.x = damp(lens.x, tx, inside ? 10 : 2.2, dt);
            lens.y = damp(lens.y, ty, inside ? 10 : 2.2, dt);
            const R = cw * (inside ? 0.25 : 0.21);
            lens.r = still ? R : damp(lens.r, seen ? R : 0, 3.5, dt);
            lens.a = still ? 1 : damp(lens.a, seen ? 1 : 0, 3, dt);
            amt = still ? 1 : damp(amt, seen ? 1 : 1.9, 1.6, dt);

            let lx;
            let ly;
            if (inside && !still) {
                lx = px - cw * 0.5;
                ly = -(py - ch * 0.4);
            } else {
                lx = -0.62;
                ly = 0.78;
            }
            const ll = Math.hypot(lx, ly) || 1;
            light.x = damp(light.x, lx / ll, 4, dt);
            light.y = damp(light.y, ly / ll, 4, dt);

            bind(gl, prog, {
                uRes: [W, H],
                uImg: { tex, unit: 0 },
                uImgSize: imgSize,
                uPaper: pal.paper,
                uInk: pal.ink,
                uDark: pal.dark,
                uTime: still ? 0 : t,
                uLens: [lens.x * dpr, (ch - lens.y) * dpr, lens.r * dpr, lens.a],
                uRib: clamp(cw / 22, 10, 26) * dpr,
                uAmt: amt,
                uLight: [light.x, light.y],
                uReady: ready,
            });
            draw(gl, null, W, H);
        },
        destroy() {
            img.onload = null;
            gl.deleteTexture(tex);
            gl.deleteProgram(prog.program);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        },
    };
};
