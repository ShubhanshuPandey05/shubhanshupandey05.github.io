import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';

/*
 * Most of a planet is out of sight: it is over the horizon, or outside the picture. A
 * geometry that goes all the way round is cut into pieces by where things stand on the
 * ball, and every frame only the pieces that can be seen are drawn. The pieces share one
 * set of vertices; only their lists of triangles differ.
 */
const ACROSS = Math.PI / 6; // from the road toward the ends of the axle

export const cut = (g, along = 12) => {
    const P = g.attributes.position.array;
    const B = g.attributes.aBase.array;
    const I = g.index.array;
    const lots = new Map();
    for (let t = 0; t < I.length; t += 3) {
        const v = I[t];
        // A toy goes by the point it stands on, so it always stays in one piece.
        const from = B[v * 4] || B[v * 4 + 1] || B[v * 4 + 2] ? [B, v * 4] : [P, v * 3];
        const x = from[0][from[1]];
        const y = from[0][from[1] + 1];
        const z = from[0][from[1] + 2];
        const b = Math.floor(Math.asin(z / Math.hypot(x, y, z)) / ACROSS);
        const a = Math.floor(((Math.atan2(x, y) + Math.PI) / (Math.PI * 2)) * along);
        const key = `${b}:${a}`;
        if (!lots.has(key)) lots.set(key, []);
        lots.get(key).push(I[t], I[t + 1], I[t + 2]);
    }
    const p = new Vector3();
    return [...lots.values()].map((list) => {
        const piece = new BufferGeometry();
        Object.entries(g.attributes).forEach(([name, a]) => piece.setAttribute(name, a));
        piece.setIndex(new BufferAttribute(new I.constructor(list), 1));
        const dir = new Vector3();
        let top = 0;
        const all = new Set(list);
        all.forEach((v) => dir.add(p.fromArray(P, v * 3)));
        const middle = dir.clone().divideScalar(all.size);
        dir.normalize();
        let least = 1;
        let r = 0;
        all.forEach((v) => {
            p.fromArray(P, v * 3);
            r = Math.max(r, p.distanceTo(middle));
            const len = p.length();
            top = Math.max(top, len);
            least = Math.min(least, p.dot(dir) / len);
        });
        // A little room for hopping when the horn sounds.
        piece.boundingSphere = new Sphere(middle, r + 0.8);
        piece.userData = { dir, spread: Math.acos(Math.max(-1, least)), top: top + 0.6 };
        return piece;
    });
};

// Whether the ball itself hides a piece from the eye (both in the planet's own frame).
export const beyond = ({ dir, spread, top }, eye, R) => {
    const d = eye.length();
    if (d <= R) return false;
    const angle = Math.acos(Math.min(1, Math.max(-1, dir.dot(eye) / d)));
    return angle - spread > Math.acos(R / d) + Math.acos(R / top);
};
