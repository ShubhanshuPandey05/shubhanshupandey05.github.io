import * as THREE from 'three';
import { U, GLSL_COMMON, fogUniforms, toon } from './shared';

/*
 * Small moving things that make the valley feel alive: cherry petals drifting down from
 * the nearest blossoming trees (and blown by the wind), rain, splashes and puffs of dust,
 * butterflies over the meadow and birds wheeling high up.
 */

// ------------------------------------------------------------------ cherry petals

const PETAL_VERT = /* glsl */ `
attribute vec4 aTree;   // canopy centre (xyz) and radius
attribute vec4 aRand;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWorld;
${GLSL_COMMON}
#include <fog_pars_vertex>
mat3 rotAxis(vec3 a, float t) {
    float s = sin(t), c = cos(t), o = 1.0 - c;
    return mat3(o*a.x*a.x + c, o*a.x*a.y + a.z*s, o*a.z*a.x - a.y*s,
                o*a.x*a.y - a.z*s, o*a.y*a.y + c, o*a.y*a.z + a.x*s,
                o*a.z*a.x + a.y*s, o*a.y*a.z - a.x*s, o*a.z*a.z + c);
}
void main() {
    float period = 7.0 + aRand.x * 5.0;
    float t = fract(uTime / period + aRand.y);
    float fall = aTree.y + 1.5 + aRand.z * 1.5;
    vec3 start = aTree.xyz + vec3((aRand.x - 0.5) * 2.0, 0.0, (aRand.w - 0.5) * 2.0) * aTree.w;
    vec3 p = start;
    p.y = mix(start.y + aRand.z, start.y - fall + 0.05, t);
    float age = t * period;
    p.xz += uWind * age * 1.6;
    p.x += sin(age * 1.7 + aRand.w * 20.0) * 0.6;
    p.z += cos(age * 1.3 + aRand.x * 20.0) * 0.6;
    vec3 axis = normalize(vec3(aRand.x - 0.5, 0.6, aRand.w - 0.5));
    vec3 local = rotAxis(axis, age * (2.0 + aRand.z * 3.0)) * vec3(position.xy * vec2(0.13, 0.11), 0.0);
    vec3 wp = p + local;
    vAlpha = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.9, 1.0, t)) * step(0.01, aTree.w);
    vUv = position.xy + 0.5;
    vWorld = wp;
    vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const PETAL_FRAG = /* glsl */ `
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWorld;
${GLSL_COMMON}
#include <fog_pars_fragment>
void main() {
    vec2 q = vUv - 0.5;
    // A petal: a soft oval with a notch at the tip.
    float d = length(q * vec2(1.0, 1.6));
    float notch = smoothstep(0.08, 0.0, length(q - vec2(0.0, 0.36)));
    float a = (1.0 - smoothstep(0.42, 0.48, d)) * (1.0 - notch);
    if (a * vAlpha < 0.3) discard;
    vec3 c = mix(vec3(1.0, 0.38, 0.56), vec3(1.0, 0.65, 0.76), vUv.y);
    gl_FragColor = vec4(c * (0.8 + 0.25 * cloudShadow(vWorld.xz)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

export class Petals {
    constructor(trees, count) {
        this.trees = trees.filter((t) => t.kind === 'cherry');
        this.count = count;
        const geo = new THREE.InstancedBufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
        geo.setIndex([0, 1, 2, 0, 2, 3]);
        this.treeAttr = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
        this.treeAttr.setUsage(THREE.DynamicDrawUsage);
        const rand = new Float32Array(count * 4);
        for (let i = 0; i < rand.length; i++) rand[i] = Math.random();
        geo.setAttribute('aTree', this.treeAttr);
        geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(rand, 4));
        geo.instanceCount = count;
        this.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...U, ...fogUniforms() }, vertexShader: PETAL_VERT, fragmentShader: PETAL_FRAG, fog: true, side: THREE.DoubleSide }));
        this.mesh.frustumCulled = false;
        this.timer = 0;
        this.nearest = [];
    }

    // Every so often, hand the petals out among the cherry trees nearest to you.
    update(dt, pos) {
        this.timer -= dt;
        if (this.timer > 0) return;
        this.timer = 1.0;
        const near = this.trees
            .map((t) => ({ t, d: Math.hypot(t.x - pos.x, t.z - pos.z) }))
            .filter((e) => e.d < 120)
            .sort((a, b) => a.d - b.d)
            .slice(0, 10);
        this.nearest = near;
        const arr = this.treeAttr.array;
        for (let i = 0; i < this.count; i++) {
            const e = near.length ? near[i % near.length] : null;
            if (!e) {
                arr[i * 4 + 3] = 0;
                continue;
            }
            arr[i * 4] = e.t.x;
            arr[i * 4 + 1] = e.t.y + e.t.height * 0.62;
            arr[i * 4 + 2] = e.t.z;
            arr[i * 4 + 3] = e.t.canopy * 0.9;
        }
        this.treeAttr.needsUpdate = true;
    }

    // Is this spot under a blossoming tree?
    under(pos) {
        return this.nearest.some((e) => Math.hypot(e.t.x - pos.x, e.t.z - pos.z) < e.t.canopy * 1.1);
    }
}

// ------------------------------------------------------------------ rain

const RAIN_VERT = /* glsl */ `
attribute vec4 aRand;
uniform vec3 uCam;
uniform float uRain;
varying float vA;
${GLSL_COMMON}
void main() {
    float box = 40.0;
    vec3 origin = uCam - vec3(box * 0.5, 0.0, box * 0.5);
    float speed = 11.0 + aRand.w * 4.0;
    float y = 30.0 - mod(uTime * speed + aRand.y * 30.0, 30.0);
    vec3 p = vec3(origin.x + mod(aRand.x * box - origin.x, box), uCam.y - 10.0 + y, origin.z + mod(aRand.z * box - origin.z, box));
    // The rain leans with the wind where it falls, harder in a gust.
    vec2 w = windAt(gustField(p.xz));
    vec3 slant = vec3(w.x, -speed * 0.1, w.y) * 0.12;
    p += slant * position.y * 4.0;
    vA = step(aRand.w, uRain) * 0.45;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

export class Rain {
    constructor(count) {
        const geo = new THREE.InstancedBufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 0], 3));
        const rand = new Float32Array(count * 4);
        for (let i = 0; i < rand.length; i++) rand[i] = Math.random();
        geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(rand, 4));
        geo.instanceCount = count;
        this.uniforms = { ...U, uCam: { value: new THREE.Vector3() }, uRain: { value: 0 } };
        this.mesh = new THREE.LineSegments(
            geo,
            new THREE.ShaderMaterial({
                uniforms: this.uniforms,
                vertexShader: RAIN_VERT,
                fragmentShader: `varying float vA; void main(){ if (vA < 0.01) discard; gl_FragColor = vec4(0.82, 0.88, 0.95, vA); }`,
                transparent: true,
                depthWrite: false,
            })
        );
        this.mesh.frustumCulled = false;
    }

    update(cam, rain) {
        this.uniforms.uCam.value.copy(cam.position);
        this.uniforms.uRain.value = rain;
        this.mesh.visible = rain > 0.01;
    }
}

// ------------------------------------------------------------------ splashes and dust

export class Puffs {
    constructor(max = 260) {
        this.max = max;
        this.pos = new Float32Array(max * 3);
        this.vel = new Float32Array(max * 3);
        this.life = new Float32Array(max);
        this.col = new Float32Array(max * 3);
        this.size = new Float32Array(max);
        this.alpha = new Float32Array(max);
        this.next = 0;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
        geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
        geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
        geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
        this.geo = geo;
        this.mesh = new THREE.Points(
            geo,
            new THREE.ShaderMaterial({
                vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA;
                    void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 300.0 / -mv.z; gl_Position = projectionMatrix * mv; }`,
                fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); if (d > 0.5) discard; gl_FragColor = vec4(vC, vA * (1.0 - smoothstep(0.3, 0.5, d))); }`,
                transparent: true,
                depthWrite: false,
            })
        );
        this.mesh.frustumCulled = false;
    }

    emit(x, y, z, vx, vy, vz, life, size, r, g, b) {
        const i = this.next;
        this.next = (this.next + 1) % this.max;
        this.pos.set([x, y, z], i * 3);
        this.vel.set([vx, vy, vz], i * 3);
        this.col.set([r, g, b], i * 3);
        this.life[i] = life;
        this.size[i] = size;
    }

    splash(x, y, z, amount = 1) {
        const n = Math.round(8 + amount * 18);
        for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = (0.6 + Math.random() * 1.6) * amount;
            this.emit(x, y + 0.05, z, Math.cos(a) * s, 2 + Math.random() * 3 * amount, Math.sin(a) * s, 0.6 + Math.random() * 0.5, 0.12 + Math.random() * 0.2 * amount, 0.92, 0.97, 1.0);
        }
    }

    dust(x, y, z, kind, amount = 1) {
        const n = Math.round(4 + amount * 10);
        const c = kind === 'grass' ? [0.55, 0.75, 0.35] : kind === 'soil' ? [0.55, 0.42, 0.3] : [0.85, 0.8, 0.66];
        for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = 0.4 + Math.random() * 1.2;
            this.emit(x, y + 0.1, z, Math.cos(a) * s, 0.4 + Math.random() * 0.8, Math.sin(a) * s, 0.8 + Math.random() * 0.6, 0.35 + Math.random() * 0.4 * amount, ...c);
        }
    }

    // Soft pink and warm specks that float up, for petting an animal.
    hearts(x, y, z) {
        for (let i = 0; i < 14; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = 0.2 + Math.random() * 0.5;
            const pink = Math.random() < 0.7;
            this.emit(x, y, z, Math.cos(a) * s, 3.2 + Math.random() * 1.2, Math.sin(a) * s, 0.7 + Math.random() * 0.4, 0.1 + Math.random() * 0.08, 1.0, pink ? 0.55 : 0.85, pink ? 0.7 : 0.5);
        }
    }

    sparkle(x, y, z) {
        for (let i = 0; i < 30; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = 1 + Math.random() * 2;
            this.emit(x, y, z, Math.cos(a) * s, 1 + Math.random() * 3, Math.sin(a) * s, 0.9 + Math.random() * 0.6, 0.12 + Math.random() * 0.12, 1.0, 0.92, 0.6);
        }
    }

    update(dt) {
        for (let i = 0; i < this.max; i++) {
            if (this.life[i] <= 0) {
                this.alpha[i] = 0;
                continue;
            }
            this.life[i] -= dt;
            this.vel[i * 3 + 1] -= 6 * dt;
            this.vel[i * 3] *= 1 - dt * 1.5;
            this.vel[i * 3 + 2] *= 1 - dt * 1.5;
            this.pos[i * 3] += this.vel[i * 3] * dt;
            this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
            this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
            this.alpha[i] = Math.min(1, this.life[i] * 2) * 0.8;
            this.size[i] *= 1 + dt * 0.6;
        }
        for (const k of ['position', 'alpha', 'size', 'color']) this.geo.attributes[k].needsUpdate = true;
    }
}

// ------------------------------------------------------------------ butterflies and birds

const wingGeo = (w, h) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, w, 0, h * 0.4, w * 0.8, 0, -h * 0.6, 0, 0, 0, w * 0.6, 0, -h * 0.6, 0, 0, -h * 0.4], 3));
    g.computeVertexNormals();
    return g;
};

export class Critters {
    constructor(scene, game) {
        this.game = game;
        this.butterflies = [];
        const colors = ['#ffffff', '#ffd23f', '#9ad1ff', '#ffa6c9'];
        for (let i = 0; i < 12; i++) {
            const g = new THREE.Group();
            const m = toon(colors[i % colors.length], { side: THREE.DoubleSide });
            const l = new THREE.Mesh(wingGeo(0.09, 0.1), m);
            const r = new THREE.Mesh(wingGeo(0.09, 0.1), m);
            r.scale.x = -1;
            g.add(l, r);
            scene.add(g);
            this.butterflies.push({ g, l, r, home: new THREE.Vector3(), t: Math.random() * 100, speed: 0.6 + Math.random() * 0.6 });
        }
        this.birds = [];
        const birdMat = toon('#2b3346', { side: THREE.DoubleSide });
        for (let f = 0; f < 3; f++) {
            const center = new THREE.Vector3((Math.random() - 0.5) * 600, 140 + Math.random() * 80, (Math.random() - 0.5) * 600);
            for (let i = 0; i < 7; i++) {
                const g = new THREE.Group();
                const l = new THREE.Mesh(wingGeo(0.9, 0.5), birdMat);
                const r = new THREE.Mesh(wingGeo(0.9, 0.5), birdMat);
                r.scale.x = -1;
                g.add(l, r);
                scene.add(g);
                this.birds.push({ g, l, r, center, phase: i * 0.35 + f * 2, rad: 60 + Math.random() * 40, off: new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 16) });
            }
        }
    }

    update(dt, playerPos) {
        const t = performance.now() / 1000;
        const world = this.game.world;
        for (const b of this.butterflies) {
            if (b.home.distanceTo(playerPos) > 35) {
                const a = Math.random() * Math.PI * 2;
                const r = 6 + Math.random() * 18;
                b.home.set(playerPos.x + Math.cos(a) * r, 0, playerPos.z + Math.sin(a) * r);
                const h = world.heightAt(b.home.x, b.home.z);
                b.g.visible = h > 0.5 && this.game.maskAt(b.home.x, b.home.z).grass > 0.3;
                b.home.y = h;
            }
            b.t += dt * b.speed;
            const x = b.home.x + Math.sin(b.t * 0.7) * 3 + Math.sin(b.t * 1.9) * 0.8;
            const z = b.home.z + Math.cos(b.t * 0.5) * 3 + Math.cos(b.t * 2.3) * 0.8;
            const y = b.home.y + 0.7 + Math.sin(b.t * 1.3) * 0.4 + Math.abs(Math.sin(t * 9 + b.t)) * 0.08;
            const prev = b.g.position.clone();
            b.g.position.set(x, y, z);
            b.g.rotation.y = Math.atan2(x - prev.x, z - prev.z);
            const flap = Math.sin(t * 18 + b.t * 5) * 1.1;
            b.l.rotation.z = flap;
            b.r.rotation.z = -flap;
        }
        for (const b of this.birds) {
            const a = t * 0.12 + b.phase;
            b.center.x += this.game.weather.windVec.x * dt * 0.5;
            b.center.z += this.game.weather.windVec.y * dt * 0.5;
            const x = b.center.x + Math.cos(a) * b.rad + b.off.x;
            const z = b.center.z + Math.sin(a) * b.rad + b.off.z;
            const y = b.center.y + Math.sin(a * 2) * 6 + b.off.y;
            b.g.position.set(x, y, z);
            b.g.rotation.y = a + Math.PI;
            b.g.rotation.z = 0.3;
            const flap = Math.sin(t * 6 + b.phase * 3) * 0.6;
            b.l.rotation.z = flap;
            b.r.rotation.z = -flap;
            if (Math.hypot(b.center.x, b.center.z) > 900) b.center.multiplyScalar(-0.5);
        }
    }
}
