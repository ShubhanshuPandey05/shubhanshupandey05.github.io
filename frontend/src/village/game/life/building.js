import * as THREE from 'three';
import { EDGE, HALF, WATER } from '../world';
import { BUILDS, amount, buildById } from './items';
import { buildKit, carpSection, flameKit, lanternLightKit } from './models';
import { glowMaterial, kitMaterial } from './kit';
import { gardenBounds } from './garden';
import { Doing, Sit } from './tasks';

/*
 * Building: B opens the build menu. Pick something, and its ghost stands on the ground in
 * front of you, green where it fits and red where it doesn't (water, a steep slope, a
 * wall, a tree, the garden). R turns it, E builds it (a few blows of the hammer) and X
 * picks up what you built before, for all its materials back. A cabin goes up in three
 * goes: the frame first, then walk up to it to put up the walls and the roof. Benches can
 * be sat on, a campfire cooks, carp streamers swim in the wind and lanterns glow.
 */

const MAX_BUILT = 60;
const GRID = 0.5;
const STEP = Math.PI / 4;

const costOf = (b, stage = 0) => (b.stages ? b.stages[stage] : b.cost) || {};
const costText = (cost) =>
    Object.entries(cost)
        .map(([k, n]) => (k === 'coins' ? `¥${n}` : amount(k, n)))
        .join(', ');
const radiusOf = (b) => Math.hypot(b.size[0], b.size[1]) / 2;
// How far (x, z) is from the edge of something built (0 on it).
const outside = (it, x, z) => {
    const { rec, b } = it;
    const dx = x - rec.x;
    const dz = z - rec.z;
    const c = Math.cos(rec.rot);
    const s = Math.sin(rec.rot);
    const lx = Math.abs(dx * c - dz * s) - b.size[0] / 2;
    const lz = Math.abs(dx * s + dz * c) - b.size[1] / 2;
    return Math.hypot(Math.max(lx, 0), Math.max(lz, 0));
};
const CARPS = ['#2b2b2e', '#d1402f', '#2f6fd6'];
const STAGE_VERB = ['', 'Put up the walls', 'Thatch the roof'];

export class Building {
    constructor(life) {
        this.life = life;
        this.game = life.game;
        this.group = new THREE.Group();
        this.group.name = 'built';
        this.game.scene.add(this.group);
        this.items = [];
        this.mode = null;
        this.t = 0;
        this.ghostMat = new THREE.MeshBasicMaterial({ color: '#7fe07f', transparent: true, opacity: 0.55, depthWrite: false });
        // The outline on the ground round the ghost shows through the grass.
        this.lineMat = new THREE.MeshBasicMaterial({ color: '#9dff8a', transparent: true, opacity: 0.8, depthWrite: false, depthTest: false });
        this.maskDirty = false;
        for (const rec of life.state.built) this.spawn(rec, false);
    }

    // ------------------------------------------------------------------ what is built

    spawn(rec, pop = true) {
        const b = buildById(rec.id);
        if (!b) return null;
        const y = this.game.world.heightAt(rec.x, rec.z);
        const it = { rec, b, y, root: new THREE.Group(), mesh: null, extras: {}, collider: null, pop: pop ? 0 : 1 };
        it.root.position.set(rec.x, y, rec.z);
        it.root.rotation.y = rec.rot;
        this.group.add(it.root);
        this.dress(it);
        this.flatten(it);
        if (!b.walk && rec.id !== 'mat') {
            const [w, d] = b.size;
            it.collider = this.game.colliders.box(rec.x, rec.z, Math.max(0.15, w / 2 - 0.05), Math.max(0.15, d / 2 - 0.05), rec.rot, y - 1, y + (rec.id === 'koinobori' ? 7 : 3), 'built');
        }
        this.items.push(it);
        return it;
    }

    // The item's meshes for its current stage, and the parts that move or glow.
    dress(it) {
        const { rec, b } = it;
        if (it.mesh) {
            it.root.remove(it.mesh);
            it.mesh.geometry.dispose();
        }
        for (const e of Object.values(it.extras)) it.root.remove(e);
        it.extras = {};
        it.mesh = buildKit(rec.id, b.stages ? rec.stage || 1 : 99).mesh(kitMaterial());
        it.root.add(it.mesh);
        if (rec.id === 'campfire') {
            const f = flameKit().mesh(glowMaterial());
            f.position.y = 0.08;
            it.extras.flame = f;
            it.root.add(f);
        }
        if (rec.id === 'lantern' || rec.id === 'lanterns') {
            const l = lanternLightKit(rec.id).mesh(glowMaterial());
            it.extras.light = l;
            it.root.add(l);
        }
        if (rec.id === 'koinobori') {
            const carps = new THREE.Group();
            carps.position.y = 0;
            CARPS.forEach((color, k) => {
                const len = 0.75 - k * 0.12;
                const r = 0.36 - k * 0.06;
                let parent = new THREE.Group();
                parent.position.set(0, 5.75 - k * 0.85, 0);
                carps.add(parent);
                const segs = [];
                for (let i = 0; i < 4; i++) {
                    const s = new THREE.Group();
                    s.position.x = i === 0 ? 0.08 : len;
                    s.add(carpSection(i, color, len, r).mesh(kitMaterial()));
                    parent.add(s);
                    segs.push(s);
                    parent = s;
                }
                carps.userData[k] = segs;
            });
            it.extras.carps = carps;
            it.root.add(carps);
        }
    }

    remove(it) {
        this.unflatten(it);
        this.group.remove(it.root);
        it.root.traverse((o) => o.geometry && o.geometry.dispose?.());
        if (it.collider) {
            // Colliders can't be taken out of the grid: make this one too short to touch anything.
            it.collider.y0 = 1e9;
            it.collider.y1 = -1e9;
        }
        this.items = this.items.filter((x) => x !== it);
        const list = this.life.state.built;
        const i = list.indexOf(it.rec);
        if (i >= 0) list.splice(i, 1);
    }

    // No grass or flowers poke up through what you build: they are trodden flat under it (in
    // the ground mask the grass draws from) and grow back when you pick it up again.
    flatten(it) {
        const paint = this.game.paint;
        if (!paint?.mask) return;
        const { mask, P } = paint;
        const { rec, b } = it;
        // The mask is coarse (a pixel is 0.7 to 1.4 m), so the trodden edge is a pixel or so wide.
        const pad = Math.max(0.4, 1.2 / P);
        const hw = b.size[0] / 2;
        const hd = b.size[1] / 2;
        const r = Math.hypot(hw, hd) + pad;
        const ix = Math.max(0, Math.floor((rec.x - r + HALF) * P));
        const iz = Math.max(0, Math.floor((rec.z - r + HALF) * P));
        const w = Math.min(mask.width - ix, Math.ceil(r * 2 * P) + 2);
        const h = Math.min(mask.height - iz, Math.ceil(r * 2 * P) + 2);
        if (w <= 0 || h <= 0) return;
        const ctx = mask.getContext('2d');
        const img = ctx.getImageData(ix, iz, w, h);
        it.under = { ix, iz, w, h, data: new Uint8ClampedArray(img.data) };
        const c = Math.cos(rec.rot);
        const s = Math.sin(rec.rot);
        for (let j = 0; j < h; j++) {
            for (let i = 0; i < w; i++) {
                const x = (ix + i + 0.5) / P - HALF - rec.x;
                const z = (iz + j + 0.5) / P - HALF - rec.z;
                // How far outside the footprint, in the thing's own turned frame.
                const out = Math.max(Math.abs(x * c - z * s) - hw, Math.abs(x * s + z * c) - hd);
                if (out >= pad) continue;
                const k = Math.max(0, out / pad);
                const p = (j * w + i) * 4;
                img.data[p] *= k * k;
                img.data[p + 2] *= k;
            }
        }
        ctx.putImageData(img, ix, iz);
        this.maskDirty = true;
    }

    // Grass grows back where something was picked up (only grass and flowers: what kind of
    // ground it is stays as it is now).
    unflatten(it) {
        const u = it.under;
        const paint = this.game.paint;
        if (!u || !paint?.mask) return;
        const ctx = paint.mask.getContext('2d');
        const img = ctx.getImageData(u.ix, u.iz, u.w, u.h);
        for (let p = 0; p < img.data.length; p += 4) {
            img.data[p] = u.data[p];
            img.data[p + 2] = u.data[p + 2];
        }
        ctx.putImageData(img, u.ix, u.iz);
        it.under = null;
        this.maskDirty = true;
        // Anything built close by stays flat under itself.
        for (const o of this.items) {
            if (o === it || !o.under) continue;
            if (o.under.ix < u.ix + u.w && u.ix < o.under.ix + o.under.w && o.under.iz < u.iz + u.h && u.iz < o.under.iz + o.under.h) {
                const keep = o.under;
                this.flatten(o);
                o.under = keep;
            }
        }
    }

    sprinklers() {
        return this.items.filter((it) => it.rec.id === 'sprinkler').map((it) => it.rec);
    }

    scarecrowNear(x, z, r) {
        return this.items.some((it) => it.rec.id === 'scarecrow' && Math.hypot(it.rec.x - x, it.rec.z - z) < r);
    }

    update(dt, input) {
        this.t += dt;
        const t = this.t;
        const wind = this.game.weather?.windVec || { x: 0.6, y: 0.2 };
        const ws = Math.min(1.6, Math.hypot(wind.x, wind.y) * 1.6 + 0.3);
        const p = this.game.player.pos;
        for (const it of this.items) {
            if (it.pop < 1) {
                it.pop = Math.min(1, it.pop + dt * 4);
                const k = it.pop;
                it.root.scale.setScalar(0.2 + 0.8 * (1 + Math.sin(k * Math.PI) * 0.15) * k);
            }
            const near = Math.abs(it.rec.x - p.x) < 80 && Math.abs(it.rec.z - p.z) < 80;
            if (!near) continue;
            const { flame, light, carps } = it.extras;
            if (flame) {
                flame.scale.set(1 + Math.sin(t * 17 + it.rec.x) * 0.08, 0.85 + Math.sin(t * 11.3) * 0.12 + Math.sin(t * 23.1) * 0.06, 1 + Math.cos(t * 13) * 0.08);
                flame.rotation.y = t * 0.7;
                if (Math.random() < dt * 4) this.game.fx.emit(it.rec.x + (Math.random() - 0.5) * 0.2, it.y + 0.8, it.rec.z + (Math.random() - 0.5) * 0.2, 0.05, 0.9, 0.05, 1.6, 0.25, 0.62, 0.6, 0.6);
                if (Math.random() < dt * 3) this.game.fx.emit(it.rec.x, it.y + 0.5, it.rec.z, (Math.random() - 0.5) * 0.4, 1.4, (Math.random() - 0.5) * 0.4, 0.6, 0.06, 1, 0.7, 0.25);
            }
            if (light && it.rec.id === 'lanterns') light.rotation.x = Math.sin(t * 1.7 + it.rec.z) * 0.04 * ws;
            if (carps) {
                // Downwind, each section waving a little after the one before it.
                carps.rotation.y = Math.atan2(-wind.y, wind.x) - it.rec.rot;
                for (let k = 0; k < 3; k++) {
                    const segs = carps.userData[k];
                    segs.forEach((s, i) => {
                        s.rotation.y = Math.sin(t * 3.2 - i * 0.9 + k) * 0.18 * ws;
                        s.rotation.z = (i === 0 ? -0.5 + ws * 0.35 : 0) + Math.sin(t * 2.4 - i * 0.7 + k * 1.3) * 0.1 * ws;
                    });
                }
            }
            if (it.rec.id === 'sprinkler' && Math.random() < dt * 14) {
                const a = t * 3 + Math.random() * 0.4;
                this.game.fx.emit(it.rec.x, it.y + 0.6, it.rec.z, Math.cos(a) * 2.2, 1.6, Math.sin(a) * 2.2, 0.8, 0.07, 0.6, 0.8, 1);
            }
        }
        if (this.mode) this.updateGhost(dt, input);
        if (this.maskDirty && this.game.maskTex) {
            this.game.maskTex.needsUpdate = true;
            this.maskDirty = false;
        }
    }

    // ------------------------------------------------------------------ build mode

    get active() {
        return !!this.mode;
    }

    open(pick) {
        if (this.game.vehicle || this.game.player.mode !== 'walk') {
            this.life.nope('Build on foot, on the ground.');
            return;
        }
        const id = pick || this.mode?.pick || this.life.state.lastBuild || 'bench';
        if (!this.mode) {
            const ghost = new THREE.Mesh(new THREE.BufferGeometry(), this.ghostMat);
            ghost.renderOrder = 3;
            this.group.add(ghost);
            const outline = this.outline();
            this.group.add(outline);
            this.mode = { pick: null, rot: this.game.player.yaw + Math.PI, ghost, outline, x: 0, z: 0, y: 0, ok: false, why: '', target: null, at: '' };
            this.life.sfx.paper();
        }
        this.choose(id);
    }

    close() {
        if (!this.mode) return;
        this.group.remove(this.mode.ghost, this.mode.outline);
        this.mode.ghost.geometry.dispose();
        this.mode.outline.geometry.dispose();
        this.mode = null;
        this.life.store.set({ build: null });
    }

    choose(id) {
        const b = buildById(id);
        if (!b || !this.mode) return;
        this.mode.pick = id;
        this.life.state.lastBuild = id;
        const g = this.mode.ghost;
        g.geometry.dispose();
        g.geometry = buildKit(id, b.stages ? 1 : 99).geometry();
        this.mode.rot = Math.round(this.mode.rot / STEP) * STEP;
        this.publish();
    }

    // Cycles the menu: +1 the next thing, -1 the one before.
    cycle(dir) {
        if (!this.mode) return;
        const i = BUILDS.findIndex((b) => b.id === this.mode.pick);
        this.choose(BUILDS[(i + dir + BUILDS.length) % BUILDS.length].id);
    }

    rotate(dir = 1) {
        if (!this.mode) return;
        this.mode.rot += STEP * dir;
        this.life.sfx.click();
    }

    // Where the ghost goes, whether it fits there, and what's under it to pick up.
    updateGhost() {
        const m = this.mode;
        const game = this.game;
        const b = buildById(m.pick);
        const p = game.player;
        const yaw = game.view === 'first' ? game.rig.facing() : p.yaw;
        const reach = 1.4 + Math.max(b.size[0], b.size[1]) / 2 + 0.6;
        m.x = Math.round((p.pos.x + Math.sin(yaw) * reach) / GRID) * GRID;
        m.z = Math.round((p.pos.z + Math.cos(yaw) * reach) / GRID) * GRID;
        m.y = game.world.heightAt(m.x, m.z);
        m.ghost.position.set(m.x, m.y + 0.02, m.z);
        m.ghost.rotation.y = m.rot;
        this.press(b, m.x, m.z, m.rot);
        const at = `${m.pick} ${m.x} ${m.z} ${m.rot}`;
        if (at !== m.at) {
            m.at = at;
            this.fitOutline(m.outline, b, m.x, m.z, m.rot);
        }
        const why = this.check(b, m.x, m.z, m.rot);
        m.ok = !why;
        m.why = why;
        // Something already built under the ghost, or just in front: X takes it back.
        let target = null;
        let bd = 2.6;
        for (const it of this.items) {
            const d = Math.hypot(it.rec.x - m.x, it.rec.z - m.z) - radiusOf(it.b) * 0.6;
            const dp = Math.hypot(it.rec.x - p.pos.x, it.rec.z - p.pos.z);
            if (d < bd && dp < 6) {
                bd = d;
                target = it;
            }
        }
        m.target = target;
        const pulse = 0.4 + Math.sin(this.t * 5) * 0.08;
        this.ghostMat.color.set(m.ok ? '#7fe07f' : '#ff6a5a');
        this.ghostMat.opacity = pulse + 0.12;
        this.lineMat.color.set(m.ok ? '#9dff8a' : '#ff7a6a');
        this.lineMat.opacity = 0.55 + pulse * 0.6;
        this.publish();
    }

    // A ribbon round the footprint, laid on the ground (it follows the slope).
    outline() {
        const per = 6;
        const n = per * 4 + 1;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
        const idx = [];
        for (let i = 0; i < n - 1; i++) {
            const a = i * 2;
            idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
        geo.setIndex(idx);
        const mesh = new THREE.Mesh(geo, this.lineMat);
        mesh.renderOrder = 4;
        mesh.frustumCulled = false;
        mesh.userData.per = per;
        return mesh;
    }

    fitOutline(mesh, b, x, z, rot) {
        const world = this.game.world;
        const per = mesh.userData.per;
        const hw = b.size[0] / 2 + 0.12;
        const hd = b.size[1] / 2 + 0.12;
        const t = 0.13;
        const corners = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        const pos = mesh.geometry.attributes.position;
        let k = 0;
        for (let side = 0; side < 4; side++) {
            const [ax, az] = corners[side];
            const [bx, bz] = corners[(side + 1) % 4];
            for (let i = 0; i < per + (side === 3 ? 1 : 0); i++) {
                const f = i / per;
                const lx = ax + (bx - ax) * f;
                const lz = az + (bz - az) * f;
                // The outer edge, and the same point on a rectangle a little inside it.
                for (const [px, pz] of [[lx, lz], [lx * (1 - t / hw), lz * (1 - t / hd)]]) {
                    const wx = x + px * c + pz * s;
                    const wz = z - px * s + pz * c;
                    pos.setXYZ(k++, wx, world.heightAt(wx, wz) + 0.05, wz);
                }
            }
        }
        pos.needsUpdate = true;
    }

    // The grass bends away under the ghost, so it can be seen in a tall meadow.
    press(b, x, z, rot) {
        const trail = this.game.trail;
        if (!trail) return;
        const [w, d] = b.size;
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        const nx = Math.max(1, Math.round(w / 0.7));
        const nz = Math.max(1, Math.round(d / 0.7));
        const r = Math.max(0.45, Math.min(0.8, Math.max(w / nx, d / nz) * 0.8));
        for (let i = 0; i < nx; i++) {
            for (let j = 0; j < nz; j++) {
                const lx = ((i + 0.5) / nx - 0.5) * w;
                const lz = ((j + 0.5) / nz - 0.5) * d;
                trail.stamp(x + lx * c + lz * s, z - lx * s + lz * c, r, 1, 0, 0);
            }
        }
    }

    // Why `b` can't go at (x, z), turned by rot, or '' if it can.
    check(b, x, z, rot) {
        const life = this.life;
        const game = this.game;
        if (this.items.length >= MAX_BUILT) return `That's ${MAX_BUILT} things built: pick one up first`;
        if (Math.hypot(x, z) > EDGE - 30) return 'Too far out in the hills';
        const [w, d] = b.size;
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        let lo = Infinity;
        let hi = -Infinity;
        for (const [lx, lz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [0, 0]]) {
            const px = x + lx * c + lz * s;
            const pz = z - lx * s + lz * c;
            const h = game.world.heightAt(px, pz);
            lo = Math.min(lo, h);
            hi = Math.max(hi, h);
            if (h < WATER + 0.15) return 'Not on the water';
        }
        if (hi - lo > (b.id === 'cabin' ? 1.1 : 0.7)) return 'Too steep here';
        const g = gardenBounds(0.8);
        if (x > g.x0 - w / 2 && x < g.x1 + w / 2 && z > g.z0 - d / 2 && z < g.z1 + d / 2 && b.id !== 'sprinkler' && b.id !== 'scarecrow') return 'Not on the garden beds';
        for (const pl of game.places) {
            if (pl.quiet) continue;
            if (Math.hypot(pl.x - x, pl.z - z) < 2.2 + radiusOf(b) * 0.5) return 'Too close to the ' + (pl.label || 'door').toLowerCase();
        }
        for (const it of this.items) {
            const min = (radiusOf(it.b) + radiusOf(b)) * (b.walk || it.b.walk ? 0.35 : 0.62);
            if (Math.hypot(it.rec.x - x, it.rec.z - z) < min) return `In the way of your ${it.b.name.toLowerCase()}`;
        }
        // Walls, trunks and posts already there (but not the player, who will step aside).
        const y = game.world.heightAt(x, z);
        const r = Math.min(w, d) / 2;
        if (!b.walk && game.colliders.blocked(x, z, Math.max(0.2, r * 0.8), y)) return 'Something is in the way';
        for (const [lx, lz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) {
            if (b.walk) break;
            if (game.colliders.blocked(x + lx * c + lz * s, z - lx * s + lz * c, 0.12, y)) return 'Something is in the way';
        }
        const cost = costOf(b, 0);
        const short = life.shortOf(cost);
        if (short) return `You need ${short}`;
        return '';
    }

    publish() {
        const m = this.mode;
        if (!m) return;
        const b = buildById(m.pick);
        const cur = this.life.store.get().build;
        const next = { open: true, pick: m.pick, ok: m.ok, why: m.why, cost: costText(costOf(b, 0)), canPick: m.target ? m.target.b.name : null };
        if (!cur || cur.pick !== next.pick || cur.ok !== next.ok || cur.why !== next.why || cur.canPick !== next.canPick || cur.cost !== next.cost) this.life.store.set({ build: next });
    }

    // E in build mode: build the ghost where it stands.
    place() {
        const m = this.mode;
        if (!m) return false;
        const b = buildById(m.pick);
        if (!m.ok) {
            this.life.nope(m.why || 'It doesn’t fit there.');
            return true;
        }
        const life = this.life;
        const cost = costOf(b, 0);
        if (!life.pay(cost)) return life.nope(`You need ${life.shortOf(cost)}.`);
        const rec = { id: b.id, x: m.x, z: m.z, rot: ((m.rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), stage: b.stages ? 1 : undefined, paid: [cost] };
        const p = this.game.player.pos;
        const face = Math.atan2(m.x - p.x, m.z - p.z);
        const spot = { x: m.x, y: m.y, z: m.z };
        life.run(
            new Doing(life, {
                name: 'build',
                clip: 'kneel',
                tool: 'hammer',
                time: 1.8,
                face,
                hits: [0.45, 0.95, 1.45],
                onHit: () => {
                    life.sfx.hammer();
                    this.game.fx.dust(spot.x, spot.y, spot.z, 'soil', 0.4);
                },
                onDone: () => {
                    life.state.built.push(rec);
                    this.spawn(rec, true);
                    life.sfx.place();
                    this.game.fx.dust(spot.x, spot.y, spot.z, 'grass', 1.2);
                    life.stat('built');
                    life.quests?.progress('lifebuild', life.state.stats.built || 0);
                    life.changed();
                    if (b.stages) this.game.say('The frame is up. Walk up to it (E) to put up the walls.');
                },
                onCancel: () => life.refund(cost),
            })
        );
        return true;
    }

    // X in build mode: take back the thing under the ghost.
    pickUp() {
        const m = this.mode;
        const it = m?.target;
        if (!it) return false;
        const life = this.life;
        for (const c of it.rec.paid || [costOf(it.b, 0)]) life.refund(c);
        this.game.fx.dust(it.rec.x, it.y, it.rec.z, 'grass', 1);
        life.sfx.pop();
        life.feed(`${it.b.name} picked up`, 'plain');
        this.remove(it);
        life.changed();
        return true;
    }

    // ------------------------------------------------------------------ using what is built

    target(px, pz, yaw) {
        let best = null;
        let bd = 1e9;
        for (const it of this.items) {
            const { rec, b } = it;
            const d = outside(it, px, pz);
            if (d > 1.3 || d >= bd) continue;
            const facing = (Math.sin(yaw) * (rec.x - px) + Math.cos(yaw) * (rec.z - pz)) / (Math.hypot(rec.x - px, rec.z - pz) || 1);
            if (facing < -0.2 && d > 0.3) continue;
            let t = null;
            if (b.stages && (rec.stage || 1) < 3) {
                const st = rec.stage || 1;
                const cost = costOf(b, st);
                t = { label: `${b.name} · ${costText(cost)}`, verb: STAGE_VERB[st], run: () => this.raise(it) };
            } else if (b.seat) t = { label: b.name, verb: 'Sit down', run: () => this.sit(it) };
            else if (b.cook) t = { label: b.name, verb: 'Cook', run: () => this.life.openPanel({ kind: 'cook', station: 'campfire' }) };
            if (!t) continue;
            bd = d;
            best = { kind: 'life', d, pri: 2, ...t };
        }
        return best;
    }

    sit(it) {
        const { rec, b } = it;
        const c = Math.cos(rec.rot);
        const s = Math.sin(rec.rot);
        const seat = { x: rec.x + b.seat.x * c + b.seat.z * s, z: rec.z - b.seat.x * s + b.seat.z * c, y: it.y + b.seat.y, yaw: rec.rot };
        // Sit on the side the player is on.
        const p = this.game.player.pos;
        if (Math.sin(rec.rot) * (p.x - rec.x) + Math.cos(rec.rot) * (p.z - rec.z) < 0) seat.yaw += Math.PI;
        return this.life.run(new Sit(this.life, seat, b.name));
    }

    // The next stage of a cabin.
    raise(it) {
        const life = this.life;
        const st = it.rec.stage || 1;
        const cost = costOf(it.b, st);
        if (!life.pay(cost)) return life.nope(`You need ${life.shortOf(cost)}.`);
        const p = this.game.player.pos;
        life.run(
            new Doing(life, {
                name: 'build',
                clip: 'kneel',
                tool: 'hammer',
                time: 2.6,
                face: Math.atan2(it.rec.x - p.x, it.rec.z - p.z),
                hits: [0.45, 0.95, 1.45, 1.95, 2.45],
                onHit: () => {
                    life.sfx.hammer();
                    this.game.fx.dust(it.rec.x, it.y + 0.5, it.rec.z, 'soil', 0.5);
                },
                onDone: () => {
                    it.rec.stage = st + 1;
                    (it.rec.paid ||= []).push(cost);
                    this.dress(it);
                    it.pop = 0.4;
                    life.sfx.place();
                    life.changed();
                    if (it.rec.stage >= 3) {
                        this.game.fx.sparkle(it.rec.x, it.y + 3, it.rec.z);
                        this.game.say('Your cabin is finished. Welcome home.');
                        life.quests?.finish('lifecabin');
                    } else this.game.say('Walls up. One more go for the roof.');
                },
                onCancel: () => life.refund(cost),
            })
        );
        return true;
    }

    dispose() {
        this.close();
        this.game.scene.remove(this.group);
        for (const it of this.items) it.root.traverse((o) => o.geometry && o.geometry.dispose?.());
        this.ghostMat.dispose();
        this.lineMat.dispose();
    }
}

export { costOf, costText };
