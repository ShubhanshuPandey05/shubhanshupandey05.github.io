import {
    CanvasTexture,
    Color,
    DirectionalLight,
    Group,
    HemisphereLight,
    Matrix4,
    NeutralToneMapping,
    PerspectiveCamera,
    Quaternion,
    Raycaster,
    Scene,
    SpotLight,
    SRGBColorSpace,
    Vector2,
    Vector3,
    WebGLRenderer,
    Mesh,
    BoxGeometry,
    MeshBasicMaterial,
} from 'three';
import { makeAuto } from './auto';
import { beyond, cut } from './cells';
import { createDrive } from './drive';
import { makeBeam, makeHalos, makePuffs } from './effects';
import { createGovernor } from './governor';
import { setDetail } from './kit';
import { isLow, isWide, region } from './layout';
import { U, cotton, forgetMaterials, lacquer, studio, toyMesh } from './material';
import { Place, hopOf } from './place';
import { ballGeometry, roadGeometry } from './planet';
import { planRoute } from './route';
import { makeDiamond, scatter } from './scatter';
import { createSigns, signGeometry, signMaterial } from './signs';
import { makeClouds, makePlane } from './sky';

/*
 * The world: one planet, one auto, one camera. The page tells it where along the road the
 * reader is (tour), whether it is night, and which case study is open; everything else
 * (easing, wheels, lights, what is worth drawing) happens here.
 *
 * Nothing is loaded from the network. `build()` makes the toys in small steps, so the
 * loader can turn while it works.
 */
const DEG = Math.PI / 180;
const FOV = 24; // a long lens, so the planet reads as a toy on a table
const CHASE = 38; // a wider one behind the wheel
export const AUTO = 1.42; // how big the auto is next to its surroundings

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
const pause = () => new Promise((r) => setTimeout(r, 0));

const DAY = {
    key: new Color('#fff1da'),
    keyPower: 2.7,
    env: 0.82,
    ground: new Color('#b8743f'),
    fill: 0.35,
    studio: {
        top: '#fffaf0',
        horizon: '#ffe3ad',
        floor: '#c07a46',
        boxes: [
            { at: [-14, 22, 16], size: [14, 9], color: '#ffffff', power: 9 },
            { at: [22, 14, 6], size: [5, 16], color: '#fff2dc', power: 5 },
            { at: [0, 16, -24], size: [30, 5], color: '#ffffff', power: 4 },
        ],
    },
};
const NIGHT = {
    key: new Color('#9fb0ff'),
    keyPower: 1.15,
    env: 0.62,
    ground: new Color('#3a1550'),
    fill: 0.5,
    studio: {
        top: '#241a5c',
        horizon: '#6a3a8c',
        floor: '#1c0f2e',
        boxes: [
            { at: [-14, 22, 16], size: [12, 8], color: '#c9d4ff', power: 4.5 },
            { at: [22, 8, 8], size: [5, 14], color: '#ffb060', power: 2.6 },
            { at: [0, 16, -24], size: [30, 4], color: '#8f8cff', power: 2.4 },
        ],
    },
};

// Three settings, from the bare minimum to every trimming. The governor moves along this
// list when frames take too long, and remembers where it stopped (a "!" means for good).
const TIERS = [
    { dpr: 1, shadow: 1024, coat: false, every: 2 },
    { dpr: 1.35, shadow: 1024, coat: true, every: 1 },
    { dpr: 2, shadow: 2048, coat: true, every: 1 },
];
const TIER_KEY = 'rk_tier_v1';
const rememberedTier = () => {
    try {
        const said = sessionStorage.getItem(TIER_KEY) || '';
        const v = parseInt(said, 10);
        return { tier: Number.isInteger(v) ? clamp(v, 0, 2) : null, settled: said.endsWith('!') };
    } catch {
        return { tier: null, settled: false };
    }
};

export const createWorld = (canvas, { night = false, still = false, tier: forced = null } = {}) => {
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false });
    renderer.toneMapping = NeutralToneMapping;
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;

    const small = Math.min(window.innerWidth, window.innerHeight) < 600;
    setDetail(small ? 0.75 : 1);
    const remembered = rememberedTier();
    let tier = forced ?? remembered.tier ?? (small ? 1 : 2);

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 1, 160);
    const listeners = { frame: new Set(), near: new Set(), bump: new Set(), home: new Set(), tired: new Set() };
    const emit = (name, ...args) => listeners[name].forEach((fn) => fn(...args));

    const key = new DirectionalLight(DAY.key, DAY.keyPower);
    key.castShadow = true;
    key.shadow.normalBias = 0.03;
    key.shadow.bias = -0.0004;
    key.shadow.radius = 2.6;
    Object.assign(key.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: 1, far: 70 });
    const fill = new HemisphereLight(DAY.key, DAY.ground, DAY.fill);
    const headlamp = new SpotLight('#ffcf85', 0, 11, 0.5, 0.85, 1.1);
    scene.add(key, key.target, fill, headlamp, headlamp.target);

    const planet = new Group();
    const pivot = new Group(); // carries the auto along the horizon
    scene.add(planet, pivot);
    const auto = makeAuto();
    auto.group.scale.setScalar(AUTO);
    pivot.add(auto.group);
    const beam = makeBeam();
    beam.position.set(0.93, 0.52, 0);
    auto.body.add(beam);

    const state = {
        ready: false,
        dead: false,
        time: 0,
        R: 18,
        route: null,
        places: [],
        // The tour: where the page wants us, and where we are.
        want: { from: 0, to: 0, mix: 0, hold: 0 },
        angle: 0,
        car: 0,
        speed: 0,
        face: 0, // which way the auto points: 0 forward, PI back
        faceWant: 0,
        backFor: 0,
        pitch: 0,
        pitchSpin: 0,
        travelled: 0,
        night: night ? 1 : 0,
        nightWant: night ? 1 : 0,
        dayLight: null,
        focus: null,
        focusMix: 0,
        focusView: null,
        whole: 0, // 1: the camera shows the whole planet (the intro)
        spin: 0, // extra turns, used by the intro
        look: { x: 0, y: 0, tx: 0, ty: 0 },
        drive: null, // somebody has taken the wheel (see drive.js)
        driveMix: 0,
        afar: 0, // 1: the planet is seen as a whole, clouds and all
        still,
        shake: 0,
        lamp: 1, // the headlight, 0 to 1
        planeAt: -0.55,
    };

    let env = { day: null, night: null };
    let signs = null;
    let signMat = null;
    let clouds = null;
    let plane = null;
    let halos = null;
    let puffs = null;
    let width = 1;
    let height = 1;
    let fit = 1; // the height that is always visible: a phone's toolbars cover the rest
    const hotMeshes = [];
    const pieces = []; // of the road and the scenery, see cells.js
    const garbage = [];

    /* ---------- Making the world ---------- */

    const applyTier = () => {
        const t = TIERS[tier];
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, t.dpr));
        renderer.setSize(width, height, false);
        if (key.shadow.mapSize.x !== t.shadow) {
            key.shadow.mapSize.set(t.shadow, t.shadow);
            key.shadow.map?.dispose();
            key.shadow.map = null;
        }
        const m = lacquer();
        const coat = t.coat ? 1 : 0;
        if (m.clearcoat !== coat) {
            m.clearcoat = coat;
            m.roughness = t.coat ? 0.46 : 0.36;
            m.needsUpdate = true;
        }
        if (halos) halos.material.uniforms.uScale.value = (renderer.getPixelRatio() * height) / (2 * Math.tan((FOV * DEG) / 2));
        renderer.shadowMap.needsUpdate = true;
    };

    const build = async (content, onProgress = () => {}) => {
        const route = planRoute(content);
        state.route = route;
        state.R = route.R;
        U.uRadius.value = route.R;
        const total = route.stops.length + 4;
        let done = 0;
        const step = async () => {
            done += 1;
            onProgress(done / total);
            await pause();
            return state.dead;
        };

        env.day = studio(renderer, DAY.studio);
        env.night = studio(renderer, NIGHT.studio);
        setLight(true);
        const { R } = route;
        pieces.push(...cut(roadGeometry(R), 18).map((g) => toyMesh(g, { cast: false })));
        planet.add(toyMesh(ballGeometry(R), { cast: false }), ...pieces);
        auto.group.position.y = R;
        if (await step()) return;

        signs = createSigns();
        signMat = signMaterial(signs.texture);
        const lamps = [];
        const add = (place) => {
            place.finish();
            if (place.signs.length) {
                const mesh = toyMesh(signGeometry(place.signs), { cast: false, material: signMat });
                mesh.renderOrder = 1;
                place.group.add(mesh);
            }
            lamps.push(...place.lamps);
            pieces.push(...place.pieces);
            planet.add(place.group);
            state.places.push(place);
        };
        for (const stop of route.stops) {
            if (!stop.make.build) {
                stop.place = route.stops[route.stops.indexOf(stop) - 1].place;
                continue;
            }
            const place = new Place(R, stop.angle, stop.id, state.places.length + 1);
            place.reach = stop.span / 2 + 2;
            stop.make.build(place, { content, signs, auto, item: stop.item, index: stop.index, garbage });
            stop.place = place;
            add(place);
            if (await step()) return;
        }
        for (const place of scatter(R, route, state.places.length + 1)) add(place);
        const gem = makeDiamond(R);
        planet.add(gem);
        garbage.push(gem.material);
        if (await step()) return;

        clouds = makeClouds(R);
        plane = makePlane(R, `${content.title}  ·  ${content.city}`).finish(CanvasTexture, SRGBColorSpace);
        halos = makeHalos(lamps);
        planet.add(halos);
        puffs = makePuffs(planet);
        scene.add(clouds.group, plane.pivot);
        garbage.push(plane);

        const box = new BoxGeometry(1, 1, 1);
        const ghost = new MeshBasicMaterial();
        garbage.push(box, ghost);
        state.places.forEach((p) =>
            p.hots.forEach(({ m, size, id }) => {
                const mesh = new Mesh(box, ghost);
                mesh.visible = false;
                mesh.matrixAutoUpdate = false;
                mesh.matrix.copy(m).multiply(new Matrix4().makeTranslation(0, size[1] / 2, 0)).multiply(new Matrix4().makeScale(...size));
                mesh.userData.id = id;
                planet.add(mesh);
                hotMeshes.push(mesh);
            })
        );
        const cab = new Mesh(box, ghost);
        cab.visible = false;
        cab.position.set(-0.05, 0.95, 0);
        cab.scale.set(2.1, 1.9, 1.1);
        cab.userData.id = 'auto';
        auto.group.add(cab);
        hotMeshes.push(cab);
        applyTier();
        if (await step()) return;

        // Compile every shader now, so nothing stutters on the first ride.
        U.uUp.value.fill(1);
        state.places.forEach((p) => {
            p.group.visible = true;
            p.onView?.(isWide(width, fit));
        });
        pose();
        if (renderer.compileAsync) await renderer.compileAsync(scene, camera).catch(() => {});
        if (state.dead) return;
        state.ready = true;
        snap();
        onProgress(1);
    };

    /* ---------- Light ---------- */

    const _sky = new Color();
    const _dusk = new Color('#7a6bb0');
    const setLight = (first = false) => {
        const n = state.night;
        const wantNight = n > 0.5;
        const map = wantNight ? env.night : env.day;
        if (map && (first || scene.environment !== map.texture)) scene.environment = map.texture;
        // The sun goes down on one side and the moon comes up on the other: brightness dips
        // to nothing in the middle, which hides the switch.
        const dip = Math.abs(n - 0.5) * 2;
        const side = wantNight ? NIGHT : DAY;
        const level = smoother(clamp(dip, 0, 1));
        key.color.copy(side.key);
        key.intensity = side.keyPower * level;
        scene.environmentIntensity = side.env * mix(0.4, 1, level);
        const swing = wantNight ? (1 - n) * 2 : -n * 2; // -1 … 0 … 1 through the change
        const az = swing * 1.1;
        key.position.set(-9 * Math.cos(az) - 12 * Math.sin(az), state.R + 16 - Math.abs(swing) * 11, 12 * Math.cos(az) + 9 * Math.sin(az));
        key.target.position.set(0, state.R - 1, -0.5);
        fill.color.copy(state.dayLight ? _sky.set(state.dayLight).lerp(side.key, 0.4) : side.key);
        fill.groundColor.copy(side.ground);
        fill.intensity = side.fill;
        headlamp.intensity = 34 * n * state.lamp;
        cotton().emissiveIntensity = mix(0.42, 0.05, n);
        cotton().color.set('#ffffff').lerp(_dusk, n);
        U.uNight.value = n;
    };

    /* ---------- The camera ---------- */

    const poseA = {};
    const poseB = {};
    const poseC = {};
    const now = { x: 0, y: 0, z: 0, d: 30, pitch: 10, yaw: 0, sx: 0, sy: 0, fov: FOV };
    const chase = { x: 0, y: 1.2, z: 0, d: 13.5, pitch: 25, yaw: 0, sx: 0, sy: -0.12, car: 0, fov: CHASE };

    // Turn "show this box in that part of the screen" into a camera.
    const frame = (view, kind, out) => {
        const r = region(kind, width, fit);
        let v = r.wide ? view.wide : view.tall || view.wide;
        // On a phone lying on its side the auto stands closer to the building.
        if (kind === 'stop' && isLow(width, fit)) v = { ...v, w: v.w * 1.2, car: v.car + 1.1 };
        const tan = Math.tan((FOV * DEG) / 2);
        const rw = Math.max(40, r.x1 - r.x0);
        const rh = Math.max(40, r.y1 - r.y0);
        out.d = Math.max((v.h * height) / (2 * tan * rh), (v.w * height) / (2 * tan * rw));
        out.x = v.x;
        out.y = v.y;
        out.z = v.z ?? -1.5;
        out.pitch = v.pitch ?? 9;
        out.yaw = v.yaw ?? 0;
        out.sx = ((r.x0 + r.x1) / width) - 1;
        out.sy = 1 - (r.y0 + r.y1) / height;
        out.car = v.car ?? 0;
        out.fov = FOV;
        return out;
    };
    const wholeView = () => {
        const s = state.R * 2 + 9;
        return { wide: { x: 0, y: -state.R + 1.2, z: 0, w: s, h: s, pitch: 13, yaw: 0 }, tall: { x: 0, y: -state.R + 1.2, z: 0, w: s, h: s, pitch: 13, yaw: 0 } };
    };
    const blend = (a, b, t, out) => {
        ['x', 'y', 'z', 'pitch', 'yaw', 'sx', 'sy', 'car', 'fov'].forEach((k) => (out[k] = mix(a[k] ?? 0, b[k] ?? 0, t)));
        out.d = Math.exp(mix(Math.log(a.d), Math.log(b.d), t));
        return out;
    };

    const _target = new Vector3();
    const _q = new Quaternion();
    const _v = new Vector3();
    const Z = new Vector3(0, 0, 1);

    const applyCamera = () => {
        const { x, y, z, d, sx, sy } = now;
        const pitch = (now.pitch + state.look.y * 2.4) * DEG;
        const yaw = (now.yaw + state.look.x * 4.2) * DEG;
        _target.set(x, state.R + y, z);
        camera.position.set(_target.x + Math.sin(yaw) * Math.cos(pitch) * d, _target.y + Math.sin(pitch) * d, _target.z + Math.cos(yaw) * Math.cos(pitch) * d);
        if (state.shake > 0.001) camera.position.y += Math.sin(state.time * 60) * state.shake * 0.08;
        camera.fov = now.fov;
        camera.up.set(0, 1, 0);
        camera.lookAt(_target);
        camera.near = Math.max(0.5, d - state.R * 1.4 - 12);
        camera.far = d + state.R * 2.4 + 20;
        camera.updateProjectionMatrix();
        camera.projectionMatrix.elements[8] = -sx;
        camera.projectionMatrix.elements[9] = -sy;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    };

    // Work out the angle of the planet and the camera for where the page is.
    const goal = { angle: 0, car: 0 };
    const pose = () => {
        const { route, want } = state;
        const a = route.stops[want.from];
        const b = route.stops[want.to];
        const t = want.mix;
        const e = smoother(t);
        frame(a.make.view || wholeView(), a.make.region || 'stop', poseA);
        if (a !== b) frame(b.make.view || wholeView(), b.make.region || 'stop', poseB);
        const m = a === b ? Object.assign(poseC, poseA) : blend(poseA, poseB, e, poseC);
        // Lean back a little on the way, to see the road ahead.
        const away = Math.sin(Math.PI * t);
        if (a !== b) {
            m.d *= 1 + away * 0.16;
            m.pitch += away * 2.2;
        }
        // While parked the auto creeps along a little; it leaves from the far end of that.
        const creep = (s) => (s.make.drift ?? 0.55) / state.R;
        goal.angle = a === b ? a.angle + want.hold * creep(a) : mix(a.angle + creep(a), b.angle - creep(b), e);
        goal.car = m.car + (a === b ? want.hold : mix(1, -1, e)) * 0.2;
        if (state.focusMix > 0.0005 && state.focusView) blend(m, state.focusView, smoother(state.focusMix), m);
        if (state.whole > 0.0005) blend(m, frame(wholeView(), 'full', poseB), smoother(clamp(state.whole, 0, 1)), m);
        if (state.driveMix > 0.0005 && state.drive) {
            const { drive } = state;
            chase.yaw = drive.look;
            chase.x = Math.cos(drive.heading) * 1.6;
            chase.z = -Math.sin(drive.heading) * 1.6;
            chase.y = 1.2 + drive.lift * 0.5;
            chase.d = (width < height ? 17 : 13.5) + Math.abs(drive.v) * 0.14;
            blend(m, chase, smoother(state.driveMix), m);
        }
        Object.assign(now, m);
    };

    // Jump to the goal without travelling there.
    const snap = () => {
        if (!state.route) return;
        pose();
        state.angle = goal.angle;
        state.car = goal.car;
        state.speed = 0;
        draw(0, true);
    };

    /* ---------- One frame ---------- */

    const governor = createGovernor({
        tier,
        settled: forced !== null || remembered.settled,
        change(next, settled) {
            tier = next;
            try {
                sessionStorage.setItem(TIER_KEY, `${tier}${settled ? '!' : ''}`);
            } catch {
                /* private mode: measure again next time */
            }
            applyTier();
        },
        tired: () => emit('tired'),
    });

    const turnPlanet = () => {
        if (state.drive) planet.quaternion.setFromAxisAngle(Z, -state.drive.carry).multiply(state.drive.q);
        else planet.quaternion.setFromAxisAngle(Z, state.angle + state.spin);
    };

    let puffWait = 0;
    const moveAuto = (dt) => {
        const { R, drive } = state;
        const lean = drive ? drive.carry : state.car / R;
        const travel = state.angle * R + state.car;
        const ds = drive ? drive.v * dt : travel - (state.lastTravel ?? travel);
        state.lastTravel = travel;
        const v = dt > 0 ? ds / dt : 0;
        const before = state.speed;
        state.speed += (v - state.speed) * damp(12, dt);
        const s = state.speed;
        if (drive) state.faceWant = 0;
        else {
            // Going back up the page for a moment turns the auto round.
            state.backFor = s < -1.2 ? state.backFor + dt : s > 0.6 ? 0 : state.backFor;
            state.faceWant = state.backFor > 0.12 ? 1 : 0;
        }
        const turning = state.faceWant - state.face;
        state.face += turning * damp(7, dt);
        pivot.rotation.z = -lean;
        const flip = state.face * Math.PI;
        auto.group.rotation.y = flip + (drive ? drive.heading : 0);
        auto.group.position.y = R + Math.sin(clamp(state.face, 0, 1) * Math.PI) * 0.35 + (drive ? drive.lift : 0);
        // The body leans on its springs.
        const push = clamp((s - before) * 0.9, -1.4, 1.4) * (state.faceWant ? -1 : 1);
        state.pitchSpin += (-state.pitch * 190 - state.pitchSpin * 13 + push * 26) * Math.min(dt, 0.033);
        state.pitch += state.pitchSpin * Math.min(dt, 0.033);
        const going = Math.min(1, Math.abs(s) / 6);
        const idle = state.still ? 0 : Math.sin(state.time * 34) * 0.0035 + Math.sin(state.time * 13 + state.travelled * 5) * 0.012 * going;
        auto.body.rotation.z = clamp(state.pitch * 0.5, -0.16, 0.16);
        auto.body.rotation.x = drive ? drive.tilt : 0; // three wheels: it leans out of a bend
        auto.body.position.y = idle + hopOf(_v.copy(U.uHonkAt.value), 0.3) * 0.8;
        const roll = (ds / 0.215 / AUTO) * (state.faceWant ? -1 : 1);
        state.travelled += ds;
        auto.wheels.forEach((w) => (w.rotation.z -= roll));
        if (puffs && !state.still) {
            puffWait -= dt * (0.4 + going * 2.4);
            if (going > 0.12 && puffWait <= 0) {
                puffWait = 0.2;
                auto.group.updateWorldMatrix(true, false);
                _v.set(-0.95, 0.2, 0).applyMatrix4(auto.group.matrixWorld);
                planet.worldToLocal(_v);
                puffs.drop(_v, _v.clone().normalize());
            }
            puffs.update(dt);
        }
    };

    const _view = new Vector3();
    const _eye = new Vector3();
    const cull = (dt) => {
        // Hide what is over the horizon, or well outside the picture.
        const tan = Math.tan((now.fov * DEG) / 2);
        const halfW = tan * (width / height) * now.d;
        const shift = -now.sx * halfW;
        const at = clamp((now.x + shift) / state.R, -1.5, 1.5);
        const span = now.d > state.R * 2.2 ? 4 : Math.asin(clamp((halfW + 2) / state.R, 0, 1));
        _view.set(Math.sin(at), Math.cos(at), 0).applyQuaternion(_q.copy(planet.quaternion).invert());
        // Only the places we are at, or on our way to, stand up; the rest wait inside the
        // planet, which keeps the sky behind the text clear. Seen from afar, all of them stand.
        const { stops } = state.route;
        const here = stops[state.want.from].place;
        const next = stops[state.want.to].place;
        const far = stops[state.want.to].make.whole ? (state.want.from === state.want.to ? 1 : state.want.mix) : 0;
        const all = state.drive || state.whole > 0.02 || far > 0.2;
        state.afar = clamp(Math.max(far * 1.6 - 0.6, state.whole * 1.6 - 0.6, state.driveMix), 0, 1);
        const up = U.uUp.value;
        state.places.forEach((p) => {
            const away = Math.acos(clamp(p.up.dot(_view), -1, 1));
            p.near = clamp(1 - (away * state.R - p.reach * 0.55) / 6, 0, 1);
            const on = all || p.always || (p === here && state.want.mix < 0.62) || (p === next && state.want.mix > 0.3);
            up[p.index] = dt ? clamp(up[p.index] + (on ? dt / 0.95 : -dt / 0.5), 0, 1) : on ? 1 : 0;
            p.group.visible = up[p.index] > 0.001 && (state.drive ? away < 1.45 : away < span + p.reach / state.R + 0.06);
        });
    };

    const draw = (dt, force = false) => {
        if (!state.route) return;
        U.uTime.value = state.time;
        turnPlanet();
        moveAuto(dt);
        planet.updateMatrixWorld();
        cull(dt);
        state.places.forEach((p) => p.group.visible && p.update(state.time, dt, p.near));
        if (clouds) {
            clouds.group.rotation.z = (state.angle + state.spin) * 0.62 + state.time * 0.004;
            clouds.update(state.time, state.afar, state.driveMix);
        }
        if (plane) {
            plane.pivot.visible = state.afar > 0.5;
            if (plane.pivot.visible) plane.update(state.time, state.planeAt);
        }
        // Dipped where the auto stands close to something with small print on it.
        const stop = state.route.stops[state.want.mix < 0.5 ? state.want.from : state.want.to];
        const lamp = state.drive ? 1 : (stop.make.beam ?? 1);
        state.lamp += (lamp - state.lamp) * (dt ? damp(4, dt) : 1);
        beam.material.uniforms.uPower.value = state.lamp;
        beam.visible = state.night > 0.02;
        auto.group.updateWorldMatrix(true, true);
        headlamp.position.set(0.95, 0.62, 0).applyMatrix4(auto.group.matrixWorld);
        headlamp.target.position.set(5, 0.35, 0).applyMatrix4(auto.group.matrixWorld);
        setLight();
        applyCamera();
        _eye.copy(camera.position).applyQuaternion(_q.copy(planet.quaternion).invert());
        pieces.forEach((m) => (m.visible = !beyond(m.geometry.userData, _eye, state.R)));
        const every = TIERS[tier].every;
        renderer.shadowMap.autoUpdate = every === 1;
        if (every > 1) renderer.shadowMap.needsUpdate = force || renderer.info.render.frame % every === 0;
        renderer.render(scene, camera);
        emit('frame', state);
    };

    // `real`: how long the last frame truly took, also when it was too long to animate.
    const tick = (dt, real = dt) => {
        if (!state.ready || state.dead) return;
        dt = Math.min(dt, 0.1);
        state.time += dt;
        U.uHonk.value += dt;
        state.shake *= Math.exp(-dt * 7);
        state.night += clamp(state.nightWant - state.night, -dt / 1.1, dt / 1.1);
        state.focusMix = clamp(state.focusMix + (state.focus ? dt : -dt) / 1.15, 0, 1);
        const l = state.look;
        l.x += (l.tx - l.x) * damp(3.2, dt);
        l.y += (l.ty - l.y) * damp(3.2, dt);
        state.planeAt += dt * 0.03;
        if (state.planeAt > 0.95) state.planeAt = -1.15;
        pose();
        state.angle += (goal.angle - state.angle) * damp(7.5, dt);
        state.car += (goal.car - state.car) * damp(7.5, dt);
        if (state.drive) {
            const { drive } = state;
            state.driveMix = clamp(state.driveMix + (drive.leaving ? -dt / 1.2 : dt / 1.3), 0, 1);
            const busy = drive.step(dt, goal);
            if (!busy && state.driveMix <= 0) {
                // Back on the road: the tour takes over from exactly here.
                state.drive = null;
                state.angle = goal.angle;
                state.car = goal.car;
                state.lastTravel = state.angle * state.R + state.car;
                emit('home');
            }
        }
        draw(dt);
        governor(real);
    };

    /* ---------- What the page can do ---------- */

    const ray = new Raycaster();
    const mouse = new Vector2();
    const world = {
        state,
        canvas,
        renderer,
        scene,
        camera,
        planet,
        auto,
        key,
        build,
        tick,
        snap,
        on(name, fn) {
            listeners[name].add(fn);
            return () => listeners[name].delete(fn);
        },
        // Redraw one still frame (reduced motion, or while the loop is stopped).
        redraw() {
            if (!state.ready) return;
            pose();
            if (state.still) {
                state.angle = goal.angle;
                state.car = goal.car;
            }
            draw(0, true);
        },
        resize(w, h, visible = h) {
            width = Math.max(1, w);
            height = Math.max(1, h);
            fit = Math.max(1, visible);
            camera.aspect = width / height;
            applyTier();
            state.places.forEach((p) => p.onView?.(isWide(width, fit)));
            if (state.focus) world.focus(state.focus);
            if (state.ready) world.redraw();
        },
        tour(from, to, mixed, hold = 0) {
            Object.assign(state.want, { from, to, mix: mixed, hold });
        },
        look(x, y) {
            state.look.tx = x;
            state.look.ty = y;
        },
        setNight(on, instant = false) {
            state.nightWant = on ? 1 : 0;
            if (instant || state.still) state.night = state.nightWant;
        },
        setSky(colour) {
            state.dayLight = colour;
        },
        // Where the planet's outline and its pole are on the screen while all of it is in view.
        globe() {
            const v = frame(wholeView(), 'full', {});
            const p = v.pitch * DEG;
            const lens = height / 2 / Math.tan((v.fov * DEG) / 2);
            const over = v.y + state.R; // the camera looks a little above the middle
            const deep = v.d + over * Math.sin(p);
            const row = (up, depth) => height / 2 - (up / depth) * lens - (v.sy * height) / 2;
            return {
                x: (width / 2) * (1 + v.sx),
                y: row(-over * Math.cos(p), deep),
                r: lens * Math.tan(Math.asin(state.R / Math.hypot(deep, over * Math.cos(p)))),
                pole: row(-over * Math.cos(p) - state.R * Math.sin(p), deep - state.R * Math.cos(p)),
                lean: goal.car / state.R, // how far from the very top the auto stands
            };
        },
        // How far the toys have popped up out of the planet (the opening plays with this).
        pop(v) {
            U.uPop.value = v;
        },
        place(id) {
            return state.route?.stops.find((s) => s.id === id)?.place || null;
        },
        indexOf(id) {
            return state.route ? state.route.stops.findIndex((s) => s.id === id) : -1;
        },
        // Move in on one place while its case study is open.
        focus(id) {
            const stop = id && state.route?.stops.find((s) => s.id === id);
            state.focus = stop ? id : null;
            if (state.still) state.focusMix = stop ? 1 : 0;
            if (!stop) return;
            const close = stop.make.close || stop.make.view;
            state.focusView = frame(close, 'case', state.focusView || {});
        },
        // Take the wheel. The tour waits; drive.input says where to go.
        drive() {
            if (!state.ready || state.drive) return state.drive;
            const solids = state.places.flatMap((p) => p.solids);
            state.drive = createDrive({
                R: state.R,
                angle: state.angle,
                lean: state.car / state.R,
                face: state.face,
                solids: () => solids,
                stops: state.route.stops,
                onNear: (id) => emit('near', id),
                onBump: (power, solid) => {
                    state.shake = Math.min(1.6, power * 0.5);
                    state.pitchSpin -= power * 0.9;
                    emit('bump', power, solid);
                },
            });
            state.driveMix = 0;
            state.face = 0;
            return state.drive;
        },
        // Give it back: the auto hops home to wherever the page is now.
        park() {
            state.drive?.leave(goal);
        },
        honk() {
            const at = _v.set(0, state.R, 0).applyAxisAngle(Z, pivot.rotation.z);
            planet.worldToLocal(at);
            U.uHonkAt.value.copy(at);
            U.uHonk.value = 0;
            state.shake = 1;
            state.route?.stops.forEach((s) => s.place?.onHonk?.());
        },
        // What is under this point of the canvas? Returns the id of the place, or null.
        pick(px, py) {
            if (!state.ready) return null;
            mouse.set((px / width) * 2 - 1, 1 - (py / height) * 2);
            ray.setFromCamera(mouse, camera);
            const hit = ray.intersectObjects(hotMeshes, false).find((h) => {
                // Not through the planet.
                _v.copy(h.point);
                return _v.length() > state.R - 0.4;
            });
            return hit ? hit.object.userData.id : null;
        },
        // Where a point of the world is on the screen, in pixels.
        project(v, out = { x: 0, y: 0, z: 0 }) {
            _v.copy(v).project(camera);
            out.x = ((_v.x + 1) / 2) * width;
            out.y = ((1 - _v.y) / 2) * height;
            out.z = _v.z;
            return out;
        },
        get tier() {
            return tier;
        },
        destroy() {
            state.dead = true;
            setDetail(1);
            scene.traverse((o) => {
                o.geometry?.dispose();
                if (o.isInstancedMesh) o.dispose();
            });
            garbage.forEach((g) => g?.dispose?.());
            halos?.material.dispose();
            beam.material.dispose();
            signs?.dispose();
            signMat?.dispose();
            env.day?.dispose();
            env.night?.dispose();
            key.shadow.map?.dispose();
            forgetMaterials();
            renderer.dispose();
            renderer.forceContextLoss();
            Object.values(listeners).forEach((l) => l.clear());
        },
    };
    U.uPop.value = 1;
    U.uHonk.value = 99;
    return world;
};
