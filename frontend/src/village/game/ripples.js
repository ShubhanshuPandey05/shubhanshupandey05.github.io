import * as THREE from 'three';
import { U } from './shared';
import { WATER } from './world';

/*
 * Rings on the water: where you wade, swim, splash down or row, where a villager plants
 * rice or a fish takes the bait, and where raindrops land near you. Each ring spreads
 * and fades like a real one, slower and wider for a big disturbance.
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
    // Two rings, the second following the first.
    float w = 0.07;
    float ring = smoothstep(0.8 - w, 0.8, d) * (1.0 - smoothstep(0.8, 0.8 + w, d));
    float ring2 = smoothstep(0.55 - w, 0.55, d) * (1.0 - smoothstep(0.55, 0.55 + w, d)) * 0.55;
    float life = 1.0 - smoothstep(0.0, 2.6 + vSize, vAge);
    float a = (ring + ring2) * life * (0.22 + 0.33 * min(1.0, vSize)) * step(d, 1.0);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(0.93, 0.97, 1.0), a);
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
