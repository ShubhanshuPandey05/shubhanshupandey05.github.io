/*
 * Every sound is made on the spot with the Web Audio API, and only ever in answer to a
 * press: the rubber-bulb horn, the wooden letters (a xylophone, if you play them in
 * order), and a thud when the auto runs into something.
 */
let ctx = null;
let out = null;

const start = () => {
    try {
        if (!ctx) {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if (!Audio) return null;
            ctx = new Audio();
            out = ctx.createDynamicsCompressor();
            out.threshold.value = -16;
            const level = ctx.createGain();
            level.gain.value = 0.55;
            out.connect(level).connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    } catch {
        return null; // no sound card, or blocked: the page works just as well in silence
    }
};

const envelope = (at, peak, attack, hold, release) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.setValueAtTime(peak, at + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + release);
    return g;
};

// One squeeze of the bulb: a reed (two saws a hair apart) in a short brass bell.
const squeeze = (at, pitch, long) => {
    const g = envelope(at, 0.34, 0.012, long, 0.07);
    const bell = ctx.createBiquadFilter();
    bell.type = 'bandpass';
    bell.frequency.setValueAtTime(760, at);
    bell.frequency.linearRampToValueAtTime(1180, at + 0.05);
    bell.frequency.linearRampToValueAtTime(820, at + long + 0.1);
    bell.Q.value = 1.6;
    const bite = ctx.createBiquadFilter();
    bite.type = 'peaking';
    bite.frequency.value = 2300;
    bite.gain.value = 9;
    [1, 1.007].forEach((k) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(pitch * k * 0.92, at);
        o.frequency.exponentialRampToValueAtTime(pitch * k, at + 0.03);
        o.frequency.setValueAtTime(pitch * k, at + long);
        o.frequency.exponentialRampToValueAtTime(pitch * k * 0.8, at + long + 0.09);
        o.connect(bell);
        o.start(at);
        o.stop(at + long + 0.2);
    });
    bell.connect(bite).connect(g).connect(out);
};

export const horn = () => {
    if (!start()) return;
    const t = ctx.currentTime + 0.01;
    squeeze(t, 392, 0.09);
    squeeze(t + 0.19, 330, 0.17);
};

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];

export const knock = (i = 0, power = 1) => {
    if (!start()) return;
    const t = ctx.currentTime + 0.005;
    const f = 392 * Math.pow(2, SCALE[i % SCALE.length] / 12);
    [
        [1, 0.32, 0.42],
        [3.93, 0.11, 0.13],
        [9.2, 0.05, 0.05],
    ].forEach(([k, loud, long]) => {
        const o = ctx.createOscillator();
        o.frequency.value = f * k;
        const g = envelope(t, Math.min(0.5, loud * power), 0.003, 0, long);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + long + 0.05);
    });
};

export const thud = (power = 1) => {
    if (!start()) return;
    const t = ctx.currentTime + 0.005;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(170, t);
    o.frequency.exponentialRampToValueAtTime(58, t + 0.16);
    const g = envelope(t, Math.min(0.6, 0.22 * power), 0.004, 0.01, 0.2);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.3);
};
