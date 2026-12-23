import { BufferAttribute, BufferGeometry, Color, CustomBlending, DoubleSide, Mesh, OneFactor, Points, ShaderMaterial, AddEquation } from 'three';
import { MOST, U, cotton } from './material';
import { many } from './place';
import { ball } from './kit';

/*
 * Light that spills: a halo round every lamp at night, the beam of the headlamp, and the
 * puffs the auto leaves behind. The page's sky is behind the canvas, so light is added
 * with no alpha of its own and simply brightens whatever is underneath.
 */
const glow = { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, transparent: true, depthWrite: false };

export const makeHalos = (lamps) => {
    const n = lamps.length;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n * 3);
    const c = new Color();
    lamps.forEach((l, i) => {
        l.at.toArray(pos, i * 3);
        c.set(l.colour).toArray(col, i * 3);
        size[i * 3] = l.size;
        size[i * 3 + 1] = l.power;
        size[i * 3 + 2] = l.index;
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('aSize', new BufferAttribute(size, 3));
    const material = new ShaderMaterial({
        ...glow,
        uniforms: { uNight: U.uNight, uPop: U.uPop, uUp: U.uUp, uTime: U.uTime, uScale: { value: 1000 } },
        vertexShader: /* glsl */ `
            attribute vec3 aSize;
            attribute vec3 color;
            uniform float uUp[${MOST}];
            uniform float uNight;
            uniform float uPop;
            uniform float uTime;
            uniform float uScale;
            varying vec3 vGlow;
            void main() {
                vec4 at = modelViewMatrix * vec4(position, 1.0);
                gl_Position = projectionMatrix * at;
                float flicker = 0.92 + 0.08 * sin(uTime * 7.0 + position.x * 9.0) * sin(uTime * 3.1 + position.y * 5.0);
                vGlow = color * aSize.y * uNight * step(0.99, uPop) * smoothstep(0.8, 1.0, uUp[int(aSize.z)]) * flicker;
                gl_PointSize = aSize.x * uScale / -at.z;
                if (uNight < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            }
        `,
        fragmentShader: /* glsl */ `
            varying vec3 vGlow;
            void main() {
                float d = length(gl_PointCoord - 0.5) * 2.0;
                float a = max(0.0, 1.0 - d);
                gl_FragColor = vec4(vGlow * (a * a * 0.55 + pow(a, 7.0) * 0.6), 0.0);
                #include <colorspace_fragment>
                gl_FragColor.a = 0.0;
            }
        `,
    });
    const points = new Points(g, material);
    points.frustumCulled = false;
    points.renderOrder = 5;
    return points;
};

// The headlamp's beam: a soft cone that fades with distance.
export const makeBeam = () => {
    const seg = 28;
    const pos = [];
    const uv = [];
    const idx = [];
    for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        pos.push(0, Math.cos(a) * 0.09, Math.sin(a) * 0.09, 4.6, Math.cos(a) * 0.95 - 0.35, Math.sin(a) * 1.25);
        uv.push(i / seg, 0, i / seg, 1);
        if (i < seg) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const material = new ShaderMaterial({
        ...glow,
        side: DoubleSide,
        uniforms: { uNight: U.uNight, uPower: { value: 1 } },
        vertexShader: /* glsl */ `
            varying vec2 vUv;
            varying vec3 vN;
            varying vec3 vV;
            void main() {
                vUv = uv;
                vec4 at = modelViewMatrix * vec4(position, 1.0);
                vN = normalize(normalMatrix * normal);
                vV = normalize(-at.xyz);
                gl_Position = projectionMatrix * at;
            }
        `,
        fragmentShader: /* glsl */ `
            uniform float uNight;
            uniform float uPower;
            varying vec2 vUv;
            varying vec3 vN;
            varying vec3 vV;
            void main() {
                float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
                float fade = pow(1.0 - vUv.y, 1.7);
                gl_FragColor = vec4(vec3(1.0, 0.82, 0.48) * edge * fade * 0.2 * uNight * uPower, 0.0);
                #include <colorspace_fragment>
                gl_FragColor.a = 0.0;
            }
        `,
    });
    const mesh = new Mesh(g, material);
    mesh.renderOrder = 6;
    return mesh;
};

// Cotton puffs from the exhaust. They live in planet space, so they stay where they were left.
export const makePuffs = (planet, count = 16) => {
    const set = many(planet, count, (c) => c.add(ball(0.16, 12, 0.85), { color: 'white', gloss: 0.2 }), { cast: false, material: cotton() });
    const list = Array.from({ length: count }, () => ({ age: 9, at: null, r: 0 }));
    let next = 0;
    return {
        drop(at, up) {
            const p = list[next];
            next = (next + 1) % count;
            p.age = 0;
            p.at = at.clone();
            p.up = up.clone();
            p.r = Math.random();
        },
        update(dt) {
            let any = false;
            list.forEach((p, i) => {
                if (p.age > 1.1) return set.hide(i);
                any = true;
                p.age += dt;
                const u = Math.min(1, p.age / 1.1);
                const s = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (0.8 + p.r * 0.7);
                const lift = 0.12 + u * (0.5 + p.r * 0.4);
                return set.set(i, p.at.x + p.up.x * lift, p.at.y + p.up.y * lift, p.at.z + p.up.z * lift, { s: Math.max(0, s) });
            });
            set.mesh.visible = any;
            set.done();
        },
    };
};

