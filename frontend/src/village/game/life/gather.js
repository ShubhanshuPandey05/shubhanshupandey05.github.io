import * as THREE from 'three';
import { WATER, layout } from '../world';
import { FORAGE, itemName } from './items';
import { forageKit } from './models';
import { kitMaterial } from './kit';
import { Doing } from './tasks';

/*
 * Gathering: chopping wood from the broadleaf trees and cedars (not the cherries), breaking
 * stone off the boulders, and foraging: shiitake at the foot of broadleaf trees, matsutake
 * under the cedars, berries on the bushes and butterbur shoots by the water. A tree or a
 * boulder needs a rest after it has given something; picked things grow back elsewhere.
 */

const CELL = 12;
const TREE_REST = 120;
const ROCK_REST = 150;
const FORAGE_COUNTS = { shiitake: 12, matsutake: 5, berries: 12, fuki: 9 };

const rand = (a, b) => a + Math.random() * (b - a);

// A grid of things by where they are, for finding the ones near the player quickly.
class Grid {
    constructor() {
        this.cells = new Map();
    }

    key(x, z) {
        return `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
    }

    add(o) {
        const k = this.key(o.x, o.z);
        let l = this.cells.get(k);
        if (!l) this.cells.set(k, (l = []));
        l.push(o);
    }

    near(x, z, out = []) {
        out.length = 0;
        const cx = Math.floor(x / CELL);
        const cz = Math.floor(z / CELL);
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const l = this.cells.get(`${cx + i},${cz + j}`);
                if (l) for (const o of l) out.push(o);
            }
        }
        return out;
    }
}

export class Gather {
    constructor(life) {
        this.life = life;
        this.game = life.game;
        this.trees = new Grid();
        this.rocks = new Grid();
        this.rest = new Map(); // tree or rock -> time it can give again
        this.buf = [];
        this.time = 0;
        const placed = this.game.placed || { trees: [], rocks: [], bushes: [] };
        placed.trees.forEach((t, i) => {
            if (t.kind !== 'cherry') this.trees.add({ i, x: t.x, z: t.z, y: t.y, s: t.s || 1, kind: t.kind, height: t.height || 6 });
        });
        placed.rocks.forEach((r, i) => {
            if ((r.s || 1) > 0.6) this.rocks.add({ i, x: r.x, z: r.z, y: r.y, s: r.s || 1 });
        });
        this.setupForage(placed);
    }

    // ------------------------------------------------------------------ foraging

    setupForage(placed) {
        const world = this.game.world;
        const near = (x, z, r) => Math.hypot(x, z) < r;
        const ok = (x, z) => world.heightAt(x, z) > WATER + 0.25 && !this.game.colliders.blocked(x, z, 0.25, world.heightAt(x, z));
        const spots = { shiitake: [], matsutake: [], berries: [], fuki: [] };
        for (const t of placed.trees) {
            if (t.kind === 'cherry') continue;
            const kind = t.kind === 'cedar' ? 'matsutake' : 'shiitake';
            if (!near(t.x, t.z, kind === 'matsutake' ? 360 : 260)) continue;
            const a = Math.random() * Math.PI * 2;
            const r = 0.7 + (t.s || 1) * 0.35;
            const x = t.x + Math.cos(a) * r;
            const z = t.z + Math.sin(a) * r;
            if (ok(x, z)) spots[kind].push({ x, z });
        }
        for (const b of placed.bushes || []) {
            if (!near(b.x, b.z, 260)) continue;
            const a = Math.random() * Math.PI * 2;
            const x = b.x + Math.cos(a) * (0.6 + (b.s || 1) * 0.4);
            const z = b.z + Math.sin(a) * (0.6 + (b.s || 1) * 0.4);
            if (ok(x, z)) spots.berries.push({ x, z });
        }
        // Butterbur by the river and round the ponds.
        for (let z = -230; z <= 230; z += 9) {
            for (const side of [-1, 1]) {
                const c = layout.river;
                // The river's line: the nearest of its points.
                let bx = 0;
                let bd = 1e9;
                for (const [x0, z0] of c) {
                    const d = Math.abs(z0 - z);
                    if (d < bd) {
                        bd = d;
                        bx = x0;
                    }
                }
                const x = bx + side * (layout.riverHalf + rand(2, 5));
                if (ok(x, z) && world.heightAt(x, z) < WATER + 2.5) spots.fuki.push({ x, z });
            }
        }
        for (const p of layout.ponds) {
            for (let k = 0; k < 10; k++) {
                const a = (k / 10) * Math.PI * 2 + rand(0, 0.3);
                const x = p.x + Math.cos(a) * (p.r + rand(1.5, 3.5));
                const z = p.z + Math.sin(a) * (p.r + rand(1.5, 3.5));
                if (ok(x, z)) spots.fuki.push({ x, z });
            }
        }
        this.spots = spots;
        this.forage = [];
        this.meshes = {};
        const mat = kitMaterial();
        for (const f of FORAGE) {
            const n = FORAGE_COUNTS[f.id] || 6;
            const mesh = new THREE.InstancedMesh(forageKit(f.id).geometry(), mat, n);
            mesh.count = n;
            mesh.frustumCulled = false;
            this.game.scene.add(mesh);
            this.meshes[f.id] = mesh;
            for (let k = 0; k < n; k++) {
                const it = { id: f.id, k, x: 0, z: 0, y: 0, back: 0, shown: false };
                this.forage.push(it);
                this.respawn(it, 0);
            }
        }
        this.sparkT = 0;
    }

    // Puts a picked thing somewhere new (after `wait` seconds).
    respawn(it, wait) {
        const list = this.spots[it.id];
        it.shown = false;
        it.back = this.time + wait;
        this.draw(it);
        if (!list.length) return;
        for (let tries = 0; tries < 8; tries++) {
            const s = list[Math.floor(Math.random() * list.length)];
            if (this.forage.some((o) => o !== it && o.shown && Math.hypot(o.x - s.x, o.z - s.z) < 4)) continue;
            it.x = s.x;
            it.z = s.z;
            it.y = this.game.world.heightAt(s.x, s.z);
            it.rot = Math.random() * Math.PI * 2;
            return;
        }
    }

    draw(it) {
        const m = this.meshes[it.id];
        if (!m) return;
        const o = (this._o ||= new THREE.Object3D());
        if (it.shown) {
            o.position.set(it.x, it.y, it.z);
            o.rotation.set(0, it.rot || 0, 0);
            o.scale.setScalar(1.25);
        } else {
            o.position.set(0, -500, 0);
            o.scale.setScalar(0.001);
        }
        o.updateMatrix();
        m.setMatrixAt(it.k, o.matrix);
        m.instanceMatrix.needsUpdate = true;
    }

    update(dt) {
        this.time += dt;
        const p = this.game.player.pos;
        for (const it of this.forage) {
            if (!it.shown && this.time >= it.back && it.x !== 0) {
                it.shown = true;
                this.draw(it);
            }
        }
        // Wild things close by push the grass aside a little, so they can be seen in a meadow.
        const trail = this.game.trail;
        if (trail) {
            for (const it of this.forage) {
                if (it.shown && Math.abs(it.x - p.x) < 14 && Math.abs(it.z - p.z) < 14) trail.stamp(it.x, it.z, it.id === 'fuki' ? 0.75 : 0.6, 0.95, 0, 0);
            }
        }
        // A glint now and then on the wild things close by, so they can be found.
        this.sparkT -= dt;
        if (this.sparkT <= 0) {
            this.sparkT = 1.2;
            for (const it of this.forage) {
                if (!it.shown) continue;
                const d = Math.hypot(it.x - p.x, it.z - p.z);
                if (d < 16 && d > 1.5) for (let k = 0; k < 2; k++) this.game.fx.emit(it.x + (Math.random() - 0.5) * 0.3, it.y + 0.35, it.z + (Math.random() - 0.5) * 0.3, 0, 0.5, 0, 0.8, 0.07, 1, 0.95, 0.7);
            }
        }
    }

    // ------------------------------------------------------------------ what's in reach

    target(px, pz, yaw) {
        const life = this.life;
        const fx = Math.sin(yaw);
        const fz = Math.cos(yaw);
        // Something to pick, right at your feet.
        let pick = null;
        let pd = 1.5;
        for (const it of this.forage) {
            if (!it.shown) continue;
            const d = Math.hypot(it.x - px, it.z - pz);
            if (d < pd) {
                pd = d;
                pick = it;
            }
        }
        if (pick) return { kind: 'life', d: pd, pri: 2, label: itemName(pick.id), verb: 'Pick', run: () => this.pick(pick) };

        // A tree or a boulder in front of you.
        let best = null;
        let bd = 1e9;
        for (const t of this.trees.near(px, pz, this.buf)) {
            const r = 0.25 + t.s * 0.18;
            const d = Math.hypot(t.x - px, t.z - pz) - r;
            if (d > 1.6 || d >= bd) continue;
            if ((fx * (t.x - px) + fz * (t.z - pz)) / (d + r) < 0.2) continue;
            bd = d;
            best = { tree: t, r };
        }
        for (const s of this.rocks.near(px, pz, this.buf)) {
            const r = 0.45 + s.s * 0.55;
            const d = Math.hypot(s.x - px, s.z - pz) - r;
            if (d > 1.3 || d >= bd) continue;
            if ((fx * (s.x - px) + fz * (s.z - pz)) / (d + r) < 0.1) continue;
            bd = d;
            best = { rock: s, r };
        }
        if (!best) return null;
        const resting = (this.rest.get(best.tree || best.rock) || 0) > this.time;
        if (best.tree) {
            const name = best.tree.kind === 'cedar' ? 'Cedar' : 'Broadleaf tree';
            return { kind: 'life', d: bd, pri: 1, label: resting ? `${name} · chopped recently` : name, verb: 'Chop wood', run: () => (resting ? life.nope('Let this tree rest a little. Try another.') : this.chop(best.tree, best.r)) };
        }
        return { kind: 'life', d: bd, pri: 1, label: resting ? 'Boulder · chipped recently' : 'Boulder', verb: 'Break off stone', run: () => (resting ? life.nope('Nothing loose left on this one for now. Try another boulder.') : this.mine(best.rock, best.r)) };
    }

    // Stands the player at arm's length from a trunk or a rock, facing it.
    standAt(x, z, dist) {
        const p = this.game.player.pos;
        const dx = p.x - x;
        const dz = p.z - z;
        const l = Math.hypot(dx, dz) || 1;
        const sx = x + (dx / l) * dist;
        const sz = z + (dz / l) * dist;
        const gy = this.game.world.heightAt(sx, sz);
        const blocked = this.game.colliders.blocked(sx, sz, 0.3, gy);
        const at = blocked ? { x: p.x, z: p.z, y: p.y } : { x: sx, z: sz, y: gy };
        return { ...at, yaw: Math.atan2(x - at.x, z - at.z) };
    }

    chop(tree, r) {
        const life = this.life;
        const pin = this.standAt(tree.x, tree.z, r + 0.75);
        const swing = life.body.duration('chop') || 0.97;
        const hit = swing * 0.46;
        life.run(
            new Doing(life, {
                name: 'chop',
                clip: 'chop',
                tool: 'axe',
                time: swing * 3 - 0.05,
                pin,
                hits: [hit, hit + swing, hit + swing * 2],
                onHit: (i) => {
                    life.sfx.chop(i === 2 ? 1.2 : 1);
                    const fx = this.game.fx;
                    for (let k = 0; k < 6; k++) fx.emit(tree.x - Math.sin(pin.yaw) * r, tree.y + 0.9, tree.z - Math.cos(pin.yaw) * r, (Math.random() - 0.5) * 2, 1 + Math.random() * 1.5, (Math.random() - 0.5) * 2, 0.6, 0.06, 0.85, 0.66, 0.42);
                    for (let k = 0; k < 4; k++) fx.emit(tree.x + (Math.random() - 0.5) * 3, tree.y + tree.height * 0.7, tree.z + (Math.random() - 0.5) * 3, 0, -0.6, 0, 1.6, 0.12, 0.42, 0.66, 0.3);
                },
                onDone: () => {
                    const n = Math.random() < 0.25 ? 2 : 1;
                    life.give('wood', n);
                    this.rest.set(tree, this.time + TREE_REST);
                    life.stat('wood', n);
                    life.quests?.progress('lifewood', life.state.stats.wood || 0);
                    life.changed();
                },
            })
        );
        return true;
    }

    mine(rock, r) {
        const life = this.life;
        const pin = this.standAt(rock.x, rock.z, r + 0.55);
        life.run(
            new Doing(life, {
                name: 'stone',
                clip: 'kneel',
                tool: 'hammer',
                time: 2.6,
                pin,
                hits: [0.55, 1.15, 1.75, 2.35],
                onHit: () => {
                    life.sfx.clink();
                    const fx = this.game.fx;
                    const x = rock.x - Math.sin(pin.yaw) * r * 0.9;
                    const z = rock.z - Math.cos(pin.yaw) * r * 0.9;
                    for (let k = 0; k < 5; k++) fx.emit(x, rock.y + 0.3, z, (Math.random() - 0.5) * 1.5, 1 + Math.random(), (Math.random() - 0.5) * 1.5, 0.5, 0.05, 0.75, 0.75, 0.7);
                },
                onDone: () => {
                    const n = Math.random() < 0.3 ? 2 : 1;
                    life.give('stone', n);
                    this.rest.set(rock, this.time + ROCK_REST);
                    life.stat('stone', n);
                    life.quests?.progress('lifestone', life.state.stats.stone || 0);
                    life.changed();
                },
            })
        );
        return true;
    }

    pick(it) {
        const life = this.life;
        const p = this.game.player.pos;
        life.run(
            new Doing(life, {
                name: 'pick',
                clip: 'harvest',
                time: 1.5,
                face: Math.atan2(it.x - p.x, it.z - p.z),
                hits: [0.85],
                onHit: () => {
                    life.sfx.pluck();
                    this.game.fx.sparkle(it.x, it.y + 0.3, it.z);
                    life.give(it.id, 1);
                    life.stat('forage');
                    life.quests?.progress('lifeforage', life.state.stats.forage || 0);
                    this.respawn(it, rand(200, 360));
                    life.changed();
                },
            })
        );
        return true;
    }
}
