import * as THREE from 'three';
import { HALF } from '../world';
import { readMask } from '../paint';
import { toon } from '../shared';
import { CROPS, GARDEN, cropById, yen } from './items';
import { bedFrameKit, cropKit, weedsKit } from './models';
import { Kit, box, cyl, kitMaterial, signBoard } from './kit';
import { Doing } from './tasks';

/*
 * The garden: twelve raised beds west of Shubhanshu's house. Plant seeds from the bag,
 * water them (dry beds grow at a third of the speed; rain waters everything), and harvest
 * when they are ripe. Crops keep growing while you are away, so a visit the next day finds
 * them ready. The last six beds are overgrown until you pay to have them cleared.
 */

const WET = 150; // seconds a watering lasts
const DRY_RATE = 0.35;
const SIZE = GARDEN.bed;

// Where bed i is.
export const bedAt = (i) => {
    const c = i % GARDEN.cols;
    const r = Math.floor(i / GARDEN.cols);
    const step = GARDEN.bed + GARDEN.gap;
    return { x: GARDEN.x + (c - (GARDEN.cols - 1) / 2) * step, z: GARDEN.z + (r - (GARDEN.rows - 1) / 2) * step };
};

export const gardenBounds = (pad = 0) => {
    const step = GARDEN.bed + GARDEN.gap;
    const w = (GARDEN.cols - 1) * step + GARDEN.bed;
    const d = (GARDEN.rows - 1) * step + GARDEN.bed;
    return { x0: GARDEN.x - w / 2 - pad, x1: GARDEN.x + w / 2 + pad, z0: GARDEN.z - d / 2 - pad, z1: GARDEN.z + d / 2 + pad };
};

// A fresh plot record.
export const newPlot = (i) => ({ open: i < GARDEN.open, crop: null, grown: 0, wet: 0, at: Date.now() });

const stageOf = (p) => (!p.crop ? -1 : p.grown >= 1 ? 4 : p.grown < 0.04 ? 0 : 1 + Math.min(2, Math.floor(p.grown * 3)));

export class Garden {
    constructor(life) {
        this.life = life;
        this.game = life.game;
        this.group = new THREE.Group();
        this.group.name = 'garden';
        this.beds = [];
        this.geoCache = new Map();
        this.tickT = 0;
        this.sparkT = 0;
        this.dry = toon('#7a5638');
        this.wet = toon('#4a3424');
        this.build();
        this.game.scene.add(this.group);
    }

    get plots() {
        return this.life.state.plots;
    }

    build() {
        const { game } = this;
        const world = game.world;
        const mat = kitMaterial();
        const b = gardenBounds(1.3);
        this.clearGround(b);

        // A yard of trodden earth under the beds, following the ground.
        const nx = 18;
        const nz = 14;
        const geo = new THREE.PlaneGeometry(b.x1 - b.x0, b.z1 - b.z0, nx, nz).rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        const cx = (b.x0 + b.x1) / 2;
        const cz = (b.z0 + b.z1) / 2;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i) + cx;
            const z = pos.getZ(i) + cz;
            pos.setXYZ(i, x, world.heightAt(x, z) + 0.035, z);
        }
        geo.computeVertexNormals();
        const yard = new THREE.Mesh(geo, toon('#a98a5f', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
        yard.receiveShadow = false;
        this.group.add(yard);

        // The bed frames, merged into one mesh, each sunk to its lowest corner with a skirt below.
        const frames = new Kit();
        for (let i = 0; i < GARDEN.cols * GARDEN.rows; i++) {
            const { x, z } = bedAt(i);
            const h = SIZE / 2;
            let lo = Infinity;
            let hi = -Infinity;
            for (const [dx, dz] of [[-h, -h], [h, -h], [-h, h], [h, h], [0, 0]]) {
                const y = world.heightAt(x + dx, z + dz);
                lo = Math.min(lo, y);
                hi = Math.max(hi, y);
            }
            const y = Math.max(lo, hi - 0.12);
            frames.addKit(bedFrameKit(SIZE), [x, y, z]);
            for (const s of [-1, 1]) {
                frames.add(box(SIZE + 0.07, 0.4, 0.06), '#8a5a36', [x, y - 0.2, z + (s * SIZE) / 2]);
                frames.add(box(0.06, 0.4, SIZE + 0.07), '#8a5a36', [x + (s * SIZE) / 2, y - 0.2, z]);
            }
            const soil = new THREE.Mesh(this.soilGeo || (this.soilGeo = new THREE.BoxGeometry(SIZE - 0.02, 0.1, SIZE - 0.02)), this.dry);
            soil.position.set(x, y + 0.18, z);
            this.group.add(soil);
            this.beds.push({ i, x, z, y, top: y + 0.23, soil, crop: null, stage: -2, weeds: null, wet: false });
        }
        const fm = frames.mesh(mat);
        this.group.add(fm);

        // A sign at the corner nearest the house.
        const sign = new Kit();
        sign.add(box(0.1, 1.5, 0.1), '#4e3423', [-0.55, 0.75, 0]);
        sign.add(box(0.1, 1.5, 0.1), '#4e3423', [0.55, 0.75, 0]);
        sign.add(box(1.35, 0.08, 0.14), '#7a5234', [0, 1.62, 0]);
        const sx = b.x1 - 0.3;
        const sz = b.z1 + 0.2;
        const sy = world.heightAt(sx, sz);
        const signMesh = sign.mesh(mat);
        signMesh.position.set(sx, sy, sz);
        signMesh.rotation.y = 0.5;
        this.group.add(signMesh);
        const board = signBoard('Your garden', 'Plant · water · harvest', 1.2, 0.6);
        board.position.set(0, 1.25, 0.06);
        signMesh.add(board);
        // A water barrel by the beds, for the can.
        const barrel = new Kit();
        barrel.add(cyl(0.32, 0.28, 0.75, 12), '#7a5234', [0, 0.375, 0]);
        for (const y of [0.15, 0.6]) barrel.add(cyl(0.33, 0.33, 0.05, 12), '#3d3f42', [0, y, 0]);
        barrel.add(cyl(0.29, 0.29, 0.02, 12), '#5b8fb0', [0, 0.72, 0]);
        const bm = barrel.mesh(mat);
        const bx = b.x0 + 0.2;
        const bz = b.z1 + 0.1;
        bm.position.set(bx, world.heightAt(bx, bz), bz);
        this.group.add(bm);
        game.colliders.circle(bx, bz, 0.35, -50, 50, 'garden');
        game.colliders.circle(sx - 0.5 * Math.cos(0.5), sz + 0.5 * Math.sin(0.5), 0.12, -50, 50, 'garden');
        game.colliders.circle(sx + 0.5 * Math.cos(0.5), sz - 0.5 * Math.sin(0.5), 0.12, -50, 50, 'garden');
    }

    // No grass or flowers inside the garden, and footsteps that sound of soil.
    clearGround(b) {
        const game = this.game;
        const paint = game.paint;
        if (!paint?.mask) return;
        const { mask, P } = paint;
        const ctx = mask.getContext('2d', { willReadFrequently: true });
        const ix = Math.max(0, Math.floor((b.x0 + HALF) * P));
        const iz = Math.max(0, Math.floor((b.z0 + HALF) * P));
        const w = Math.min(mask.width - ix, Math.ceil((b.x1 - b.x0) * P) + 1);
        const h = Math.min(mask.height - iz, Math.ceil((b.z1 - b.z0) * P) + 1);
        if (w <= 0 || h <= 0) return;
        const img = ctx.getImageData(ix, iz, w, h);
        for (let p = 0; p < img.data.length; p += 4) {
            img.data[p] = 0;
            img.data[p + 1] = 150;
            img.data[p + 2] = 0;
        }
        ctx.putImageData(img, ix, iz);
        if (game.maskTex) game.maskTex.needsUpdate = true;
        game.maskAt = readMask(paint);
    }

    // Crops grow by the clock, faster when the bed is wet.
    tick(now = Date.now()) {
        const raining = this.game.weather?.rain > 0.3;
        const sprinklers = this.life.building?.sprinklers() || [];
        const scare = this.life.building?.scarecrowNear(GARDEN.x, GARDEN.z, 14) ? 1.1 : 1;
        this.plots.forEach((p, i) => {
            const bed = bedAt(i);
            if (raining || sprinklers.some((s) => Math.hypot(s.x - bed.x, s.z - bed.z) < 6)) p.wet = Math.max(p.wet, now + WET * 1000);
            if (!p.crop) {
                p.at = now;
                return;
            }
            const crop = cropById(p.crop);
            const secs = Math.max(0, (now - p.at) / 1000);
            const wetSecs = Math.min(secs, Math.max(0, (p.wet - p.at) / 1000));
            if (p.grown < 1) p.grown = Math.min(1, p.grown + ((wetSecs + (secs - wetSecs) * DRY_RATE) / (crop?.grow || 100)) * scare);
            p.at = now;
        });
    }

    update(dt) {
        this.tickT -= dt;
        if (this.tickT <= 0) {
            this.tickT = 1;
            this.tick();
        }
        const now = Date.now();
        this.sparkT -= dt;
        const spark = this.sparkT <= 0;
        if (spark) this.sparkT = 1.6;
        this.beds.forEach((bed, i) => {
            const p = this.plots[i];
            this.show(bed, p, now);
            if (spark && p.crop && p.grown >= 1) {
                for (let k = 0; k < 3; k++) this.game.fx.emit(bed.x + (Math.random() - 0.5) * 1.2, bed.top + 0.4, bed.z + (Math.random() - 0.5) * 1.2, 0, 0.6, 0, 0.9, 0.09, 1, 0.92, 0.55);
            }
        });
    }

    // Brings a bed's look up to date: weeds, the soil's colour, the crop's stage.
    show(bed, p, now) {
        if (!p.open && !bed.weeds) {
            bed.weeds = weedsKit(SIZE, bed.i + 3).mesh(kitMaterial());
            bed.weeds.position.set(bed.x, bed.top - 0.05, bed.z);
            this.group.add(bed.weeds);
        } else if (p.open && bed.weeds) {
            this.group.remove(bed.weeds);
            bed.weeds.geometry.dispose();
            bed.weeds = null;
        }
        const wet = p.open && p.wet > now;
        if (wet !== bed.wet) {
            bed.wet = wet;
            bed.soil.material = wet ? this.wet : this.dry;
        }
        const stage = stageOf(p);
        const key = p.crop ? `${p.crop}:${stage}` : null;
        if (key === bed.key) return;
        bed.key = key;
        if (bed.crop) {
            this.group.remove(bed.crop);
            bed.crop = null;
        }
        if (!key) return;
        let g = this.geoCache.get(key);
        if (!g) {
            g = cropKit(p.crop, stage).geometry();
            this.geoCache.set(key, g);
        }
        bed.crop = new THREE.Mesh(g, kitMaterial());
        bed.crop.position.set(bed.x, bed.top, bed.z);
        bed.crop.rotation.y = (bed.i % 4) * (Math.PI / 2);
        this.group.add(bed.crop);
    }

    // The bed the player is at, if any: within reach of its edge and not behind them.
    near(px, pz, yaw) {
        let best = null;
        let bd = 0.95;
        for (const bed of this.beds) {
            const dx = Math.max(0, Math.abs(px - bed.x) - SIZE / 2);
            const dz = Math.max(0, Math.abs(pz - bed.z) - SIZE / 2);
            const d = Math.hypot(dx, dz);
            if (d >= bd) continue;
            const ax = bed.x - px;
            const az = bed.z - pz;
            const facing = (Math.sin(yaw) * ax + Math.cos(yaw) * az) / (Math.hypot(ax, az) || 1);
            if (facing < -0.35 && d > 0.2) continue;
            bd = d;
            best = bed;
        }
        return best ? { bed: best, d: bd } : null;
    }

    // What E would do at the bed the player is at.
    target(px, pz, yaw) {
        const hit = this.near(px, pz, yaw);
        if (!hit) return null;
        const { bed, d } = hit;
        const p = this.plots[bed.i];
        const life = this.life;
        const base = { kind: 'life', d, pri: 3 };
        if (!p.open) return { ...base, label: 'Overgrown bed', verb: `Clear it · ${yen(GARDEN.clear)}`, run: () => this.clear(bed) };
        if (!p.crop) {
            const seeds = life.seedKinds();
            return { ...base, label: 'Empty bed', verb: seeds.length ? 'Plant seeds' : 'Plant (no seeds yet)', run: () => this.askPlant(bed) };
        }
        const crop = cropById(p.crop);
        if (p.grown >= 1) return { ...base, label: `${crop.name} · ready`, verb: 'Harvest', run: () => this.harvest(bed) };
        const wet = p.wet > Date.now();
        return { ...base, label: `${crop.name} · ${Math.floor(p.grown * 100)}% grown${wet ? ', watered' : ', dry'}`, verb: 'Water', run: () => this.water(bed) };
    }

    faceBed(bed) {
        const p = this.game.player.pos;
        return Math.atan2(bed.x - p.x, bed.z - p.z);
    }

    clear(bed) {
        const life = this.life;
        if (!life.spend(GARDEN.clear)) return life.nope(`Clearing a bed costs ${yen(GARDEN.clear)}.`);
        life.run(
            new Doing(life, {
                name: 'clear',
                clip: 'harvest',
                time: 2.4,
                face: this.faceBed(bed),
                hits: [0.6, 1.3, 2.0],
                onHit: () => {
                    life.sfx.rustle();
                    this.game.fx.dust(bed.x, bed.top, bed.z, 'grass', 0.8);
                },
                onDone: () => {
                    this.plots[bed.i].open = true;
                    this.plots[bed.i].at = Date.now();
                    life.sfx.pop();
                    life.feed('A bed cleared', 'green');
                    life.changed();
                },
                onCancel: () => life.earn(GARDEN.clear, null),
            })
        );
        return true;
    }

    askPlant(bed) {
        const life = this.life;
        const kinds = life.seedKinds();
        if (!kinds.length) {
            life.nope('No seeds. The market stall on the square sells them.');
            return true;
        }
        if (kinds.length === 1) return this.plant(bed.i, kinds[0]);
        life.openPanel({ kind: 'seeds', bed: bed.i });
        return true;
    }

    plant(i, cropId) {
        const life = this.life;
        const bed = this.beds[i];
        const p = this.plots[i];
        if (!bed || !p.open || p.crop) return false;
        if (!life.take(`seed:${cropId}`, 1)) return life.nope('You have no seeds of that kind.');
        const crop = cropById(cropId);
        life.run(
            new Doing(life, {
                name: 'plant',
                clip: 'plant',
                time: 2.3,
                face: this.faceBed(bed),
                hits: [0.9, 1.7],
                onHit: () => {
                    life.sfx.dig();
                    this.game.fx.dust(bed.x, bed.top, bed.z, 'soil', 0.4);
                },
                onDone: () => {
                    Object.assign(p, { crop: cropId, grown: 0, at: Date.now() });
                    life.feed(`${crop.name} planted`, 'green');
                    life.stat('planted');
                    life.changed();
                    this.game.say(p.wet > Date.now() ? `${crop.name} planted in wet soil.` : `${crop.name} planted. Water it so it grows faster.`);
                },
                onCancel: () => life.give(`seed:${cropId}`, 1, true),
            })
        );
        return true;
    }

    water(bed) {
        const life = this.life;
        const big = !!life.state.upgrades.can2;
        let spout = null;
        life.run(
            new Doing(life, {
                name: 'water',
                clip: 'water',
                tool: big ? 'can2' : 'can',
                time: 2.4,
                face: this.faceBed(bed),
                hits: [0.4],
                onHit: () => life.sfx.pour(),
                onTick: (t) => {
                    if (t < 0.5 || t > 2.2) return;
                    const can = life.body.tools.get(big ? 'can2' : 'can');
                    if (!can || !can.visible) return;
                    spout ||= new THREE.Vector3();
                    spout.set(0, big ? 0.14 : 0.11, big ? 0.31 : 0.25);
                    can.localToWorld(spout);
                    if (Math.random() < 0.8) this.game.fx.emit(spout.x, spout.y, spout.z, (Math.random() - 0.5) * 0.3, -0.5, (Math.random() - 0.5) * 0.3, 0.5, 0.06, 0.55, 0.75, 0.95);
                },
                onDone: () => {
                    const now = Date.now();
                    const list = [bed.i];
                    if (big) {
                        const c = bed.i % GARDEN.cols;
                        if (c > 0) list.push(bed.i - 1);
                        if (c < GARDEN.cols - 1) list.push(bed.i + 1);
                    }
                    for (const i of list) if (this.plots[i]?.open) this.plots[i].wet = now + WET * 1000;
                    this.tick(now);
                    life.stat('watered');
                    life.changed();
                },
            })
        );
        return true;
    }

    harvest(bed) {
        const life = this.life;
        const p = this.plots[bed.i];
        const crop = cropById(p.crop);
        if (!crop) return false;
        life.run(
            new Doing(life, {
                name: 'harvest',
                clip: 'harvest',
                time: 2.0,
                face: this.faceBed(bed),
                hits: [1.1],
                onHit: () => {
                    life.sfx.pluck();
                    this.game.fx.dust(bed.x, bed.top, bed.z, 'soil', 0.5);
                    this.game.fx.sparkle(bed.x, bed.top + 0.5, bed.z);
                    Object.assign(p, { crop: null, grown: 0, at: Date.now() });
                    const n = crop.yield;
                    life.give(crop.id, n);
                    life.stat('harvested', n);
                    life.quests?.progress('lifegrow', (life.state.stats.harvested || 0));
                    life.changed();
                },
            })
        );
        return true;
    }

    // Which crops are shown at the market (all of them, in the order they ripen).
    static crops() {
        return CROPS.slice().sort((a, b) => a.grow - b.grow);
    }
}
