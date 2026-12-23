/*
 * Bakes the village's people: sculpts each design (see src/village/game/people), cuts the
 * mesh down with meshoptimizer's simplifier, keeping colour edges such as hems and the
 * beard, and writes a small binary file per person to public/village/people/.
 *
 *   node scripts/bake-village-people.mjs [key ...]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { MeshoptSimplifier } from 'meshoptimizer';
import { designFor } from '../src/village/game/people/body.js';
import { buildGeometry, BODY_BOX, HEAD_BOX } from '../src/village/game/people/person.js';
import { PLAYER_DRAFTS, VILLAGER_LOOKS } from '../src/village/game/people/designs.js';
import { encodePerson } from '../src/village/game/people/pack.js';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '../public/village/people');
mkdirSync(outDir, { recursive: true });

await MeshoptSimplifier.ready;
MeshoptSimplifier.useExperimentalFeatures = true;

const simplify = (g, keep) => {
    const pos = g.attributes.position.array;
    const col = g.attributes.color.array;
    const idx = new Uint32Array(g.index.array);
    const target = Math.floor((idx.length * keep) / 3) * 3;
    const [out] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, col, 3, [0.5, 0.5, 0.5], null, target, 0.002);
    // Keep only the vertices still used.
    const map = new Int32Array(pos.length / 3).fill(-1);
    let n = 0;
    for (const v of out) if (map[v] < 0) map[v] = n++;
    const ng = new THREE.BufferGeometry();
    for (const [name, attr] of Object.entries(g.attributes)) {
        const size = attr.itemSize;
        const arr = new attr.array.constructor(n * size);
        for (let v = 0; v < map.length; v++) if (map[v] >= 0) for (let k = 0; k < size; k++) arr[map[v] * size + k] = attr.array[v * size + k];
        ng.setAttribute(name, new THREE.BufferAttribute(arr, size));
    }
    ng.setIndex(new THREE.BufferAttribute(Uint32Array.from(out, (v) => map[v]), 1));
    return ng;
};

const all = { ...PLAYER_DRAFTS, ...VILLAGER_LOOKS };
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(all);
for (const key of keys) {
    const desc = all[key];
    if (!desc) {
        console.warn('No design called', key);
        continue;
    }
    const t = performance.now();
    const design = designFor(desc);
    const body = simplify(buildGeometry(design, 'body', BODY_BOX, 0.0075, desc), 0.13);
    const head = simplify(buildGeometry(design, 'head', HEAD_BOX, 0.004, desc), 0.2);
    const bytes = encodePerson({ body, head });
    writeFileSync(join(outDir, `${key}.bin`), bytes);
    const tris = (body.index.count + head.index.count) / 3;
    console.log(`${key}: ${tris} triangles, ${(bytes.length / 1024).toFixed(0)} KB, ${((performance.now() - t) / 1000).toFixed(1)} s`);
}
