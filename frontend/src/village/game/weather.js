import * as THREE from 'three';
import { makeNoise, clamp, smoothstep, mix } from './noise';
import { U, GUST_A, GUST_B, gustAt, makeGustTexture } from './shared';

/*
 * Wind and weather. The mean wind turns slowly and freshens and drops over tens of
 * seconds. On top of it ride gusts: patches of harder wind, carried across the valley by
 * the air itself, so you can watch one run over the wheat, shake a tree and roughen the
 * lake a moment later. The same gusts move the grass, trees, flowers and water (on the
 * graphics card) and the sound of the wind (here). Now and then a shower passes: the sky
 * greys, the wind gets squally, rain falls, everything looks wet, and when it clears a
 * rainbow may show opposite the sun. The visitor can also pick the weather in Settings.
 */
const { noise } = makeNoise(31);

// The gust patterns repeat every this many metres, so the air's travel can wrap round.
const WRAP_A = 1 / GUST_A;
const WRAP_B = 1 / GUST_B;
const wrap = (v, p) => v - Math.floor(v / p) * p;

export class Weather {
    constructor() {
        this.t = 0;
        this.windVec = new THREE.Vector2(0.6, 0.2); // in m/s / 10, for shaders
        this.windSpeed = 3; // m/s
        this.windAngle = 0.4;
        this.gusty = 0.7;
        this.wet = 0;
        this.rain = 0;
        this.rainbow = 0;
        this.cover = 0.55;
        this.mode = 'auto'; // auto | clear | breezy | rain
        this.nextShower = 240 + Math.random() * 180;
        this.shower = 0; // seconds left
        this.state = 'clear';
        this.listeners = new Set();
        U.uGust.value ||= makeGustTexture();
    }

    set(mode) {
        this.mode = mode;
        if (mode === 'rain') this.shower = 1e9;
        else if (this.shower > 1000) this.shower = 0;
    }

    update(dt) {
        this.t += dt;
        const t = this.t;
        // The mean wind. The quick ups and downs are the gusts, which are local.
        let strength = 0.3 + 0.24 * (noise(t * 0.02, 3.1) * 0.5 + 0.5) + 0.2 * Math.max(0, noise(t * 0.05, 7.7));
        if (this.mode === 'clear') strength *= 0.55;
        if (this.mode === 'breezy') strength = strength * 1.4 + 0.3;
        if (this.mode === 'auto' && this.mode !== 'clear') {
            this.nextShower -= dt;
            if (this.nextShower < 0 && this.shower <= 0) {
                this.shower = 70 + Math.random() * 40;
                this.nextShower = 300 + Math.random() * 300;
            }
        }
        if (this.mode === 'clear' || this.mode === 'breezy') this.shower = 0;
        const wasRaining = this.shower > 0;
        if (this.shower > 0) this.shower -= dt;
        const raining = this.shower > 0;
        if (raining) strength += 0.25;
        this.wet = clamp(this.wet + (raining ? dt / 12 : -dt / 18));
        this.rain = smoothstep(0.35, 0.8, this.wet) * (raining ? 1 : 0.6);
        if (wasRaining && !raining && this.mode !== 'rain') this.rainbowLeft = 60;
        if (this.rainbowLeft > 0) {
            this.rainbowLeft -= dt;
            this.rainbow = mix(this.rainbow, smoothstep(0, 8, this.rainbowLeft) * (1 - this.wet), 0.05);
        } else this.rainbow *= 0.97;
        this.windAngle = 0.4 + noise(t * 0.004, 1.3) * 1.6;
        this.windSpeed = strength * 10;
        this.windVec.set(Math.cos(this.windAngle) * strength, Math.sin(this.windAngle) * strength);
        this.cover = mix(0.5, 1.0, this.wet);
        // Showers come with squalls; a fine day blows steadier.
        const gusty = raining ? 1 : this.mode === 'clear' ? 0.5 : this.mode === 'breezy' ? 0.9 : 0.72;
        this.gusty += (gusty - this.gusty) * Math.min(1, dt / 6);
        this.carry(dt);
        const state = raining ? 'rain' : this.rainbow > 0.1 ? 'rainbow' : strength > 0.75 ? 'breezy' : 'clear';
        if (state !== this.state) {
            this.state = state;
            this.listeners.forEach((f) => f(state));
        }
    }

    // The air moves the gusts along: the big ones at nearly the wind's speed, the small
    // ones slower and a little to one side, so the pattern keeps changing as it travels.
    carry(dt) {
        const vx = this.windVec.x * 10 * dt;
        const vz = this.windVec.y * 10 * dt;
        const a = U.uAirA.value;
        const b = U.uAirB.value;
        a.set(wrap(a.x + vx * 0.9, WRAP_A), wrap(a.y + vz * 0.9, WRAP_A));
        const c = Math.cos(0.35) * 0.65;
        const s = Math.sin(0.35) * 0.65;
        b.set(wrap(b.x + vx * c - vz * s, WRAP_B), wrap(b.y + vx * s + vz * c, WRAP_B));
        U.uGusty.value = this.gusty;
    }

    // How hard the wind blows at (x, z) right now, from 0 (a lull) to 1 (a gust).
    gustAt(x, z) {
        return gustAt(x, z);
    }

    // The wind speed at (x, z), in m/s, gusts and all.
    speedAt(x, z) {
        const g = gustAt(x, z);
        return this.windSpeed * mix(1, 0.35 + 1.3 * g, this.gusty);
    }

    label() {
        return { rain: 'Passing shower', rainbow: 'Clearing, with a rainbow', breezy: 'Breezy', clear: 'Fair' }[this.state];
    }
}
