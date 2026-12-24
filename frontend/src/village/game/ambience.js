/*
 * The valley's background sounds, made from the physics of what makes them rather than
 * from recordings:
 *
 *   brook   a stream is mostly air bubbles: each one trapped under the surface rings
 *           briefly at a pitch set by its size, and rises in pitch as it reaches the top.
 *           Thousands of them a minute, over a soft rush, are what "babbling" is.
 *   leaves  the trees: many tiny leaf-on-leaf ticks and a soft hiss, whose density
 *           swells and falls with each gust of wind.
 *   birds   songs built from real song shapes: trills of fast down-sweeps, two-note
 *           whistles, chirps, and a distant dove, each placed somewhere around you.
 *
 * Loops are worked out once, a little after the sound starts, and cross-faded at their
 * ends so they never click.
 */

const rand = (a, b) => a + Math.random() * (b - a);

// Makes a looping stereo buffer: fills each channel with `fill`, then folds the last
// second over the first so the loop joins smoothly.
const loop = (ctx, secs, fill) => {
    const sr = ctx.sampleRate;
    const n = Math.floor(sr * secs);
    const fold = Math.floor(sr * 1);
    const buf = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
        const tmp = new Float32Array(n + fold);
        fill(tmp, sr, c);
        const d = buf.getChannelData(c);
        for (let i = 0; i < n; i++) d[i] = tmp[i];
        for (let i = 0; i < fold; i++) {
            const k = i / fold;
            d[i] = tmp[i] * Math.sqrt(k) + tmp[n + i] * Math.sqrt(1 - k);
        }
        let m = 0;
        for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i]));
        if (m > 0) for (let i = 0; i < n; i++) d[i] *= 0.9 / m;
    }
    return buf;
};

// One-pole filters, cheap enough for long buffers.
const lowpass = (a, sr, f) => {
    const k = 1 - Math.exp((-2 * Math.PI * f) / sr);
    let y = 0;
    for (let i = 0; i < a.length; i++) a[i] = y += (a[i] - y) * k;
};
const highpass = (a, sr, f) => {
    const k = 1 - Math.exp((-2 * Math.PI * f) / sr);
    let y = 0;
    for (let i = 0; i < a.length; i++) {
        y += (a[i] - y) * k;
        a[i] -= y;
    }
};

const brookFill = (out, sr) => {
    const n = out.length;
    // The rush underneath: noise in the low mids, slowly breathing.
    const rush = new Float32Array(n);
    for (let i = 0; i < n; i++) rush[i] = Math.random() * 2 - 1;
    lowpass(rush, sr, 900);
    lowpass(rush, sr, 1400);
    highpass(rush, sr, 180);
    for (let i = 0; i < n; i++) out[i] += rush[i] * 0.5 * (0.75 + 0.25 * Math.sin(i / (sr * 0.7)) * Math.sin(i / (sr * 2.3)));
    // Bubbles: a sine whose pitch rises as it decays. Small bubbles are higher and shorter.
    // They come in little clusters, as water tumbles over a stone.
    let t = 0;
    while (t < n / sr) {
        const cluster = Math.random() < 0.15;
        t += -Math.log(1 - Math.random()) / (cluster ? 900 : 140);
        const size = Math.random() ** 1.6; // mostly small
        const f0 = 2200 - size * 1800 + rand(-120, 120);
        const decay = 0.004 + size * 0.02;
        const rise = 0.6 + Math.random() * 1.2;
        const amp = (0.25 + size * 0.75) * Math.random() ** 1.5;
        const at = Math.floor(t * sr);
        const len = Math.floor(decay * 5 * sr);
        // A turning phasor (no sin per sample), its step and decay updated every 32 samples.
        let re = 0;
        let im = amp * 0.5;
        const dk = Math.exp(-1 / (decay * sr));
        let cw = 1;
        let sw = 0;
        for (let i = 0; i < len && at + i < n; i++) {
            if ((i & 31) === 0) {
                const w = (2 * Math.PI * f0 * (1 + rise * (i / len))) / sr;
                cw = Math.cos(w) * dk;
                sw = Math.sin(w) * dk;
            }
            const r2 = re * cw - im * sw;
            im = re * sw + im * cw;
            re = r2;
            out[at + i] += im;
        }
    }
};

const leavesFill = (out, sr, ch) => {
    const n = out.length;
    // Gusts: a slow, uneven swell, a little different in each ear.
    const gust = (i) => {
        const t = i / sr + ch * 1.7;
        const g = 0.5 + 0.3 * Math.sin(t * 0.55) + 0.2 * Math.sin(t * 1.37 + 1) + 0.15 * Math.sin(t * 0.21 + 2);
        return Math.max(0.05, g) ** 2;
    };
    const hiss = new Float32Array(n);
    for (let i = 0; i < n; i++) hiss[i] = Math.random() * 2 - 1;
    highpass(hiss, sr, 1800);
    lowpass(hiss, sr, 7000);
    for (let i = 0; i < n; i++) out[i] += hiss[i] * 0.22 * gust(i);
    // Ticks: each a click through a short resonance in the upper mids.
    let t = 0;
    while (t < n / sr) {
        const g = gust(Math.floor(t * sr));
        t += -Math.log(1 - Math.random()) / (60 + 1400 * g);
        const at = Math.floor(t * sr);
        const f = 1800 * 4 ** Math.random();
        const w = (2 * Math.PI * f) / sr;
        const r = 0.93;
        let y1 = 0;
        let y2 = 0;
        const amp = Math.random() ** 2.5 * (0.3 + g);
        for (let i = 0; i < 80 && at + i < n; i++) {
            const x = i === 0 ? amp : 0;
            const y = x + 2 * r * Math.cos(w) * y1 - r * r * y2;
            y2 = y1;
            y1 = y;
            out[at + i] += y * 0.12;
        }
    }
};

export class Ambience {
    constructor(ctx, bus, reverb) {
        this.ctx = ctx;
        this.bus = bus;
        this.reverb = reverb;
        this.beds = {};
        // Built a beat after the sound starts, so starting doesn't stutter.
        setTimeout(() => this.make('brook', 9, brookFill, 0.0), 600);
        setTimeout(() => this.make('leaves', 11, leavesFill, 0.0), 1100);
    }

    make(name, secs, fill, level) {
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        src.buffer = loop(ctx, secs, fill);
        src.loop = true;
        const g = ctx.createGain();
        g.gain.value = level;
        src.connect(g).connect(this.bus);
        src.start();
        this.beds[name] = { src, g };
    }

    level(name, v, t, tc = 0.6) {
        const b = this.beds[name];
        if (b) b.g.gain.setTargetAtTime(v, t, tc);
    }

    // ---------------------------------------------------------------- birds

    // One whistled note: a sine (with a touch of its octave) sweeping from f0 to f1.
    note(out, at, dur, f0, f1, vol, vib = 0) {
        const ctx = this.ctx;
        const t = ctx.currentTime + at;
        const o = ctx.createOscillator();
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(f1, t + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.3));
        g.gain.setTargetAtTime(0, t + dur * 0.6, dur * 0.18);
        if (vib) {
            const l = ctx.createOscillator();
            l.frequency.value = rand(25, 45);
            const lg = ctx.createGain();
            lg.gain.value = f0 * vib;
            l.connect(lg).connect(o.frequency);
            l.start(t);
            l.stop(t + dur + 0.1);
        }
        const h = ctx.createOscillator();
        h.frequency.setValueAtTime(f0 * 2, t);
        h.frequency.exponentialRampToValueAtTime(f1 * 2, t + dur);
        const hg = ctx.createGain();
        hg.gain.value = 0.12;
        o.connect(g);
        h.connect(hg).connect(g);
        g.connect(out);
        o.start(t);
        h.start(t);
        o.stop(t + dur + 0.15);
        h.stop(t + dur + 0.15);
    }

    // A bird somewhere around the listener: panned, quieter and duller when far.
    spot(far) {
        const ctx = this.ctx;
        const g = ctx.createGain();
        g.gain.value = far ? 0.35 : 1;
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = far ? 3500 : 12000;
        let node = g;
        if (ctx.createStereoPanner) {
            const p = ctx.createStereoPanner();
            p.pan.value = rand(-0.85, 0.85);
            g.connect(p);
            node = p;
        }
        node.connect(f).connect(this.bus);
        if (this.reverb) {
            const w = ctx.createGain();
            w.gain.value = far ? 0.5 : 0.2;
            f.connect(w).connect(this.reverb);
        }
        setTimeout(() => g.disconnect(), 6000);
        return g;
    }

    bird(evening = false) {
        if (!this.ctx) return;
        const far = Math.random() < 0.45;
        const out = this.spot(far);
        const v = 0.035;
        const kind = Math.random();
        if ((evening || Math.random() < 0.3) && Math.random() < 0.4) {
            // A dove, far off: a soft, low "hoo-hoo, hoo".
            const f = rand(420, 520);
            [0, 0.45, 1.0].forEach((d, i) => this.note(out, d, i === 1 ? 0.5 : 0.32, f * 1.05, f * 0.92, v * 1.4));
            return;
        }
        if (kind < 0.35) {
            // A trill: a run of quick down-sweeps, speeding up or slowing down.
            const base = rand(3200, 5200);
            const count = 6 + Math.floor(Math.random() * 9);
            const gap = rand(0.05, 0.08);
            const acc = rand(-0.002, 0.003);
            let t = 0;
            for (let i = 0; i < count; i++) {
                const f = base * (1 + 0.08 * Math.sin(i * 0.9));
                this.note(out, t, 0.035, f * 1.25, f * 0.8, v * (0.7 + 0.3 * Math.sin((Math.PI * i) / count)));
                t += Math.max(0.03, gap + acc * i);
            }
        } else if (kind < 0.6) {
            // A two-note whistle, "tee-oo", sometimes repeated.
            const f = rand(2600, 3600);
            const reps = 1 + Math.floor(Math.random() * 3);
            for (let r = 0; r < reps; r++) {
                const t = r * rand(0.55, 0.75);
                this.note(out, t, 0.18, f * 1.08, f, v, 0.01);
                this.note(out, t + 0.22, 0.24, f * 0.82, f * 0.7, v * 0.9, 0.015);
            }
        } else if (kind < 0.85) {
            // Chirps: short, bright, quick upward and downward flicks.
            const n = 2 + Math.floor(Math.random() * 5);
            const f = rand(3800, 6000);
            let t = 0;
            for (let i = 0; i < n; i++) {
                const up = Math.random() < 0.5;
                this.note(out, t, rand(0.03, 0.06), up ? f * 0.8 : f * 1.2, up ? f * 1.2 : f * 0.75, v * 0.9);
                t += rand(0.08, 0.2);
            }
        } else {
            // A warble: a slow phrase that wanders up and down.
            let f = rand(2200, 3200);
            let t = 0;
            for (let i = 0; i < 5 + Math.floor(Math.random() * 4); i++) {
                const nf = f * rand(0.85, 1.25);
                this.note(out, t, rand(0.08, 0.16), f, nf, v * 0.85, 0.02);
                f = nf;
                t += rand(0.1, 0.2);
            }
        }
    }
}
