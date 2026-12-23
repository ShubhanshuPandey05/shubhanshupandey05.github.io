/*
 * Footsteps, made from the physics of what is underfoot rather than from recordings.
 * Each step is a heel strike and then the roll onto the toe, a few hundredths of a
 * second later, and each surface answers in its own way:
 *
 *   grass   hundreds of blades brushing and snapping (high, airy grains) over a soft thud
 *   road    gravel: a dense crackle of tiny stones knocking together, heel then toe
 *   path    packed earth: a dull thud with a few grains of grit
 *   soil    tilled farm soil: soft, crumbly and low
 *   mud     the paddies: a wet squelch, a few bubbles, and the suck as the foot lifts
 *   stone   a hard click with a short ring, then a scuff of the sole
 *   wood    a hollow knock: the planks ring at a few low pitches, each board different
 *   water   wading: a splash, then droplets falling back, each a tiny rising "plip"
 *
 * Six variations of each are worked out once (the first time a surface is stepped on)
 * and played with a slight change of pitch and level, so no two steps sound the same.
 */

const biquad = (x, sr, type, f0, q = 0.707) => {
    const w = (2 * Math.PI * Math.min(f0, sr * 0.45)) / sr;
    const cs = Math.cos(w);
    const al = Math.sin(w) / (2 * q);
    let b0;
    let b1;
    let b2;
    if (type === 'lp') {
        b0 = (1 - cs) / 2;
        b1 = 1 - cs;
        b2 = (1 - cs) / 2;
    } else if (type === 'hp') {
        b0 = (1 + cs) / 2;
        b1 = -(1 + cs);
        b2 = (1 + cs) / 2;
    } else {
        b0 = al;
        b1 = 0;
        b2 = -al;
    }
    const a0 = 1 + al;
    const a1 = -2 * cs;
    const a2 = 1 - al;
    const y = new Float32Array(x.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < x.length; i++) {
        const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
        x2 = x1;
        x1 = x[i];
        y2 = y1;
        y1 = v;
        y[i] = v;
    }
    return y;
};

const mixInto = (out, x, gain = 1, at = 0) => {
    for (let i = 0; i < x.length && i + at < out.length; i++) out[i + at] += x[i] * gain;
};

const noise = (n) => {
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    return a;
};

// A burst of noise with a fast attack and an exponential decay.
const burst = (sr, dur, decay, attack = 0.002) => {
    const n = Math.floor(sr * dur);
    const a = noise(n);
    for (let i = 0; i < n; i++) {
        const t = i / sr;
        a[i] *= Math.min(1, t / attack) * Math.exp(-t / decay);
    }
    return a;
};

// A damped sine: a ringing plank, a pebble, a drop.
const ring = (sr, f, decay, dur = decay * 6, glide = 1) => {
    const n = Math.floor(sr * dur);
    const a = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
        const t = i / sr;
        const ff = f * (1 + (glide - 1) * Math.min(1, t / dur));
        ph += (2 * Math.PI * ff) / sr;
        a[i] = Math.sin(ph) * Math.exp(-t / decay) * Math.min(1, t / 0.0006);
    }
    return a;
};

// Many tiny events scattered under an envelope: grit, gravel, grass blades.
const grains = (out, sr, { count, from, to, make, shape = (u) => Math.sin(Math.PI * u) }) => {
    for (let k = 0; k < count; k++) {
        const u = Math.random();
        if (Math.random() > shape(u)) continue;
        const at = Math.floor((from + u * (to - from)) * sr);
        mixInto(out, make(), 0.4 + Math.random() * 0.6, at);
    }
};

const thud = (sr, f = 90, decay = 0.03, level = 1) => {
    const n = biquad(burst(sr, 0.12, decay * 0.8), sr, 'lp', f * 3);
    const s = ring(sr, f, decay, 0.12);
    for (let i = 0; i < n.length; i++) n[i] = n[i] * 0.9 * level + (s[i] || 0) * 0.5 * level;
    return n;
};

const normalise = (a, peak = 0.85) => {
    let m = 0;
    for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i]));
    if (m > 0) for (let i = 0; i < a.length; i++) a[i] *= peak / m;
    // Fade the tail so nothing clicks.
    const fade = Math.min(a.length, 400);
    for (let i = 0; i < fade; i++) a[a.length - 1 - i] *= i / fade;
    return a;
};

const MAKERS = {
    grass(sr) {
        const out = new Float32Array(Math.floor(sr * 0.42));
        const heel = 0;
        const toe = 0.07 + Math.random() * 0.03;
        mixInto(out, thud(sr, 80, 0.025, 0.55), 1, 0);
        mixInto(out, thud(sr, 95, 0.02, 0.3), 1, Math.floor(toe * sr));
        // Blades brushing: short high grains.
        grains(out, sr, {
            count: 220,
            from: heel,
            to: 0.3,
            shape: (u) => Math.exp(-u * 3.5),
            make: () => biquad(burst(sr, 0.02, 0.002 + Math.random() * 0.004), sr, 'bp', 2500 + Math.random() * 5000, 1.2),
        });
        // A few stems snapping.
        grains(out, sr, { count: 6, from: 0.01, to: 0.2, make: () => ring(sr, 1800 + Math.random() * 2500, 0.0015) });
        // The swish of leaves against the shoe.
        const sw = biquad(burst(sr, 0.3, 0.09, 0.02), sr, 'bp', 3200, 0.8);
        mixInto(out, sw, 0.35, Math.floor(0.01 * sr));
        return out;
    },
    road(sr) {
        const out = new Float32Array(Math.floor(sr * 0.38));
        const toe = 0.06 + Math.random() * 0.03;
        mixInto(out, thud(sr, 85, 0.02, 0.5), 1, 0);
        mixInto(out, thud(sr, 100, 0.018, 0.25), 1, Math.floor(toe * sr));
        const pebble = () => ring(sr, 1500 + Math.random() * 5500, 0.0008 + Math.random() * 0.0014, 0.01);
        grains(out, sr, { count: 420, from: 0, to: 0.09, shape: (u) => Math.exp(-u * 2.5), make: pebble });
        grains(out, sr, { count: 300, from: toe, to: toe + 0.16, shape: (u) => Math.sin(Math.PI * Math.sqrt(u)) * 0.8, make: pebble });
        // Grit sliding under the sole.
        mixInto(out, biquad(burst(sr, 0.18, 0.05, 0.01), sr, 'bp', 4000, 0.7), 0.25, Math.floor(toe * sr));
        return out;
    },
    path(sr) {
        const out = new Float32Array(Math.floor(sr * 0.32));
        const toe = 0.065 + Math.random() * 0.03;
        mixInto(out, thud(sr, 75, 0.03, 0.9), 1, 0);
        mixInto(out, thud(sr, 90, 0.022, 0.45), 1, Math.floor(toe * sr));
        grains(out, sr, { count: 50, from: 0, to: 0.16, shape: (u) => Math.exp(-u * 3), make: () => ring(sr, 700 + Math.random() * 2200, 0.001 + Math.random() * 0.002, 0.015) });
        mixInto(out, biquad(burst(sr, 0.12, 0.03, 0.005), sr, 'bp', 1600, 0.8), 0.3, Math.floor(toe * sr));
        return out;
    },
    soil(sr) {
        const out = new Float32Array(Math.floor(sr * 0.3));
        mixInto(out, thud(sr, 65, 0.04, 1), 1, 0);
        mixInto(out, biquad(burst(sr, 0.2, 0.05, 0.004), sr, 'lp', 900), 0.6, 0);
        grains(out, sr, { count: 40, from: 0.005, to: 0.18, shape: (u) => Math.exp(-u * 2.5), make: () => biquad(burst(sr, 0.015, 0.003), sr, 'bp', 500 + Math.random() * 1200, 1.5) });
        return out;
    },
    mud(sr) {
        const out = new Float32Array(Math.floor(sr * 0.55));
        mixInto(out, thud(sr, 60, 0.04, 0.8), 1, 0);
        // The squelch: wet noise through a resonance that rises as the mud gives way.
        const sq = burst(sr, 0.22, 0.07, 0.01);
        const n = sq.length;
        const y = new Float32Array(n);
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < n; i++) {
            const f = 350 + 900 * (i / n);
            const w = (2 * Math.PI * f) / sr;
            const r = 0.985;
            const v = sq[i] * 0.08 + 2 * r * Math.cos(w) * b1 - r * r * b2;
            b2 = b1;
            b1 = v;
            y[i] = v;
        }
        mixInto(out, y, 1.2, Math.floor(0.01 * sr));
        // Bubbles.
        grains(out, sr, { count: 5, from: 0.03, to: 0.25, make: () => ring(sr, 300 + Math.random() * 500, 0.012, 0.05, 1.8) });
        // The suck as the foot lifts out.
        mixInto(out, biquad(burst(sr, 0.15, 0.04, 0.03), sr, 'bp', 600, 2), 0.6, Math.floor((0.28 + Math.random() * 0.05) * sr));
        return out;
    },
    stone(sr) {
        const out = new Float32Array(Math.floor(sr * 0.3));
        const toe = 0.07 + Math.random() * 0.03;
        // Heel: a hard click that rings briefly.
        const click = burst(sr, 0.04, 0.004, 0.0003);
        mixInto(out, biquad(click, sr, 'bp', 1900 + Math.random() * 600, 4), 2.2, 0);
        mixInto(out, biquad(click, sr, 'bp', 3400 + Math.random() * 800, 6), 1.4, 0);
        mixInto(out, thud(sr, 120, 0.015, 0.6), 1, 0);
        // Toe: lighter, and a scuff.
        mixInto(out, biquad(burst(sr, 0.03, 0.003, 0.0003), sr, 'bp', 2600, 4), 1.1, Math.floor(toe * sr));
        mixInto(out, biquad(burst(sr, 0.08, 0.025, 0.01), sr, 'hp', 3000), 0.25, Math.floor(toe * sr));
        return out;
    },
    wood(sr) {
        const out = new Float32Array(Math.floor(sr * 0.4));
        const toe = 0.07 + Math.random() * 0.03;
        const base = 150 + Math.random() * 60;
        const modes = [
            [1, 0.09, 1],
            [2.3, 0.05, 0.5],
            [3.9, 0.03, 0.35],
            [6.1, 0.02, 0.2],
        ];
        for (const [m, d, a] of modes) mixInto(out, ring(sr, base * m * (0.98 + Math.random() * 0.04), d), a, 0);
        mixInto(out, biquad(burst(sr, 0.02, 0.003, 0.0003), sr, 'bp', 2500, 2), 0.8, 0);
        for (const [m, d, a] of modes) mixInto(out, ring(sr, base * 1.06 * m, d * 0.7), a * 0.45, Math.floor(toe * sr));
        // Now and then a board creaks.
        if (Math.random() < 0.25) {
            const n = Math.floor(sr * 0.18);
            const c = new Float32Array(n);
            let ph = 0;
            for (let i = 0; i < n; i++) {
                ph += (2 * Math.PI * (90 + 40 * Math.sin(i / 900))) / sr;
                c[i] = (ph % (2 * Math.PI) < 0.4 ? 1 : 0) * Math.sin((Math.PI * i) / n) * 0.3;
            }
            mixInto(out, biquad(c, sr, 'bp', 1200, 2), 1, Math.floor(0.12 * sr));
        }
        return out;
    },
    water(sr) {
        const out = new Float32Array(Math.floor(sr * 0.6));
        // The splash: bright at first, then darker as the water closes.
        const sp = burst(sr, 0.35, 0.09, 0.006);
        const n = sp.length;
        const y = new Float32Array(n);
        let lp = 0;
        for (let i = 0; i < n; i++) {
            const f = 7000 * Math.exp(-i / (sr * 0.08)) + 900;
            const a = 1 - Math.exp((-2 * Math.PI * f) / sr);
            lp += (sp[i] - lp) * a;
            y[i] = lp;
        }
        mixInto(out, biquad(y, sr, 'hp', 300), 1, 0);
        mixInto(out, thud(sr, 70, 0.04, 0.4), 1, 0);
        // Droplets falling back: little rising plips.
        grains(out, sr, { count: 16, from: 0.06, to: 0.5, shape: (u) => Math.exp(-u * 2), make: () => ring(sr, 700 + Math.random() * 1600, 0.008 + Math.random() * 0.01, 0.06, 1.6 + Math.random() * 0.6) });
        return out;
    },
};

export class Footsteps {
    constructor(ctx, bus) {
        this.ctx = ctx;
        this.bus = bus;
        this.banks = {};
        this.last = {};
    }

    bank(kind) {
        if (!this.banks[kind]) {
            const make = MAKERS[kind] || MAKERS.path;
            const sr = this.ctx.sampleRate;
            this.banks[kind] = Array.from({ length: 6 }, () => {
                const data = normalise(make(sr));
                const buf = this.ctx.createBuffer(1, data.length, sr);
                buf.copyToChannel(data, 0);
                return buf;
            });
        }
        return this.banks[kind];
    }

    // Works out the banks a little at a time, so the first step on each surface doesn't stutter.
    warm() {
        const kinds = Object.keys(MAKERS);
        const next = () => {
            const k = kinds.shift();
            if (!k) return;
            this.bank(k);
            setTimeout(next, 120);
        };
        setTimeout(next, 400);
    }

    play(kind, level = 0.6, far = false) {
        const ctx = this.ctx;
        const bank = this.bank(kind);
        // Never the same variation twice in a row.
        let i = Math.floor(Math.random() * bank.length);
        if (i === this.last[kind]) i = (i + 1) % bank.length;
        this.last[kind] = i;
        const src = ctx.createBufferSource();
        src.buffer = bank[i];
        src.playbackRate.value = 0.92 + Math.random() * 0.16;
        const g = ctx.createGain();
        g.gain.value = level;
        if (far) {
            const f = ctx.createBiquadFilter();
            f.type = 'lowpass';
            f.frequency.value = 2500;
            src.connect(f).connect(g).connect(this.bus);
        } else src.connect(g).connect(this.bus);
        src.start();
    }
}
