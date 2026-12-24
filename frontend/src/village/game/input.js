/*
 * Keyboard, mouse and touch, as one set of intentions: which way to move, how far to
 * turn the view, and which buttons were pressed this frame. The on-screen stick and
 * buttons on phones write into the same place the keyboard does.
 */
const KEYS = {
    forward: ['KeyW', 'ArrowUp'],
    back: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    run: ['ShiftLeft', 'ShiftRight'],
    jump: ['Space'],
    down: ['KeyC', 'ControlLeft', 'ControlRight'],
};
const PRESS = {
    KeyE: 'act',
    Enter: 'act',
    KeyF: 'fly',
    KeyV: 'view',
    KeyM: 'map',
    KeyJ: 'journal',
    KeyT: 'tasks',
    KeyH: 'horn',
    KeyP: 'photo',
    Escape: 'escape',
    Space: 'jump',
};

export class Input {
    constructor(el) {
        this.el = el;
        this.down = new Set();
        this.pressed = new Set();
        this.look = { x: 0, y: 0 };
        this.zoom = 0;
        this.joy = { x: 0, y: 0, active: false };
        this.touchButtons = new Set();
        this.enabled = false;
        this.frozen = false; // busy (fishing, sitting, building): no walking, jumping or flying
        this.locked = false;
        this.dragging = false;
        this.sensitivity = 1;
        this.invertY = false;
        this.lastLook = 0;

        this.onKeyDown = (e) => {
            if (!this.enabled) return;
            const t = e.target;
            if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
            if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
            if (!e.repeat && PRESS[e.code]) this.pressed.add(PRESS[e.code]);
            this.down.add(e.code);
        };
        this.onKeyUp = (e) => this.down.delete(e.code);
        this.onBlur = () => this.down.clear();
        this.onMouseDown = (e) => {
            if (!this.enabled || e.button !== 0 && e.button !== 2) return;
            this.dragging = true;
            this.dragStart = { x: e.clientX, y: e.clientY, t: performance.now() };
        };
        this.onMouseUp = (e) => {
            if (this.dragging && this.dragStart && performance.now() - this.dragStart.t < 220 && Math.hypot(e.clientX - this.dragStart.x, e.clientY - this.dragStart.y) < 5) {
                // A click (not a drag) on the world locks the pointer, for mouse look.
                if (!this.locked && this.el.requestPointerLock && matchMedia('(pointer: fine)').matches) {
                    try {
                        const r = this.el.requestPointerLock();
                        if (r && r.catch) r.catch(() => {});
                    } catch {
                        /* not allowed here */
                    }
                }
            }
            this.dragging = false;
        };
        this.onMouseMove = (e) => {
            if (!this.enabled) return;
            if (this.locked || this.dragging) {
                this.look.x += e.movementX * 0.0024 * this.sensitivity * (this.locked ? 1 : 1.4);
                this.look.y += e.movementY * 0.0024 * this.sensitivity * (this.invertY ? -1 : 1) * (this.locked ? 1 : 1.4);
                this.lastLook = performance.now();
            }
        };
        this.onWheel = (e) => {
            if (!this.enabled) return;
            e.preventDefault();
            this.zoom += Math.sign(e.deltaY) * 0.8;
        };
        this.onLock = () => {
            this.locked = document.pointerLockElement === this.el;
        };
        this.onContext = (e) => e.preventDefault();

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('blur', this.onBlur);
        el.addEventListener('mousedown', this.onMouseDown);
        window.addEventListener('mouseup', this.onMouseUp);
        window.addEventListener('mousemove', this.onMouseMove);
        el.addEventListener('wheel', this.onWheel, { passive: false });
        el.addEventListener('contextmenu', this.onContext);
        document.addEventListener('pointerlockchange', this.onLock);
    }

    // Touch: a drag on the right of the screen looks around (called from the touch layer).
    touchLook(dx, dy) {
        this.look.x += dx * 0.0055 * this.sensitivity;
        this.look.y += dy * 0.0055 * this.sensitivity * (this.invertY ? -1 : 1);
        this.lastLook = performance.now();
    }

    press(name) {
        this.pressed.add(name);
    }

    hold(name, on) {
        if (on) this.touchButtons.add(name);
        else this.touchButtons.delete(name);
    }

    is(action) {
        if (this.frozen) return false;
        if (this.touchButtons.has(action)) return true;
        return KEYS[action].some((k) => this.down.has(k));
    }

    // The direction to move, -1..1 on each axis (x right, y forward), and whether to run.
    move() {
        if (this.frozen) return { x: 0, y: 0, run: false, amount: 0 };
        let x = 0;
        let y = 0;
        if (this.is('forward')) y += 1;
        if (this.is('back')) y -= 1;
        if (this.is('right')) x += 1;
        if (this.is('left')) x -= 1;
        let run = this.is('run');
        if (this.joy.active) {
            x += this.joy.x;
            y += this.joy.y;
            run = run || Math.hypot(this.joy.x, this.joy.y) > 0.92;
        }
        const l = Math.hypot(x, y);
        if (l > 1) {
            x /= l;
            y /= l;
        }
        return { x, y, run, amount: Math.min(1, l) };
    }

    take(name) {
        if (this.frozen && (name === 'jump' || name === 'fly')) return false;
        if (this.pressed.has(name)) {
            this.pressed.delete(name);
            return true;
        }
        return false;
    }

    endFrame() {
        this.pressed.clear();
        this.look.x = 0;
        this.look.y = 0;
        this.zoom = 0;
    }

    unlock() {
        if (document.pointerLockElement === this.el) document.exitPointerLock?.();
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('blur', this.onBlur);
        this.el.removeEventListener('mousedown', this.onMouseDown);
        window.removeEventListener('mouseup', this.onMouseUp);
        window.removeEventListener('mousemove', this.onMouseMove);
        this.el.removeEventListener('wheel', this.onWheel);
        this.el.removeEventListener('contextmenu', this.onContext);
        document.removeEventListener('pointerlockchange', this.onLock);
        this.unlock();
    }
}
