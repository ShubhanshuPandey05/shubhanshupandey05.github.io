/*
 * A small binary format for a baked person, so the game loads a finished mesh instead of
 * sculpting one (which takes seconds) on the player's device.
 *
 *   "VPP1", u32 header length, JSON header, padding to 4 bytes, then for each mesh:
 *   positions   i16 x3, scaled into the mesh's box
 *   normals     i8 x3
 *   colours     u8 x3
 *   skin index  u8 x4
 *   skin weight u8 x4
 *   pattern     u8
 *   indices     u16 or u32
 */
import * as THREE from 'three';

const MAGIC = 0x31505056; // "VPP1"

const align = (n, a) => Math.ceil(n / a) * a;

export const encodePerson = (meshes) => {
    const parts = [];
    const header = { meshes: [] };
    let offset = 0;
    const push = (arr) => {
        offset = align(offset, 4);
        parts.push({ offset, arr });
        const at = offset;
        offset += arr.byteLength;
        return at;
    };
    for (const [name, g] of Object.entries(meshes)) {
        const pos = g.attributes.position.array;
        const n = pos.length / 3;
        const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
        for (let i = 0; i < n; i++)
            for (let k = 0; k < 3; k++) {
                box[k] = Math.min(box[k], pos[i * 3 + k]);
                box[k + 3] = Math.max(box[k + 3], pos[i * 3 + k]);
            }
        const q = new Int16Array(n * 3);
        for (let i = 0; i < n; i++)
            for (let k = 0; k < 3; k++) {
                const span = box[k + 3] - box[k] || 1;
                q[i * 3 + k] = Math.round(((pos[i * 3 + k] - box[k]) / span) * 65535 - 32768);
            }
        const nor = g.attributes.normal.array;
        const qn = new Int8Array(n * 3);
        for (let i = 0; i < n * 3; i++) qn[i] = Math.round(Math.max(-1, Math.min(1, nor[i])) * 127);
        const col = g.attributes.color.array;
        const qc = new Uint8Array(n * 3);
        for (let i = 0; i < n * 3; i++) qc[i] = Math.round(Math.max(0, Math.min(1, col[i])) * 255);
        const si = new Uint8Array(g.attributes.skinIndex.array);
        const sw = g.attributes.skinWeight.array;
        const qw = new Uint8Array(n * 4);
        for (let i = 0; i < n; i++) {
            let sum = 0;
            for (let k = 0; k < 4; k++) sum += sw[i * 4 + k];
            let left = 255;
            for (let k = 0; k < 3; k++) {
                const v = Math.round((sw[i * 4 + k] / (sum || 1)) * 255);
                qw[i * 4 + k] = Math.min(left, v);
                left -= qw[i * 4 + k];
            }
            qw[i * 4 + 3] = left;
        }
        const pat = g.attributes.aPattern.array;
        const qp = new Uint8Array(n);
        for (let i = 0; i < n; i++) qp[i] = Math.round(Math.max(0, Math.min(1, pat[i])) * 255);
        const idx = g.index.array;
        const ix = n < 65536 ? new Uint16Array(idx) : new Uint32Array(idx);
        header.meshes.push({
            name,
            count: n,
            box,
            indexCount: ix.length,
            wide: ix instanceof Uint32Array,
            at: { pos: push(q), nor: push(qn), col: push(qc), si: push(si), sw: push(qw), pat: push(qp), idx: push(ix) },
        });
    }
    const json = new TextEncoder().encode(JSON.stringify(header));
    const start = align(8 + json.length, 4);
    const out = new Uint8Array(start + align(offset, 4));
    const dv = new DataView(out.buffer);
    dv.setUint32(0, MAGIC, true);
    dv.setUint32(4, json.length, true);
    out.set(json, 8);
    for (const { offset: o, arr } of parts) out.set(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength), start + o);
    return out;
};

export const decodePerson = (buffer) => {
    const dv = new DataView(buffer);
    if (dv.getUint32(0, true) !== MAGIC) throw new Error('Not a baked person');
    const len = dv.getUint32(4, true);
    const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, len)));
    const start = align(8 + len, 4);
    const out = {};
    for (const m of header.meshes) {
        const n = m.count;
        const at = (k) => start + m.at[k];
        const q = new Int16Array(buffer, at('pos'), n * 3);
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++)
            for (let k = 0; k < 3; k++) {
                const span = m.box[k + 3] - m.box[k] || 1;
                pos[i * 3 + k] = m.box[k] + ((q[i * 3 + k] + 32768) / 65535) * span;
            }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buffer, at('nor'), n * 3), 3, true));
        g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(buffer, at('col'), n * 3), 3, true));
        g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buffer, at('si'), n * 4), 4));
        g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buffer, at('sw'), n * 4), 4, true));
        g.setAttribute('aPattern', new THREE.BufferAttribute(new Uint8Array(buffer, at('pat'), n), 1, true));
        const Idx = m.wide ? Uint32Array : Uint16Array;
        g.setIndex(new THREE.BufferAttribute(new Idx(buffer, at('idx'), m.indexCount), 1));
        g.computeBoundingSphere();
        out[m.name] = g;
    }
    return out;
};
