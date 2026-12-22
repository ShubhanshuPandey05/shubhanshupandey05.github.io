import { store } from './store';

/*
 * The sounds of the machine, made on the spot with WebAudio: no audio files. A mechanical
 * click is a very short burst of filtered noise (the contact) over a shorter, lower knock
 * (the body it is mounted on), so every control is a few numbers. Off until the visitor
 * turns the sound on, and always quiet.
 */
let ctx = null;
let master = null;
let noise = null;

export const audio = () => {
    if (ctx) {
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    const squash = ctx.createDynamicsCompressor();
    squash.threshold.value = -14;
    squash.ratio.value = 6;
    master.connect(squash).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return ctx;
};

const envelope = (at, peak, attack, decay) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    g.connect(master);
    return g;
};

export const burst = ({ at = 0, freq = 2400, q = 1, type = 'bandpass', peak = 0.3, attack = 0.001, decay = 0.03 }) => {
    const t = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    src.connect(f).connect(envelope(t, peak, attack, decay));
    src.start(t, Math.random() * 0.5, attack + decay + 0.05);
};

export const tone = ({ at = 0, freq = 440, to = freq, type = 'sine', peak = 0.2, attack = 0.002, decay = 0.1, glide = decay }) => {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + glide);
    o.connect(envelope(t, peak, attack, decay));
    o.start(t);
    o.stop(t + attack + decay + 0.05);
};

const SOUNDS = {
    // A sculpted key bottoming out, and coming back up.
    key: () => {
        burst({ freq: 3200, q: 0.8, peak: 0.22, decay: 0.018 });
        tone({ freq: 210, to: 120, peak: 0.16, decay: 0.045 });
    },
    keyup: () => burst({ freq: 4200, q: 1.2, peak: 0.09, decay: 0.014 }),
    // A bat-handle toggle: snap, then the contacts.
    toggle: () => {
        burst({ freq: 2600, q: 1.4, peak: 0.34, decay: 0.014 });
        burst({ at: 0.012, freq: 1300, q: 1.5, peak: 0.24, decay: 0.03 });
        tone({ freq: 320, to: 160, peak: 0.12, decay: 0.04 });
    },
    // One detent of a rotary switch.
    detent: () => {
        burst({ freq: 1900, q: 2.2, peak: 0.26, decay: 0.016 });
        tone({ freq: 180, to: 110, peak: 0.12, decay: 0.035 });
    },
    flap: () => {
        burst({ freq: 1500 + Math.random() * 1700, q: 0.9, peak: 0.05 + Math.random() * 0.05, decay: 0.016 });
    },
    // The lever hitting its stop.
    lever: () => {
        burst({ freq: 700, q: 0.8, peak: 0.4, decay: 0.05 });
        tone({ freq: 130, to: 62, peak: 0.4, decay: 0.14 });
        burst({ at: 0.05, freq: 2300, q: 1, peak: 0.12, decay: 0.03 });
    },
    // A relay pulling in: what every module does when power reaches it.
    relay: () => {
        burst({ freq: 2100, q: 2, peak: 0.16, decay: 0.012 });
        burst({ at: 0.02, freq: 1200, q: 2, peak: 0.1, decay: 0.02 });
    },
    breaker: () => {
        burst({ freq: 420, q: 0.7, peak: 0.55, decay: 0.09 });
        tone({ freq: 96, to: 44, peak: 0.6, decay: 0.24 });
        burst({ at: 0.03, freq: 2400, q: 1.2, peak: 0.2, decay: 0.03 });
    },
    // A cartridge seating in the deck.
    insert: () => {
        burst({ freq: 900, q: 0.6, peak: 0.16, attack: 0.05, decay: 0.12 });
        burst({ at: 0.16, freq: 640, q: 0.9, peak: 0.42, decay: 0.05 });
        tone({ at: 0.16, freq: 150, to: 80, peak: 0.3, decay: 0.09 });
    },
    eject: () => {
        burst({ freq: 1500, q: 1.4, peak: 0.3, decay: 0.025 });
        burst({ at: 0.03, freq: 800, q: 0.6, peak: 0.14, attack: 0.02, decay: 0.12 });
    },
    // The time recorder coming down on a card.
    stamp: () => {
        burst({ freq: 300, q: 0.7, peak: 0.6, decay: 0.07 });
        tone({ freq: 120, to: 50, peak: 0.55, decay: 0.16 });
        burst({ at: 0.09, freq: 1800, q: 2, peak: 0.12, decay: 0.03 });
    },
    degauss: () => {
        tone({ freq: 100, to: 96, type: 'sawtooth', peak: 0.16, attack: 0.01, decay: 0.9 });
        tone({ freq: 50, to: 48, peak: 0.4, attack: 0.01, decay: 1.1 });
        burst({ freq: 200, q: 0.8, peak: 0.3, decay: 0.06 });
    },
    chime: () => {
        tone({ freq: 784, peak: 0.14, decay: 0.5 });
        tone({ at: 0.14, freq: 1046.5, peak: 0.12, decay: 0.7 });
    },
    horn: () => {
        tone({ freq: 620, type: 'square', peak: 0.05, attack: 0.01, decay: 0.16 });
        tone({ at: 0.2, freq: 620, type: 'square', peak: 0.05, attack: 0.01, decay: 0.16 });
    },
    transmit: () => {
        [0, 0.09, 0.18, 0.36, 0.63, 0.9, 1.08, 1.17, 1.26].forEach((at, i) => tone({ at, freq: 740, peak: 0.12, attack: 0.004, decay: i > 2 && i < 6 ? 0.2 : 0.06 }));
    },
    off: () => {
        tone({ freq: 1200, to: 40, peak: 0.24, decay: 0.5 });
        burst({ freq: 420, q: 0.7, peak: 0.5, decay: 0.09 });
    },
};

let lastFlap = 0;

export const play = (name) => {
    // Browsers hold sound back until the first click or key. Skip what comes before it, or it
    // would all play at once on that first click.
    if (!store.get().sound || navigator.userActivation?.hasBeenActive === false || !audio()) return;
    if (name === 'flap') {
        // A board turning over is a clatter, not hundreds of voices.
        if (ctx.currentTime - lastFlap < 0.016) return;
        lastFlap = ctx.currentTime;
    }
    SOUNDS[name]?.();
};

/*
 * One step of the sequencer on the Experience panel: a chord that changes every quarter, one
 * voice per job held that month, over a soft kick and hat. Pressing Play is asking for sound,
 * so this plays whatever the sound switch says.
 */
const CHORDS = [
    [110, 164.8, 261.6, 329.6, 493.9],
    [87.3, 174.6, 261.6, 349.2, 440],
    [130.8, 196, 261.6, 329.6, 392],
    [98, 196, 293.7, 392, 493.9],
];
export const strike = (month, voices) => {
    if (!audio()) return;
    const chord = CHORDS[Math.floor(month / 3) % 4];
    if (month % 3 === 0) tone({ freq: 120, to: 46, peak: 0.5, decay: 0.16, glide: 0.09 });
    burst({ freq: 7600, q: 0.7, type: 'highpass', peak: month % 2 ? 0.035 : 0.07, decay: 0.03 });
    voices.forEach((v) => {
        const freq = chord[v % chord.length] * (v >= chord.length ? 2 : 1);
        tone({ freq, type: 'triangle', peak: 0.2, attack: 0.004, decay: 0.26 });
        tone({ freq: freq * 2, peak: 0.05, attack: 0.002, decay: 0.12 });
    });
};
