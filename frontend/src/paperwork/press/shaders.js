/*
 * Two materials. PAPER prints up to five see-through inks on a stock, with the give of real
 * printing: ink that sits heavier along an edge, tiny pinholes, a bite into the paper that
 * catches the light, and plates that can sit a hair out of register. FLOOR draws nothing but
 * the shadow, so sheets lie on whatever the page shows behind the canvas.
 */

const HEAD = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
`;

export const VERTEX = /* glsl */ `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uLamp;
out vec3 vPos;
out vec3 vNormal;
out vec2 vUv;
out vec3 vLamp;
void main() {
    vec4 world = uModel * vec4(aPos, 1.0);
    vPos = world.xyz;
    vNormal = mat3(uModel) * aNormal;
    vUv = aUv;
    vLamp = (uLamp * world).xyz * 0.5 + 0.5;
    gl_Position = uView * world;
}`;

export const DEPTH_VERTEX = /* glsl */ `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 2) in vec2 aUv;
uniform mat4 uModel;
uniform mat4 uLamp;
out vec2 vUv;
void main() {
    vUv = aUv;
    gl_Position = uLamp * uModel * vec4(aPos, 1.0);
}`;

export const DEPTH_FRAGMENT = /* glsl */ `${HEAD}
in vec2 vUv;
uniform sampler2D uB;
uniform float uMask;
void main() {
    if (uMask > 0.5 && texture(uB, vUv).b < 0.5) discard;
}`;

// Soft shadows: how far the paper hangs above the surface decides how blurred its shadow is.
const SHADOW = /* glsl */ `
uniform sampler2D uDepth;
uniform float uShadow;
uniform float uSpread;
const vec2 DISC[16] = vec2[16](
    vec2(-0.94, -0.40), vec2(0.95, -0.77), vec2(-0.09, -0.93), vec2(0.34, 0.29),
    vec2(-0.92, 0.46), vec2(-0.82, -0.88), vec2(-0.38, 0.28), vec2(0.97, 0.76),
    vec2(0.44, -0.98), vec2(0.54, -0.47), vec2(-0.26, -0.42), vec2(0.79, 0.19),
    vec2(-0.24, 1.00), vec2(-0.81, 0.91), vec2(0.20, 0.79), vec2(0.14, -0.14)
);
float shadowAt(vec3 c, float bias) {
    // The way the surface itself leans away from the lamp, so it never shades itself.
    vec3 dx = dFdx(c);
    vec3 dy = dFdy(c);
    float det = dx.x * dy.y - dx.y * dy.x;
    vec2 lean = abs(det) < 1e-13 ? vec2(0.0) : clamp(vec2(dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z) / det, -4.0, 4.0);
    if (uShadow < 0.001 || c.x < 0.0 || c.y < 0.0 || c.x > 1.0 || c.y > 1.0) return 0.0;
    // Turned at random from pixel to pixel: what is left of the pattern looks like paper grain.
    vec3 h = fract(vec3(gl_FragCoord.xyx) * 0.1031);
    h += dot(h, h.yzx + 33.33);
    float a = 6.2831 * fract((h.x + h.y) * h.z);
    mat2 turn = mat2(cos(a), sin(a), -sin(a), cos(a));
    float gap = 0.0;
    float hits = 0.0;
    for (int i = 0; i < 16; i += 2) {
        vec2 off = turn * DISC[i] * uSpread * 0.14;
        float over = c.z + dot(off, lean) - texture(uDepth, c.xy + off).r;
        if (over > bias) {
            gap += over;
            hits += 1.0;
        }
    }
    if (hits < 0.5) return 0.0;
    float blur = clamp(gap / hits * uSpread, 0.0014, uSpread * 0.3);
    float s = 0.0;
    for (int i = 0; i < 16; i++) {
        vec2 off = turn * DISC[i] * blur;
        s += step(texture(uDepth, c.xy + off).r, c.z + dot(off, lean) - bias);
    }
    return s / 16.0 * uShadow;
}`;

export const FLOOR_FRAGMENT = /* glsl */ `${HEAD}
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec3 vLamp;
uniform vec3 uShade;
uniform float uDark;
${SHADOW}
out vec4 outColor;
void main() {
    float s = shadowAt(vLamp, 0.0012);
    float a = s * mix(0.42, 0.62, uDark);
    outColor = vec4(uShade * a, a);
}`;

export const PAPER_FRAGMENT = /* glsl */ `${HEAD}
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec3 vLamp;
uniform sampler2D uA;      // red, green, blue: how much of inks 1 to 3
uniform sampler2D uB;      // red: typewriter ink, green: the form itself, blue: the sheet's outline
uniform sampler2D uBackA;
uniform sampler2D uGrain;
uniform vec3 uStock;
uniform vec3 uBackStock;
uniform vec3 uInk[5];
uniform vec3 uBackInk[3];
uniform vec2 uReg[3];
uniform float uPass[5];    // how far each plate has been rolled on
uniform vec2 uRoll;        // the direction the rollers run
uniform vec3 uSun;
uniform vec2 uSize;
uniform float uMask;
uniform float uHasBack;
uniform float uDark;
uniform float uFade;
${SHADOW}
out vec4 outColor;

float rolled(int i, vec2 uv, float wobble) {
    float p = uPass[i];
    if (p >= 1.0) return 1.0;
    if (p <= 0.0) return 0.0;
    float along = dot(uv - 0.5, uRoll) + 0.5;
    float edge = p * 1.16 - 0.08;
    return smoothstep(edge + 0.018, edge - 0.03, along + (wobble - 0.5) * 0.05);
}

vec3 print(vec3 paper, vec3 ink, float cover) {
    // Light paper: ink is a filter over it. Carbon: ink sits on top and lights up.
    vec3 filtered = paper * mix(vec3(1.0), ink, cover);
    vec3 raised = 1.0 - (1.0 - paper) * (1.0 - ink * cover);
    return mix(filtered, raised, uDark);
}

// Light type on carbon paper would vanish over a bright patch of ink: there it is left out
// of the ink instead, and the paper shows through.
vec3 readable(vec3 under, vec3 ink) {
    return mix(ink, uStock, uDark * smoothstep(0.40, 0.58, dot(under, vec3(0.30, 0.60, 0.10))));
}

void main() {
    float shape = uMask > 0.5 ? smoothstep(0.35, 0.65, texture(uB, vUv).b) : 1.0;
    if (shape < 0.02) discard;

    vec2 px = vUv * uSize;
    vec4 fine = texture(uGrain, px / 256.0);
    vec4 wide = texture(uGrain, px / 900.0);
    float fibre = fine.r - 0.5;
    float mottle = wide.g;
    float speck = fine.b;

    bool front = gl_FrontFacing;
    vec3 n = normalize(vNormal) * (front ? 1.0 : -1.0);

    vec3 col;
    float press = 0.0;
    if (front || uHasBack < 0.5) {
        col = front ? uStock : uBackStock;
        col *= 1.0 + fibre * mix(0.10, 0.5, uDark) + (mottle - 0.5) * 0.035;
        float through = front ? 1.0 : 0.10; // the print shows faintly on the back
        for (int i = 0; i < 3; i++) {
            vec2 uv = vUv + uReg[i] / uSize;
            float c = texture(uA, uv)[i];
            if (c < 0.004) continue;
            float soft = textureLod(uA, uv, 3.2)[i];
            float squeeze = c * (1.0 - smoothstep(0.45, 1.0, soft));
            float ink = c * (0.93 + 0.09 * mottle) + squeeze * 0.10;
            ink -= smoothstep(0.80, 0.94, speck + (mottle - 0.5) * 0.3) * 0.34 * soft;
            ink = clamp(ink, 0.0, 1.0) * rolled(i, vUv, mottle * 0.6 + speck * 0.4) * through;
            col = print(col, uInk[i], ink);
            press += soft * ink;
        }
        vec4 key = texture(uB, vUv);
        float typed = key.r * rolled(3, vUv, speck) * through * (0.90 + 0.14 * mottle);
        float form = key.g * rolled(4, vUv, speck) * through;
        vec3 under = col;
        col = mix(col, readable(under, uInk[4]), clamp(form, 0.0, 1.0) * 0.92);
        col = mix(col, readable(under, uInk[3]), clamp(typed, 0.0, 1.0));
    } else {
        col = uBackStock * (1.0 + fibre * mix(0.10, 0.5, uDark) + (mottle - 0.5) * 0.035);
        for (int i = 0; i < 3; i++) {
            float c = texture(uBackA, vec2(1.0 - vUv.x, vUv.y))[i];
            col = print(col, uBackInk[i], c * (0.92 + 0.10 * mottle));
        }
    }

    // The bite of the plate and the tooth of the paper, as the light rakes across them.
    vec2 slope = vec2(dFdx(press), dFdy(press)) * 1.5 + vec2(dFdx(fibre), dFdy(fibre)) * 1.1;
    n = normalize(n - vec3(slope, 0.0) * (front ? 0.22 : 0.1));

    float facing = dot(n, uSun);
    float level = uSun.z;
    float lit = facing < level
        ? mix(0.60, 1.0, clamp((facing + 0.35) / (level + 0.35), 0.0, 1.0))
        : 1.0 + 0.07 * (facing - level) / max(0.05, 1.0 - level);
    // A little light comes through the sheet when the lamp is behind it.
    lit += (1.0 - uDark) * 0.10 * smoothstep(0.0, 0.8, -facing);
    // Where the sheet turns away from the lamp it is dark already, and a cast shadow there
    // would only show the triangles it is made of.
    float shade = shadowAt(vLamp + vec3(0.0, 0.0, -0.0004), 0.0022 + 0.004 * (1.0 - abs(facing))) * smoothstep(0.0, 0.4, facing);
    col *= lit * (1.0 - shade * mix(0.34, 0.5, uDark));
    // Carbon paper has a waxy shine.
    vec3 h = normalize(uSun + vec3(0.0, 0.0, 1.0));
    col += uDark * 0.10 * pow(max(dot(n, h), 0.0), 24.0) * (1.0 - shade);

    outColor = vec4(clamp(col, 0.0, 1.0) * shape * uFade, shape * uFade);
}`;
