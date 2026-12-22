import { audio, burst, tone } from './sound';

/*
 * The sixteen voices of the SP-404, all made on the spot: a drum kit, four notes of bass and
 * a few chords in the same key, so whatever gets pressed sounds like it belongs together.
 */
const chord = (freqs, at) => {
    freqs.forEach((f, i) => {
        tone({ at: at + i * 0.004, freq: f, type: 'triangle', peak: 0.1, attack: 0.006, decay: 0.42 });
        tone({ at: at + i * 0.004, freq: f * 1.004, type: 'sine', peak: 0.07, attack: 0.006, decay: 0.5 });
    });
};
const bass = (f, at) => {
    tone({ at, freq: f, type: 'triangle', peak: 0.42, attack: 0.004, decay: 0.34 });
    tone({ at, freq: f * 2, type: 'square', peak: 0.035, attack: 0.002, decay: 0.12 });
};

export const PADS = [
    { name: 'Kick', key: '1', play: (at) => (tone({ at, freq: 150, to: 44, peak: 0.95, decay: 0.32, glide: 0.1 }), burst({ at, freq: 2200, peak: 0.14, decay: 0.01 })) },
    { name: 'Snare', key: '2', play: (at) => (burst({ at, freq: 1900, q: 0.5, peak: 0.5, decay: 0.15 }), tone({ at, freq: 210, to: 150, peak: 0.3, decay: 0.1 })) },
    { name: 'Hat', key: '3', play: (at) => burst({ at, freq: 8200, q: 0.6, type: 'highpass', peak: 0.2, decay: 0.045 }) },
    { name: 'Open hat', key: '4', play: (at) => burst({ at, freq: 7600, q: 0.5, type: 'highpass', peak: 0.17, decay: 0.3 }) },
    { name: 'Clap', key: 'Q', play: (at) => [0, 0.012, 0.026].forEach((d, i) => burst({ at: at + d, freq: 1300, q: 1.1, peak: 0.36, decay: i === 2 ? 0.17 : 0.012 })) },
    { name: 'Rim', key: 'W', play: (at) => (burst({ at, freq: 2700, q: 4, peak: 0.5, decay: 0.02 }), tone({ at, freq: 820, to: 700, type: 'triangle', peak: 0.16, decay: 0.03 })) },
    { name: 'Tom', key: 'E', play: (at) => tone({ at, freq: 190, to: 96, peak: 0.6, decay: 0.28, glide: 0.18 }) },
    { name: 'Bell', key: 'R', play: (at) => [562, 845].forEach((f) => tone({ at, freq: f, type: 'square', peak: 0.07, decay: 0.2 })) },
    { name: 'Bass C', key: 'A', play: (at) => bass(65.4, at) },
    { name: 'Bass E flat', key: 'S', play: (at) => bass(77.8, at) },
    { name: 'Bass F', key: 'D', play: (at) => bass(87.3, at) },
    { name: 'Bass G', key: 'F', play: (at) => bass(98, at) },
    { name: 'C minor', key: 'Z', play: (at) => chord([261.6, 311.1, 392, 466.2], at) },
    { name: 'A flat', key: 'X', play: (at) => chord([207.7, 261.6, 311.1, 392], at) },
    { name: 'F minor', key: 'C', play: (at) => chord([174.6, 261.6, 311.1, 415.3], at) },
    { name: 'Blip', key: 'V', play: (at) => tone({ at, freq: 1046, to: 523, type: 'square', peak: 0.07, decay: 0.12 }) },
];

export const STEPS = 32; // two bars of sixteenths
export const BPM = 92;
const EACH = 60 / BPM / 4;

// What it plays before anybody has recorded anything: pad number -> steps.
export const GROOVE = {
    0: [0, 7, 10, 16, 23, 26],
    1: [4, 12, 20, 28],
    2: [0, 2, 4, 6, 8, 12, 14, 16, 18, 20, 22, 24, 28, 30],
    3: [10, 26],
    8: [0, 3, 10],
    9: [16, 19],
    10: [26, 29],
    12: [0],
    13: [16],
};

export const hitPad = (i) => {
    if (audio()) PADS[i].play(0);
};

/*
 * The loop. Notes are handed to the audio clock a moment early, so the timing is right even
 * when the page is busy; `onStep` and `onHit` are called when the sound is actually heard.
 */
export const createLoop = ({ read, onStep, onHit }) => {
    let timer = 0;
    let step = 0;
    let next = 0;
    let origin = 0;
    const waits = new Set();
    const later = (fn, seconds) => {
        const id = setTimeout(() => {
            waits.delete(id);
            fn();
        }, Math.max(0, seconds * 1000));
        waits.add(id);
    };
    const run = () => {
        const ctx = audio();
        while (next < ctx.currentTime + 0.12) {
            const at = Math.max(0, next - ctx.currentTime);
            const now = step;
            Object.entries(read()).forEach(([pad, steps]) => {
                if (!steps.includes(now)) return;
                PADS[pad].play(at);
                later(() => onHit(Number(pad)), at);
            });
            later(() => onStep(now), at);
            next += EACH;
            step = (step + 1) % STEPS;
        }
    };
    return {
        start() {
            const ctx = audio();
            if (!ctx) return false;
            step = 0;
            next = ctx.currentTime + 0.06;
            origin = next;
            run();
            timer = setInterval(run, 25);
            return true;
        },
        stop() {
            clearInterval(timer);
            waits.forEach(clearTimeout);
            waits.clear();
        },
        // The step a hit belongs to: the nearest sixteenth.
        nearest: () => (((Math.round((audio().currentTime - origin) / EACH) % STEPS) + STEPS) % STEPS),
    };
};
