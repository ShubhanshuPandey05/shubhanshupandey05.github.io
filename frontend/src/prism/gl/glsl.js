/*
 * GLSL shared by the Prism scenes: noise, a smooth spectrum, 2D signed distance functions
 * and the glass itself.
 *
 * The glass follows the recipe from Shader's "Infinite Liquid Glass Grid" (Filip Kantedal,
 * Codrops 2026): a signed distance gives the outline, a height profile turns it into a
 * slab that is thick in the middle and steep at the edges, finite differences give the
 * normal, Snell's law bends the view ray, several refraction taps at slightly different
 * indices of refraction give the dispersion, and Schlick's Fresnel mixes in a reflection.
 * The rim light that turns toward the pointer is HAOQI.DESIGN's (Haoqi Wen, Codrops 2026).
 */

export const COMMON = /* glsl */ `
#define PI 3.141592653589793
#define TAU 6.283185307179586

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
        v += a * vnoise(p);
        p = p * 2.03 + vec2(17.1, 9.2);
        a *= 0.5;
    }
    return v;
}

// The visible spectrum, t = 0 violet (about 400 nm) to t = 1 red (about 700 nm).
// Three overlapping bumps, after Alan Zucconi's approximation of the spectral colours.
vec3 bump3(vec3 x) {
    return max(1.0 - x * x, 0.0);
}
vec3 spectral(float t) {
    t = 1.0 - clamp(t, 0.0, 1.0);
    const vec3 cs = vec3(3.54541723, 2.86670055, 2.29421995);
    const vec3 xs = vec3(0.69548916, 0.49416934, 0.28269708);
    const vec3 ys = vec3(0.02320775, 0.15936245, 0.53520021);
    return max(bump3(cs * (t - xs)) - ys, 0.0);
}

mat2 rot(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
}

// Polynomial smooth minimum: two shapes melt into one where they meet.
float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / max(k, 1e-4);
    return min(a, b) - h * h * k * 0.25;
}

float sdCircle(vec2 p, float r) {
    return length(p) - r;
}

float sdBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float sdSegment(vec2 p, vec2 a, vec2 b, float r) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
    return length(pa - ba * h) - r;
}

// Equilateral triangle centred on its centroid with circumradius-ish size r.
float sdTri(vec2 p, float r) {
    const float k = 1.7320508;
    p.x = abs(p.x) - r;
    p.y = p.y + r / k;
    if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -2.0 * r, 0.0);
    return -length(p) * sign(p.y);
}

float sdRing(vec2 p, float r, float w) {
    return abs(length(p) - r) - w;
}

// A map pin: a round head that narrows to a point below it.
float sdPin(vec2 p, float r) {
    float head = sdCircle(p - vec2(0.0, r * 0.4), r);
    float tip = sdTri(vec2(p.x, -(p.y + r * 0.35)), r * 0.7);
    return smin(head, tip, r * 0.6);
}

// Worley edges: thin bright lines where two cells meet, which reads as light through water.
float cellEdge(vec2 p, float t) {
    vec2 ip = floor(p);
    vec2 fp = fract(p);
    float d1 = 8.0;
    float d2 = 8.0;
    for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
            vec2 g = vec2(float(x), float(y));
            vec2 o = hash22(ip + g);
            o = 0.5 + 0.42 * sin(t + TAU * o);
            float d = length(g + o - fp);
            if (d < d1) {
                d2 = d1;
                d1 = d;
            } else if (d < d2) {
                d2 = d;
            }
        }
    }
    return d2 - d1;
}

float caustic(vec2 p, float t) {
    float a = exp(-cellEdge(p, t) * 7.0);
    float b = exp(-cellEdge(p * 1.63 + 4.7, t * 1.27 + 1.3) * 8.0);
    return a * 0.7 + b * 0.5;
}
`;

/*
 * The glass. Needs, before it: float map(vec2 p) (signed distance in pixels) and a
 * sampler2D uScene (what is behind the glass, at screen resolution).
 */
export const GLASS = /* glsl */ `
uniform vec2 uRes;
uniform float uBevel;
uniform float uDepth;
uniform float uThick;
uniform float uIor;
uniform float uDisp;
uniform vec2 uLight;
uniform float uDark;
uniform float uShadow;
uniform vec3 uTint;

float glassHeight(vec2 p) {
    float d = map(p);
    float x = clamp(-d / uBevel, 0.0, 1.0);
    return sqrt(x * (2.0 - x));
}

vec3 glassNormal(vec2 p) {
    const float e = 1.25;
    float hx = glassHeight(p + vec2(e, 0.0)) - glassHeight(p - vec2(e, 0.0));
    float hy = glassHeight(p + vec2(0.0, e)) - glassHeight(p - vec2(0.0, e));
    vec2 g = vec2(hx, hy) / (2.0 * e) * uDepth;
    return normalize(vec3(-g, 1.0));
}

vec3 sceneAt(vec2 p) {
    return texture(uScene, clamp(p / uRes, vec2(0.0), vec2(1.0))).rgb;
}

// What a pixel inside the glass sees: the scene bent through it, split into colours.
vec3 glassColor(vec2 p, float d) {
    vec3 n = glassNormal(p);
    vec3 I = vec3(0.0, 0.0, -1.0);
    vec3 acc = vec3(0.0);
    vec3 wsum = vec3(0.0);
    for (int i = 0; i < TAPS; i++) {
        float t = (float(i) + 0.5) / float(TAPS);
        // Violet bends the most, red the least.
        float ior = uIor + (0.5 - t) * uDisp;
        vec3 T = refract(I, n, 1.0 / ior);
        vec2 off = T.xy / max(-T.z, 0.3) * uThick;
        vec3 w = spectral(t) + 0.02;
        acc += sceneAt(p + off) * w;
        wsum += w;
    }
    vec3 col = acc / wsum;
    col *= uTint;

    // Beer-Lambert: the thick middle of the glass absorbs a little more, a little more of
    // the red than the blue, so the glass has a faint cool body (HAOQI.DESIGN tints its
    // glass the same way).
    float body = glassHeight(p);
    col *= exp(-mix(vec3(0.15, 0.07, 0.04), vec3(0.08, 0.04, 0.02), uDark) * body);

    // Reflection of a studio: a bright softbox on the light's side, a dark floor opposite.
    // Glass shows it most at grazing angles (Schlick's Fresnel).
    float cosT = clamp(n.z, 0.0, 1.0);
    float F = 0.04 + 0.96 * pow(1.0 - cosT, 5.0);
    vec3 R = reflect(I, n);
    float side = dot(normalize(R.xy + 1e-5), uLight) * 0.5 + 0.5;
    vec3 envLo = mix(vec3(0.16, 0.17, 0.2), vec3(0.0, 0.0, 0.01), uDark);
    vec3 envMid = mix(vec3(0.72, 0.74, 0.78), vec3(0.05, 0.05, 0.07), uDark);
    vec3 envHi = mix(vec3(1.0), vec3(0.92, 0.94, 1.0), uDark);
    vec3 env = side < 0.5 ? mix(envLo, envMid, smoothstep(0.0, 0.5, side)) : mix(envMid, envHi, smoothstep(0.55, 1.0, side));
    col = mix(col, env, clamp(F * 0.9, 0.0, 1.0));

    // Highlights where the surface faces the light (the pointer).
    vec3 L = normalize(vec3(uLight * 0.9, 0.5));
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float nh = max(dot(n, H), 0.0);
    col += pow(nh, 260.0) * 1.7 + pow(nh, 26.0) * mix(0.05, 0.1, uDark);

    // A thin lit rim on the side toward the light and a darker one away from it.
    float edge = 1.0 - smoothstep(0.0, 2.4, -d);
    float facing = dot(normalize(n.xy + 1e-5), uLight);
    col += edge * smoothstep(0.0, 1.0, facing) * mix(0.6, 0.9, uDark);
    col *= 1.0 - edge * smoothstep(0.0, 1.0, -facing) * mix(0.42, 0.25, uDark);
    return col;
}

// What a pixel outside the glass sees: the scene, the glass's shadow and the light it focuses.
vec3 groundColor(vec2 p) {
    vec3 col = sceneAt(p);
    vec2 so = -uLight * uShadow + vec2(0.0, -uShadow * 0.55);
    float ds = map(p - so);
    float soft = uShadow * 0.9 + 6.0;
    float sh = 1.0 - smoothstep(-soft, soft, ds);
    col *= 1.0 - sh * mix(0.075, 0.42, uDark);
    // Light gathered by the glass lands inside its shadow, with colour at its edge.
    float h = glassHeight(p - so * 0.85);
    float core = smoothstep(0.62, 1.0, h);
    col += core * core * mix(0.09, 0.16, uDark);
    float fringe = smoothstep(0.08, 0.4, h) * (1.0 - smoothstep(0.4, 0.75, h));
    col += fringe * spectral(clamp(h * 1.8 - 0.15, 0.0, 1.0)) * mix(0.07, 0.12, uDark);
    return col;
}

vec3 composite(vec2 p) {
    float d = map(p);
    vec3 ground = groundColor(p);
    if (d > 1.5) return ground;
    vec3 g = glassColor(p, d);
    return mix(ground, g, smoothstep(0.75, -0.75, d));
}
`;
