import { BackSide, Color, DoubleSide, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshPhysicalMaterial, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector3 } from 'three';

/*
 * One lacquer for the whole world. Paint comes from the vertices; the shader adds what
 * makes a toy feel like a toy: a clear coat over every painted part, grain where the wood
 * is left bare, windows that light up at night, trees that sway, and the two gestures
 * every toy knows (popping up out of the planet, and hopping when the horn sounds).
 *
 * The engine writes these uniforms once a frame and every material reads the same ones.
 */
export const MOST = 56; // places one planet can hold, the slices of scenery included
export const U = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uPop: { value: 1 }, // 0: nothing has popped up yet, 1: everything stands
    uUp: { value: new Float32Array(MOST).fill(1) }, // the same for each place: 0 sunk, 1 standing
    uHome: { value: new Vector3(0, 1, 0) }, // where the popping starts, on the unit planet
    uHonk: { value: 99 }, // seconds since the horn
    uHonkAt: { value: new Vector3(0, 1, 0) },
    uRadius: { value: 12 },
    uWind: { value: 1 },
};

const HEAD = /* glsl */ `
    attribute vec4 aBase;
    attribute vec4 aLook;
    uniform float uTime;
    uniform float uPop;
    uniform float uUp[${MOST}];
    uniform vec3 uHome;
    uniform float uHonk;
    uniform vec3 uHonkAt;
    uniform float uWind;
    uniform float uRadius;
    varying vec4 vLook;
    varying vec3 vToy;
    varying float vDim;

    float rkBack(float t) {
        t -= 1.0;
        return 1.0 + 2.7 * t * t * t + 1.7 * t * t;
    }

    // Each toy moves about the point where it stands; whatever has no such point stays put.
    vec3 rkToy(vec3 p) {
        vDim = 1.0;
        if (dot(aBase.xyz, aBase.xyz) < 1.0) return p;
        vec3 up = normalize(aBase.xyz);
        vec3 rel = p - aBase.xyz;
        // aBase.w: which place this toy belongs to, plus a random fraction of its own.
        float seed = fract(aBase.w);
        float away = acos(clamp(dot(up, uHome), -1.0, 1.0)) / 3.1416;
        float pop = clamp((uPop * 2.2 - away * 1.5 - seed * 0.12) / 0.55, 0.0, 1.0);
        pop = min(pop, clamp(uUp[int(aBase.w)] * 1.7 - seed * 0.7, 0.0, 1.0));
        float size = pop >= 1.0 ? 1.0 : rkBack(pop);
        float tall = max(0.0, dot(rel, up));
        vDim = 0.66 + 0.34 * smoothstep(0.0, 0.55, tall); // the ground takes some light from a toy's feet
        vec3 side = normalize(cross(up, vec3(0.0, 0.0, 1.0)) + vec3(1e-4, 0.0, 0.0));
        float gust = sin(uTime * 1.5 + seed * 6.283 + aBase.x * 0.6) + 0.5 * sin(uTime * 2.7 + seed * 17.0);
        rel += side * gust * aLook.w * tall * tall * 0.035 * uWind;
        float since = uHonk - distance(aBase.xyz, uHonkAt) * 0.055;
        float hop = 0.0;
        if (since > 0.0 && since < 0.75) {
            float first = min(1.0, since / 0.42);
            float second = clamp((since - 0.42) / 0.33, 0.0, 1.0);
            hop = first * (1.0 - first) * 4.0 * 0.42 + second * (1.0 - second) * 4.0 * 0.12;
        }
        return aBase.xyz + rel * size + up * hop * (0.7 + seed * 0.6);
    }
`;

const patchVertex = (shader, tail = '') => {
    Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${HEAD}`)
        .replace('#include <begin_vertex>', `vec3 transformed = rkToy(vec3(position));\nvLook = aLook;\nvToy = position - aBase.xyz;\n${tail}`);
};

const FRAG_HEAD = /* glsl */ `
    uniform float uNight;
    varying vec4 vLook;
    varying vec3 vToy;
    varying float vDim;

    float rkHash(vec3 p) {
        p = fract(p * vec3(0.1031, 0.1030, 0.0973));
        p += dot(p, p.yxz + 33.33);
        return fract((p.x + p.y) * p.z);
    }
    float rkNoise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
            mix(mix(rkHash(i), rkHash(i + vec3(1, 0, 0)), f.x), mix(rkHash(i + vec3(0, 1, 0)), rkHash(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(rkHash(i + vec3(0, 0, 1)), rkHash(i + vec3(1, 0, 1)), f.x), mix(rkHash(i + vec3(0, 1, 1)), rkHash(i + vec3(1, 1, 1)), f.x), f.y),
            f.z
        );
    }
    // Rings of growth, cut lengthwise: long soft streaks with a finer line between them.
    float rkGrain(vec3 p) {
        float bend = rkNoise(p * vec3(1.6, 0.5, 1.6)) * 2.2;
        float ring = sin((p.x + p.z * 0.7) * 34.0 + bend * 6.0);
        float fine = rkNoise(p * vec3(60.0, 5.0, 60.0));
        return 0.9 + ring * 0.055 + (fine - 0.5) * 0.12;
    }
`;

const patchFragment = (shader) => {
    shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${FRAG_HEAD}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\nif (vLook.z > 0.01) diffuseColor.rgb *= mix(1.0, rkGrain(vToy), vLook.z);\ndiffuseColor.rgb *= vDim;`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(0.86, roughness, vLook.x);`)
        .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * vLook.y * uNight;`)
        .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= vLook.x;\n#endif`);
};

const build = (options, extra) => {
    const m = new MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.46,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.16,
        ...options,
    });
    m.onBeforeCompile = (shader) => {
        patchVertex(shader);
        patchFragment(shader);
        extra?.(shader);
    };
    m.customProgramCacheKey = () => `rk-lacquer-${extra ? extra.name || 'x' : ''}-${options.clearcoat ?? 1}`;
    return m;
};

// Cotton wool: clouds, steam and exhaust. A little of its own light keeps it white.
export const cotton = () => {
    if (!sharedCotton) sharedCotton = build({ clearcoat: 0, roughness: 0.95, emissive: '#fff3e2', emissiveIntensity: 0.3 });
    return sharedCotton;
};

let shared = null;
let sharedGlass = null;
let sharedCotton = null;
let sharedDepth = null;

export const lacquer = () => {
    if (!shared) shared = build({});
    return shared;
};

// A lacquer of its own, for pieces that need other settings (tin).
export const variant = (options, extra) => build(options, extra);

// Clear acrylic, for windscreens and glasses of chai.
export const glass = () => {
    if (!sharedGlass) sharedGlass = build({ transparent: true, opacity: 0.42, roughness: 0.08, clearcoatRoughness: 0.04, depthWrite: false });
    return sharedGlass;
};

// The same gestures for the shadows.
export const lacquerDepth = () => {
    if (!sharedDepth) {
        sharedDepth = new MeshDepthMaterial();
        sharedDepth.onBeforeCompile = (shader) => patchVertex(shader);
        sharedDepth.customProgramCacheKey = () => 'rk-depth';
    }
    return sharedDepth;
};

export const forgetMaterials = () => {
    [shared, sharedGlass, sharedCotton, sharedDepth].forEach((m) => m?.dispose());
    shared = null;
    sharedGlass = null;
    sharedCotton = null;
    sharedDepth = null;
};

// A mesh in the house lacquer that casts and takes shadows.
export const toyMesh = (geometry, { cast = true, receive = true, material } = {}) => {
    const mesh = new Mesh(geometry, material || lacquer());
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.customDepthMaterial = lacquerDepth();
    return mesh;
};

/* ---------- The studio the toys are photographed in ---------- */

/*
 * What the lacquer reflects: a dome in the sky's colours with a few softboxes hung in it.
 * Baked into an environment map whenever the light changes between day and night.
 */
export const studio = (renderer, { top, horizon, floor, boxes }) => {
    const scene = new Scene();
    const dome = new Mesh(
        new SphereGeometry(50, 32, 24),
        new ShaderMaterial({
            side: BackSide,
            depthWrite: false,
            uniforms: { a: { value: new Color(top) }, b: { value: new Color(horizon) }, c: { value: new Color(floor) } },
            vertexShader: 'varying vec3 d; void main() { d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader:
                'uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 d; void main() { float y = normalize(d).y; vec3 col = y > 0.0 ? mix(b, a, pow(y, 0.6)) : mix(b, c, pow(-y, 0.5)); gl_FragColor = vec4(col, 1.0); }',
        })
    );
    scene.add(dome);
    boxes.forEach(({ at, size, color, power }) => {
        const m = new MeshBasicMaterial({ side: DoubleSide });
        m.color.set(color).multiplyScalar(power);
        const p = new Mesh(new PlaneGeometry(...size), m);
        p.position.set(...at);
        p.lookAt(0, 0, 0);
        scene.add(p);
    });
    const pmrem = new PMREMGenerator(renderer);
    const target = pmrem.fromScene(scene, 0.012);
    pmrem.dispose();
    scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
    });
    return target;
};
