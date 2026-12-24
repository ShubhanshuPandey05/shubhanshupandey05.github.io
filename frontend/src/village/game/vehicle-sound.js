import { clamp } from './noise';

/*
 * The sounds of riding that the truck and boat engine in audio.js doesn't make: the moped's
 * little four-stroke with its three gears and the tractor's chugging diesel, a bicycle's
 * tyres and its freewheel ticking as you coast, the swan boat's paddle wheel, the balloon's
 * burner roaring (and nothing at all between burns, since a balloon moves with the wind),
 * and the bicycle bell, the moped's beep and the tractor's honk. Like every sound in the
 * valley, they are made in the browser as they play.
 */
export class RideSound {
    constructor(audio) {
        this.audio = audio;
        this.ready = false;
    }

    init() {
        const a = this.audio;
        const ctx = a.ctx;
        if (!ctx || !a.noise || !a.sfxBus) return false;
        this.ctx = ctx;
        const out = (this.out = ctx.createGain());
        out.gain.value = 1;
        out.connect(a.sfxBus);
        // An engine: a sawtooth and a square an octave down through a low-pass, made to
        // chug (a wobble in loudness) at the rate the cylinder fires.
        const e = (this.engine = {});
        e.a = ctx.createOscillator();
        e.a.type = 'sawtooth';
        e.b = ctx.createOscillator();
        e.b.type = 'square';
        e.f = ctx.createBiquadFilter();
        e.f.type = 'lowpass';
        e.f.frequency.value = 400;
        e.f.Q.value = 2;
        e.g = ctx.createGain();
        e.g.gain.value = 0;
        e.am = ctx.createGain();
        e.am.gain.value = 1;
        e.lfo = ctx.createOscillator();
        e.lfo.frequency.value = 8;
        e.depth = ctx.createGain();
        e.depth.gain.value = 0;
        e.lfo.connect(e.depth).connect(e.am.gain);
        const low = ctx.createGain();
        low.gain.value = 0.6;
        e.a.connect(e.f);
        e.b.connect(low).connect(e.f);
        e.f.connect(e.am).connect(e.g).connect(out);
        e.a.start();
        e.b.start();
        e.lfo.start();
        // Tyres on the ground, the burner's roar, the paddle wheel's churn: filtered noise.
        this.tyre = this.bed(a.pink, 'bandpass', 500, 0.8);
        this.roar = this.bed(a.noise, 'lowpass', 1100, 0.6);
        this.rumble = this.bed(a.brown, 'bandpass', 180, 0.8);
        this.churn = this.bed(a.brown, 'bandpass', 650, 1.4);
        // The freewheel: one click, looped; how fast it plays sets how fast it ticks.
        const sr = ctx.sampleRate;
        const len = Math.round(sr / 40);
        const buf = ctx.createBuffer(1, len, sr);
        const d = buf.getChannelData(0);
        for (let i = 0; i < Math.min(len, sr * 0.004); i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.0007));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2200;
        const g = ctx.createGain();
        g.gain.value = 0;
        src.connect(hp).connect(g).connect(out);
        src.start();
        this.tick = { src, g };
        this.ready = true;
        return true;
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
        src.connect(f).connect(g).connect(this.out);
        src.start(0, Math.random() * 2);
        return { src, f, g };
    }

    // Every frame, with the vehicle being ridden (or null).
    update(dt, v) {
        if (!this.ready && !this.init()) return;
        const t = this.ctx.currentTime;
        const kind = v ? v.kind : null;
        const sp = v ? v.speed : 0;
        let eng = 0;
        let engF = 40;
        let cut = 400;
        let chug = 0;
        let chugF = 8;
        let tyre = 0;
        let tyreF = 500;
        let tick = 0;
        let tickRate = 1;
        let roar = 0;
        let churn = 0;
        if (kind === 'moped') {
            eng = 0.045 + Math.max(0, v.throttle) * 0.03;
            engF = 26 + v.rpm * 92;
            cut = 450 + v.rpm * 1700 + Math.max(0, v.throttle) * 300;
            chug = 0.35;
            chugF = engF / 2;
            tyre = Math.min(1, sp / 18) * 0.035;
            tyreF = 380 + sp * 40;
        } else if (kind === 'tractor') {
            const rpm = clamp(0.25 + (sp / 9) * 0.55 + Math.max(0, v.throttle) * 0.3, 0.25, 1);
            eng = 0.07 + Math.max(0, v.throttle) * 0.035;
            engF = 18 + rpm * 30;
            cut = 240 + rpm * 520;
            chug = 0.6;
            chugF = engF * 0.5;
            tyre = Math.min(1, sp / 8) * 0.025;
            tyreF = 260;
        } else if (kind === 'bicycle') {
            tyre = Math.min(1, sp / 12) * 0.03;
            tyreF = 600 + sp * 60;
            if (!v.pedalling && sp > 0.4) {
                tick = 0.06;
                tickRate = (24 * sp) / (2 * Math.PI * 0.33) / 40;
            }
        } else if (kind === 'swan') {
            const pulse = 0.5 + 0.5 * Math.sin(v.crank * 6);
            churn = v.throttle > 0.05 || sp > 0.3 ? (0.012 + v.throttle * 0.045) * (0.4 + 0.6 * pulse) : 0;
        } else if (kind === 'balloon') {
            roar = v.burner * 0.2;
        }
        if (v?.surf === 'road' || v?.surf === 'path') tyre *= 1.5;
        else if (v?.surf === 'grass') {
            tyre *= 0.7;
            tyreF *= 0.6;
        }
        if (v?.airborne && kind !== 'balloon') tyre = 0;
        const e = this.engine;
        e.a.frequency.setTargetAtTime(engF, t, 0.06);
        e.b.frequency.setTargetAtTime(engF / 2, t, 0.06);
        e.f.frequency.setTargetAtTime(cut, t, 0.08);
        e.g.gain.setTargetAtTime(eng, t, 0.1);
        e.lfo.frequency.setTargetAtTime(chugF, t, 0.1);
        e.depth.gain.setTargetAtTime(chug, t, 0.1);
        this.tyre.g.gain.setTargetAtTime(tyre, t, 0.1);
        this.tyre.f.frequency.setTargetAtTime(tyreF, t, 0.1);
        this.tick.g.gain.setTargetAtTime(tick, t, 0.05);
        this.tick.src.playbackRate.setTargetAtTime(clamp(tickRate, 0.1, 4), t, 0.05);
        this.roar.g.gain.setTargetAtTime(roar, t, 0.04);
        this.rumble.g.gain.setTargetAtTime(roar * 1.2, t, 0.05);
        this.churn.g.gain.setTargetAtTime(churn, t, 0.06);
    }

    // The bicycle's bell (two rings), the moped's beep, the tractor's honk, the truck's horn.
    horn(type) {
        const a = this.audio;
        if (!a.ctx) return;
        if (type === 'horn') a.horn();
        else if (type === 'bell') {
            for (const at of [0, 0.17]) {
                for (const [f, vol, dur] of [
                    [2380, 0.06, 0.9],
                    [3650, 0.03, 0.6],
                    [5120, 0.02, 0.35],
                    [6720, 0.012, 0.22],
                ])
                    a.tone(f, dur, vol, 'sine', at);
            }
        } else if (type === 'beep') {
            for (const at of [0, 0.32]) {
                a.tone(415, 0.24, 0.045, 'square', at);
                a.tone(520, 0.24, 0.03, 'square', at);
            }
        } else if (type === 'honk') {
            a.tone(290, 0.45, 0.06, 'sawtooth');
            a.tone(370, 0.45, 0.04, 'sawtooth');
        }
    }

    // The whump of the burner catching.
    burnerOn() {
        const a = this.audio;
        if (!a.ctx) return;
        a.burst('lowpass', 420, 0.35, 0.12, a.brown);
    }
}
