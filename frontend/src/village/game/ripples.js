import * as THREE from 'three';
import { U } from './shared';
import { WATER } from './world';

/*
 * Rings on the water: where you wade, swim, splash down or row, where a villager plants
 * rice or a fish takes the bait, and where raindrops land near you. Each ring spreads
 * and fades like a real one, slower and wider for a big disturbance: a short train of
 * light crests and darker troughs rather than a painted line.
 */
const VERT = /* glsl */ `
attribute vec4 aRing; // x, z, born, size
attribute float aY;
varying vec2 vUv;
varying float vAge;
varying float vSize;
uniform float uTime;
void main() {
    float age = uTime - aRing.z;
    vAge = age;
    vSize = aRing.w;
    float r = (0.25 + age * (0.55 + aRing.w * 0.9)) * 1.25;
    vUv = position.xz;
    vec3 p = vec3(aRing.x + position.x * r, aY + 0.035, aRing.y + position.z * r);
    if (age < 0.0 || age > 3.2) p = vec3(0.0, -1000.0, 0.0);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const FRAG = /* glsl */ `
varying vec2 vUv;
varying float vAge;
varying float vSize;
void main() {
    float d = length(vUv);
    // A ring on water is a little train of waves: a few crests that catch the light and
    // troughs that look darker, the leading one strongest, all fading as they spread.
    float behind = 0.85 - d;
    float wave = sin(behind * 26.0 + 1.2) * exp(-max(behind, 0.0) * 3.5) * smoothstep(0.85, 0.78, d) * smoothstep(0.0, 0.25, d);
    float life = 1.0 - smoothstep(0.0, 2.6 + vSize, vAge);
    float a = abs(wave) * life * (0.3 + 0.35 * min(1.0, vSize));
    if (a < 0.01) discard;
    vec3 c = wave > 0.0 ? vec3(0.93, 0.97, 1.0) : vec3(0.02, 0.1, 0.22);
    gl_FragColor = vec4(c, a * (wave > 0.0 ? 1.0 : 0.6));
}`;

export class Ripples {
    constructor(tier) {
        this.max = tier.low ? 48 : 96;
        const geo = new THREE.InstancedBufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3));
        geo.setIndex([0, 2, 1, 0, 3, 2]);
        this.data = new Float32Array(this.max * 4).fill(-100);
        this.attr = new THREE.InstancedBufferAttribute(this.data, 4);
        this.attr.setUsage(THREE.DynamicDrawUsage);
        geo.setAttribute('aRing', this.attr);
        this.ys = new Float32Array(this.max).fill(WATER);
        this.yAttr = new THREE.InstancedBufferAttribute(this.ys, 1);
        this.yAttr.setUsage(THREE.DynamicDrawUsage);
        geo.setAttribute('aY', this.yAttr);
        geo.instanceCount = this.max;
        this.mesh = new THREE.Mesh(
            geo,
            new THREE.ShaderMaterial({
                uniforms: { uTime: U.uTime },
                vertexShader: VERT,
                fragmentShader: FRAG,
                transparent: true,
                depthWrite: false,
            })
        );
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = 2;
        this.next = 0;
    }

    add(x, z, size = 0.5, y = WATER) {
        const i = this.next;
        this.ys[i] = y;
        this.yAttr.needsUpdate = true;
        this.next = (this.next + 1) % this.max;
        this.data[i * 4] = x;
        this.data[i * 4 + 1] = z;
        this.data[i * 4 + 2] = U.uTime.value;
        this.data[i * 4 + 3] = size;
        this.attr.needsUpdate = true;
    }

    update() {
        /* everything moves in the shader */
    }
}
