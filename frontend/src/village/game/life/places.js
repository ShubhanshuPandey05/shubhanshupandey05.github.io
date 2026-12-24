import * as THREE from 'three';
import { GARDEN } from './items';
import { boardKit, kamadoKit, logSeatKit, stallKit } from './models';
import { kitMaterial, signBoard } from './kit';
import { gardenBounds } from './garden';
import { Sit } from './tasks';

/*
 * The places of village life: an unattended farm stand on the square (a mujin hanbaijo:
 * leave the coins in the box) that buys anything and sells seeds, wood, stone, rice and
 * better tools; the villagers' request board beside it; a kamado stove and a log to sit
 * on by the garden; and the plaza's own bench.
 */

const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

export class Places {
    constructor(life) {
        this.life = life;
        this.game = life.game;
        this.group = new THREE.Group();
        this.group.name = 'life places';
        this.spots = [];
        this.build();
        this.game.scene.add(this.group);
    }

    // The first of `tries` with room for something `r` across, or the last one.
    free(tries, r) {
        const { colliders, world } = this.game;
        for (const [x, z] of tries) {
            const y = world.heightAt(x, z);
            let clear = !colliders.blocked(x, z, r, y);
            for (let k = 0; k < 6 && clear; k++) {
                const a = (k / 6) * Math.PI * 2;
                if (colliders.blocked(x + Math.cos(a) * r, z + Math.sin(a) * r, 0.3, y)) clear = false;
            }
            if (clear) return [x, z];
        }
        return tries[tries.length - 1];
    }

    put(kit, x, z, rot) {
        const m = kit.mesh(kitMaterial());
        m.position.set(x, this.game.world.heightAt(x, z), z);
        m.rotation.y = rot;
        this.group.add(m);
        return m;
    }

    build() {
        const { game } = this;
        const C = game.colliders;
        const world = game.world;

        // The farm stand, on the north side of the square, facing in.
        const [sx, sz] = this.free([[4, -19.5], [-1, -20.5], [9, -18], [-5, -20], [13, -14.5], [0, -17]], 2.6);
        const srot = faceTo(sx, sz, 0, 0);
        const stall = this.put(stallKit(), sx, sz, srot);
        const sy = stall.position.y;
        const cs = Math.cos(srot);
        const ss = Math.sin(srot);
        C.box(sx, sz, 2.1, 0.55, srot, sy - 1, sy + 2.6, 'stall');
        const label = signBoard('Market', 'Mujin stall · sell & buy', 1.6, 0.6);
        label.position.set(0, 2.72, 0.75);
        label.rotation.x = -0.12;
        stall.add(label);
        this.stall = { x: sx + ss * 1.3, z: sz + cs * 1.3, y: sy };

        // The request board beside it, at an angle.
        const bx = sx + cs * 3.4;
        const bz = sz - ss * 3.4;
        const [rx, rz] = this.free([[bx, bz], [sx - cs * 3.4, sz + ss * 3.4]], 1.0);
        const rrot = faceTo(rx, rz, 0, 0);
        const board = this.put(boardKit(), rx, rz, rrot);
        C.box(rx, rz, 1.05, 0.25, rrot, board.position.y - 1, board.position.y + 2.5, 'requests');
        const bl = signBoard('Requests', 'help a neighbour', 1.4, 0.4);
        bl.position.set(0, 2.15, 0.08);
        board.add(bl);
        this.board = { x: rx + Math.sin(rrot) * 1.2, z: rz + Math.cos(rrot) * 1.2, y: board.position.y };

        // The kamado and a log to sit on, just south of the garden.
        const g = gardenBounds(1.3);
        const kx = GARDEN.x + 1.8;
        const kz = g.z1 + 1.6;
        const krot = Math.PI; // facing the garden
        const kam = this.put(kamadoKit(), kx, kz, krot);
        C.box(kx, kz, 0.85, 0.45, krot, kam.position.y - 1, kam.position.y + 1.5, 'kamado');
        this.kamado = { x: kx, z: kz - 1.15, y: kam.position.y };
        this.stove = { x: kx, z: kz, y: kam.position.y };
        const lx = GARDEN.x - 2.6;
        const lz = g.z1 + 1.5;
        const log = this.put(logSeatKit(), lx, lz, 0);
        C.box(lx, lz, 0.65, 0.18, 0, log.position.y - 1, log.position.y + 0.35, 'log');
        this.seats = [
            { x: lx, z: lz, y: log.position.y + 0.4, yaw: Math.PI, label: 'Log seat', reach: 1.5 },
            { x: lx, z: lz, y: log.position.y + 0.4, yaw: 0, label: 'Log seat', reach: 1.5 },
        ];
        // The plaza's bench (built with the village), facing the middle of the square.
        const pby = world.heightAt(-2, 19);
        this.seats.push({ x: -2, z: 19, y: pby + 0.55, yaw: faceTo(-2, 19, 0, 0), label: 'Bench', reach: 1.7, oneSide: true });

        // On the map.
        game.places.push({ id: 'market', kind: 'market', label: 'Market stall', x: this.stall.x, z: this.stall.z, y: sy, r: 3, quiet: true, hx: sx, hz: sz });
        game.places.push({ id: 'garden', kind: 'garden', label: 'Your garden', x: GARDEN.x, z: g.z1 + 0.8, y: world.heightAt(GARDEN.x, g.z1 + 0.8), r: 4, quiet: true, hx: GARDEN.x, hz: GARDEN.z });
    }

    target(px, pz, yaw) {
        const life = this.life;
        const fx = Math.sin(yaw);
        const fz = Math.cos(yaw);
        const ahead = (x, z) => (fx * (x - px) + fz * (z - pz)) / (Math.hypot(x - px, z - pz) || 1);
        const opts = [];
        const d1 = Math.hypot(this.stall.x - px, this.stall.z - pz);
        if (d1 < 2.4) opts.push({ d: d1 - 1, label: 'Market stall · sell and buy', verb: 'Trade', run: () => life.openPanel({ kind: 'market', tab: 'sell' }) });
        const d2 = Math.hypot(this.board.x - px, this.board.z - pz);
        if (d2 < 2.2) opts.push({ d: d2 - 1, label: 'Request board', verb: 'Read the requests', run: () => life.openPanel({ kind: 'board' }) });
        const d3 = Math.hypot(this.kamado.x - px, this.kamado.z - pz);
        if (d3 < 1.9 && ahead(this.kamado.x, this.kamado.z + 1.15) > -0.2) opts.push({ d: d3 - 0.5, label: 'Kamado stove', verb: 'Cook', run: () => life.openPanel({ kind: 'cook', station: 'kamado' }) });
        for (const s of this.seats) {
            const d = Math.hypot(s.x - px, s.z - pz);
            if (d > s.reach) continue;
            // Which side of the seat the player is on.
            const side = Math.sin(s.yaw) * (px - s.x) + Math.cos(s.yaw) * (pz - s.z);
            if (s.oneSide ? side < -0.2 : side < 0) continue;
            opts.push({ d: d - 0.6, label: s.label, verb: 'Sit down', run: () => life.run(new Sit(life, s, s.label)) });
        }
        if (!opts.length) return null;
        opts.sort((a, b) => a.d - b.d);
        return { kind: 'life', pri: 3, ...opts[0], d: Math.max(0, opts[0].d) };
    }
}
