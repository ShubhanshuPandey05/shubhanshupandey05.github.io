import * as THREE from 'three';
import { U } from './shared';

/*
 * The sky of the reference pictures: deep blue overhead, pale at the horizon, a white
 * sun with a soft halo, and big painted cumulus clouds. The clouds are painted in code
 * (overlapping puffs, lavender shadows underneath, warm light on top), some stacked on
 * the horizon behind the mountains and some floating over the valley at the height you
 * can fly to. They drift with the wind.
 */
const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
    vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);
    vec4 p = projectionMatrix * viewMatrix * vec4((modelMatrix * vec4(position, 1.0)).xyz, 1.0);
    gl_Position = p.xyww;
}`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform float uWet;
varying vec3 vDir;
void main() {
    vec3 d = normalize(vDir);
    float y = d.y;
    vec3 c = mix(uHorizon, uMid, smoothstep(-0.02, 0.22, y));
    c = mix(c, uTop, smoothstep(0.18, 0.85, y));
    // A brighter band just above the horizon, and the ground haze below it.
    c = mix(c, uHorizon * 1.05, (1.0 - smoothstep(0.0, 0.08, abs(y - 0.02))) * 0.5);
    c = mix(c, uHorizon * 0.95, smoothstep(0.0, -0.2, y));
    float s = max(dot(d, uSunDir), 0.0);
    c += vec3(1.0, 0.96, 0.85) * (pow(s, 6.0) * 0.18 + pow(s, 60.0) * 0.45);
    c = mix(c, vec3(1.0), smoothstep(0.9993, 0.99965, s));
    c = mix(c, mix(vec3(0.55, 0.6, 0.66), vec3(0.72, 0.76, 0.8), smoothstep(-0.1, 0.5, y)), uWet * 0.75);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
}`;

const rand = (() => {
    let s = 11;
    return () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
    };
})();

// One painted cumulus, as a transparent picture.
const paintCloud = (w, h, tall) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    const puffs = [];
    const base = h * 0.8;
    const count = tall ? 46 : 30;
    for (let i = 0; i < count; i++) {
        const t = rand();
        const x = w * (0.14 + 0.72 * t);
        const dome = tall ? Math.pow(Math.sin(Math.PI * t), 0.7) : Math.sin(Math.PI * t);
        const top = base - dome * h * (tall ? 0.72 : 0.5) * (0.6 + 0.4 * rand());
        const y = top + rand() * (base - top) * 0.7;
        const r = (tall ? h * 0.1 : h * 0.13) * (0.55 + rand() * 0.75) * (0.5 + dome * 0.6);
        puffs.push({ x, y, r });
    }
    puffs.sort((a, b) => b.y - a.y);
    g.save();
    // Flat-ish bottom, the way cumulus sit on a layer of air.
    g.beginPath();
    g.rect(0, 0, w, base + h * 0.03);
    g.clip();
    // Shadow mass first.
    for (const p of puffs) {
        g.fillStyle = '#a9b4dc';
        g.beginPath();
        g.arc(p.x, p.y, p.r * 1.06, 0, Math.PI * 2);
        g.fill();
    }
    // Then the lit body, shifted up towards the sun, then highlights.
    for (const p of puffs) {
        const grd = g.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.5, p.r * 0.1, p.x, p.y, p.r);
        grd.addColorStop(0, '#ffffff');
        grd.addColorStop(0.55, '#f6f7ff');
        grd.addColorStop(0.85, '#d9def4');
        grd.addColorStop(1, 'rgba(200,208,238,0)');
        g.fillStyle = grd;
        g.beginPath();
        g.arc(p.x - p.r * 0.12, p.y - p.r * 0.22, p.r * 0.92, 0, Math.PI * 2);
        g.fill();
    }
    // Lavender shade along the bottom.
    const shade = g.createLinearGradient(0, base - h * 0.25, 0, base);
    shade.addColorStop(0, 'rgba(150,160,215,0)');
    shade.addColorStop(1, 'rgba(140,150,210,0.55)');
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
    // A warm rim of sunlight on the tops.
    const warm = g.createLinearGradient(0, 0, 0, base);
    warm.addColorStop(0, 'rgba(255,244,230,0.35)');
    warm.addColorStop(0.5, 'rgba(255,244,230,0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, w, h);
    g.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
};

const paintSunGlow = () => {
    const s = 512;
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.06, 'rgba(255,255,250,0.95)');
    grd.addColorStop(0.15, 'rgba(255,250,230,0.35)');
    grd.addColorStop(0.5, 'rgba(255,245,220,0.08)');
    grd.addColorStop(1, 'rgba(255,245,220,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
    // Long soft rays.
    g.translate(s / 2, s / 2);
    for (let i = 0; i < 18; i++) {
        g.rotate((Math.PI * 2) / 18 + rand() * 0.2);
        const len = s * (0.25 + rand() * 0.25);
        const ray = g.createLinearGradient(0, 0, len, 0);
        ray.addColorStop(0, 'rgba(255,252,240,0.18)');
        ray.addColorStop(1, 'rgba(255,252,240,0)');
        g.fillStyle = ray;
        g.beginPath();
        g.moveTo(0, -2);
        g.lineTo(len, -6 - rand() * 8);
        g.lineTo(len, 6 + rand() * 8);
        g.lineTo(0, 2);
        g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
};

export class Sky {
    constructor(scene, tier) {
        this.group = new THREE.Group();
        scene.add(this.group);
        this.uniforms = {
            uSunDir: U.uSunDir,
            uWet: U.uWet,
            uTop: { value: new THREE.Color('#1a5ad8') },
            uMid: { value: new THREE.Color('#3f95f0') },
            uHorizon: { value: new THREE.Color('#bfe6ff') },
        };
        const dome = new THREE.Mesh(
            new THREE.SphereGeometry(1, 32, 16),
            new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false })
        );
        dome.renderOrder = -10;
        dome.frustumCulled = false;
        dome.scale.setScalar(5000);
        this.dome = dome;
        this.group.add(dome);

        // The sun's glow.
        const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: paintSunGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
        sun.scale.setScalar(1400);
        sun.renderOrder = -9;
        this.sun = sun;
        this.group.add(sun);

        // Clouds.
        const variants = [paintCloud(1024, 512, false), paintCloud(1024, 512, false), paintCloud(1024, 512, false), paintCloud(768, 768, true), paintCloud(768, 768, true)];
        this.clouds = [];
        const add = (tex, size, aspect, x, y, z, far) => {
            const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: 1 });
            const s = new THREE.Sprite(m);
            s.scale.set(size, size / aspect, 1);
            s.position.set(x, y, z);
            s.center.set(0.5, 0.25);
            s.renderOrder = far ? -8 : 2;
            s.userData = { far, size };
            this.group.add(s);
            this.clouds.push(s);
        };
        // On the horizon.
        const horizon = tier.low ? 18 : 30;
        for (let i = 0; i < horizon; i++) {
            const a = (i / horizon) * Math.PI * 2 + rand() * 0.2;
            const r = 3000 + rand() * 900;
            const tall = rand() < 0.28;
            const size = tall ? 1500 + rand() * 900 : 1300 + rand() * 1400;
            add(variants[tall ? 3 + (i % 2) : i % 3], size, tall ? 1 : 2, Math.cos(a) * r, 40 + rand() * 260, Math.sin(a) * r, true);
        }
        // Over the valley, at flying height.
        const over = tier.low ? 16 : 30;
        for (let i = 0; i < over; i++) {
            const a = rand() * Math.PI * 2;
            const r = 150 + Math.sqrt(rand()) * 2200;
            const size = 160 + rand() * 340;
            add(variants[i % 3], size, 2, Math.cos(a) * r, 300 + rand() * 180, Math.sin(a) * r, false);
        }
        this.cloudLayer = 300;

        // A rainbow, after the rain.
        const bow = new THREE.Mesh(
            new THREE.TorusGeometry(1500, 70, 8, 96, Math.PI),
            new THREE.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                fog: false,
                uniforms: { uOpacity: { value: 0 } },
                vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
                fragmentShader: `uniform float uOpacity; varying vec2 vUv;
                    vec3 hue(float h){ return clamp(abs(mod(h*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0); }
                    void main(){ float t = vUv.y; float band = smoothstep(0.0,0.2,t)*smoothstep(0.5,0.3,t);
                    vec3 c = hue(0.78 * (t / 0.5)); gl_FragColor = vec4(c, band * uOpacity * 0.35); }`,
            })
        );
        bow.renderOrder = -7;
        this.rainbow = bow;
        this.group.add(bow);
    }

    update(dt, camera, weather) {
        const cp = camera.position;
        this.dome.position.copy(cp);
        this.sun.position.copy(cp).addScaledVector(U.uSunDir.value, 4000);
        this.sun.material.opacity = 1 - weather.wet * 0.85;
        const wx = U.uWind.value.x * 3.2;
        const wz = U.uWind.value.y * 3.2;
        for (const s of this.clouds) {
            if (s.userData.far) {
                // Far clouds keep their place around you, and only drift slowly.
                s.position.x += wx * dt * 0.4;
                s.position.z += wz * dt * 0.4;
                const dx = s.position.x;
                const dz = s.position.z;
                const r = Math.hypot(dx, dz);
                if (r > 4200 || r < 2600) {
                    const a = Math.atan2(dz, dx) + Math.PI;
                    s.position.x = Math.cos(a) * 3400;
                    s.position.z = Math.sin(a) * 3400;
                }
            } else {
                s.position.x += wx * dt;
                s.position.z += wz * dt;
                if (s.position.x > 2400) s.position.x -= 4800;
                if (s.position.x < -2400) s.position.x += 4800;
                if (s.position.z > 2400) s.position.z -= 4800;
                if (s.position.z < -2400) s.position.z += 4800;
            }
            s.material.color.setScalar(1 - weather.wet * 0.38);
        }
        // Clouds overhead hide when the sky clouds over, and come back after.
        this.uniforms.uTop.value.set('#1a5ad8').lerp(new THREE.Color('#6a7f99'), weather.wet);
        const ang = Math.atan2(-U.uSunDir.value.x, -U.uSunDir.value.z);
        this.rainbow.position.set(cp.x - U.uSunDir.value.x * 3200, -250, cp.z - U.uSunDir.value.z * 3200);
        this.rainbow.rotation.set(0, ang, 0);
        this.rainbow.material.uniforms.uOpacity.value = weather.rainbow;
        this.rainbow.visible = weather.rainbow > 0.01;
    }
}
