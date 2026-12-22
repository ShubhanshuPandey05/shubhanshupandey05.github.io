import { BufferAttribute, DoubleSide, Group, InstancedMesh, MeshBasicMaterial, Object3D, OctahedronGeometry, PlaneGeometry } from 'three';
import { Crate, ball, block, cap, cyl, outline, place, rod, slab, turn } from './kit';
import { doll } from './auto';
import { cotton, toyMesh, variant } from './material';
import { FACE } from './signs';

/*
 * What hangs over the planet: turned clouds, stars at night, and a biplane that tows the
 * driver's job title through the sky.
 */

const TAU = Math.PI * 2;

const cloud = (crate, seed) => {
    const r = (i) => {
        const v = Math.sin(seed * 71.3 + i * 13.7) * 43758.5;
        return v - Math.floor(v);
    };
    const n = 4 + Math.floor(r(0) * 2);
    let x = 0;
    for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const size = 0.3 + Math.sin((0.16 + u * 0.68) * Math.PI) * 0.42 + r(i + 1) * 0.16;
        x += size * 0.62;
        crate.add(cap(size, 1.75, { seg: 22, rings: 10 }), { color: 'white', gloss: 0, at: [x, 0.14, (r(i + 5) - 0.5) * 0.3] });
        x += size * 0.5;
    }
    crate.add(slab(outline.plate(x + 0.36, 0.3, 0.15, 6), 0.92, { round: 0.14, steps: 3 }), { color: 'white', gloss: 0, at: [x / 2, 0, 0] });
};

export const makeClouds = (R, count = 13) => {
    const group = new Group();
    const list = [];
    for (let i = 0; i < count; i++) {
        const c = new Crate();
        cloud(c, i + 1);
        const mesh = toyMesh(c.build(), { cast: false, receive: false, material: cotton() });
        const holder = new Group();
        const far = i % 3;
        mesh.position.set(0, R + 5.4 + far * 1.5 + Math.sin(i * 4.1) * 0.9, -7 - far * 4.5);
        mesh.scale.setScalar(0.82 + far * 0.3);
        holder.rotation.z = -(i / count) * TAU - Math.sin(i * 7.7) * 0.12;
        holder.add(mesh);
        group.add(holder);
        list.push({ mesh, y: mesh.position.y, seed: i });
    }
    return {
        group,
        update(t) {
            list.forEach(({ mesh, y, seed }) => {
                mesh.position.y = y + Math.sin(t * 0.5 + seed * 1.9) * 0.18;
                mesh.rotation.z = Math.sin(t * 0.36 + seed) * 0.025;
            });
        },
    };
};

export const makeStars = (R, count = 70) => {
    const geometry = new OctahedronGeometry(0.13, 0);
    const material = new MeshBasicMaterial({ color: '#ffe9b0' });
    const mesh = new InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    const o = new Object3D();
    const seeds = Array.from({ length: count }, (_, i) => {
        const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
        const w = Math.sin(i * 78.233 + 1.7) * 12543.123;
        return [i / count, v - Math.floor(v), w - Math.floor(w)];
    });
    return {
        mesh,
        update(t, night) {
            mesh.visible = night > 0.02;
            if (!mesh.visible) return;
            seeds.forEach(([u, v, w], i) => {
                const a = u * TAU * 1.0 + v * 0.3;
                const r = R + 4.5 + v * 13;
                o.position.set(Math.sin(a) * r, Math.cos(a) * r, -15 - w * 10);
                const beat = 0.75 + 0.35 * Math.sin(t * (1.1 + w * 1.6) + v * 20);
                o.scale.set(1, 1.5, 1).multiplyScalar(night * beat * (0.7 + w * 0.9));
                o.rotation.set(0, t * 0.4 + v * 6, 0);
                o.updateMatrix();
                mesh.setMatrixAt(i, o.matrix);
            });
            mesh.instanceMatrix.needsUpdate = true;
        },
        dispose() {
            geometry.dispose();
            material.dispose();
        },
    };
};

const plane = (crate) => {
    // Fuselage, nose, two pairs of wings and a tail: a wind-up biplane.
    crate.in(place([0, 0, 0], [0, 0, -Math.PI / 2]), () =>
        crate.add(
            turn(
                [
                    [0, -1.15, 'white'],
                    [0.08, -1.13],
                    [0.2, -0.3, 'red'],
                    [0.29, 0.25, 'white'],
                    [0.3, 0.4, 'red'],
                    [0.27, 0.72, 'marigold'],
                    [0.16, 0.86],
                    [0, 0.88],
                ],
                { seg: 22, round: 0.08 }
            )
        )
    );
    [0.42, -0.2].forEach((y, i) => crate.add(slab(outline.plate(0.52, 0.05, 0.02, 3), 2.7 - i * 0.3, { round: 0.02, steps: 1 }), { color: i ? 'yellow' : 'red', at: [0.22 - i * 0.05, y, 0] }));
    [-0.95, 0.95].forEach((z) => [0.06, 0.4].forEach((x) => crate.add(rod([x, -0.17, z], [x, 0.43, z], 0.022, { seg: 6 }), { color: 'white' })));
    crate.add(slab(outline.plate(0.3, 0.05, 0.02, 3), 0.95, { round: 0.02, steps: 1 }), { color: 'yellow', at: [-1.0, 0.02, 0] });
    crate.add(slab([[-0.17, 0], [0.17, 0], [0.02, 0.42], [-0.16, 0.46]], 0.06, { round: 0.02 }), { color: 'red', at: [-1.0, 0.05, 0] });
    crate.in(place([-0.05, 0.14, 0], [0, 0, 0], 0.72), () => doll(crate, { body: 'blue', band: 'white', turban: 'orange' }));
    [-0.3, 0.3].forEach((z) => {
        crate.add(rod([0.35, -0.2, z], [0.42, -0.5, z], 0.022, { seg: 6 }), { color: 'white' });
        crate.add(cyl(0.12, 0.07, { seg: 16 }), { color: 'ink', at: [0.42, -0.5, z + (z > 0 ? 0 : -0.07)], rot: [Math.PI / 2, 0, 0] });
    });
};

export const makePlane = (R, text) => {
    const pivot = new Group();
    const craft = new Group();
    const crate = new Crate();
    plane(crate);
    craft.add(toyMesh(crate.build(), { cast: false }));
    const spin = new Crate();
    spin.add(block(0.05, 0.86, 0.13, 0.02), { color: 'wood', at: [0, -0.43, 0], wood: 1, gloss: 0.6 });
    spin.add(ball(0.075, 12), { color: 'white' });
    const prop = toyMesh(spin.build(), { cast: false });
    prop.position.set(0.93, 0, 0);
    craft.add(prop);

    // The banner: one long strip that ripples from the plane backward.
    const long = 8.6;
    const tall = 0.86;
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = Math.round((2048 * tall) / long);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff7ea';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e2341d';
    ctx.fillRect(0, 0, canvas.width, 14);
    ctx.fillRect(0, canvas.height - 14, canvas.width, 14);
    ctx.fillStyle = '#c4200f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let px = 128;
    do {
        px -= 2;
        ctx.font = `${px}px ${FACE}`;
    } while (px > 40 && ctx.measureText(text).width > canvas.width - 130);
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);
    const seg = 48;
    const g = new PlaneGeometry(long, tall, seg, 1);
    const n = g.attributes.position.count;
    g.setAttribute('color', new BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    g.setAttribute('aBase', new BufferAttribute(new Float32Array(n * 4), 4));
    const look = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
        look[i * 4] = 0.35;
        look[i * 4 + 1] = 0.55;
    }
    g.setAttribute('aLook', new BufferAttribute(look, 4));
    const rest = g.attributes.position.array.slice();
    return {
        pivot,
        craft,
        texture: canvas,
        finish(CanvasTexture, SRGB) {
            const map = new CanvasTexture(canvas);
            map.colorSpace = SRGB;
            map.anisotropy = 8;
            const cloth = toyMesh(g, { cast: false, receive: false, material: variant({ map, side: DoubleSide, clearcoat: 0 }) });
            cloth.position.set(-long / 2 - 2.0, 0.02, 0);
            craft.add(cloth);
            const lines = new Crate();
            [-1, 1].forEach((s) => lines.add(rod([-1.12, 0.05, 0], [-2.0, (s * tall) / 2, 0], 0.012, { seg: 5 }), { color: 'ink' }));
            lines.add(rod([-2.0, -tall / 2, 0], [-2.0, tall / 2, 0], 0.03, { seg: 8 }), { color: 'wood' });
            craft.add(toyMesh(lines.build(), { cast: false }));
            craft.position.set(0, R + 7.4, -4.5);
            pivot.add(craft);
            this.dispose = () => {
                map.dispose();
                cloth.material.dispose();
            };
            return this;
        },
        // `a` is where the plane is, in radians clockwise from the top.
        update(t, a) {
            pivot.rotation.z = -a;
            craft.position.y = R + 7.4 + Math.sin(t * 0.9) * 0.22;
            craft.rotation.z = Math.sin(t * 0.9 + 1.1) * 0.05;
            craft.rotation.x = Math.sin(t * 0.7) * 0.06;
            prop.rotation.x = t * 26;
            const p = g.attributes.position;
            const nr = g.attributes.normal;
            for (let i = 0; i < n; i++) {
                const x = rest[i * 3];
                const u = (long / 2 - x) / long; // 0 at the pole, 1 at the free end
                const phase = x * 1.35 + t * 4.2;
                const amp = 0.05 + u * 0.24;
                p.array[i * 3 + 2] = Math.sin(phase) * amp;
                p.array[i * 3 + 1] = rest[i * 3 + 1] + Math.sin(x * 0.8 + t * 2.4) * 0.06 * u;
                // The curve of the cylinder bends the text along the planet a little.
                const slope = Math.cos(phase) * 1.35 * amp;
                const l = Math.hypot(slope, 1);
                nr.array[i * 3] = -slope / l;
                nr.array[i * 3 + 2] = 1 / l;
            }
            p.needsUpdate = true;
            nr.needsUpdate = true;
        },
    };
};

