import { depthStore } from './depth';

/*
 * The sound of the dive, synthesized (no audio files). Off until the visitor
 * turns it on.
 *
 *   surface   a wash of surf: filtered noise breathing on a slow swell
 *   deeper    the wash closes in (the low-pass filter falls with depth),
 *             a low drone rises, and a sonar ping sounds every few seconds
 */

let ctx = null;
let nodes = null;
let on = false;
let unsubscribe = null;
let pingTimer = 0;
const listeners = new Set();

const notify = () => listeners.forEach((l) => l());

const noiseBuffer = (context) => {
    const length = context.sampleRate * 4;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
        // Brown noise: deep and soft, like water heard from inside it.
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        data[i] = last * 3.2;
    }
    return buffer;
};

const build = () => {
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer(ctx);
    noise.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1400;
    lowpass.Q.value = 0.3;

    const wash = ctx.createGain();
    wash.gain.value = 0.5;

    // The swell: a very slow wave on the wash's volume, strongest at the surface.
    const swell = ctx.createOscillator();
    swell.frequency.value = 0.09;
    const swellDepth = ctx.createGain();
    swellDepth.gain.value = 0.28;
    swell.connect(swellDepth).connect(wash.gain);

    noise.connect(lowpass).connect(wash).connect(master);

    // The drone of the deep: two low sines a fifth apart, gently detuned.
    const drone = ctx.createGain();
    drone.gain.value = 0;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 220;
    [49, 73.4, 49.3].forEach((f) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        o.connect(droneFilter);
        o.start();
    });
    droneFilter.connect(drone).connect(master);

    // The ping goes through a long echo, the way sonar comes back off the deep.
    const echo = ctx.createDelay(2);
    echo.delayTime.value = 0.36;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.38;
    const echoTone = ctx.createBiquadFilter();
    echoTone.type = 'lowpass';
    echoTone.frequency.value = 2200;
    echo.connect(echoTone).connect(feedback).connect(echo);
    const pingBus = ctx.createGain();
    pingBus.gain.value = 0.9;
    pingBus.connect(master);
    pingBus.connect(echo);
    echoTone.connect(master);

    noise.start();
    swell.start();
    return { master, lowpass, wash, swellDepth, drone, pingBus };
};

const follow = () => {
    if (!nodes) return;
    const { depth } = depthStore.get();
    const d = Math.max(0, depth);
    const t = ctx.currentTime;
    // Every 1,500 m halves what's left of the high end.
    nodes.lowpass.frequency.setTargetAtTime(Math.max(140, 1400 * 0.5 ** (d / 1500)), t, 0.4);
    nodes.swellDepth.gain.setTargetAtTime(d < 30 ? 0.28 : 0.06, t, 0.8);
    nodes.wash.gain.setTargetAtTime(d < 0.5 ? 0.62 : 0.42, t, 0.6);
    nodes.drone.gain.setTargetAtTime(Math.min(1, d / 3500) * 0.11, t, 1.2);
};

const ping = () => {
    if (!nodes) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, t);
    osc.frequency.exponentialRampToValueAtTime(1120, t + 1.2);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.16, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    osc.connect(env).connect(nodes.pingBus);
    osc.start(t);
    osc.stop(t + 1.7);
    window.dispatchEvent(new Event('fx:ping'));
};

const schedulePing = () => {
    clearTimeout(pingTimer);
    pingTimer = setTimeout(() => {
        if (!on) return;
        if (depthStore.get().depth > 150 && !document.hidden) ping();
        schedulePing();
    }, 7000 + Math.random() * 6000);
};

export const sound = {
    supported: () => typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext),
    isOn: () => on,
    subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },
    async start() {
        if (on) return;
        try {
            if (!ctx) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                ctx = new Ctx();
                nodes = build();
            }
            await ctx.resume();
            on = true;
            follow();
            nodes.master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.9);
            unsubscribe = depthStore.subscribe(follow);
            schedulePing();
            setTimeout(() => on && depthStore.get().depth > 150 && ping(), 1200);
        } catch {
            on = false;
        }
        notify();
    },
    stop() {
        if (!on) return;
        on = false;
        clearTimeout(pingTimer);
        unsubscribe?.();
        unsubscribe = null;
        if (ctx && nodes) {
            nodes.master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
            const closing = ctx;
            setTimeout(() => !on && closing.state === 'running' && closing.suspend(), 1200);
        }
        notify();
    },
};
