import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { layout } from './world';
import { rng } from './noise';
import { toon } from './shared';

/*
 * The village and everything people built: farmhouses with thatched and tiled roofs,
 * the workshops (one per project, with its name on a hanging board), the notice board,
 * the post box, the skills farm and its shed, the shrine up the hill with its gates and
 * lanterns, two bridges, telegraph poles with sagging wires along the road, a vending
 * machine, a scarecrow, fences, a dock on the lake and a flag on the summit.
 * Parts are filed by material and merged, so the whole village is a handful of draws.
 */
const PAL = {
    plaster: '#efe6d2',
    plasterWarm: '#f3e1c2',
    wood: '#7a5234',
    woodDark: '#4e3423',
    woodLight: '#a77a4f',
    stone: '#9a9a92',
    stoneDark: '#77776f',
    thatch: '#b8955a',
    thatchDark: '#94743f',
    tile: '#4f5f72',
    tileDark: '#3b4858',
    red: '#d1402f',
    redDark: '#a72f22',
    black: '#2b2b2e',
    paper: '#fbf6e8',
    white: '#f5f5f2',
    metal: '#a6adb4',
    green: '#4b8f4a',
    blue: '#3a6fb0',
};

class Bucket {
    constructor() {
        this.parts = new Map();
    }
    add(color, geo, matrix) {
        const g = geo.index ? geo.toNonIndexed() : geo.clone();
        if (matrix) g.applyMatrix4(matrix);
        if (!g.attributes.normal) g.computeVertexNormals();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
        if (!this.parts.has(color)) this.parts.set(color, []);
        this.parts.get(color).push(g);
    }
    build() {
        const group = new THREE.Group();
        for (const [color, list] of this.parts) {
            const geo = mergeGeometries(list, false);
            const mesh = new THREE.Mesh(geo, toon(color));
            group.add(mesh);
        }
        return group;
    }
}

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const S = new THREE.Vector3();
const mat = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => {
    E.set(rx, ry, rz, 'YXZ');
    Q.setFromEuler(E);
    V.set(x, y, z);
    S.set(sx, sy, sz);
    return M.clone().compose(V, Q, S);
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r0, r1, h, s = 8) => new THREE.CylinderGeometry(r1, r0, h, s);

// A gabled roof as a prism: `w` along the ridge, `d` across, `h` high, with an overhang.
const gable = (w, d, h, thick = 0.25) => {
    const hw = w / 2;
    const hd = d / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-hd, 0);
    shape.lineTo(0, h);
    shape.lineTo(hd, 0);
    shape.lineTo(hd - thick, 0);
    shape.lineTo(0, h - thick * 1.2);
    shape.lineTo(-hd + thick, 0);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
    g.translate(0, 0, -hw);
    g.rotateY(Math.PI / 2);
    return g;
};

// A thatched hip roof: thick, steep, rounded at the ridge.
const hip = (w, d, h) => {
    const g = new THREE.CylinderGeometry(0.2, 1, 1, 4, 1);
    g.rotateY(Math.PI / 4);
    g.translate(0, 0.5, 0);
    g.scale(w * 0.72, h, d * 0.72);
    return g;
};

// ------------------------------------------------------------------ hanging signs

let signFont = 'Nanum Pen Script';
export const setSignFont = (f) => {
    signFont = f;
};

export const paintSign = (canvas, title, sub, tone = '#f6ecd4') => {
    const g = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    g.clearRect(0, 0, w, h);
    g.fillStyle = tone;
    g.fillRect(0, 0, w, h);
    // Wood grain.
    for (let i = 0; i < 26; i++) {
        g.strokeStyle = `rgba(120,80,40,${0.04 + Math.random() * 0.05})`;
        g.lineWidth = 1 + Math.random() * 2;
        g.beginPath();
        const y = Math.random() * h;
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + Math.random() * 6);
        g.stroke();
    }
    g.strokeStyle = '#5c3b22';
    g.lineWidth = 10;
    g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#2b1d14';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    let size = h * 0.42;
    g.font = `${size}px "${signFont}", cursive`;
    while (g.measureText(title).width > w * 0.86 && size > 12) {
        size -= 2;
        g.font = `${size}px "${signFont}", cursive`;
    }
    g.fillText(title, w / 2, sub ? h * 0.42 : h / 2);
    if (sub) {
        g.fillStyle = '#7a3b22';
        g.font = `${h * 0.2}px "${signFont}", cursive`;
        g.fillText(sub, w / 2, h * 0.76);
    }
};

const signMesh = (title, sub, w = 2.6, h = 1.0, tone) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = Math.round(512 * (h / w));
    paintSign(canvas, title, sub, tone);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false }));
    m.userData.canvas = canvas;
    m.userData.texture = tex;
    return m;
};

// ------------------------------------------------------------------ building pieces

const house = (b, x, y, z, rot, o) => {
    const R = rng(o.seed || 1);
    const w = o.w || 8;
    const d = o.d || 6;
    const wh = o.wallH || 2.8;
    const base = mat(x, y, z, rot);
    const put = (color, geo, lx, ly, lz, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => b.add(color, geo, base.clone().multiply(mat(lx, ly, lz, ry, sx, sy, sz, rx, rz)));
    // Stone footing raises it off the ground (and covers uneven ground).
    put(PAL.stoneDark, box(w + 0.4, 1.4, d + 0.4), 0, -0.3, 0);
    // Walls.
    put(o.wall || PAL.plaster, box(w, wh, d), 0, 0.4 + wh / 2, 0);
    // Dark timber frame: posts and a beam.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(PAL.woodDark, box(0.28, wh + 0.1, 0.28), (sx * w) / 2, 0.4 + wh / 2, (sz * d) / 2);
    put(PAL.woodDark, box(w + 0.1, 0.24, d + 0.1), 0, 0.4 + wh - 0.1, 0);
    put(PAL.woodDark, box(w + 0.1, 0.2, d + 0.1), 0, 0.45, 0);
    for (let i = 1; i < 3; i++) put(PAL.woodDark, box(0.18, wh, 0.05), -w / 2 + (w * i) / 3, 0.4 + wh / 2, d / 2 + 0.02);
    // Paper windows and a sliding door on the front.
    put(PAL.paper, box(w * 0.22, wh * 0.42, 0.06), -w * 0.3, 0.4 + wh * 0.58, d / 2 + 0.03);
    put(PAL.paper, box(w * 0.22, wh * 0.42, 0.06), w * 0.3, 0.4 + wh * 0.58, d / 2 + 0.03);
    put(PAL.woodLight, box(w * 0.18, wh * 0.78, 0.08), 0, 0.4 + wh * 0.39, d / 2 + 0.04);
    put(PAL.paper, box(0.06, wh * 0.4, d * 0.3), w / 2 + 0.03, 0.4 + wh * 0.6, 0);
    put(PAL.paper, box(0.06, wh * 0.4, d * 0.3), -w / 2 - 0.03, 0.4 + wh * 0.6, 0);
    // A veranda along the front.
    put(PAL.woodLight, box(w + 0.6, 0.16, 1.3), 0, 0.55, d / 2 + 0.7);
    for (const sx of [-1, 1]) put(PAL.woodDark, box(0.16, wh, 0.16), (sx * (w + 0.4)) / 2, 0.4 + wh / 2, d / 2 + 1.25);
    // Roof.
    const top = 0.4 + wh;
    if (o.roof === 'thatch') {
        put(PAL.thatch, hip(w + 2.2, d + 2.4, 3.4), 0, top - 0.25, 0);
        put(PAL.thatchDark, box(w * 0.7, 0.5, 0.9), 0, top + 3.0, 0);
        put(PAL.woodDark, box(w * 0.72, 0.18, 1.1), 0, top + 3.3, 0);
    } else {
        put(o.roofColor || PAL.tile, gable(w + 1.8, d + 2.4, 2.3, 0.3), 0, top, 0);
        put(PAL.tileDark, box(w + 2.0, 0.35, 0.5), 0, top + 2.15, 0);
        for (const sx of [-1, 1]) put(PAL.tileDark, box(0.4, 0.5, 0.5), (sx * (w + 2.0)) / 2, top + 2.3, 0, 0, 1, 1, 1, 0, sx * 0.35);
    }
    // Things by the door: a barrel, firewood, a potted plant.
    if (R() < 0.7) put(PAL.wood, cyl(0.38, 0.42, 0.9, 10), w / 2 - 0.4, 0.75, d / 2 + 1.9);
    if (R() < 0.6) for (let i = 0; i < 4; i++) put(PAL.woodLight, cyl(0.12, 0.12, 1.4, 6), -w / 2 + 0.3, 0.3 + i * 0.22, d / 2 + 1.8, 0, 1, 1, 1, 0, Math.PI / 2);
    return { hw: w / 2 + 0.4, hd: d / 2 + 1.4, h: wh + 4 };
};

const torii = (b, x, y, z, rot, s = 1) => {
    const base = mat(x, y, z, rot, s, s, s);
    const put = (color, geo, lx, ly, lz, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => b.add(color, geo, base.clone().multiply(mat(lx, ly, lz, ry, sx, sy, sz, rx, rz)));
    for (const sx of [-1, 1]) {
        put(PAL.red, cyl(0.3, 0.26, 5.2, 12), sx * 2.2, 2.6, 0, 0, 1, 1, 1, 0, -sx * 0.04);
        put(PAL.black, cyl(0.36, 0.36, 0.5, 12), sx * 2.2, 0.25, 0);
    }
    put(PAL.red, box(5.6, 0.35, 0.4), 0, 4.0, 0);
    put(PAL.red, box(6.6, 0.4, 0.55), 0, 5.0, 0);
    // The curved top beam, in three pieces turned up at the ends.
    put(PAL.black, box(5.0, 0.38, 0.75), 0, 5.4, 0);
    for (const sx of [-1, 1]) put(PAL.black, box(1.4, 0.38, 0.75), sx * 3.1, 5.5, 0, 0, 1, 1, 1, 0, sx * 0.16);
    put(PAL.red, box(0.4, 1.0, 0.3), 0, 4.5, 0);
    return 2.2 * s;
};

const lantern = (b, x, y, z, rot = 0, s = 1) => {
    const base = mat(x, y, z, rot, s, s, s);
    const put = (geo, ly, color = PAL.stone) => b.add(color, geo, base.clone().multiply(mat(0, ly, 0)));
    put(box(0.9, 0.3, 0.9), 0.15);
    put(cyl(0.22, 0.22, 0.9, 8), 0.75);
    put(box(0.8, 0.2, 0.8), 1.3);
    put(box(0.6, 0.55, 0.6), 1.65, PAL.stoneDark);
    put(new THREE.ConeGeometry(0.75, 0.5, 4).rotateY(Math.PI / 4), 2.15);
    put(new THREE.SphereGeometry(0.14, 8, 6), 2.45);
};

// ------------------------------------------------------------------ the whole village

export const buildVillage = (world, colliders, projects, scene) => {
    const b = new Bucket();
    const dyn = new THREE.Group(); // things that move or carry their own picture
    const places = [];
    const footprints = [];
    const decks = [];
    const signs = [];
    const R = rng(2024);
    const groundAt = (x, z) => world.heightAt(x, z);

    const addHouse = (x, z, rot, o, place) => {
        const y = groundAt(x, z);
        const f = house(b, x, y, z, rot, o);
        colliders.box(x, z, f.hw - 0.3, f.hd - 0.9, rot, y - 2, y + f.h, 'house');
        footprints.push({ x, z, hw: f.hw, hd: f.hd, rot, h: f.h });
        if (place) {
            const fx = x + Math.sin(rot) * (f.hd + 1.4);
            const fz = z + Math.cos(rot) * (f.hd + 1.4);
            places.push({ ...place, x: fx, z: fz, y: groundAt(fx, fz), r: 3.6, hx: x, hz: z });
        }
        return { x, z, y, rot, f };
    };
    const facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

    // Shubhanshu's own house, on the plaza.
    const home = addHouse(-34, 20, facing(-34, 20, 0, 0), { w: 9, d: 7, roof: 'thatch', seed: 3 }, { id: 'home', kind: 'about', label: 'Shubhanshu’s house', verb: 'Read about Shubhanshu' });
    {
        const s = signMesh('Shubhanshu', 'software engineer', 2.4, 0.9);
        s.position.set(home.x + Math.sin(home.rot) * 5.1, home.y + 3.25, home.z + Math.cos(home.rot) * 5.1);
        s.rotation.y = home.rot;
        dyn.add(s);
    }

    // Neighbours.
    const neighbours = [
        [-38, -12, 'tile'],
        [-18, 42, 'thatch'],
        [24, 34, 'tile'],
        [34, 8, 'thatch'],
        [-20, -40, 'tile'],
        [160, 8, 'thatch'],
        [205, 165, 'thatch'],
        [-95, -95, 'thatch'],
        [112, -110, 'tile'],
        [222, -100, 'tile'],
        [-200, 280, 'thatch'],
        [-250, -60, 'tile'],
    ];
    neighbours.forEach(([x, z, roof], i) => {
        addHouse(x, z, facing(x, z, x * 0.6, z * 0.6) + (R() - 0.5) * 0.3, { w: 7 + R() * 2.5, d: 5.5 + R() * 1.5, roof, seed: 10 + i, wall: i % 3 ? PAL.plaster : PAL.plasterWarm, roofColor: i % 4 === 1 ? '#5c4a44' : PAL.tile });
    });

    // Workshops, one for each project, along the road east of the plaza.
    const road = layout.roads[0].pts.slice(8);
    const along = (s) => {
        for (let i = 0; i < road.length - 1; i++) {
            const [ax, az] = road[i];
            const [bx, bz] = road[i + 1];
            const l = Math.hypot(bx - ax, bz - az);
            if (s <= l) return { x: ax + ((bx - ax) * s) / l, z: az + ((bz - az) * s) / l, dx: (bx - ax) / l, dz: (bz - az) / l };
            s -= l;
        }
        const [ax, az] = road[road.length - 2];
        const [bx, bz] = road[road.length - 1];
        const l = Math.hypot(bx - ax, bz - az);
        return { x: bx, z: bz, dx: (bx - ax) / l, dz: (bz - az) / l };
    };
    const workshops = [];
    const slots = Math.min(projects.length, 6);
    for (let i = 0; i < slots; i++) {
        const p = along(44 + i * 19);
        const side = i % 2 ? 1 : -1;
        const x = p.x - p.dz * 12 * side;
        const z = p.z + p.dx * 12 * side;
        const rot = facing(x, z, p.x, p.z);
        const proj = projects[i];
        const h = addHouse(x, z, rot, { w: 8.5, d: 6.5, roof: i % 2 ? 'tile' : 'thatch', seed: 40 + i, roofColor: ['#4f5f72', '#6b4f44', '#4a6a5a'][i % 3] }, { id: `project:${proj.k}`, kind: 'project', key: proj.k, label: proj.title, verb: 'Look inside' });
        // The hanging board with its name.
        const s = signMesh(proj.title, proj.kicker || 'workshop', 3.2, 1.1);
        const fx = Math.sin(rot);
        const fz = Math.cos(rot);
        s.position.set(x + fx * 5.0, h.y + 3.3, z + fz * 5.0);
        s.rotation.y = rot;
        dyn.add(s);
        signs.push(s);
        // A shop curtain (noren) over the door, in the project's colour.
        const noren = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.0, 3, 1), toon(['#3a6fb0', '#c2452f', '#2f7d5b', '#7b4fa8', '#c08a2b', '#2f6f8f'][i % 6], { side: THREE.DoubleSide }));
        noren.position.set(x + fx * 3.42, h.y + 2.55, z + fz * 3.42);
        noren.rotation.y = rot;
        dyn.add(noren);
        workshops.push({ ...h, project: proj });
    }

    // The plaza: notice board, post box, vending machine, a well and a bench.
    {
        const y = groundAt(8, -8);
        const base = mat(8, y, -8, facing(8, -8, 0, 0));
        const put = (color, geo, m2) => b.add(color, geo, base.clone().multiply(m2));
        put(PAL.woodDark, box(0.25, 2.6, 0.25), mat(-1.6, 1.3, 0));
        put(PAL.woodDark, box(0.25, 2.6, 0.25), mat(1.6, 1.3, 0));
        put(PAL.wood, box(3.6, 1.8, 0.16), mat(0, 1.6, 0));
        put(PAL.tileDark, gable(4.2, 1.0, 0.45, 0.12), mat(0, 2.6, 0));
        for (let i = 0; i < 5; i++) put(i % 2 ? PAL.paper : '#f3e3b0', box(0.6, 0.75, 0.03), mat(-1.25 + i * 0.62, 1.55 + (i % 2) * 0.18, 0.1, 0, 1, 1, 1, 0, (R() - 0.5) * 0.15));
        colliders.box(8, -8, 1.9, 0.4, facing(8, -8, 0, 0), y - 1, y + 3, 'board');
        const fx = 8 - 8 / Math.hypot(8, 8) * 2.4;
        const fz = -8 + 8 / Math.hypot(8, 8) * 2.4;
        places.push({ id: 'board', kind: 'experience', label: 'Village notice board', verb: 'Read the notice board', x: fx, z: fz, y, r: 3.4, hx: 8, hz: -8 });
    }
    {
        const x = 13;
        const z = 15;
        const y = groundAt(x, z);
        const rot = facing(x, z, 0, 0);
        const base = mat(x, y, z, rot);
        const put = (color, geo, m2) => b.add(color, geo, base.clone().multiply(m2));
        put(PAL.red, cyl(0.38, 0.38, 1.3, 16), mat(0, 0.65, 0));
        put(PAL.redDark, new THREE.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0, 1.3, 0));
        put(PAL.black, box(0.5, 0.06, 0.1), mat(0, 1.0, 0.36));
        put(PAL.stoneDark, box(0.9, 0.12, 0.9), mat(0, 0.06, 0));
        colliders.circle(x, z, 0.5, y - 1, y + 1.7, 'post');
        places.push({ id: 'post', kind: 'contact', label: 'Post box', verb: 'Write to Shubhanshu', x: x - Math.sin(rot) * -1.8, z: z - Math.cos(rot) * -1.8, y, r: 3, hx: x, hz: z });
    }
    {
        const x = -14;
        const z = -17;
        const y = groundAt(x, z);
        const rot = facing(x, z, 0, 0);
        const base = mat(x, y, z, rot);
        const put = (color, geo, m2) => b.add(color, geo, base.clone().multiply(m2));
        put(PAL.white, box(1.1, 1.9, 0.8), mat(0, 0.95, 0));
        put(PAL.blue, box(1.0, 0.5, 0.05), mat(0, 1.55, 0.41));
        const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshBasicMaterial({ color: '#e9f6ff', toneMapped: false }));
        glow.position.set(x + Math.sin(rot) * 0.43, y + 1.05, z + Math.cos(rot) * 0.43);
        glow.rotation.y = rot;
        dyn.add(glow);
        for (let i = 0; i < 6; i++) {
            const can = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 8), toon(['#e2403a', '#2f8fd8', '#f2c230', '#36a852', '#ef7f2a', '#8b5cd6'][i]));
            can.position.set(glow.position.x + Math.cos(rot) * (-0.32 + i * 0.13) + Math.sin(rot) * 0.03, y + 1.22 - Math.floor(i / 6) * 0.25, glow.position.z - Math.sin(rot) * (-0.32 + i * 0.13) + Math.cos(rot) * 0.03);
            dyn.add(can);
        }
        colliders.box(x, z, 0.6, 0.45, rot, y - 1, y + 2, 'vending');
        places.push({ id: 'vending', kind: 'vending', label: 'Vending machine', verb: 'Buy a cold drink', x: x + Math.sin(rot) * 1.5, z: z + Math.cos(rot) * 1.5, y, r: 2.2, hx: x, hz: z });
    }
    {
        // The well.
        const x = -10;
        const z = 6;
        const y = groundAt(x, z);
        const base = mat(x, y, z, 0.4);
        const put = (color, geo, m2) => b.add(color, geo, base.clone().multiply(m2));
        put(PAL.stone, cyl(1.1, 1.1, 0.9, 14), mat(0, 0.45, 0));
        put('#2a4f63', cyl(0.85, 0.85, 0.02, 14), mat(0, 0.85, 0));
        for (const sx of [-1, 1]) put(PAL.woodDark, box(0.16, 2.2, 0.16), mat(sx * 1.0, 1.1, 0));
        put(PAL.tile, gable(1.4, 2.6, 0.7, 0.12), mat(0, 2.1, 0, Math.PI / 2));
        put(PAL.wood, cyl(0.07, 0.07, 2.0, 6), mat(0, 1.7, 0, 0, 1, 1, 1, 0, Math.PI / 2));
        colliders.circle(x, z, 1.2, y - 1, y + 1, 'well');
        // A bench on the plaza's edge.
        const bx = -2;
        const bz = 19;
        const by = groundAt(bx, bz);
        const bb = mat(bx, by, bz, facing(bx, bz, 0, 0));
        b.add(PAL.woodLight, box(2.2, 0.1, 0.5), bb.clone().multiply(mat(0, 0.5, 0)));
        for (const sx of [-1, 1]) b.add(PAL.woodDark, box(0.1, 0.5, 0.45), bb.clone().multiply(mat(sx * 0.9, 0.25, 0)));
    }

    // The skills farm: a shed and a sign for each group of tools, at the head of each row.
    {
        const f = layout.farms.find((x) => x.name === 'Skills farm');
        const shed = addHouse(f.x1 + 9, (f.z0 + f.z1) / 2, facing(f.x1 + 9, (f.z0 + f.z1) / 2, f.x0, (f.z0 + f.z1) / 2), { w: 6, d: 4.5, roof: 'tile', seed: 77, wall: '#d9c7a4', roofColor: '#6b4f44' }, { id: 'skills', kind: 'skills', label: 'Skills farm shed', verb: 'See every tool in the shed' });
        const s = signMesh('Skills farm', 'every row is a set of tools', 2.8, 1.0);
        s.position.set(shed.x + Math.sin(shed.rot) * 4.1, shed.y + 3.1, shed.z + Math.cos(shed.rot) * 4.1);
        s.rotation.y = shed.rot;
        dyn.add(s);
        // Fence around the field.
        const fence = (x0, z0, x1, z1) => {
            const len = Math.hypot(x1 - x0, z1 - z0);
            const n = Math.ceil(len / 2.4);
            for (let i = 0; i <= n; i++) {
                const x = x0 + ((x1 - x0) * i) / n;
                const z = z0 + ((z1 - z0) * i) / n;
                b.add(PAL.wood, box(0.14, 1.0, 0.14), mat(x, groundAt(x, z) + 0.5, z));
            }
            const rot = Math.atan2(x1 - x0, z1 - z0);
            for (const yy of [0.45, 0.85]) {
                const mx = (x0 + x1) / 2;
                const mz = (z0 + z1) / 2;
                b.add(PAL.woodLight, box(0.06, 0.1, len), mat(mx, groundAt(mx, mz) + yy, mz, rot));
            }
        };
        fence(f.x0 - 1, f.z0 - 1, f.x1 + 1, f.z0 - 1);
        fence(f.x0 - 1, f.z1 + 1, f.x1 + 1, f.z1 + 1);
        fence(f.x0 - 1, f.z0 - 1, f.x0 - 1, f.z1 + 1);
    }

    // A scarecrow in the wheat.
    {
        const x = 205;
        const z = 80;
        const y = groundAt(x, z);
        const base = mat(x, y, z, 0.6);
        const put = (color, geo, m2) => b.add(color, geo, base.clone().multiply(m2));
        put(PAL.woodDark, box(0.14, 2.6, 0.14), mat(0, 1.3, 0));
        put(PAL.woodDark, box(2.0, 0.12, 0.12), mat(0, 1.9, 0));
        put('#5778b8', box(0.8, 0.9, 0.4), mat(0, 1.7, 0));
        put(PAL.paper, new THREE.SphereGeometry(0.32, 10, 8), mat(0, 2.45, 0));
        put('#d8b45a', new THREE.ConeGeometry(0.75, 0.35, 16), mat(0, 2.75, 0));
        colliders.circle(x, z, 0.3, y - 1, y + 3);
    }

    // The shrine on its hill, with two gates and lanterns up the path.
    {
        const { x, z } = layout.shrine;
        const y = groundAt(x, z);
        const rot = facing(x, z, 150, -222);
        const base = mat(x, y, z, rot);
        const put = (color, geo, m2) => b.add(color, geo, base.clone().multiply(m2));
        put(PAL.stone, box(7, 0.8, 6), mat(0, 0.2, 0));
        put(PAL.woodLight, box(5, 2.6, 4), mat(0, 1.9, 0));
        put(PAL.red, box(5.2, 0.3, 4.2), mat(0, 3.2, 0));
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(PAL.red, cyl(0.16, 0.16, 2.6, 8), mat(sx * 2.5, 1.9, sz * 2.0));
        put('#36414f', gable(6.8, 6.4, 2.4, 0.35), mat(0, 3.3, 0));
        put(PAL.wood, box(1.6, 0.8, 0.8), mat(0, 1.0, 2.6));
        put('#e7c45a', new THREE.SphereGeometry(0.28, 12, 10), mat(0, 3.05, 2.4));
        put(PAL.paper, box(0.06, 1.6, 0.06), mat(0, 2.1, 2.45));
        colliders.box(x, z, 3.4, 2.6, rot, y - 1, y + 6, 'shrine');
        footprints.push({ x, z, hw: 3.5, hd: 3, rot, h: 6 });
        const fx = x + Math.sin(rot) * 4.6;
        const fz = z + Math.cos(rot) * 4.6;
        places.push({ id: 'shrine', kind: 'notes', label: 'Hilltop shrine', verb: 'Ring the bell', x: fx, z: fz, y: groundAt(fx, fz), r: 3.2, hx: x, hz: z });
        const gates = [
            [60, -70],
            [150, -222],
            [x + Math.sin(rot) * 9, z + Math.cos(rot) * 9],
        ];
        gates.forEach(([gx0, gz0], i) => {
            // Stand each gate squarely across the path: snap it onto the nearest point of
            // the path and turn its beams across the way of travel.
            const path = layout.roads[2].pts;
            let gx = gx0;
            let gz = gz0;
            let dir = [0, 1];
            let bd = 1e9;
            for (let k = 0; k < path.length - 1; k++) {
                const [ax, az] = path[k];
                const [bx, bz] = path[k + 1];
                const lx = bx - ax;
                const lz = bz - az;
                const l2 = lx * lx + lz * lz;
                const t = Math.max(0, Math.min(1, ((gx0 - ax) * lx + (gz0 - az) * lz) / l2));
                const px = ax + lx * t;
                const pz = az + lz * t;
                const d = Math.hypot(px - gx0, pz - gz0);
                if (d < bd) {
                    bd = d;
                    gx = px;
                    gz = pz;
                    dir = [lx, lz];
                }
            }
            // A mesh turned by r has its local x (the beams) along heading r + 90°, so r is the path's own heading.
            const r = Math.atan2(dir[0], dir[1]);
            const s = i === 0 ? 1.15 : 1;
            const half = torii(b, gx, groundAt(gx, gz) - 0.1, gz, r, s);
            for (const sx of [-1, 1]) colliders.circle(gx + Math.cos(r) * half * sx, gz - Math.sin(r) * half * sx, 0.35, -50, 500, 'torii');
        });
        const path = layout.roads[2].pts;
        for (let i = 1; i < path.length - 1; i++) {
            const [ax, az] = path[i];
            const [bx, bz] = path[i + 1];
            const l = Math.hypot(bx - ax, bz - az);
            const nx = -(bz - az) / l;
            const nz = (bx - ax) / l;
            for (const sx of [-1, 1]) {
                const lx = ax + nx * 3 * sx;
                const lz = az + nz * 3 * sx;
                lantern(b, lx, groundAt(lx, lz), lz);
                colliders.circle(lx, lz, 0.5, -50, 500);
            }
        }
    }

    // Bridges.
    for (const br of layout.bridges) {
        const ax = br.x - br.ax * br.len * 0.5;
        const az = br.z - br.az * br.len * 0.5;
        const bx = br.x + br.ax * br.len * 0.5;
        const bz = br.z + br.az * br.len * 0.5;
        const hA = Math.max(0.6, groundAt(ax, az));
        const hB = Math.max(0.6, groundAt(bx, bz));
        const arch = br.kind === 'arched' ? 2.4 : 0.5;
        const deckY = (t) => hA + (hB - hA) * t + Math.sin(Math.PI * t) * arch + 0.15;
        decks.push({ x: br.x, z: br.z, hw: br.width / 2, hd: br.len / 2, rot: br.rot, cos: Math.cos(br.rot), sin: Math.sin(br.rot), y: (lz) => deckY(lz / br.len + 0.5), wood: true });
        const n = 24;
        const color = br.kind === 'arched' ? PAL.red : PAL.woodLight;
        for (let i = 0; i < n; i++) {
            const t0 = i / n;
            const t1 = (i + 1) / n;
            const y0 = deckY(t0);
            const y1 = deckY(t1);
            const tm = (t0 + t1) / 2;
            const cx = ax + (bx - ax) * tm;
            const cz = az + (bz - az) * tm;
            const seg = br.len / n;
            const tilt = -Math.atan2(y1 - y0, seg);
            b.add(br.kind === 'arched' ? PAL.woodLight : PAL.wood, box(br.width, 0.22, seg + 0.05), mat(cx, (y0 + y1) / 2 - 0.1, cz, br.rot, 1, 1, 1, tilt));
            for (const sx of [-1, 1]) {
                const px = cx + Math.cos(br.rot) * (br.width / 2) * sx;
                const pz = cz - Math.sin(br.rot) * (br.width / 2) * sx;
                if (i % 3 === 0) b.add(color, box(0.16, 1.1, 0.16), mat(px, (y0 + y1) / 2 + 0.5, pz, br.rot));
                b.add(color, box(0.1, 0.1, seg + 0.05), mat(px, (y0 + y1) / 2 + 1.0, pz, br.rot, 1, 1, 1, tilt));
            }
            if (br.kind === 'flat' && i % 6 === 3) {
                for (const sx of [-1, 1]) b.add(PAL.woodDark, cyl(0.25, 0.25, 4, 8), mat(cx + Math.cos(br.rot) * (br.width / 2 - 0.3) * sx, y0 - 2.2, cz - Math.sin(br.rot) * (br.width / 2 - 0.3) * sx));
            }
        }
        // Railings stop you walking off the side.
        for (const sx of [-1, 1]) {
            const rx = br.x + Math.cos(br.rot) * (br.width / 2 + 0.15) * sx;
            const rz = br.z - Math.sin(br.rot) * (br.width / 2 + 0.15) * sx;
            colliders.box(rx, rz, 0.12, br.len / 2 - 1.5, br.rot, 0.3, 6, 'rail');
        }
    }

    // A dock on the lake.
    {
        const lk = layout.lake;
        const dir = new THREE.Vector2(lk.x - 232, lk.z + 158).normalize();
        let sx = 232;
        let sz = -158;
        for (let i = 0; i < 60 && groundAt(sx, sz) > 0.4; i++) {
            sx += dir.x;
            sz += dir.y;
        }
        sx -= dir.x * 4;
        sz -= dir.y * 4;
        const len = 18;
        const rot = Math.atan2(dir.x, dir.y);
        const cx = sx + dir.x * len * 0.5;
        const cz = sz + dir.y * len * 0.5;
        const y = 0.75;
        b.add(PAL.woodLight, box(3, 0.2, len), mat(cx, y, cz, rot));
        for (let i = 0; i <= 6; i++) {
            const t = i / 6 - 0.5;
            for (const s of [-1, 1]) b.add(PAL.woodDark, cyl(0.14, 0.14, 3, 6), mat(cx + dir.x * len * t + Math.cos(rot) * 1.4 * s, y - 1.2, cz + dir.y * len * t - Math.sin(rot) * 1.4 * s));
        }
        decks.push({ x: cx, z: cz, hw: 1.5, hd: len / 2, rot, cos: Math.cos(rot), sin: Math.sin(rot), y: () => y + 0.1, wood: true });
        layout.dock = { x: cx + dir.x * (len * 0.5 + 3), z: cz + dir.y * (len * 0.5 + 3), rot };
        places.push({ id: 'dock', kind: 'dock', label: 'Lake dock', x: cx, z: cz, y, r: 4, quiet: true });
    }

    // Telegraph poles along the road, with sagging wires.
    {
        const pts = layout.roads[0].pts;
        const poles = [];
        let carry = 0;
        for (let i = 0; i < pts.length - 1; i++) {
            const [ax, az] = pts[i];
            const [bx, bz] = pts[i + 1];
            const l = Math.hypot(bx - ax, bz - az);
            const nx = -(bz - az) / l;
            const nz = (bx - ax) / l;
            for (let s = carry; s < l; s += 34) {
                const x = ax + ((bx - ax) * s) / l + nx * 5;
                const z = az + ((bz - az) * s) / l + nz * 5;
                if (Math.hypot(x - layout.plaza.x, z - layout.plaza.z) < layout.plaza.r + 4) continue;
                if (groundAt(x, z) < 0.8) continue;
                poles.push([x, groundAt(x, z), z, Math.atan2(bx - ax, bz - az)]);
            }
            carry = (carry + 34 - (l % 34)) % 34;
        }
        const wire = [];
        poles.forEach(([x, y, z, r], i) => {
            b.add('#6e5a48', cyl(0.16, 0.12, 9, 6), mat(x, y + 4.5, z));
            b.add('#5a4a3c', box(2.0, 0.12, 0.12), mat(x, y + 8.3, z, r + Math.PI / 2));
            b.add(PAL.white, cyl(0.07, 0.07, 0.2, 6), mat(x, y + 8.45, z));
            colliders.circle(x, z, 0.25, y - 1, y + 9, 'pole');
            const next = poles[i + 1];
            if (!next || Math.hypot(next[0] - x, next[2] - z) > 60) return;
            for (const off of [-0.8, 0, 0.8]) {
                const ox = Math.cos(r + Math.PI / 2) * off;
                const oz = -Math.sin(r + Math.PI / 2) * off;
                const ox2 = Math.cos(next[3] + Math.PI / 2) * off;
                const oz2 = -Math.sin(next[3] + Math.PI / 2) * off;
                for (let k = 0; k < 10; k++) {
                    const t0 = k / 10;
                    const t1 = (k + 1) / 10;
                    const p = (t) => [x + ox + (next[0] + ox2 - x - ox) * t, y + 8.35 + (next[1] - y) * t - Math.sin(Math.PI * t) * 1.1, z + oz + (next[2] + oz2 - z - oz) * t];
                    wire.push(...p(t0), ...p(t1));
                }
            }
        });
        const lg = new THREE.BufferGeometry();
        lg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
        dyn.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#2c2f36', transparent: true, opacity: 0.75 })));
    }

    // A bus stop on the road south, where the valley meets the world.
    {
        const x = 6;
        const z = 58;
        const y = groundAt(x, z);
        b.add(PAL.metal, cyl(0.06, 0.06, 2.4, 6), mat(x, y + 1.2, z));
        b.add('#2f6fb8', cyl(0.4, 0.4, 0.06, 16), mat(x, y + 2.4, z, 0, 1, 1, 1, Math.PI / 2));
        b.add(PAL.woodLight, box(2.0, 0.1, 0.5), mat(x + 1.6, y + 0.5, z + 0.4));
        colliders.circle(x, z, 0.15, y - 1, y + 3);
    }

    // The flag on the summit.
    let flag = null;
    {
        let best = { h: -1, x: 40, z: -560 };
        for (let dz = -90; dz <= 90; dz += 6) {
            for (let dx = -90; dx <= 90; dx += 6) {
                const h = groundAt(40 + dx, -560 + dz);
                if (h > best.h) best = { h, x: 40 + dx, z: -560 + dz };
            }
        }
        layout.summit = best;
        b.add(PAL.metal, cyl(0.07, 0.07, 6, 8), mat(best.x, best.h + 3, best.z));
        b.add(PAL.stone, cyl(1.4, 1.8, 0.8, 8), mat(best.x, best.h + 0.2, best.z));
        flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3, 10, 4), toon('#e0453a', { side: THREE.DoubleSide }));
        flag.geometry.translate(1.1, 0, 0);
        flag.position.set(best.x, best.h + 5.3, best.z);
        dyn.add(flag);
        places.push({ id: 'summit', kind: 'summit', label: 'Summit flag', x: best.x, z: best.z, y: best.h, r: 6, quiet: true });
    }

    const statics = b.build();
    statics.traverse((m) => {
        if (m.isMesh) m.matrixAutoUpdate = false;
    });
    const group = new THREE.Group();
    group.add(statics, dyn);
    scene.add(group);

    const flagBase = flag.geometry.attributes.position.array.slice();
    const update = (t, wind) => {
        const p = flag.geometry.attributes.position;
        const ws = Math.min(1.5, Math.hypot(wind.x, wind.y));
        for (let i = 0; i < p.count; i++) {
            const x = flagBase[i * 3];
            p.setZ(i, Math.sin(x * 2.2 - t * (4 + ws * 4)) * 0.18 * x * (0.3 + ws));
        }
        p.needsUpdate = true;
        flag.rotation.y = Math.atan2(-wind.y, wind.x);
    };

    const setProjects = (list) => {
        workshops.forEach((w, i) => {
            const p = list[i];
            if (!p) return;
            const s = signs[i];
            paintSign(s.userData.canvas, p.title, p.kicker || 'workshop');
            s.userData.texture.needsUpdate = true;
            const place = places.find((pl) => pl.id === `project:${w.project.k}`);
            if (place) {
                place.id = `project:${p.k}`;
                place.key = p.k;
                place.label = p.title;
            }
            w.project = p;
        });
    };

    return { group, places, footprints, decks, update, setProjects };
};
