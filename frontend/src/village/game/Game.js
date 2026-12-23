import * as THREE from 'three';
import { buildWorld, layout, HALF, WATER } from './world';
import { paintBase, paintGround, readMask } from './paint';
import { U, SUN_DIR, makeNoiseTexture } from './shared';
import { makeTerrain, makeFarLand } from './terrain';
import { Sky } from './sky';
import { Grass, Flowers, Trail, makeHeightTexture } from './grass';
import { Water } from './water';
import { placeFlora, makeFlora } from './flora';
import { buildVillage, setSignFont } from './village';
import { Colliders } from './collide';
import { Character, LOOK } from './character';
import { Avatar, STYLE, loadVrm } from './avatar';
import { loadMotions } from './motion';
import { Villagers } from './villagers';
import { Animals } from './animals';
import { Ripples } from './ripples';
import { Player } from './player';
import { CameraRig } from './camera';
import { Input } from './input';
import { Weather } from './weather';
import { Audio } from './audio';
import { Petals, Rain, Puffs, Critters } from './effects';
import { spawnVehicles } from './vehicles';
import { Quests } from './quests';
import { Life } from './life';
import { toon } from './shared';

/*
 * The game: builds the valley, runs the frame loop, and tells the page (React) what to
 * show: the prompt for what is in reach, the tasks, the compass and map position,
 * toasts and achievements. The page tells it what the visitor chose: start, teleport,
 * change view, quality, weather, volume.
 */
export const TIERS = {
    low: { name: 'low', dpr: 1, grass: 36000, grassRadius: 26, nearGrass: 24000, nearRadius: 8, flowers: 1500, trees: 1500, bushes: 300, terrainSkip: 1, petals: 900, rain: 2500, antialias: false, low: true, colorRes: 1024 },
    medium: { name: 'medium', dpr: 1.25, grass: 115000, grassRadius: 38, nearGrass: 70000, nearRadius: 11, flowers: 4000, trees: 3200, bushes: 700, terrainSkip: 1, petals: 1000, rain: 5000, antialias: true, colorRes: 2048 },
    high: { name: 'high', dpr: 1.75, grass: 240000, grassRadius: 52, nearGrass: 125000, nearRadius: 13, flowers: 7000, trees: 6000, bushes: 1200, terrainSkip: 1, petals: 1600, rain: 8000, antialias: true, colorRes: 2048 },
};

export const detectTier = () => {
    try {
        const saved = localStorage.getItem('village_quality_v1');
        if (saved && TIERS[saved]) return saved;
    } catch {
        /* fine */
    }
    const touch = matchMedia('(pointer: coarse)').matches;
    const mem = navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    let renderer = '';
    try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2');
        const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
        renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
        /* unknown */
    }
    if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return 'low';
    if (touch) return mem >= 6 && cores >= 8 ? 'medium' : 'low';
    if (/intel|uhd|iris|mali|adreno|powervr/i.test(renderer) || cores <= 4) return 'medium';
    return 'high';
};

export const webglAvailable = () => {
    try {
        const c = document.createElement('canvas');
        return !!c.getContext('webgl2');
    } catch {
        return false;
    }
};

class Emitter {
    constructor() {
        this.map = new Map();
    }
    on(e, f) {
        if (!this.map.has(e)) this.map.set(e, new Set());
        this.map.get(e).add(f);
        return () => this.map.get(e).delete(f);
    }
    emit(e, ...a) {
        this.map.get(e)?.forEach((f) => f(...a));
    }
}

// The paper cranes to find.
const CRANES = () => [
    [layout.lake.island.x, 3.5, layout.lake.island.z],
    [layout.bridges[0].x, 0.9, layout.bridges[0].z],
    [layout.shrine.x - 6, null, layout.shrine.z - 9],
    [layout.lake.x - 40, 400, layout.lake.z + 60],
    [208, null, 120],
    [layout.ponds[0].x, 0.8, layout.ponds[0].z],
    [layout.ponds[1].x, 0.8, layout.ponds[1].z],
    [-285, null, 125],
    [430, null, 110],
    [-200, null, 296],
];

const craneGeometry = () => {
    const g = new THREE.BufferGeometry();
    const v = [
        // body
        0, 0, 0.5, 0, 0.18, 0, 0, 0, -0.5,
        // wings
        0, 0.1, 0.1, 0.7, 0.35, -0.1, 0, 0.1, -0.2,
        0, 0.1, 0.1, -0.7, 0.35, -0.1, 0, 0.1, -0.2,
        // neck and tail
        0, 0.05, 0.3, 0, 0.45, 0.62, 0, 0.1, 0.4,
        0, 0.05, -0.3, 0, 0.4, -0.66, 0, 0.1, -0.4,
    ];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    return g;
};

// The playable characters. Each lists the model files to try, in order.
export const PLAYABLE = {
    male: { label: 'Man', models: ['player-male'], height: LOOK.height, glasses: false, style: STYLE.man },
    female: { label: 'Woman', models: ['player-female'], height: LOOK.height * 0.94, glasses: false, style: STYLE.woman },
};

export class Game {
    constructor(canvas, hooks = {}) {
        this.canvas = canvas;
        this.hooks = hooks;
        this.events = new Emitter();
        this.tierName = detectTier();
        this.tier = { ...TIERS[this.tierName] };
        this.mode = 'loading';
        this.view = 'third';
        this.vehicle = null;
        this.paused = false;
        this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.last = 0;
        this.frameTimes = [];
        this.dprScale = 1;
        this.lastHud = 0;
        this.messages = [];
        this.sakuraTime = 0;
        this.disposed = false;
    }

    async init(projects = []) {
        this.timings = [];
        const t0 = performance.now();
        const progress = (p, label) => {
            this.timings.push([label, Math.round(performance.now() - t0)]);
            this.hooks.onLoad?.(p, label);
        };
        progress(0.02, 'Raising the mountains');
        const renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: this.tier.antialias, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.tier.dpr));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.NoToneMapping;
        this.renderer = renderer;
        this.canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            this.hooks.onLost?.();
        });

        const scene = (this.scene = new THREE.Scene());
        scene.fog = new THREE.FogExp2(new THREE.Color('#b9d8f2'), 0.00062);
        const camera = (this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 9000));
        this.resize();

        U.uNoise.value = makeNoiseTexture(256);
        U.uSunDir.value.copy(SUN_DIR);
        const hemi = new THREE.HemisphereLight('#c4e4ff', '#78965a', 1.9);
        const sun = new THREE.DirectionalLight('#fff3d6', 2.45);
        sun.position.copy(SUN_DIR).multiplyScalar(100);
        scene.add(hemi, sun);
        this.lights = { hemi, sun };

        const world = (this.world = await buildWorld(this.tier, (p) => progress(p * 0.7, 'Raising the mountains')));
        progress(0.42, 'Painting the fields');
        await new Promise((r) => setTimeout(r, 0));
        const paint = paintBase(world, this.tier.colorRes);
        this.paint = paint;
        this.maskAt = readMask(paint);
        this.colliders = new Colliders();
        this.decks = [];
        progress(0.55, 'Building the village');
        await new Promise((r) => setTimeout(r, 0));

        try {
            await document.fonts?.load?.('48px "Nanum Pen Script"');
        } catch {
            /* the sign falls back to cursive */
        }
        setSignFont('Nanum Pen Script');
        const village = buildVillage(world, this.colliders, projects, scene);
        this.village = village;
        this.decks = village.decks;
        this.places = village.places;

        progress(0.65, 'Planting trees');
        await new Promise((r) => setTimeout(r, 0));
        const placed = placeFlora(world, this.maskAt, this.colliders, this.tier);
        this.placed = placed;
        paintGround(paint, { trees: placed.trees, footprints: village.footprints }, SUN_DIR);
        // The grass mask changed (house footprints): read it again.
        this.maskAt = readMask(paint);
        scene.add(makeFlora(placed));

        progress(0.78, 'Filling the river');
        await new Promise((r) => setTimeout(r, 0));
        const colorTex = new THREE.CanvasTexture(paint.color);
        colorTex.colorSpace = THREE.SRGBColorSpace;
        colorTex.flipY = false;
        colorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const maskTex = (this.maskTex = new THREE.CanvasTexture(paint.mask));
        maskTex.flipY = false;
        maskTex.colorSpace = THREE.NoColorSpace;
        const heightTex = makeHeightTexture(world);
        scene.add(makeTerrain(world, colorTex, this.tier));
        scene.add(makeFarLand(world, this.tier));
        const water = new Water(world, heightTex);
        scene.add(water.mesh);
        if (water.paddyMesh) scene.add(water.paddyMesh);

        this.trail = new Trail();
        this.grass = new Grass(heightTex, maskTex, world, this.tier, this.trail);
        scene.add(this.grass.mesh);
        // A second, much thicker layer of grass close around you.
        this.grassNear = new Grass(heightTex, maskTex, world, this.tier, this.trail, { count: this.tier.nearGrass, radius: this.tier.nearRadius });
        scene.add(this.grassNear.mesh);
        this.flowers = new Flowers(heightTex, maskTex, world, this.tier);
        scene.add(this.flowers.mesh);

        this.sky = new Sky(scene, this.tier);
        this.weather = new Weather();
        this.audio = new Audio();
        this.fx = new Puffs();
        scene.add(this.fx.mesh);
        this.petals = new Petals(placed.trees, this.tier.petals);
        scene.add(this.petals.mesh);
        this.rain = new Rain(this.tier.rain);
        scene.add(this.rain.mesh);
        this.critters = new Critters(scene, this);

        progress(0.9, 'Waking everyone up');
        this.player = new Player(this);
        this.groundFn = (x, z, out) => this.groundAt(x, z, out);
        this.player.teleport(4, 12);
        this.player.yaw = Math.atan2(56, -52); // towards the workshops on the east road
        this.character = this.simpleCharacter = new Character('blazer');
        scene.add(this.character.root);
        this.shadow = new THREE.Mesh(
            new THREE.CircleGeometry(0.55, 20).rotateX(-Math.PI / 2),
            new THREE.MeshBasicMaterial({ color: '#1d3a1f', transparent: true, opacity: 0.32, depthWrite: false })
        );
        scene.add(this.shadow);
        this.vehicles = spawnVehicles(this, layout);
        this.ripples = new Ripples(this.tier);
        scene.add(this.ripples.mesh);
        this.villagers = new Villagers(this);
        this.animals = new Animals(this);
        this.rig = new CameraRig(camera, this);
        this.input = new Input(this.canvas);

        // Paper cranes.
        this.quests = new Quests((task, n, total) => {
            this.audio.chime();
            this.hooks.onAchievement?.(task, n, total);
        });
        this.quests.setGoal('workshops', Math.max(1, Math.min(projects.length, 6)));
        const craneGeo = craneGeometry();
        const craneMat = toon('#fffaf0', { side: THREE.DoubleSide, emissive: '#fff1c4', emissiveIntensity: 0.25 });
        this.cranes = CRANES().map(([x, y, z], i) => {
            const m = new THREE.Mesh(craneGeo, craneMat);
            const gy = y == null ? world.heightAt(x, z) + 1.6 : y;
            m.position.set(x, gy, z);
            m.scale.setScalar(1.2);
            m.userData = { i, base: gy };
            const found = this.quests.state.seen[`cranes:${i}`];
            m.visible = !found;
            scene.add(m);
            return m;
        });

        // Fishing, the garden, building, gathering, cooking and the market (game/life).
        this.life = new Life(this);

        progress(0.86, 'Drawing the map');
        this.mapImage = this.makeMapImage();
        progress(0.88, 'Drawing the map');
        this.weather.listeners.add((state) => {
            if (state === 'rain') this.say('A shower is passing over the valley');
            if (state === 'rainbow') this.say('The rain has stopped. Look for the rainbow');
        });

        // Compile shaders before the first frame so starting doesn't stutter.
        this.rig.update(0, this.input, 'attract');
        renderer.compile(scene, camera);
        progress(1, 'Ready');
        this.mode = 'attract';
        this.last = performance.now();
        this.loop = this.loop.bind(this);
        this.raf = requestAnimationFrame(this.loop);
        this.onResize = () => this.resize();
        window.addEventListener('resize', this.onResize);
        this.onVisibility = () => {
            if (document.hidden) this.audio.suspend(true);
            else if (this.mode === 'play' && !this.paused) this.audio.suspend(false);
        };
        document.addEventListener('visibilitychange', this.onVisibility);
        this.loadPeople();
    }

    // The ground under (x, z) near the player's height, with its slope: for feet. Bridges and
    // the dock count as flat ground.
    groundAt(x, z, out = { h: 0, nx: 0, ny: 1, nz: 0 }, y = this.player.pos.y) {
        const g = this.player.ground(x, z, y + 0.6);
        out.h = g.h;
        if (g.kind) {
            out.nx = 0;
            out.ny = 1;
            out.nz = 0;
        } else {
            const n = this.world.normalAt(x, z, this._normal || (this._normal = { x: 0, y: 1, z: 0 }));
            out.nx = n.x;
            out.ny = n.y;
            out.nz = n.z;
        }
        return out;
    }

    // The anime-style player and the villagers load after the valley is up; until the
    // player's model arrives, the simple built-in one stands in.
    async loadPeople() {
        // Let the page apply the saved character choice first.
        await new Promise((r) => setTimeout(r, 50));
        if (!this.wantSimple) await this.loadPlayer(this.playerKind || 'male');
        if (!this.disposed) await this.villagers.load(this.tier.low ? 3 : 5);
    }

    // Which model to load for each playable character. A character's own file is used
    // once it is in public/village/models; until then the original player stands in.
    async loadPlayer(kind = this.playerKind || 'male') {
        this.avatars ||= {};
        if (this.avatars[kind] || this.loadingPlayer === kind) return;
        this.loadingPlayer = kind;
        try {
            const def = PLAYABLE[kind] || PLAYABLE.male;
            const motions = loadMotions();
            let vrm = null;
            for (const name of def.models) {
                vrm = await loadVrm(name).catch(() => null);
                if (vrm) break;
            }
            if (!vrm) throw new Error(`no model for ${kind}`);
            if (this.disposed) return;
            this.avatars[kind] = new Avatar(vrm, { height: def.height, glasses: def.glasses, motions: await motions, style: def.style });
            if (!this.simpleCharacter) this.simpleCharacter = this.character;
            if (!this.wantSimple && (this.playerKind || 'male') === kind) this.setOutfit(kind);
        } catch (e) {
            console.warn('village: the player model did not load, keeping the simple one', e);
        }
        this.loadingPlayer = null;
    }

    // For reviewing designs: stands people made from the recipes in people/designs.js in the world.
    makeMapImage() {
        const { world, paint } = this;
        const res = 1024;
        const c = document.createElement('canvas');
        c.width = c.height = res;
        const g = c.getContext('2d');
        g.drawImage(paint.color, 0, 0, res, res);
        const img = g.getImageData(0, 0, res, res);
        const d = img.data;
        const step = (HALF * 2) / res;
        for (let j = 0; j < res; j++) {
            for (let i = 0; i < res; i++) {
                const x = -HALF + i * step;
                const z = -HALF + j * step;
                const h = world.heightAt(x, z);
                const p = (j * res + i) * 4;
                if (h < WATER) {
                    const k = Math.min(1, -h / 5);
                    d[p] = 90 - k * 50;
                    d[p + 1] = 190 - k * 70;
                    d[p + 2] = 215 - k * 30;
                    continue;
                }
                const hx = world.heightAt(x + step, z) - world.heightAt(x - step, z);
                const hz = world.heightAt(x, z + step) - world.heightAt(x, z - step);
                const shade = Math.max(0.7, Math.min(1.18, 1 + (-hx * 0.5 - hz * 0.7) / step * 0.18));
                d[p] = Math.min(255, d[p] * shade);
                d[p + 1] = Math.min(255, d[p + 1] * shade);
                d[p + 2] = Math.min(255, d[p + 2] * shade);
            }
        }
        g.putImageData(img, 0, 0);
        return c.toDataURL('image/jpeg', 0.86);
    }

    layoutInfo() {
        return layout;
    }

    resize() {
        const w = this.canvas.clientWidth || window.innerWidth;
        const h = this.canvas.clientHeight || window.innerHeight;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
    }

    // ------------------------------------------------------------ what the page asks for

    start(touch = false) {
        if (this.mode === 'play') return;
        this.mode = 'play';
        this.input.enabled = true;
        this.audio.start();
        this.rig.yaw = this.player.yaw;
        this.rig.snap();
        this.say(touch ? 'Move with the stick on the left, drag on the right to look around.' : 'WASD or the arrow keys to walk. Click the world to look around with the mouse.');
    }

    setPaused(p) {
        this.paused = p;
        if (this.input) this.input.enabled = !p && this.mode === 'play';
        if (p) {
            this.input?.unlock();
            this.input?.down.clear();
        }
    }

    setView(v) {
        this.view = v;
        this.rig.first = v === 'first';
        this.character.setFirstPerson(v === 'first');
        if (v === 'first') this.quests.finish('firstperson');
    }

    toggleView() {
        this.setView(this.view === 'first' ? 'third' : 'first');
        this.hooks.onView?.(this.view);
    }

    setQuality(name) {
        if (!TIERS[name]) return;
        try {
            localStorage.setItem('village_quality_v1', name);
        } catch {
            /* fine */
        }
        this.hooks.onReload?.();
    }

    // 'simple' swaps in the built-in model; 'male' or 'female' picks the playable
    // character ('anime', from before there was a choice, means 'male').
    setOutfit(o) {
        this.wantSimple = o === 'simple';
        if (!this.wantSimple) this.playerKind = o === 'female' ? 'female' : 'male';
        const kind = this.playerKind || 'male';
        if (!this.wantSimple && !this.avatars?.[kind]) {
            this.loadPlayer(kind);
            return;
        }
        const next = this.wantSimple ? (this.simpleCharacter ||= new Character('blazer')) : this.avatars[kind];
        if (!next || next === this.character) return;
        this.scene.remove(this.character.root);
        this.character = next;
        this.scene.add(next.root);
        next.setFirstPerson(this.view === 'first');
    }

    teleport(x, z, face) {
        if (this.vehicle) this.exitVehicle();
        if (this.player.mode === 'fly') this.player.mode = 'walk';
        // Find clear ground near the spot.
        let tx = x;
        let tz = z;
        for (let k = 0; k < 24 && this.colliders.blocked(tx, tz, 0.6, this.world.heightAt(tx, tz)); k++) {
            const a = k * 2.4;
            tx = x + Math.cos(a) * (2 + k * 0.6);
            tz = z + Math.sin(a) * (2 + k * 0.6);
        }
        this.player.teleport(tx, tz);
        if (typeof face === 'number' && Number.isFinite(face)) {
            this.rig.yaw = face;
            this.player.yaw = face;
            this.rig.pitch = 0.15;
        } else if (face && Number.isFinite(face.x) && Number.isFinite(face.z)) {
            this.rig.yaw = Math.atan2(face.x - tx, face.z - tz);
            this.player.yaw = this.rig.yaw;
            this.rig.pitch = 0.15;
        }
        this.rig.snap();
        this.character.settle?.();
        this.animals.followTeleport?.(this.player.pos);
        this.audio.whoosh(1);
        this.fx.sparkle(tx, this.player.pos.y + 1, tz);
        this.quests.finish('teleport');
    }

    say(text) {
        this.hooks.onMessage?.(text);
    }

    // ------------------------------------------------------------ the frame

    loop() {
        if (this.disposed) return;
        this.raf = requestAnimationFrame(this.loop);
        const now = performance.now();
        const dt = Math.min(0.05, (now - this.last) / 1000);
        this.last = now;
        if (this.paused) return;
        U.uTime.value += dt;
        this.weather.update(dt);
        U.uWind.value.copy(this.weather.windVec);
        U.uWet.value = this.weather.wet;
        U.uCloudCover.value = this.weather.cover;
        U.uCloudOff.value.x += this.weather.windVec.x * dt * 0.0035;
        U.uCloudOff.value.y += this.weather.windVec.y * dt * 0.0035;
        this.scene.fog.color.set('#b9d8f2').lerp(new THREE.Color('#a9b4bf'), this.weather.wet * 0.8);
        this.lights.sun.intensity = 2.45 * (1 - this.weather.wet * 0.5);
        this.lights.hemi.color.set('#c4e4ff').lerp(new THREE.Color('#aab4c0'), this.weather.wet);

        if (this.mode === 'play') this.step(dt);
        else this.rig.update(dt, this.input, 'attract');

        const focus = this.mode === 'play' ? (this.vehicle ? this.vehicle.pos : this.player.pos) : this.camera.position;
        const pushes = [{ x: this.player.pos.x, z: this.player.pos.z, r: 1.1, k: this.vehicle || this.player.mode !== 'walk' ? 0 : 1 }];
        if (this.vehicle) pushes.push({ x: this.vehicle.pos.x, z: this.vehicle.pos.z, r: this.vehicle.kind === 'truck' ? 2.4 : 0, k: this.vehicle.kind === 'truck' ? 1.2 : 0 });
        if (this.player.mode === 'fly' && this.player.pos.y - this.world.heightAt(this.player.pos.x, this.player.pos.z) < 6) pushes.push({ x: this.player.pos.x, z: this.player.pos.z, r: 5, k: 0.8 });
        this.grass.update(focus, pushes);
        this.grassNear.update(focus, pushes);
        this.trod(dt);
        this.trail.update(dt);
        this.flowers.update(focus);
        this.petals.update(dt, focus);
        this.sky.update(dt, this.camera, this.weather);
        this.rain.update(this.camera, this.weather.rain);
        this.fx.update(dt);
        this.critters.update(dt, focus);
        this.villagers.update(dt, this.camera.position);
        this.animals.update(dt, this.camera.position);
        this.ripples.update(dt);
        this.village.update(U.uTime.value, this.weather.windVec);
        for (const c of this.cranes) {
            if (!c.visible) continue;
            c.rotation.y += dt * 0.8;
            c.position.y = c.userData.base + Math.sin(U.uTime.value * 1.5 + c.userData.i) * 0.25;
        }
        this.renderer.render(this.scene, this.camera);
        this.govern(dt);
    }

    step(dt) {
        const { input, player } = this;
        this.life.update(dt, input);
        if (input.take('view')) this.toggleView();
        if (input.take('map')) this.hooks.onOpen?.({ kind: 'map' });
        if (input.take('journal')) this.hooks.onOpen?.({ kind: 'journal' });
        if (input.take('tasks')) this.hooks.onOpen?.({ kind: 'tasks' });
        if (input.take('escape')) this.hooks.onOpen?.({ kind: 'escape' });

        // Camera first (movement is relative to it), then the player or the vehicle.
        this.rig.update(dt, input, 'play');
        const yaw = this.rig.facing();
        if (this.vehicle) {
            if (input.take('horn') && this.vehicle.kind === 'truck') this.audio.horn();
            this.vehicle.update(dt, input);
            this.vehicle.seatWorld(player.pos);
            player.pos.y -= 0.6;
            player.yaw = this.vehicle.yaw;
            player.mode = 'drive';
            player.speed = this.vehicle.speed;
            if (this.vehicle.kind === 'truck') this.quests.progress('drive', this.vehicle.driven);
            else this.quests.progress('boat', this.vehicle.driven);
        } else {
            player.update(dt, input, yaw, this.rig.pitch);
            this.villagers.pushOut(player.pos);
            this.animals.pushOut(player.pos);
        }
        for (const v of this.vehicles) if (v !== this.vehicle && (v.speed > 0.05 || v.airborne)) v.update(dt, null);

        // Interact: what the player is doing or could do (fishing, the garden, ...) comes first.
        const near = this.life.choose(this.nearest());
        if (input.take('act')) this.life.act(near) || this.act(near);

        // Pose and place the character.
        const ch = this.character;
        ch.root.position.copy(player.pos);
        ch.root.rotation.y = player.yaw;
        if (this.vehicle) {
            ch.root.rotation.set(this.vehicle.pitch, this.vehicle.yaw, this.vehicle.roll, 'YXZ');
        } else ch.root.rotation.set(0, player.yaw, 0);
        if (player.mode === 'swim') ch.root.position.y = Math.max(player.pos.y, WATER - 1.05);
        const steps = ch.animate(dt, { mode: player.mode, speed: player.speed, grounded: player.grounded, vy: player.vel.y, turn: player.turn, climb: player.climb, look: -this.rig.pitch * 0.5, ground: this.groundFn });
        player.stepsByFeet = !this.vehicle && !!ch.stepsByFeet;
        if (steps) for (let i = 0; i < steps.length; i++) player.footstep();
        const gh = player.ground(player.pos.x, player.pos.z, player.pos.y + 0.5).h;
        const above = player.pos.y - gh;
        this.shadow.visible = !this.vehicle && player.mode !== 'swim' && above < 30 && gh > WATER - 0.2;
        this.shadow.position.set(player.pos.x, gh + 0.05, player.pos.z);
        this.shadow.scale.setScalar(Math.max(0.3, 1 - above * 0.04));
        this.shadow.material.opacity = 0.32 * Math.max(0, 1 - above / 30);

        // Tasks that are about where you are.
        const st = player.stats;
        this.quests.progress('meadow', st.grassWalked);
        this.quests.progress('swim', st.swam);
        if (player.pos.y > this.sky.cloudLayer + 20) this.quests.finish('fly');
        if (layout.summit && Math.hypot(player.pos.x - layout.summit.x, player.pos.z - layout.summit.z) < 9 && Math.abs(player.pos.y - layout.summit.h) < 6) this.quests.finish('summit');
        const isl = layout.lake.island;
        if (Math.hypot(player.pos.x - isl.x, player.pos.z - isl.z) < isl.r * 0.8 && player.mode === 'walk' && player.grounded) this.quests.finish('island');
        if (this.weather.rain > 0.5 && !this.vehicle) this.quests.finish('rain');
        if (this.petals.under(player.pos) && player.mode === 'walk') {
            this.sakuraTime += dt;
            if (this.sakuraTime > 3) this.quests.finish('sakura');
        }
        for (const c of this.cranes) {
            if (!c.visible) continue;
            if (c.position.distanceTo(player.pos) < 2.4 || (this.vehicle && c.position.distanceTo(this.vehicle.pos) < 3.2)) {
                c.visible = false;
                this.quests.mark('cranes', c.userData.i);
                this.audio.collect();
                this.fx.sparkle(c.position.x, c.position.y, c.position.z);
                this.say(`Paper crane ${this.quests.count('cranes')} of 10`);
            }
        }

        // Sound around you.
        const waterNear = this.waterNearby(player.pos);
        this.audio.ambient(dt, {
            wind: this.weather.windSpeed,
            flying: player.mode === 'fly',
            speed: player.speed,
            altitude: Math.max(0, player.pos.y - gh),
            water: waterNear,
            rain: this.weather.rain,
            vehicle: this.vehicle?.kind || null,
            vehicleSpeed: this.vehicle?.speed || 0,
            throttle: this.vehicle ? Math.abs(this.vehicle.throttle) : 0,
            skid: this.vehicle?.slip || 0,
        });

        // The page's heads-up display, a few times a second.
        const now = performance.now();
        if (now - this.lastHud > 120) {
            this.lastHud = now;
            this.hooks.onHud?.({
                x: player.pos.x,
                z: player.pos.z,
                alt: Math.round(player.pos.y),
                heading: yaw,
                facing: player.yaw,
                mode: player.mode,
                vehicle: this.vehicle?.kind || null,
                speed: Math.round((this.vehicle ? this.vehicle.speed : player.speed) * 3.6),
                prompt: near ? { label: near.label, verb: near.verb } : null,
                weather: this.weather.label(),
                wind: Math.round(this.weather.windSpeed),
                view: this.view,
                locked: input.locked,
            });
        }
        input.endFrame();
    }

    // Marks a round patch of the meadow as grazed: the grass there grows short.
    shortGrass(x, z, r) {
        const { mask, P } = this.paint;
        const ctx = mask.getContext('2d');
        const cx = (x + HALF) * P;
        const cz = (z + HALF) * P;
        const rr = r * P;
        const ix = Math.max(0, Math.floor(cx - rr));
        const iz = Math.max(0, Math.floor(cz - rr));
        const w = Math.min(mask.width - ix, Math.ceil(rr * 2) + 1);
        const h = Math.min(mask.height - iz, Math.ceil(rr * 2) + 1);
        const img = ctx.getImageData(ix, iz, w, h);
        for (let j = 0; j < h; j++) {
            for (let i = 0; i < w; i++) {
                const d = Math.hypot(ix + i - cx, iz + j - cz);
                if (d > rr) continue;
                const p = (j * w + i) * 4;
                if (img.data[p + 1] < 60) img.data[p + 1] = 30;
            }
        }
        ctx.putImageData(img, ix, iz);
        this.maskTex.needsUpdate = true;
    }

    // Presses the grass where the player, the villagers, the animals and the truck's wheels go.
    trod(dt) {
        const T = this.trail;
        const p = this.player;
        if (this.mode === 'play' && !this.vehicle && p.mode === 'walk' && p.grounded) {
            const sp = Math.hypot(p.vel.x, p.vel.z);
            if (sp > 0.2) T.stamp(p.pos.x, p.pos.z, 0.5, Math.min(1, 0.55 + sp * 0.08), p.vel.x / sp, p.vel.z / sp);
        }
        if (this.vehicle?.kind === 'truck' && this.vehicle.speed > 0.5) {
            const v = this.vehicle;
            const fx = Math.sin(v.yaw);
            const fz = Math.cos(v.yaw);
            for (const [a, b] of [
                [0.65, 1.0],
                [-0.65, 1.0],
                [0.65, -0.9],
                [-0.65, -0.9],
            ]) T.stamp(v.pos.x + fz * a + fx * b, v.pos.z - fx * a + fz * b, 0.4, 1, fx, fz);
        }
        for (const v of this.villagers.list) if (v.walkSpeed > 0.2 && v.near < 60) T.stamp(v.pos.x, v.pos.z, 0.42, 0.8, Math.sin(v.yaw), Math.cos(v.yaw));
        for (const a of this.animals.list) if (a.speed > 0.2 && a.near < 60) T.stamp(a.pos.x, a.pos.z, a.sp.r * a.scale * 0.9, 0.9, Math.sin(a.yaw), Math.cos(a.yaw));
        // Raindrops make rings on water near you.
        if (this.weather.rain > 0.2) {
            const n = this.weather.rain * dt * 40;
            for (let i = 0; i < n || Math.random() < n - i; i++) {
                const x = p.pos.x + (Math.random() - 0.5) * 30;
                const z = p.pos.z + (Math.random() - 0.5) * 30;
                if (this.world.heightAt(x, z) < WATER - 0.05) this.ripples.add(x, z, 0.12 + Math.random() * 0.15);
                if (i > 6) break;
            }
        }
    }

    waterNearby(p) {
        if (!this._wn || performance.now() - this._wn.t > 400) {
            let n = 0;
            const dirs = 10;
            for (const r of [6, 14, 26]) {
                for (let i = 0; i < dirs; i++) {
                    const a = (i / dirs) * Math.PI * 2;
                    if (this.world.heightAt(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r) < WATER) n += r === 6 ? 2 : r === 14 ? 1.3 : 0.7;
                }
            }
            this._wn = { t: performance.now(), v: Math.min(1, n / 18) };
        }
        return this._wn.v;
    }

    nearest() {
        const p = this.player.pos;
        if (this.vehicle) return { kind: 'exit', label: this.vehicle.kind === 'truck' ? 'Kei truck' : 'Boat', verb: 'Get out' };
        let best = null;
        let bd = 1e9;
        for (const v of this.vehicles) {
            const d = Math.hypot(v.pos.x - p.x, v.pos.z - p.z);
            const reach = v.kind === 'truck' ? 3.2 : 3.6;
            if (d < reach && d < bd && Math.abs(v.pos.y - p.y) < 3) {
                bd = d;
                best = { kind: 'vehicle', vehicle: v, label: v.kind === 'truck' ? 'Kei truck' : 'Boat', verb: v.kind === 'truck' ? 'Drive' : 'Take the boat' };
            }
        }
        if (best) return best;
        const npc = this.villagers.nearest(p);
        if (npc) return { kind: 'npc', npc, label: `${npc.def.name} · ${npc.def.role}`, verb: 'Talk' };
        const pet = this.animals.nearest(p);
        if (pet) return { kind: 'animal', animal: pet, label: pet.label, verb: pet.verb };
        for (const pl of this.places) {
            if (pl.quiet) continue;
            const d = Math.hypot(pl.x - p.x, pl.z - p.z);
            if (d < pl.r && d < bd && Math.abs(pl.y - p.y) < 4) {
                bd = d;
                best = { ...pl, kind: pl.kind, place: pl };
            }
        }
        return best;
    }

    act(near) {
        if (!near) return;
        if (near.kind === 'exit') return this.exitVehicle();
        if (near.kind === 'vehicle') return this.enterVehicle(near.vehicle);
        if (near.kind === 'npc') {
            const line = near.npc.say();
            this.audio.hello?.(near.npc.def.id);
            this.quests.mark('villagers', near.npc.def.id);
            this.hooks.onTalk?.(line);
            return;
        }
        if (near.kind === 'animal') {
            const a = near.animal;
            a.pet(this.player);
            this.quests.mark('pets', a.kind);
            return;
        }
        const pl = near.place;
        if (pl.kind === 'vending') {
            this.audio.clunk();
            this.quests.finish('drink');
            const drinks = ['a cold ramune', 'a can of green tea', 'a peach soda', 'a cold coffee', 'a melon soda'];
            this.say(`You bought ${drinks[Math.floor(Math.random() * drinks.length)]}. Refreshing.`);
            return;
        }
        if (pl.kind === 'notes') {
            this.audio.bell();
            this.quests.finish('bell');
        }
        if (pl.kind === 'about') this.quests.finish('home');
        if (pl.kind === 'experience') this.quests.finish('board');
        if (pl.kind === 'skills') this.quests.finish('skills');
        if (pl.kind === 'contact') this.quests.finish('post');
        if (pl.kind === 'project') this.quests.mark('workshops', pl.key);
        this.hooks.onOpen?.({ kind: pl.kind, place: pl });
    }

    enterVehicle(v) {
        if (this.player.mode === 'fly') return;
        this.vehicle = v;
        this.player.mode = 'drive';
        this.shadow.visible = false;
        this.say(v.kind === 'truck' ? 'W to drive, S to brake and reverse, A and D to steer, Space for the handbrake, H for the horn' : 'W for the motor, A and D to steer');
        this.audio.thud(0.2);
    }

    exitVehicle() {
        const v = this.vehicle;
        if (!v) return;
        this.vehicle = null;
        const { rx, rz } = v.axes();
        // Step out on the driver's side, or the other if that is blocked or wet.
        const tries = [
            [-rx * 1.8, -rz * 1.8],
            [rx * 1.8, rz * 1.8],
            [Math.sin(v.yaw) * 3.2, Math.cos(v.yaw) * 3.2],
        ];
        let done = false;
        for (const [dx, dz] of tries) {
            const x = v.pos.x + dx;
            const z = v.pos.z + dz;
            const g = this.player.ground(x, z);
            if (!this.colliders.blocked(x, z, 0.4, g.h) && (v.kind === 'truck' || g.h > WATER - 0.6)) {
                this.player.pos.set(x, Math.max(g.h, v.pos.y), z);
                done = true;
                break;
            }
        }
        if (!done) this.player.pos.set(v.pos.x - rx * 1.8, v.pos.y + 0.2, v.pos.z - rz * 1.8);
        this.player.vel.set(v.vel.x * 0.3, 0, v.vel.y * 0.3);
        this.player.mode = 'walk';
        this.player.grounded = false;
        if (WATER - this.player.ground(this.player.pos.x, this.player.pos.z).h > 1.3) this.player.mode = 'swim';
    }

    // Keeps the frame rate up: first fewer pixels, then less grass.
    govern(dt) {
        this.frameTimes.push(dt);
        if (this.frameTimes.length < 90) return;
        const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
        this.frameTimes.length = 0;
        const base = Math.min(window.devicePixelRatio || 1, this.tier.dpr);
        if (avg > 1 / 40) {
            if (this.dprScale > 0.6) this.dprScale -= 0.15;
            else if (this.grassScale === undefined || this.grassScale > 0.4) {
                this.grassScale = (this.grassScale ?? 1) - 0.2;
                this.grass.setDensity(this.grassScale);
                this.grassNear.setDensity(this.grassScale);
            }
        } else if (avg < 1 / 58 && this.dprScale < 1) {
            this.dprScale = Math.min(1, this.dprScale + 0.1);
        }
        const target = Math.max(0.6, base * this.dprScale);
        if (Math.abs(this.renderer.getPixelRatio() - target) > 0.01) {
            this.renderer.setPixelRatio(target);
            this.resize();
        }
    }

    dispose() {
        this.disposed = true;
        cancelAnimationFrame(this.raf);
        this.life?.dispose();
        window.removeEventListener('resize', this.onResize);
        document.removeEventListener('visibilitychange', this.onVisibility);
        this.input?.dispose();
        this.audio?.stop();
        this.scene?.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
                const mats = Array.isArray(o.material) ? o.material : [o.material];
                mats.forEach((m) => {
                    for (const k of Object.keys(m)) if (m[k] && m[k].isTexture) m[k].dispose();
                    m.dispose();
                });
            }
        });
        this.renderer?.dispose();
    }
}
