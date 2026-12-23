import { decodePerson } from './pack';

// The baked meshes in public/village/people, fetched once each.
const cache = new Map();

export const loadPersonMesh = (key) => {
    if (!cache.has(key)) {
        const url = `${import.meta.env.BASE_URL}village/people/${key}.bin`;
        cache.set(
            key,
            fetch(url)
                .then((r) => {
                    if (!r.ok) throw new Error(`${url}: ${r.status}`);
                    return r.arrayBuffer();
                })
                .then(decodePerson),
        );
    }
    // Each person gets its own copy, since a skinned mesh binds to its geometry.
    return cache.get(key).then((g) => ({ body: g.body.clone(), head: g.head.clone() }));
};
