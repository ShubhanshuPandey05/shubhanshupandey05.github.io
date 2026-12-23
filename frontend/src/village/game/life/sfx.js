/*
 * The sounds of work, made from the game's own synth (tones and filtered noise), so they sit
 * in the same mix as the footsteps and the birds. Every call is safe before the sound starts.
 */
export class Sfx {
    constructor(game) {
        this.game = game;
    }

    get a() {
        const a = this.game.audio;
        return a && a.ctx ? a : null;
    }

    // A line whipping out, then the lead weight flying.
    cast() {
        const a = this.a;
        if (!a) return;
        const b = a.burst('bandpass', 900, 0.45, 0.14, a.pink, 1.4);
        if (b) b.f.frequency.exponentialRampToValueAtTime(3800, b.t + 0.35);
        a.tone(1400, 0.5, 0.012, 'sine', 0.05, a.sfxBus, 0.55);
    }

    // The bobber landing.
    plop(level = 1) {
        this.a?.plop(0.9 * level);
    }

    // A nibble: the faintest tap on the water.
    nibble() {
        const a = this.a;
        if (!a) return;
        a.tone(760, 0.06, 0.03, 'sine', 0, a.sfxBus, 1.6);
    }

    // The bite: a splash and a bright ping to say now!
    bite() {
        const a = this.a;
        if (!a) return;
        a.splash(0.5);
        a.tone(1320, 0.18, 0.06, 'triangle');
        a.tone(1760, 0.22, 0.05, 'triangle', 0.07);
    }

    // One click of the reel's ratchet.
    click(strain = 0) {
        const a = this.a;
        if (!a) return;
        a.burst('highpass', 3200 + strain * 2200, 0.025, 0.035 + strain * 0.02, a.noise, 2);
    }

    // The line singing when it is close to snapping.
    strain(level) {
        const a = this.a;
        if (!a || level < 0.05) return;
        a.tone(900 + level * 900, 0.09, 0.012 * level, 'sawtooth', 0, a.sfxBus, 1.04);
    }

    snap() {
        const a = this.a;
        if (!a) return;
        a.burst('highpass', 2500, 0.12, 0.2, a.noise, 0.8);
        a.tone(1800, 0.25, 0.05, 'sine', 0, a.sfxBus, 0.3);
    }

    landed(big = false) {
        const a = this.a;
        if (!a) return;
        a.splash(big ? 1 : 0.6);
        [79, 83, 86, 91].forEach((n, i) => a.pluckSfx(n, 0.15 + i * 0.07, 0.07));
    }

    lost() {
        const a = this.a;
        if (!a) return;
        a.tone(392, 0.22, 0.05, 'triangle');
        a.tone(311, 0.35, 0.05, 'triangle', 0.16);
    }

    chop(level = 1) {
        const a = this.a;
        if (!a) return;
        a.tone(160, 0.12, 0.16 * level, 'triangle', 0, a.sfxBus, 0.6);
        a.burst('bandpass', 1300, 0.09, 0.14 * level, a.noise, 3);
    }

    clink() {
        const a = this.a;
        if (!a) return;
        a.tone(2300 + Math.random() * 600, 0.14, 0.05, 'triangle');
        a.tone(3400 + Math.random() * 500, 0.1, 0.03, 'sine');
        a.burst('highpass', 3000, 0.06, 0.06, a.noise, 2);
    }

    hammer() {
        const a = this.a;
        if (!a) return;
        a.tone(420 + Math.random() * 60, 0.08, 0.09, 'triangle', 0, a.sfxBus, 0.7);
        a.burst('bandpass', 1800, 0.05, 0.08, a.noise, 4);
    }

    pour() {
        const a = this.a;
        if (!a) return;
        const b = a.burst('bandpass', 2600, 1.4, 0.07, a.pink, 0.9);
        if (b) b.f.frequency.linearRampToValueAtTime(1900, b.t + 1.3);
    }

    dig() {
        this.a?.thunk(0.7);
    }

    pluck() {
        const a = this.a;
        if (!a) return;
        a.tone(240, 0.12, 0.08, 'sine', 0, a.sfxBus, 1.8);
        a.burst('lowpass', 900, 0.15, 0.08, a.brown);
    }

    pop() {
        const a = this.a;
        if (!a) return;
        a.tone(600, 0.1, 0.07, 'sine', 0, a.sfxBus, 2.2);
    }

    coins(n = 3) {
        const a = this.a;
        if (!a) return;
        for (let i = 0; i < n; i++) {
            a.tone(2600 + Math.random() * 900, 0.12, 0.035, 'triangle', i * 0.07);
            a.tone(4100 + Math.random() * 700, 0.08, 0.02, 'sine', i * 0.07 + 0.01);
        }
    }

    sizzle() {
        const a = this.a;
        if (!a) return;
        a.burst('highpass', 4200, 1.8, 0.05, a.noise, 0.6);
    }

    munch() {
        const a = this.a;
        if (!a) return;
        for (let i = 0; i < 3; i++) a.burst('bandpass', 700 + Math.random() * 400, 0.08, 0.07, a.brown, 2, i * 0.22);
    }

    place() {
        const a = this.a;
        if (!a) return;
        a.thud(0.5);
        a.tone(520, 0.14, 0.05, 'triangle', 0.05);
    }

    paper() {
        const a = this.a;
        if (!a) return;
        a.burst('bandpass', 3000, 0.18, 0.05, a.pink, 1.2);
    }

    nope() {
        const a = this.a;
        if (!a) return;
        a.tone(220, 0.14, 0.05, 'square', 0, a.sfxBus, 0.9);
    }

    rustle() {
        const a = this.a;
        if (!a) return;
        a.burst('bandpass', 2400, 0.35, 0.06, a.pink, 0.9);
    }

    collect() {
        this.a?.collect();
    }
}
