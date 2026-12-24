/*
 * Every sound is made here, in the browser, as it plays: nothing is downloaded and
 * nothing is borrowed. A slow, soft piece in D major pentatonic (pads, a plucked
 * koto-like bell, now and then a breathy flute) that never repeats exactly; wind that
 * rises with the gusts and with height; the river and ponds when you are near; rain;
 * birds; footsteps worked out from what is underfoot (grass, gravel road, earth, farm
 * soil, paddy mud, stone, wood planks, shallow water: see footsteps.js); splashes, the
 * truck's engine and horn, the boat's motor, the shrine bell, the animals' voices and a
 * chime for each achievement.
 */
import { Footsteps } from './footsteps';
import { Ambience } from './ambience';

const NOTE = (n) => 440 * 2 ** ((n - 69) / 12);
// D major pentatonic: D E F# A B
const SCALE = [62, 64, 66, 69, 71];
const CHORDS = [
    [50, 62, 66, 69, 73], // Dmaj7
    [47, 59, 62, 66, 69], // Bm7
    [43, 59, 62, 66, 71], // Gmaj7
    [45, 57, 62, 64, 69], // Asus
];

export class Audio {
    constructor() {
        this.ctx = null;
        this.started = false;
        this.vol = { music: 0.55, sfx: 0.8, ambience: 0.8 };
        try {
            Object.assign(this.vol, JSON.parse(localStorage.getItem('village_audio_v1') || '{}'));
        } catch {
            /* defaults */
        }
        this.muted = false;
    }

    start() {
        if (this.started) {
            this.ctx?.resume?.();
            return;
        }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.started = true;
        const ctx = (this.ctx = new AC());
        this.master = ctx.createGain();
        this.master.gain.value = 0.9;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 3;
        this.master.connect(comp).connect(ctx.destination);
        this.musicBus = ctx.createGain();
        this.sfxBus = ctx.createGain();
        this.ambBus = ctx.createGain();
        this.musicBus.connect(this.master);
        this.sfxBus.connect(this.master);
        this.ambBus.connect(this.master);
        this.reverb = ctx.createConvolver();
        this.reverb.buffer = this.impulse(3.2);
        const wet = ctx.createGain();
        wet.gain.value = 0.55;
        this.reverb.connect(wet).connect(this.master);
        this.delay = ctx.createDelay(1);
        this.delay.delayTime.value = 0.68;
        const fb = ctx.createGain();
        fb.gain.value = 0.32;
        const dl = ctx.createGain();
        dl.gain.value = 0.25;
        this.delay.connect(fb).connect(this.delay);
        this.delay.connect(dl).connect(this.reverb);
        this.applyVolumes();

        this.noise = this.noiseBuffer('white');
        this.pink = this.noiseBuffer('pink');
        this.brown = this.noiseBuffer('brown');

        // Wind, water and rain beds, always running; their levels follow the world.
        this.wind = this.bed(this.pink, 'bandpass', 500, 0.6);
        this.water = this.bed(this.brown, 'lowpass', 650, 0.5);
        this.rain = this.bed(this.noise, 'highpass', 1800, 0.4);
        this.engine = this.makeEngine();
        this.feet = new Footsteps(ctx, this.sfxBus);
        this.feet.warm();
        this.amb = new Ambience(ctx, this.ambBus, this.reverb);
        this.gustT = 0;

        this.beat = 60 / 64;
        this.nextBar = ctx.currentTime + 0.5;
        this.bar = 0;
        this.melodyNote = 2;
        this.schedule = setInterval(() => this.tick(), 120);
        this.birdTimer = 2;
    }

    applyVolumes() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const m = this.muted ? 0 : 1;
        this.musicBus.gain.setTargetAtTime(this.vol.music * 0.5 * m, t, 0.3);
        this.sfxBus.gain.setTargetAtTime(this.vol.sfx * m, t, 0.1);
        this.ambBus.gain.setTargetAtTime(this.vol.ambience * m, t, 0.3);
    }

    setVolume(kind, v) {
        this.vol[kind] = v;
        try {
            localStorage.setItem('village_audio_v1', JSON.stringify(this.vol));
        } catch {
            /* fine */
        }
        this.applyVolumes();
    }

    setMuted(m) {
        this.muted = m;
        this.applyVolumes();
    }

    impulse(seconds) {
        const ctx = this.ctx;
        const len = Math.floor(ctx.sampleRate * seconds);
        const buf = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
            const d = buf.getChannelData(c);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
        }
        return buf;
    }

    noiseBuffer(kind) {
        const ctx = this.ctx;
        const len = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let last = 0;
        for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            if (kind === 'white') d[i] = w * 0.5;
            else if (kind === 'pink') {
                b0 = 0.99765 * b0 + w * 0.099046;
                b1 = 0.963 * b1 + w * 0.2965164;
                b2 = 0.57 * b2 + w * 1.0526913;
                d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11;
            } else {
                last = (last + 0.02 * w) / 1.02;
                d[i] = last * 3.2;
            }
        }
        return buf;
    }

    bed(buffer, type, freq, q) {
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.value = 0;
        src.connect(f).connect(g).connect(this.ambBus);
        src.start();
        return { src, f, g };
    }

    makeEngine() {
        const ctx = this.ctx;
        const a = ctx.createOscillator();
        const b = ctx.createOscillator();
        a.type = 'sawtooth';
        b.type = 'square';
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 500;
        const g = ctx.createGain();
        g.gain.value = 0;
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 9;
        lfoGain.gain.value = 0;
        lfo.connect(lfoGain).connect(g.gain);
        a.connect(f);
        b.connect(f);
        f.connect(g).connect(this.sfxBus);
        a.start();
        b.start();
        lfo.start();
        return { a, b, f, g, lfo, lfoGain };
    }

    // ------------------------------------------------------------ music

    tick() {
        const ctx = this.ctx;
        if (!ctx || ctx.state !== 'running') return;
        while (this.nextBar < ctx.currentTime + 0.6) {
            this.playBar(this.nextBar, this.bar);
            this.nextBar += this.beat * 4;
            this.bar++;
        }
    }

    playBar(t, bar) {
        const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
        if (bar % 2 === 0) {
            this.pad(t, chord.slice(1), this.beat * 8);
            this.bass(t, chord[0], this.beat * 7);
        }
        // A phrase on the plucked bell, with rests between phrases.
        const resting = bar % 8 >= 6;
        for (let step = 0; step < 8; step++) {
            if (resting) break;
            if (Math.random() > (step % 2 ? 0.28 : 0.55)) continue;
            this.melodyNote = Math.max(0, Math.min(9, this.melodyNote + Math.round((Math.random() - 0.5) * 3)));
            const octave = this.melodyNote >= 5 ? 12 : 0;
            const n = SCALE[this.melodyNote % 5] + 12 + octave;
            this.pluck(t + step * (this.beat / 2) + (Math.random() - 0.5) * 0.02, n, 0.09 + Math.random() * 0.04);
        }
        if (bar % 8 === 4 && Math.random() < 0.7) {
            const n = SCALE[Math.floor(Math.random() * 5)] + 12;
            this.flute(t + this.beat, n, this.beat * 3);
        }
    }

    pad(t, notes, dur) {
        const ctx = this.ctx;
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 900;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.05, t + 2.2);
        g.gain.setValueAtTime(0.05, t + dur - 1.5);
        g.gain.linearRampToValueAtTime(0, t + dur + 1.5);
        f.connect(g);
        g.connect(this.musicBus);
        g.connect(this.reverb);
        for (const n of notes) {
            for (const det of [-6, 5]) {
                const o = ctx.createOscillator();
                o.type = 'triangle';
                o.frequency.value = NOTE(n);
                o.detune.value = det;
                o.connect(f);
                o.start(t);
                o.stop(t + dur + 1.6);
            }
        }
    }

    bass(t, n, dur) {
        const ctx = this.ctx;
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = NOTE(n);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.09, t + 0.4);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g).connect(this.musicBus);
        o.start(t);
        o.stop(t + dur + 0.1);
    }

    pluck(t, n, vel) {
        const ctx = this.ctx;
        const car = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const modGain = ctx.createGain();
        const g = ctx.createGain();
        const f = NOTE(n);
        car.frequency.value = f;
        mod.frequency.value = f * 3.01;
        modGain.gain.setValueAtTime(f * 2.2, t);
        modGain.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.5);
        mod.connect(modGain).connect(car.frequency);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vel, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 2.2);
        car.connect(g);
        g.connect(this.musicBus);
        g.connect(this.delay);
        g.connect(this.reverb);
        car.start(t);
        mod.start(t);
        car.stop(t + 2.3);
        mod.stop(t + 2.3);
    }

    flute(t, n, dur) {
        const ctx = this.ctx;
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = NOTE(n);
        const vib = ctx.createOscillator();
        const vg = ctx.createGain();
        vib.frequency.value = 5;
        vg.gain.value = 3;
        vib.connect(vg).connect(o.frequency);
        const breath = ctx.createBufferSource();
        breath.buffer = this.noise;
        const bf = ctx.createBiquadFilter();
        bf.type = 'bandpass';
        bf.frequency.value = NOTE(n) * 2;
        bf.Q.value = 8;
        const bg = ctx.createGain();
        bg.gain.value = 0.15;
        breath.connect(bf).connect(bg);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.045, t + 0.6);
        g.gain.setValueAtTime(0.045, t + dur - 0.6);
        g.gain.linearRampToValueAtTime(0, t + dur);
        o.connect(g);
        bg.connect(g);
        g.connect(this.musicBus);
        g.connect(this.reverb);
        o.start(t);
        vib.start(t);
        breath.start(t);
        o.stop(t + dur + 0.1);
        vib.stop(t + dur + 0.1);
        breath.stop(t + dur + 0.1);
    }

    // ------------------------------------------------------------ the world's sounds

    // Called every frame with what is around the player.
    ambient(dt, s) {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const windLevel = Math.min(1, 0.08 + s.wind * 0.07 + (s.flying ? 0.25 + Math.min(0.5, s.speed / 60) : 0) + s.altitude / 900);
        // Gusts: the wind rises as a gust reaches you (the same gust you see coming over the
        // grass) and drops in the lull behind it. Without that, it rises and falls on its own.
        this.gustT += dt;
        const gust = s.gust !== undefined ? 0.5 + 0.8 * s.gust : 0.7 + 0.3 * Math.sin(this.gustT * 0.43) * Math.sin(this.gustT * 0.17 + 1.3) + 0.15 * Math.sin(this.gustT * 1.1);
        this.wind.g.gain.setTargetAtTime(windLevel * 0.22 * gust, t, 0.4);
        this.wind.f.frequency.setTargetAtTime(380 + s.wind * 60 * (0.7 + 0.4 * gust) + (s.flying ? s.speed * 12 : 0), t, 0.5);
        this.water.g.gain.setTargetAtTime(s.water * 0.05, t, 0.5);
        this.amb?.level('brook', s.water * 0.34, t);
        const ground = Math.max(0, 1 - s.altitude / 60);
        this.amb?.level('leaves', (0.05 + Math.min(1, s.wind / 8) * 0.12) * (0.5 + 0.6 * gust) * ground * (s.vehicle ? 0.5 : 1), t, 1);
        this.rain.g.gain.setTargetAtTime(s.rain * 0.12, t, 0.8);
        // Engine.
        const e = this.engine;
        if (s.vehicle) {
            const rpm = Math.min(1, s.vehicleSpeed / 22);
            const base = s.vehicle === 'boat' ? 55 + rpm * 70 : 42 + rpm * 120 + s.throttle * 18;
            e.a.frequency.setTargetAtTime(base, t, 0.08);
            e.b.frequency.setTargetAtTime(base * 0.5, t, 0.08);
            e.f.frequency.setTargetAtTime(350 + rpm * 900 + s.throttle * 300, t, 0.1);
            e.g.gain.setTargetAtTime(0.05 + rpm * 0.05 + s.throttle * 0.02, t, 0.1);
            e.lfo.frequency.setTargetAtTime(s.vehicle === 'boat' ? 6 + rpm * 10 : 0.1, t, 0.2);
            e.lfoGain.gain.setTargetAtTime(s.vehicle === 'boat' ? 0.03 : 0, t, 0.2);
            if (s.skid > 0.3 && Math.random() < s.skid * 0.3) this.burst('bandpass', 1200, 0.15, 0.06 * s.skid, this.noise);
        } else {
            e.g.gain.setTargetAtTime(0, t, 0.15);
            e.lfoGain.gain.setTargetAtTime(0, t, 0.15);
        }
        // Birds, on fine days, near the ground.
        this.birdTimer -= dt;
        if (this.birdTimer < 0) {
            this.birdTimer = 2 + Math.random() * 6;
            if (s.rain < 0.2 && s.altitude < 120 && !s.vehicle) (this.amb ? this.amb.bird(s.evening) : this.bird());
        }
    }

    burst(type, freq, dur, vol, buffer = this.noise, q = 1, at = 0) {
        const ctx = this.ctx;
        if (!ctx) return;
        const t = ctx.currentTime + at;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = 0.9 + Math.random() * 0.2;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        src.connect(f).connect(g).connect(this.sfxBus);
        src.start(t, Math.random() * 2);
        src.stop(t + dur + 0.05);
        return { f, g, t };
    }

    tone(freq, dur, vol, type = 'sine', at = 0, bus = this.sfxBus, slide = 0) {
        const ctx = this.ctx;
        if (!ctx) return;
        const t = ctx.currentTime + at;
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
        o.connect(g).connect(bus);
        o.start(t);
        o.stop(t + dur + 0.05);
        return g;
    }

    step(kind, intensity = 0.6, far = false) {
        if (!this.ctx || !this.feet) return;
        const level = (0.25 + intensity * 0.55) * (far ? 0.6 : 1);
        this.feet.play(kind, level, far);
    }

    // The animals' voices, shaped from a buzzing source through mouth-like resonances.
    voice(f0s, dur, formants, vol, vibrato = 0, at = 0, type = 'sawtooth') {
        const ctx = this.ctx;
        if (!ctx) return;
        const t = ctx.currentTime + at;
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(f0s[0], t);
        f0s.slice(1).forEach((f, i) => o.frequency.linearRampToValueAtTime(f, t + (dur * (i + 1)) / (f0s.length - 1)));
        let src = o;
        if (vibrato) {
            const lfo = ctx.createOscillator();
            const lg = ctx.createGain();
            lfo.frequency.value = vibrato[0];
            lg.gain.value = f0s[0] * vibrato[1];
            lfo.connect(lg).connect(o.frequency);
            lfo.start(t);
            lfo.stop(t + dur + 0.1);
        }
        const out = ctx.createGain();
        out.gain.setValueAtTime(0, t);
        out.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, dur * 0.15));
        out.gain.setValueAtTime(vol, t + dur * 0.7);
        out.gain.exponentialRampToValueAtTime(0.0005, t + dur);
        for (const [f, q, g, f2] of formants) {
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(f, t);
            if (f2) bp.frequency.linearRampToValueAtTime(f2, t + dur);
            bp.Q.value = q;
            const gg = ctx.createGain();
            gg.gain.value = g;
            src.connect(bp).connect(gg).connect(out);
        }
        out.connect(this.sfxBus);
        out.connect(this.reverb);
        o.start(t);
        o.stop(t + dur + 0.1);
    }

    animal(kind, level = 1) {
        if (!this.ctx) return;
        const v = 0.5 * level;
        if (kind === 'dog') {
            const n = 1 + Math.floor(Math.random() * 2);
            for (let i = 0; i < n; i++) {
                const p = 0.9 + Math.random() * 0.2;
                this.voice([420 * p, 640 * p, 380 * p], 0.13, [[900, 3, 1.4], [2100, 5, 0.8]], v, 0, i * 0.22);
                this.burst('bandpass', 1500, 0.08, v * 0.25, this.noise, 1, i * 0.22);
            }
        } else if (kind === 'cat') {
            this.voice([520, 760, 700, 540], 0.55, [[1400, 4, 1, 800], [2900, 6, 0.5]], v * 0.7, [5, 0.01], 0, 'triangle');
            // A purr underneath.
            const b = this.burst('lowpass', 260, 1.6, v * 0.35, this.brown, 1);
            if (b) for (let i = 0; i < 40; i++) b.g.gain.setValueAtTime(i % 2 ? v * 0.08 : v * 0.35, b.t + 0.02 + i * 0.04);
        } else if (kind === 'cow') {
            this.voice([125, 118, 96], 1.3, [[480, 4, 1.2, 760], [1100, 6, 0.4, 900]], v * 1.1, [4.5, 0.02]);
        } else if (kind === 'goat') {
            this.voice([430, 450, 400], 0.65, [[820, 4, 1.2], [1900, 6, 0.6]], v * 0.8, [11, 0.07]);
        }
    }

    plop(level = 0.5) {
        this.tone(500, 0.12, 0.08 * level, 'sine', 0, this.sfxBus, 2.4);
        this.burst('highpass', 1800, 0.12, 0.05 * level, this.noise, 1);
    }

    thunk(level = 0.6) {
        if (!this.feet) return;
        this.feet.play('soil', 0.7 * level, true);
        this.tone(90, 0.12, 0.08 * level, 'sine', 0, this.sfxBus, 0.7);
    }

    swish(level = 0.5) {
        const b = this.burst('bandpass', 2200, 0.3, 0.12 * level, this.pink, 0.8);
        if (b) b.f.frequency.exponentialRampToValueAtTime(5200, b.t + 0.25);
    }

    hello() {
        [79, 83].forEach((n, i) => this.pluckSfx(n, i * 0.1, 0.07));
    }

    splash(amount = 1) {
        if (!this.ctx) return;
        const b = this.burst('lowpass', 3200, 0.35 + amount * 0.3, 0.12 + amount * 0.18, this.noise, 0.7);
        if (b) b.f.frequency.exponentialRampToValueAtTime(380, b.t + 0.4 + amount * 0.3);
        if (amount > 0.6) this.tone(180, 0.25, 0.06, 'sine', 0, this.sfxBus, 0.5);
    }

    whoosh(amount = 1) {
        const b = this.burst('bandpass', 400, 0.9, 0.16 * amount, this.pink, 1.2);
        if (b) b.f.frequency.exponentialRampToValueAtTime(2400, b.t + 0.7);
    }

    thud(amount = 1) {
        this.tone(70, 0.3, 0.25 * amount, 'sine', 0, this.sfxBus, 0.6);
        this.burst('lowpass', 500, 0.2, 0.15 * amount, this.brown);
    }

    horn() {
        for (const [f, at] of [
            [466, 0],
            [466, 0.22],
        ]) {
            const g = this.tone(f, 0.18, 0.08, 'square', at);
            this.tone(f * 1.26, 0.18, 0.06, 'square', at);
            if (g) g.gain.setValueAtTime(0.08, this.ctx.currentTime + at + 0.15);
        }
    }

    bird() {
        const base = 2400 + Math.random() * 1600;
        const n = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) {
            const g = this.tone(base * (0.9 + Math.random() * 0.25), 0.08 + Math.random() * 0.06, 0.025, 'sine', i * (0.09 + Math.random() * 0.05), this.ambBus, 1.3 + Math.random() * 0.3);
            if (g) g.connect(this.reverb);
        }
    }

    chime() {
        if (!this.ctx) return;
        [74, 78, 81, 86].forEach((n, i) => this.pluckSfx(n, i * 0.12, 0.12));
    }

    pluckSfx(n, at, vel) {
        const ctx = this.ctx;
        const t = ctx.currentTime + at;
        const car = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const mg = ctx.createGain();
        const g = ctx.createGain();
        const f = NOTE(n);
        car.frequency.value = f;
        mod.frequency.value = f * 3.5;
        mg.gain.setValueAtTime(f * 1.5, t);
        mg.gain.exponentialRampToValueAtTime(1, t + 1);
        mod.connect(mg).connect(car.frequency);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vel, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 1.8);
        car.connect(g);
        g.connect(this.sfxBus);
        g.connect(this.reverb);
        car.start(t);
        mod.start(t);
        car.stop(t + 1.9);
        mod.stop(t + 1.9);
    }

    collect() {
        if (!this.ctx) return;
        [86, 90, 93, 98].forEach((n, i) => this.pluckSfx(n, i * 0.06, 0.08));
    }

    bell() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const t = ctx.currentTime;
        [1, 2.76, 5.4, 8.93, 13.34].forEach((k, i) => {
            const o = ctx.createOscillator();
            o.frequency.value = 196 * k;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(0.12 / (i + 1), t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0003, t + 5 / (1 + i * 0.4));
            o.connect(g);
            g.connect(this.sfxBus);
            g.connect(this.reverb);
            o.start(t);
            o.stop(t + 5.2);
        });
        this.burst('lowpass', 900, 0.2, 0.15, this.brown);
    }

    clunk() {
        this.tone(120, 0.2, 0.2, 'triangle');
        this.tone(90, 0.25, 0.15, 'sine', 0.35);
        this.burst('bandpass', 2400, 0.3, 0.08, this.noise, 3, 0.4);
    }

    stop() {
        clearInterval(this.schedule);
        try {
            this.ctx?.close();
        } catch {
            /* already closed */
        }
        this.ctx = null;
        this.started = false;
    }

    suspend(on) {
        if (!this.ctx) return;
        if (on) this.ctx.suspend();
        else this.ctx.resume();
    }
}
