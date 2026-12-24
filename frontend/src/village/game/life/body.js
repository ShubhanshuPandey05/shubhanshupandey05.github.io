import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BONES, BONE_INDEX as B } from '../retarget';
import { Clip, MASKS, loadMotions } from '../motion';
import { kitMaterial } from './kit';
import { axeKit, canKit, dishKit, hammerKit, makeRod } from './models';

/*
 * The player's body at work: the clips for fishing, chopping, sitting, eating and dancing
 * (public/village/anim/activities.glb, from the same CC0 packs as the walking; see the
 * README there), and the tools in hand.
 *
 * An activity asks for a clip with play(); it is laid over the walking and standing
 * clips on the player's Animator, on all the body or only some bones. While the player
 * is busy, the feet stop finding the ground on their own (a kneel or a seat puts them
 * where they need to be), the arms don't fold from boredom and the head doesn't wander.
 * This hooks the character's animate() so the game's own loop needs no changes.
 */

let extra = null;

// Loads the activity clips once and adds them to the shared motion library.
export const loadActivityClips = () => {
    extra ||= Promise.all([loadMotions(), new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}village/anim/activities.glb`)])
        .then(([lib, gltf]) => {
            if (!lib) return null;
            for (const a of gltf.animations) {
                const rot = BONES.map(() => null);
                let hips = null;
                for (const t of a.tracks) {
                    const [bone, prop] = t.name.split('.');
                    if (prop === 'quaternion' && B[bone] != null) rot[B[bone]] = t.values;
                    else if (prop === 'position' && bone === 'hips') hips = t.values;
                }
                if (hips && !lib.clips[a.name]) lib.clips[a.name] = new Clip(a.name, a.userData || {}, rot, hips);
            }
            return lib;
        })
        .catch((e) => {
            console.warn('village: no activity clips; the player will do things standing still', e);
            return null;
        });
    return extra;
};

const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _m = new THREE.Matrix4();
const FLIP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);

// How each tool sits in the right fist, worked out in the T-pose (arm out along -X, palm
// down, thumb forward): where it is from the wrist (metres) and how it is turned. The axe
// and the hammer instead follow the arm (swing), so a chop or a blow always looks like one
// whatever the clip does with the wrist: `shift` is how far up the handle the hand is.
export const GRIP = {
    rod: { at: [-0.075, -0.025, 0], rot: [Math.PI / 2, 0, 0] },
    can: { at: [-0.08, -0.06, 0], rot: [0, -Math.PI / 2, 0] },
    axe: { at: [-0.075, -0.02, 0.02], rot: [Math.PI / 2, 0, 0], swing: 'rightUpperArm', shift: -0.06 },
    hammer: { at: [-0.075, -0.02, 0.02], rot: [Math.PI / 2, 0, 0], swing: 'rightLowerArm', shift: -0.04 },
    food: { at: [-0.1, -0.05, 0.02], rot: [0, 0, 0] },
};

const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _from = new THREE.Vector3();

const angleTo = (from, to, k, dt) => {
    let d = to - from;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return from + d * (1 - Math.exp(-k * dt));
};

export class Body {
    constructor(life) {
        this.life = life;
        this.game = life.game;
        this.avatar = null;
        this.busy = false; // an activity has the body
        this.ik = false; // let the feet find the ground anyway
        this.grip = null;
        this.channels = { life: null, life2: null };
        this.tools = new Map();
        this.held = null;
        this.rodTier = 0;
        this.mat = kitMaterial();
        this.handPos = new THREE.Vector3();
        this.handQuat = new THREE.Quaternion();
        this.handOk = false;
        this.pin = null; // { x, y, z, yaw }: where the body is held while sitting or working
        this.face = null; // a heading to turn the body to
        loadActivityClips();
    }

    get rigged() {
        return !!this.avatar?.anim;
    }

    // Keeps up with the game's character: the player can switch between the man and the woman.
    sync() {
        const ch = this.game.character;
        if (ch === this.avatar) return;
        if (this.avatar && this.avatar._lifeOrig) {
            this.avatar.animate = this.avatar._lifeOrig;
            delete this.avatar._lifeOrig;
        }
        this.avatar = ch;
        this.channels.life = this.channels.life2 = null;
        if (!ch) return;
        const orig = ch.animate;
        ch._lifeOrig = orig;
        ch.animate = (dt, s) => this.animate(orig, ch, dt, s);
    }

    // The character's own animate(), with the activity's wishes laid in, then the tools placed.
    animate(orig, ch, dt, s) {
        const p = this.game.player;
        if (this.pin) {
            p.pos.set(this.pin.x, this.pin.y, this.pin.z);
            p.vel.set(0, 0, 0);
            p.yaw = this.pin.yaw;
            p.speed = 0;
        } else if (this.face != null) p.yaw = angleTo(p.yaw, this.face, 12, dt);
        if (this.pin || this.face != null) {
            ch.root.position.copy(p.pos);
            ch.root.rotation.set(0, p.yaw, 0);
            s.speed = 0;
            s.turn = 0;
        }
        if (this.busy && ch.anim) {
            if (ch.state) ch.state.still = 0;
            const G = ch.glanceState;
            if (G) {
                G.toYaw = 0;
                G.toPitch = 0;
                if (G.wait < 0.6) G.wait = 0.6;
            }
            if (!this.ik) s.ground = null;
        }
        if (this.grip) s.grip = this.grip;
        const out = orig.call(ch, dt, s);
        this.findHand(ch);
        this.placeTools(dt);
        return out;
    }

    /*
     * Plays clip `name` on the player: layer 'life' (the whole body, unless a mask is
     * given) or 'life2' (a second layer over it). opts: mask (a MASKS name), rate, fade,
     * at (start time), hold (keep the last frame of a clip that doesn't loop).
     * Returns the clip's length in seconds, or 0 if there is no such clip.
     */
    play(name, opts = {}) {
        const key = opts.layer || 'life';
        const A = this.avatar?.anim;
        const clip = A?.lib.clips[name];
        this.channels[key] = name;
        if (!A || !clip) return 0;
        A.want(key, name, opts.weight ?? 1, { layer: 'over', mask: opts.mask ? MASKS[opts.mask] : null, rate: opts.rate || 1, fade: opts.fade ?? 0.25, restart: true, at: opts.at || 0, once: !!opts.once, mirror: !!opts.mirror });
        return clip.duration / (opts.rate || 1);
    }

    has(name) {
        return !!this.avatar?.anim?.lib.clips[name];
    }

    // Where clip `name` puts the hips at time t, from where they stand (metres, the body's frame: +z forward).
    clipHips(name, t = 0) {
        const clip = this.avatar?.anim?.lib.clips[name];
        const H = this.avatar?.hipsRest;
        if (!clip || !H) return null;
        const n = clip.frames - 1;
        const i = Math.max(0, Math.min(n, Math.round((t / clip.duration) * n)));
        return { x: clip.hips[i * 3] * H, y: clip.hips[i * 3 + 1] * H, z: clip.hips[i * 3 + 2] * H };
    }

    duration(name) {
        return this.avatar?.anim?.lib.clips[name]?.duration || 0;
    }

    stop(key = 'life', fade = 0.3) {
        this.channels[key] = null;
        this.avatar?.anim?.stop(key, fade);
    }

    // Everything back to normal: no clips of ours, no tools, the feet on their own again.
    release(fade = 0.35) {
        this.stop('life', fade);
        this.stop('life2', fade);
        this.busy = false;
        this.ik = false;
        this.grip = null;
        this.pin = null;
        this.face = null;
        this.hold(null);
    }

    // ------------------------------------------------------------------ tools in hand

    tool(name) {
        if (this.tools.has(name)) return this.tools.get(name);
        let obj = null;
        if (name === 'rod') {
            obj = makeRod(this.rodTier || 1, this.mat);
        } else if (name === 'can' || name === 'can2') obj = canKit(name === 'can2').mesh(this.mat);
        else if (name === 'axe') obj = axeKit().mesh(this.mat);
        else if (name === 'hammer') obj = hammerKit().mesh(this.mat);
        else if (name.startsWith('food:')) {
            obj = dishKit(name.slice(5)).mesh(this.mat);
            obj.scale.setScalar(0.7);
        }
        if (!obj) return null;
        obj.visible = false;
        obj.frustumCulled = false;
        obj.traverse((o) => (o.frustumCulled = false));
        this.game.scene.add(obj);
        this.tools.set(name, obj);
        return obj;
    }

    // Shows one tool in the right hand (or nothing).
    hold(name) {
        if (this.held === name) return this.held ? this.tools.get(name) : null;
        if (this.held) {
            const t = this.tools.get(this.held);
            if (t) t.visible = false;
        }
        this.held = name;
        if (!name) return null;
        const t = this.tool(name);
        if (t) t.visible = !this.avatar?.firstPerson;
        this.aim = null;
        return t;
    }

    // A new rod when the player buys a better one.
    setRod(tier) {
        if (tier === this.rodTier) return;
        this.rodTier = tier;
        const old = this.tools.get('rod');
        if (old) {
            this.game.scene.remove(old);
            this.tools.delete('rod');
            const was = this.held === 'rod';
            if (was) {
                this.held = null;
                this.hold('rod');
            }
        }
    }

    // Where the right hand is this frame, in the world, and how it is turned (as in the T-pose).
    findHand(ch) {
        this.handOk = false;
        if (!ch) return;
        const vrm = ch.vrm;
        if (vrm) {
            const node = vrm.humanoid.getNormalizedBoneNode('rightHand');
            if (!node) return;
            node.updateWorldMatrix(true, false);
            node.matrixWorld.decompose(this.handPos, this.handQuat, _s);
            // A VRM 0.x model is turned round inside its scene; undo that, so turns read as in the T-pose.
            if (vrm.meta?.metaVersion === '0') this.handQuat.multiply(FLIP);
            this.handOk = true;
            this.vrm = vrm;
            return;
        }
        // The simple built-in model: a hand at the right side, held a little forward.
        this.vrm = null;
        ch.root.updateWorldMatrix(true, false);
        this.handPos.set(-0.3, 0.95, 0.2).applyMatrix4(ch.root.matrixWorld);
        ch.root.getWorldQuaternion(this.handQuat).multiply(_q.setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)));
        this.handOk = true;
    }

    // Puts the tool in hand where the hand is; a rod can instead be aimed (see aimRod).
    placeTools() {
        if (!this.held) return;
        const t = this.tools.get(this.held);
        if (!t) return;
        t.visible = this.handOk && !this.avatar?.firstPerson;
        if (!this.handOk) return;
        const kind = this.held.startsWith('food:') ? 'food' : this.held.startsWith('can') ? 'can' : this.held;
        const g = GRIP[kind] || GRIP.food;
        const from = g.swing && this.vrm ? this.vrm.humanoid.getNormalizedBoneNode(g.swing) : null;
        if (from) {
            // Along the arm, the blade or the hammer's face leading the swing.
            from.getWorldPosition(_from);
            _y.copy(this.handPos).sub(_from).normalize();
            const yaw = this.game.player.yaw;
            _x.set(-Math.cos(yaw), 0, Math.sin(yaw)); // the body's right
            _z.crossVectors(_y, _x).normalize();
            _x.crossVectors(_y, _z).normalize();
            _m.makeBasis(_x, _y, _z);
            t.quaternion.setFromRotationMatrix(_m);
            t.position.copy(this.handPos).addScaledVector(_y, g.shift);
            return;
        }
        const local = (g._q ||= new THREE.Quaternion().setFromEuler(new THREE.Euler(g.rot[0], g.rot[1], g.rot[2], 'XYZ')));
        _q.copy(this.handQuat).multiply(local);
        _p.set(g.at[0], g.at[1], g.at[2]).applyQuaternion(this.handQuat).add(this.handPos);
        if (g.shift) _p.add(_s.set(0, g.shift, 0).applyQuaternion(_q));
        if (kind === 'rod' && this.aim) {
            // Between the rod as the hand holds it and the rod pointed where the activity wants.
            const w = this.aim.weight;
            if (w > 0) _q.slerp(this.aim.quat, w);
        }
        t.position.copy(_p);
        t.quaternion.copy(_q);
    }

    // Points the rod: towards `dir` (a world direction, flattened) and up by `pitch`, by `weight` (0..1).
    aimRod(dirX, dirZ, pitch, weight) {
        const a = (this.aim ||= { quat: new THREE.Quaternion(), weight: 0 });
        const yaw = Math.atan2(dirX, dirZ);
        // The rod runs along its own +Y: turn +Y to point forward along yaw, raised by pitch.
        _m.makeRotationFromEuler(new THREE.Euler(Math.PI / 2 - pitch, yaw, 0, 'YXZ'));
        a.quat.setFromRotationMatrix(_m);
        a.weight = weight;
    }

    // Bends the rod's middle and tip towards the line by `amount` (0..1).
    bendRod(amount) {
        const rod = this.tools.get('rod');
        if (!rod) return;
        const segs = rod.userData.segs;
        segs[1].rotation.x = amount * 0.35;
        segs[2].rotation.x = amount * 0.55;
    }

    rodTip(out) {
        const rod = this.tools.get('rod');
        if (!rod || !rod.visible) {
            // In first person the rod is hidden: the line starts in front of the eyes.
            const p = this.game.player;
            return out.set(p.pos.x + Math.sin(p.yaw) * 1.4, p.pos.y + 1.9, p.pos.z + Math.cos(p.yaw) * 1.4);
        }
        rod.updateMatrixWorld(true);
        return rod.userData.tip.getWorldPosition(out);
    }

    dispose() {
        for (const t of this.tools.values()) this.game.scene.remove(t);
        this.tools.clear();
        if (this.avatar && this.avatar._lifeOrig) this.avatar.animate = this.avatar._lifeOrig;
    }
}
