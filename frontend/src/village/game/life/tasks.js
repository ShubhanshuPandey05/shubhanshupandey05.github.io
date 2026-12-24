/*
 * The small jobs the body does: a timed piece of work (chopping, planting, watering,
 * hammering, cooking, eating), sitting down on a seat, and dancing. Each is a task the
 * Life layer runs one at a time: it holds the player still, plays the clips, and calls
 * back at the moments that matter (each blow of the axe, the end of the job).
 */

const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

// Is the player trying to walk off? (The input is held still while busy, so look underneath.)
export const wantsMove = (input) => {
    if (input.joy?.active && Math.hypot(input.joy.x, input.joy.y) > 0.45) return true;
    for (const k of MOVE_KEYS) if (input.down.has(k)) return true;
    return false;
};

/*
 * A piece of work. opts:
 *   name     what the HUD calls it ('chop', 'plant', ...)
 *   clip     the clip to play (looped clips play for the whole time), clipOpts for play()
 *   tool     what is in the right hand ('axe', 'can', 'hammer', 'food:onigiri', ...)
 *   time     how long it takes, seconds
 *   face     a heading to turn to; pin: { x, y, z, yaw } to hold the body at
 *   hits     times (seconds) of the moments that matter; onHit(i) is called at each
 *   onTick(t, dt), onDone(), onCancel()
 *   label    a line for the HUD while it lasts
 */
export class Doing {
    constructor(life, opts) {
        this.life = life;
        this.opts = opts;
        this.name = opts.name || 'work';
        this.t = 0;
        this.next = 0;
        this.done = false;
    }

    get prompt() {
        return this.opts.label ? { label: this.opts.label, verb: '…' } : null;
    }

    start() {
        const { life, opts } = this;
        const body = life.body;
        life.freeze(true);
        body.busy = true;
        body.ik = !!opts.ik;
        if (opts.pin) body.pin = opts.pin;
        else if (opts.face != null) body.face = opts.face;
        body.hold(opts.tool || null);
        if (opts.clip) body.play(opts.clip, { fade: 0.25, ...(opts.clipOpts || {}) });
        if (opts.clip2) body.play(opts.clip2, { layer: 'life2', fade: 0.25, ...(opts.clip2Opts || {}) });
        life.store.set({ busy: this.name });
    }

    act() {
        return true;
    }

    cancel() {
        this.finish(false);
    }

    update(dt) {
        const { opts } = this;
        this.t += dt;
        const hits = opts.hits || [];
        while (this.next < hits.length && this.t >= hits[this.next]) {
            opts.onHit?.(this.next);
            this.next++;
        }
        opts.onTick?.(this.t, dt);
        if (this.t >= opts.time) this.finish(true);
    }

    finish(ok) {
        if (this.done) return;
        this.done = true;
        const { life, opts } = this;
        life.body.release(0.3);
        life.freeze(false);
        life.store.set({ busy: null });
        if (ok) opts.onDone?.();
        else opts.onCancel?.();
    }
}

/*
 * Sitting on a seat (a bench, a log, the plaza bench): sit down, stay as long as you like,
 * and stand up again with E or by walking off. seat: { x, y, z, yaw } where the hips go.
 */
export class Sit {
    constructor(life, seat, label = 'Seat') {
        this.life = life;
        this.seat = seat;
        this.label = label;
        this.name = 'sit';
        this.t = 0;
        this.phase = 'down';
        this.done = false;
    }

    get prompt() {
        return this.phase === 'sit' ? { label: this.label, verb: 'Stand up' } : null;
    }

    start() {
        const { life, seat } = this;
        const body = life.body;
        life.freeze(true);
        body.busy = true;
        // The clips move the hips back and down onto a seat of their own height: stand that
        // far in front of this one, raised or lowered by the difference.
        const off = body.clipHips('sit', 0);
        const back = off ? -off.z : 0.3;
        const sitH = off ? (body.avatar?.hipsRest || 0.9) + off.y - 0.08 : 0.45;
        const fx = Math.sin(seat.yaw);
        const fz = Math.cos(seat.yaw);
        const gy = life.game.player.ground(seat.x + fx * back, seat.z + fz * back, seat.y + 0.5).h;
        body.pin = { x: seat.x + fx * back, y: Math.max(gy - 0.05, Math.min(gy + 0.2, seat.y - sitH)), z: seat.z + fz * back, yaw: seat.yaw };
        this.downT = body.play('sitDown', { once: true, fade: 0.3 }) || 0.6;
        life.store.set({ busy: 'sit' });
        life.quests?.finish('lifesit');
    }

    act() {
        if (this.phase === 'sit') this.stand();
        return true;
    }

    cancel() {
        this.stand();
    }

    stand() {
        if (this.phase === 'up') return;
        this.phase = 'up';
        this.t = 0;
        this.upT = this.life.body.play('standUp', { once: true, fade: 0.2 }) || 0.4;
    }

    update(dt, input) {
        this.t += dt;
        const body = this.life.body;
        if (this.phase === 'down' && this.t >= this.downT - 0.15) {
            this.phase = 'sit';
            body.play('sit', { fade: 0.3 });
        } else if (this.phase === 'sit' && wantsMove(input)) this.stand();
        else if (this.phase === 'up' && this.t >= this.upT - 0.2) this.finish();
    }

    finish() {
        if (this.done) return;
        this.done = true;
        this.life.body.release(0.35);
        this.life.freeze(false);
        this.life.store.set({ busy: null });
    }
}

// Dancing on the spot, until you walk away or press E.
export class Dance {
    constructor(life) {
        this.life = life;
        this.name = 'dance';
        this.done = false;
        this.t = 0;
    }

    get prompt() {
        return { label: 'Dancing', verb: 'Stop' };
    }

    start() {
        const { life } = this;
        life.freeze(true);
        life.body.busy = true;
        life.body.play('dance', { fade: 0.3 });
        life.store.set({ busy: 'dance' });
        life.quests?.finish('lifedance');
    }

    act() {
        this.finish();
        return true;
    }

    cancel() {
        this.finish();
    }

    update(dt, input) {
        this.t += dt;
        if (this.t > 0.4 && wantsMove(this.life.game.input)) this.finish();
        if (this.t > 0.4 && input.pressed.has('jump')) this.finish();
        // Notes in the air now and then.
        if (Math.random() < dt * 1.5) {
            const p = this.life.game.player.pos;
            this.life.game.fx.emit(p.x + (Math.random() - 0.5), p.y + 1.9, p.z + (Math.random() - 0.5), 0, 0.8, 0, 1.2, 0.12, 1, 0.85, 0.4);
        }
    }

    finish() {
        if (this.done) return;
        this.done = true;
        this.life.body.release(0.4);
        this.life.freeze(false);
        this.life.store.set({ busy: null });
    }
}
