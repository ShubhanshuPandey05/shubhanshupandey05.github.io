import { Color, Group, InstancedMesh, Matrix4, Object3D, Quaternion, Vector3 } from 'three';
import { cut } from './cells';
import { Crate, LAC, stand } from './kit';
import { U, lacquer, lacquerDepth, toyMesh } from './material';

/*
 * One place on the planet: a stretch of road and everything that stands beside it.
 * Coordinates are in road units: x runs along the road (0 is the middle of the place), z
 * runs toward the viewer (0 is the middle of the road), and every toy stands upright on
 * the curve by itself.
 *
 * What never moves is packed into one geometry (see Crate). What moves hangs on a rig: a
 * group that pops, hops and stands exactly like the toy it belongs to.
 */
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const _colour = new Color();
const _p = new Vector3();
const _q = new Quaternion();
const _s = new Vector3();

const back = (t) => {
    const u = t - 1;
    return 1 + 2.7 * u * u * u + 1.7 * u * u;
};

// The same two gestures the lacquer shader knows, for the parts that JavaScript moves.
export const popOf = (up, seed, index) => {
    const away = Math.acos(Math.min(1, Math.max(-1, up.dot(U.uHome.value)))) / 3.1416;
    const pop = Math.min(clamp01((U.uPop.value * 2.2 - away * 1.5 - seed * 0.12) / 0.55), clamp01(U.uUp.value[index] * 1.7 - seed * 0.7));
    return pop >= 1 ? 1 : back(pop);
};
export const hopOf = (base, seed) => {
    const since = U.uHonk.value - base.distanceTo(U.uHonkAt.value) * 0.055;
    if (since <= 0 || since >= 0.75) return 0;
    const first = Math.min(1, since / 0.42);
    const second = clamp01((since - 0.42) / 0.33);
    return (first * (1 - first) * 4 * 0.42 + second * (1 - second) * 4 * 0.12) * (0.7 + seed * 0.6);
};

let serial = 0;
const nextSeed = () => {
    serial += 1;
    const v = Math.sin(serial * 91.7) * 43758.5453;
    return Math.min(0.98, v - Math.floor(v));
};

export class Place {
    constructor(R, a, id = '', index = 0) {
        this.R = R;
        this.a = a;
        this.id = id;
        this.index = index; // its slot in uUp
        this.group = new Group();
        this.crate = new Crate();
        this.signs = [];
        this.rigs = [];
        this.ticks = [];
        this.lamps = [];
        this.hots = [];
        this.solids = [];
        this.pieces = [];
        this.up = new Vector3(Math.sin(a), Math.cos(a), 0);
        this.reach = 6;
        this.wide = false; // it reaches to the ends of the axle: draw it in pieces
    }

    at(x, z, yaw = 0, up = 0) {
        return stand(this.R, this.a + x / this.R, z / this.R, yaw, up);
    }

    // A point given in the frame of one toy, as seen from the frame of another.
    relate(from, to, point) {
        const m = this.at(...to).invert().multiply(this.at(...from));
        return new Vector3(...point).applyMatrix4(m).toArray();
    }

    // A toy that stands at (x, z). `fn(crate)` builds it around its own origin.
    toy(x, z, fn, { yaw = 0, up = 0, seed = nextSeed() } = {}) {
        this.crate.toy(this.at(x, z, yaw, up), fn, this.index + seed);
        return this;
    }

    // A frame for moving parts that belongs to the toy at (x, z).
    rig(x, z, { yaw = 0, up = 0, seed = nextSeed() } = {}) {
        const m = this.at(x, z, yaw, up);
        const g = new Group();
        m.decompose(_p, _q, _s);
        g.quaternion.copy(_q);
        g.position.copy(_p);
        const base = _p.clone();
        this.rigs.push({ g, base, dir: base.clone().normalize(), seed });
        this.group.add(g);
        return g;
    }

    // A painted sign: a flat panel cut from the sign sheet, on the toy at (x, z).
    sign(x, z, panel, local, { yaw = 0, up = 0, seed = nextSeed() } = {}) {
        const m = this.at(x, z, yaw, up);
        const e = m.elements;
        this.signs.push({ ...panel, m: m.multiply(local), base: [e[12], e[13], e[14], this.index + seed] });
        return this;
    }

    // Something to click, in the frame of the toy at (x, z): a box `size` standing at y = 0.
    hot(x, z, size, id, { yaw = 0 } = {}) {
        this.hots.push({ m: this.at(x, z, yaw), size, id });
        return this;
    }

    // Something the auto bumps into while driving freely. The road itself always stays open.
    // `note` is what it sounds like: the letters of the name are a xylophone.
    solid(x, z, r, bump = null, note = null) {
        const m = this.at(x, z).elements;
        const room = Math.min(r, Math.abs(z) - 1.02);
        if (room > 0.05) this.solids.push({ at: new Vector3(m[12], m[13], m[14]).normalize(), r: room, bump, note });
        return this;
    }

    // A lamp's halo at night. `local` is a point in the frame of the toy at (x, z).
    lamp(x, z, local, { colour = '#ffb84d', size = 1.6, power = 1, yaw = 0 } = {}) {
        const at = new Vector3(...local).applyMatrix4(this.at(x, z, yaw));
        this.lamps.push({ at, colour, size, power, index: this.index });
        return this;
    }

    tick(fn) {
        this.ticks.push(fn);
        return this;
    }

    // `near` is 1 while the auto is parked here, falling to 0 as it drives away.
    update(t, dt, near) {
        this.rigs.forEach(({ g, base, dir, seed }) => {
            const size = popOf(dir, seed, this.index);
            g.visible = size > 0.001;
            g.scale.setScalar(Math.max(0.001, size));
            g.position.copy(base).addScaledVector(dir, hopOf(base, seed));
        });
        this.ticks.forEach((fn) => fn(t, dt, near));
    }

    finish() {
        const g = this.crate.build();
        if (!g.attributes.position.count) g.dispose();
        else if (this.wide) {
            this.pieces = cut(g).map((piece) => toyMesh(piece));
            this.group.add(...this.pieces);
        } else this.group.add(toyMesh(g));
        this.group.updateMatrixWorld(true);
        return this;
    }
}

// A single moving piece, built around its own origin.
export const part = (parent, fn, options) => {
    const c = new Crate();
    fn(c);
    const mesh = toyMesh(c.build(), options);
    parent.add(mesh);
    return mesh;
};

/*
 * Many copies of one piece, each with its own place. `set(i, x, y, z, { rx, ry, rz, s })`
 * poses a copy; call `done()` once per frame after posing.
 */
const pose = new Object3D();
export const many = (parent, count, fn, { cast = true, material } = {}) => {
    const c = new Crate();
    fn(c);
    const mesh = new InstancedMesh(c.build(), material || lacquer(), count);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    mesh.customDepthMaterial = lacquerDepth();
    mesh.frustumCulled = false;
    const hide = new Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < count; i++) mesh.setMatrixAt(i, hide);
    parent.add(mesh);
    return {
        mesh,
        set(i, x, y, z, { rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s } = {}) {
            pose.position.set(x, y, z);
            pose.rotation.set(rx, ry, rz);
            pose.scale.set(s, sy, sz);
            pose.updateMatrix();
            mesh.setMatrixAt(i, pose.matrix);
        },
        hide(i) {
            mesh.setMatrixAt(i, hide);
        },
        // Paint one copy; the piece itself should be white.
        tint(i, name) {
            mesh.setColorAt(i, _colour.set(LAC[name] || name));
            mesh.instanceColor.needsUpdate = true;
        },
        done() {
            mesh.instanceMatrix.needsUpdate = true;
        },
    };
};
