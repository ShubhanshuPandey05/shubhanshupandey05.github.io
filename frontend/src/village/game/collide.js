/*
 * Solid things on the ground, as circles (trunks, posts, rocks) and turned boxes
 * (houses, walls, the vending machine), filed in a grid so a step only looks at
 * what is near it. Collision is resolved in the ground plane, with a height range,
 * so you can fly over a roof or swim under a bridge.
 */
const CELL = 16;

export class Colliders {
    constructor() {
        this.cells = new Map();
        this.all = [];
    }

    key(cx, cz) {
        return cx * 73856093 + cz * 19349663;
    }

    insert(c) {
        this.all.push(c);
        const r = c.kind === 'circle' ? c.r : Math.hypot(c.hw, c.hd);
        const x0 = Math.floor((c.x - r) / CELL);
        const x1 = Math.floor((c.x + r) / CELL);
        const z0 = Math.floor((c.z - r) / CELL);
        const z1 = Math.floor((c.z + r) / CELL);
        for (let cx = x0; cx <= x1; cx++) {
            for (let cz = z0; cz <= z1; cz++) {
                const k = this.key(cx, cz);
                let list = this.cells.get(k);
                if (!list) this.cells.set(k, (list = []));
                list.push(c);
            }
        }
        return c;
    }

    circle(x, z, r, y0 = -50, y1 = 50, tag = null) {
        return this.insert({ kind: 'circle', x, z, r, y0, y1, tag });
    }

    // A box `hw` wide and `hd` deep (half sizes), turned by `rot` around its centre the way
    // three.js turns a mesh by rotation.y = rot: its local +z (depth) faces (sin rot, cos rot).
    box(x, z, hw, hd, rot = 0, y0 = -50, y1 = 50, tag = null) {
        return this.insert({ kind: 'box', x, z, hw, hd, rot, cos: Math.cos(rot), sin: Math.sin(rot), y0, y1, tag });
    }

    near(x, z, out = []) {
        out.length = 0;
        const cx = Math.floor(x / CELL);
        const cz = Math.floor(z / CELL);
        const seen = this._seen || (this._seen = new Set());
        seen.clear();
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const list = this.cells.get(this.key(cx + i, cz + j));
                if (!list) continue;
                for (const c of list) {
                    if (seen.has(c)) continue;
                    seen.add(c);
                    out.push(c);
                }
            }
        }
        return out;
    }

    /*
     * Pushes a circle of radius `r` at (x, z), spanning heights y0..y1, out of everything
     * it overlaps. Returns the push and the normal of the last hit, or null.
     */
    resolve(pos, r, y0, y1) {
        const list = this.near(pos.x, pos.z, this._buf || (this._buf = []));
        let hit = null;
        for (let pass = 0; pass < 2; pass++) {
            for (const c of list) {
                if (y1 < c.y0 || y0 > c.y1) continue;
                if (c.kind === 'circle') {
                    const dx = pos.x - c.x;
                    const dz = pos.z - c.z;
                    const min = r + c.r;
                    const d2 = dx * dx + dz * dz;
                    if (d2 < min * min) {
                        const d = Math.sqrt(d2) || 0.0001;
                        const nx = dx / d;
                        const nz = dz / d;
                        pos.x = c.x + nx * min;
                        pos.z = c.z + nz * min;
                        hit = { nx, nz, c };
                    }
                } else {
                    // Into the box's own frame.
                    const dx = pos.x - c.x;
                    const dz = pos.z - c.z;
                    const lx = dx * c.cos - dz * c.sin;
                    const lz = dx * c.sin + dz * c.cos;
                    const qx = Math.max(-c.hw, Math.min(c.hw, lx));
                    const qz = Math.max(-c.hd, Math.min(c.hd, lz));
                    let ox = lx - qx;
                    let oz = lz - qz;
                    let d2 = ox * ox + oz * oz;
                    if (d2 >= r * r) continue;
                    let nlx;
                    let nlz;
                    let push;
                    if (d2 > 1e-8) {
                        const d = Math.sqrt(d2);
                        nlx = ox / d;
                        nlz = oz / d;
                        push = r - d;
                    } else {
                        // The centre is inside: leave by the nearest face.
                        const px = c.hw - Math.abs(lx);
                        const pz = c.hd - Math.abs(lz);
                        if (px < pz) {
                            nlx = Math.sign(lx) || 1;
                            nlz = 0;
                            push = px + r;
                        } else {
                            nlx = 0;
                            nlz = Math.sign(lz) || 1;
                            push = pz + r;
                        }
                    }
                    const nx = nlx * c.cos + nlz * c.sin;
                    const nz = -nlx * c.sin + nlz * c.cos;
                    pos.x += nx * push;
                    pos.z += nz * push;
                    hit = { nx, nz, c };
                }
            }
        }
        return hit;
    }

    // True if the point is inside a wall (boxes only: trunks and posts don't block the camera).
    insideWall(x, z, y) {
        for (const c of this.near(x, z, this._buf2 || (this._buf2 = []))) {
            if (c.kind !== 'box' || y < c.y0 || y > c.y1) continue;
            const dx = x - c.x;
            const dz = z - c.z;
            const lx = dx * c.cos - dz * c.sin;
            const lz = dx * c.sin + dz * c.cos;
            if (Math.abs(lx) < c.hw + 0.3 && Math.abs(lz) < c.hd + 0.3) return true;
        }
        return false;
    }

    // True if the point is inside anything solid at this height (used to keep teleports clear).
    blocked(x, z, r = 0.5, y = 0) {
        const p = { x, z };
        return !!this.resolve(p, r, y, y + 1.8);
    }
}
