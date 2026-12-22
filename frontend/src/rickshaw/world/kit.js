import { BufferAttribute, BufferGeometry, Color, Euler, Matrix3, Matrix4, Quaternion, ShapeUtils, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import font from './glyphs.json';

/*
 * The workshop. Everything on the planet is a painted wooden toy, made here with the
 * tools a toy maker has: a lathe (turn), a saw with a rounding bit (slab), sanded blocks
 * (block) and dowels (rod, tube). No 3D models are downloaded.
 *
 * A piece is plain arrays: positions, normals, triangles and, where a tool painted bands
 * on it, a colour per vertex. A Crate collects pieces, places and paints them, and packs
 * them into one geometry, so a whole building is a single draw call.
 */

/* ---------- Paint ---------- */

// Lac colours: the vermilion, turmeric, leaf and indigo of lacquered toys.
export const LAC = {
    red: '#e2341d',
    maroon: '#8f1230',
    orange: '#ff7a1a',
    marigold: '#ffb515',
    yellow: '#ffd02e',
    lime: '#a8cf3a',
    green: '#0f9150',
    forest: '#0a5a3c',
    teal: '#0fa3a0',
    sky: '#58c4f2',
    blue: '#1f4fd8',
    indigo: '#1c2a78',
    violet: '#6a3fc6',
    pink: '#ff6aa6',
    rani: '#e2186c',
    white: '#fff7ea',
    cream: '#fbe2b4',
    wood: '#e3b176',
    teak: '#b87a43',
    walnut: '#6d3a22',
    ink: '#27121d',
    slate: '#5a4a55',
    steel: '#cdd6da',
    skin: '#bd7d52',
    tan: '#dba274',
    grey: '#8f8a94',
    mint: '#9fe0c0',
    peach: '#ffb48a',
};

const cache = new Map();
const _c = new Color();
export const paint = (name) => {
    let rgb = cache.get(name);
    if (!rgb) {
        _c.set(LAC[name] || name);
        rgb = [_c.r, _c.g, _c.b];
        cache.set(name, rgb);
    }
    return rgb;
};

/* ---------- Tools ---------- */

const TAU = Math.PI * 2;
const piece = () => ({ p: [], n: [], i: [], c: null });

// Scenery far from the road is cut with fewer facets: roughly(() => tree(crate)).
let fine = 1;
export const roughly = (fn, level = 0.6) => {
    fine = level;
    fn();
    fine = 1;
};
// And on a small screen, where nobody can count them, everything is.
let detail = 1;
export const setDetail = (k) => {
    detail = k;
};
const facets = (seg, least = 6) => (fine * detail === 1 ? seg : Math.max(least, Math.round(seg * fine * detail)));

/*
 * The lathe. `profile` is the outline from the bottom of the axis up to the top, as
 * [radius, height, colour]: the colour paints the stretch that starts at that point.
 * Corners are rounded over (`round`), so every edge catches a highlight.
 */
export const turn = (profile, { seg: facetsWanted = 24, round = 0.03, arc: arcWanted = 3, exact = false } = {}) => {
    const seg = exact ? facetsWanted : facets(facetsWanted, 8);
    const arc = fine === 1 ? arcWanted : 1;
    const pts = profile.map(([r, y, c, f]) => ({ r, y, c, f: f ?? round }));
    let colour = null;
    pts.forEach((pt) => {
        colour = pt.c ?? colour;
        pt.c = colour;
    });
    // Walk the outline into rings: { r, y, nr, ny, c }.
    const rings = [];
    const dir = (a, b) => {
        const l = Math.hypot(b.r - a.r, b.y - a.y) || 1;
        return [(b.r - a.r) / l, (b.y - a.y) / l, l];
    };
    const add = (r, y, d, c) => rings.push({ r: Math.max(0, r), y, nr: d[1], ny: -d[0], c });
    for (let i = 0; i < pts.length; i++) {
        const cur = pts[i];
        const before = pts[i - 1];
        const after = pts[i + 1];
        if (!before) {
            add(cur.r, cur.y, dir(cur, after), cur.c);
            continue;
        }
        const din = dir(before, cur);
        if (!after) {
            add(cur.r, cur.y, din, before.c);
            continue;
        }
        const dout = dir(cur, after);
        const cos = din[0] * dout[0] + din[1] * dout[1];
        const bend = Math.acos(Math.min(1, Math.max(-1, cos)));
        if (bend < 0.05 || cur.f <= 0) {
            add(cur.r, cur.y, din, before.c);
            if (bend > 0.05 || cur.c !== before.c) add(cur.r, cur.y, dout, cur.c);
            continue;
        }
        const t = Math.min(cur.f * Math.tan(bend / 2), din[2] * 0.48, dout[2] * 0.48);
        const a = [cur.r - din[0] * t, cur.y - din[1] * t];
        const b = [cur.r + dout[0] * t, cur.y + dout[1] * t];
        const steps = bend > 1 ? arc : Math.max(1, arc - 1);
        for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            const r = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * cur.r + u * u * b[0];
            const y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * cur.y + u * u * b[1];
            const d = [din[0] * (1 - u) + dout[0] * u, din[1] * (1 - u) + dout[1] * u];
            const l = Math.hypot(d[0], d[1]) || 1;
            const half = u < 0.5 ? before.c : cur.c;
            add(r, y, [d[0] / l, d[1] / l], half);
            // Paint changes at the middle of the rounded corner, as a clean line.
            if (before.c !== cur.c && s < steps && u < 0.5 && (s + 1) / steps >= 0.5) add(r, y, [d[0] / l, d[1] / l], cur.c);
        }
    }
    const out = piece();
    out.c = [];
    rings.forEach((ring) => {
        for (let s = 0; s < seg; s++) {
            const a = (s / seg) * TAU;
            const x = Math.cos(a);
            const z = Math.sin(a);
            out.p.push(ring.r * x, ring.y, ring.r * z);
            out.n.push(ring.nr * x, ring.ny, ring.nr * z);
            out.c.push(ring.c);
        }
    });
    for (let k = 0; k < rings.length - 1; k++) {
        if (rings[k].r < 1e-6 && rings[k + 1].r < 1e-6) continue;
        if (rings[k].r === rings[k + 1].r && rings[k].y === rings[k + 1].y) continue;
        for (let s = 0; s < seg; s++) {
            const a = k * seg + s;
            const b = k * seg + ((s + 1) % seg);
            const c = a + seg;
            const d = b + seg;
            if (rings[k].r > 1e-6) out.i.push(a, c, b);
            if (rings[k + 1].r > 1e-6) out.i.push(b, c, d);
        }
    }
    return out;
};

const from = (geometry, lift = 0) => {
    const out = piece();
    const p = geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) out.p.push(p[i], p[i + 1] + lift, p[i + 2]);
    out.n = Array.from(geometry.attributes.normal.array);
    out.i = geometry.index ? Array.from(geometry.index.array) : Array.from({ length: p.length / 3 }, (_, i) => i);
    return out;
};

const blocks = new Map();
// A sanded block that stands on the ground (its origin is the middle of its base).
export const block = (w, h, d, r = 0.04, smooth = 2) => {
    const s = fine === 1 ? smooth : 1;
    const key = `${w},${h},${d},${r},${s}`;
    let b = blocks.get(key);
    if (!b) {
        const soft = Math.min(r, w * 0.49, h * 0.49, d * 0.49);
        b = from(new RoundedBoxGeometry(w, h, d, s, soft), h / 2);
        blocks.set(key, b);
    }
    return b;
};

export const cyl = (r, h, { top = r, round = 0.025, seg = 24, c = null } = {}) =>
    turn(
        [
            [0, 0, c],
            [r, 0],
            [top, h],
            [0, h],
        ],
        { seg, round }
    );

export const ball = (r, segWanted = 24, squash = 1) => {
    const seg = facets(segWanted, 7);
    const steps = Math.max(6, Math.round(seg * 0.6));
    const out = piece();
    for (let j = 0; j <= steps; j++) {
        const v = (j / steps) * Math.PI;
        for (let s = 0; s < seg; s++) {
            const a = (s / seg) * TAU;
            const nx = Math.sin(v) * Math.cos(a);
            const ny = -Math.cos(v);
            const nz = Math.sin(v) * Math.sin(a);
            out.p.push(nx * r, ny * r * squash, nz * r);
            const l = Math.hypot(nx, ny / squash, nz) || 1;
            out.n.push(nx / l, ny / squash / l, nz / l);
        }
    }
    for (let j = 0; j < steps; j++)
        for (let s = 0; s < seg; s++) {
            const a = j * seg + s;
            const b = j * seg + ((s + 1) % seg);
            if (j > 0) out.i.push(a, a + seg, b);
            if (j < steps - 1) out.i.push(b, a + seg, b + seg);
        }
    return out;
};

// The top of a ball, down to `reach` radians from its pole, closed underneath.
export const cap = (r, reach = 1.6, { seg: segWanted = 20, rings = 8, squash = 1 } = {}) => {
    const seg = facets(segWanted, 8);
    const steps = Math.max(3, facets(rings, 4));
    const out = piece();
    for (let j = 0; j <= steps; j++) {
        const v = (1 - j / steps) * reach;
        for (let s = 0; s < seg; s++) {
            const a = (s / seg) * TAU;
            const nx = Math.sin(v) * Math.cos(a);
            const ny = Math.cos(v);
            const nz = Math.sin(v) * Math.sin(a);
            out.p.push(nx * r, ny * r * squash, nz * r);
            const l = Math.hypot(nx, ny / squash, nz) || 1;
            out.n.push(nx / l, ny / squash / l, nz / l);
        }
    }
    for (let j = 0; j < steps; j++)
        for (let s = 0; s < seg; s++) {
            const a = j * seg + s;
            const b = j * seg + ((s + 1) % seg);
            out.i.push(a, a + seg, b);
            if (j < steps - 1) out.i.push(b, a + seg, b + seg);
        }
    // The flat underside.
    const base = out.p.length / 3;
    for (let s = 0; s < seg; s++) {
        out.p.push(out.p[s * 3], out.p[s * 3 + 1], out.p[s * 3 + 2]);
        out.n.push(0, -1, 0);
    }
    for (let s = 1; s < seg - 1; s++) out.i.push(base, base + s, base + s + 1);
    return out;
};

/*
 * The saw: a flat outline cut from a board and rounded over. The outline lies in x and y,
 * the board's thickness runs along z, centred. Faces and sides can take different paint.
 * `outline` is { o: [x, y, …], h: [[x, y, …], …] } or a list of [x, y] points.
 */
export const slab = (outline, depth, { round = 0.04, steps: stepsWanted = 2, face = null, side = null, back = null, crease = 0.6, flat: plain = false } = {}) => {
    const steps = fine === 1 ? stepsWanted : 1;
    const flat = Array.isArray(outline) ? { o: outline.flat(), h: [] } : outline;
    const ring = (list, ccw) => {
        let pts = [];
        for (let i = 0; i < list.length; i += 2) pts.push(new Vector2(list[i], list[i + 1]));
        if (ShapeUtils.isClockWise(pts) === ccw) pts = pts.reverse();
        return pts;
    };
    const loops = [ring(flat.o, true), ...flat.h.map((h) => ring(h, false))];
    const cosCrease = Math.cos(crease);
    const half = depth / 2;
    const bevel = Math.min(round, half * 0.98);

    // Normals on the outline: one per edge, softened where two edges nearly line up.
    const soft = loops.map((pts) => {
        const n = pts.length;
        const edges = pts.map((a, i) => {
            const b = pts[(i + 1) % n];
            const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
            return [(b.y - a.y) / l, -(b.x - a.x) / l];
        });
        return pts.map((_, i) => {
            const e0 = edges[(i - 1 + n) % n];
            const e1 = edges[i];
            const dot = e0[0] * e1[0] + e0[1] * e1[1];
            const l = Math.hypot(e0[0] + e1[0], e0[1] + e1[1]) || 1;
            const mid = [(e0[0] + e1[0]) / l, (e0[1] + e1[1]) / l];
            const reach = 1 / Math.max(0.45, mid[0] * e0[0] + mid[1] * e0[1]);
            return { mid, reach, in: dot > cosCrease ? mid : e0, out: dot > cosCrease ? mid : e1 };
        });
    });
    const inset = (loop, i, by) => {
        const v = loops[loop][i];
        const s = soft[loop][i];
        return [v.x - s.mid[0] * s.reach * by, v.y - s.mid[1] * s.reach * by];
    };

    const out = piece();
    out.c = [];
    const vert = (x, y, z, nx, ny, nz, c) => {
        out.p.push(x, y, z);
        out.n.push(nx, ny, nz);
        out.c.push(c);
        return out.c.length - 1;
    };

    // Small lettering is only a face and its sides: nobody sees the back of it.
    if (plain) {
        const tris = ShapeUtils.triangulateShape(loops[0], loops.slice(1));
        loops.flat().forEach((v) => vert(v.x, v.y, half, 0, 0, 1, face));
        tris.forEach((t) => out.i.push(...t));
        loops.forEach((pts, l) => {
            const n = pts.length;
            for (let i = 0; i < n; i++) {
                const j = (i + 1) % n;
                const na = soft[l][i].out;
                const nb = soft[l][j].in;
                const q = out.c.length;
                vert(pts[i].x, pts[i].y, half, na[0], na[1], 0, side ?? face);
                vert(pts[j].x, pts[j].y, half, nb[0], nb[1], 0, side ?? face);
                vert(pts[i].x, pts[i].y, -half, na[0], na[1], 0, side ?? face);
                vert(pts[j].x, pts[j].y, -half, nb[0], nb[1], 0, side ?? face);
                out.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
            }
        });
        return out;
    }

    // The two faces, cut from the rounded-in outline.
    const cap = loops.map((pts, l) => pts.map((_, i) => new Vector2(...inset(l, i, bevel))));
    const tris = ShapeUtils.triangulateShape(cap[0], cap.slice(1));
    const all = cap.flat();
    [1, -1].forEach((s) => {
        const base = out.c.length;
        all.forEach((v) => vert(v.x, v.y, half * s, 0, 0, s, s > 0 ? face : back ?? face));
        tris.forEach(([a, b, c]) => (s > 0 ? out.i.push(base + a, base + b, base + c) : out.i.push(base + a, base + c, base + b)));
    });

    // The rounded edge and the sides, edge by edge.
    const rings = [];
    for (let k = 0; k <= steps; k++) {
        const a = (k / steps) * (Math.PI / 2);
        rings.push({ by: bevel * (1 - Math.sin(a)), z: half - bevel + bevel * Math.cos(a), nz: Math.cos(a), nr: Math.sin(a), c: k === steps ? null : 'f' });
    }
    const walls = [];
    rings.forEach((r) => walls.push({ ...r, c: face }));
    walls.push({ ...rings[steps], c: side ?? face });
    [...rings].reverse().forEach((r, k) => {
        if (k === 0) {
            walls.push({ by: r.by, z: -r.z, nz: 0, nr: 1, c: side ?? face });
            walls.push({ by: r.by, z: -r.z, nz: 0, nr: 1, c: back ?? face });
        } else walls.push({ by: r.by, z: -r.z, nz: -r.nz, nr: r.nr, c: back ?? face });
    });
    loops.forEach((pts, l) => {
        const n = pts.length;
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            const na = soft[l][i].out;
            const nb = soft[l][j].in;
            const base = out.c.length;
            walls.forEach((w) => {
                const a = inset(l, i, w.by);
                const b = inset(l, j, w.by);
                vert(a[0], a[1], w.z, na[0] * w.nr, na[1] * w.nr, w.nz, w.c);
                vert(b[0], b[1], w.z, nb[0] * w.nr, nb[1] * w.nr, w.nz, w.c);
            });
            for (let k = 0; k < walls.length - 1; k++) {
                if (walls[k].z === walls[k + 1].z) continue;
                const q = base + k * 2;
                out.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
            }
        }
    });
    return out;
};

// Outlines for the saw.
export const outline = {
    // A rectangle with rounded corners; `r` is one radius or [top left, top right, bottom right, bottom left].
    plate(w, h, r = 0.1, n = 5) {
        const [tl, tr, br, bl] = Array.isArray(r) ? r : [r, r, r, r];
        const pts = [];
        const corner = (cx, cy, rad, a0) => {
            const steps = rad > 0.001 ? n : 0;
            for (let i = 0; i <= steps; i++) {
                const a = a0 + (i / (steps || 1)) * (Math.PI / 2);
                pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
            }
        };
        corner(w / 2 - br, br, br, -Math.PI / 2);
        corner(w / 2 - tr, h - tr, tr, 0);
        corner(-w / 2 + tl, h - tl, tl, Math.PI / 2);
        corner(-w / 2 + bl, bl, bl, Math.PI);
        return pts;
    },
    disc(r, n = 28, y = 0) {
        return Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
    },
    // A smooth closed curve through points (Catmull-Rom); points marked sharp keep their corner.
    smooth(points, n = 6) {
        const out = [];
        const m = points.length;
        for (let i = 0; i < m; i++) {
            const p0 = points[(i - 1 + m) % m];
            const p1 = points[i];
            const p2 = points[(i + 1) % m];
            const p3 = points[(i + 2) % m];
            const a = p1[2] ? p1 : p0;
            const d = p2[2] ? p2 : p3;
            for (let s = 0; s < n; s++) {
                const t = s / n;
                const t2 = t * t;
                const t3 = t2 * t;
                const f = (k) =>
                    0.5 * (2 * p1[k] + (-a[k] + p2[k]) * t + (2 * a[k] - 5 * p1[k] + 4 * p2[k] - d[k]) * t2 + (-a[k] + 3 * p1[k] - 3 * p2[k] + d[k]) * t3);
                out.push([f(0), f(1)]);
            }
        }
        return out;
    },
};

const _a = new Vector3();
const _b = new Vector3();
const _q = new Quaternion();
const UP = new Vector3(0, 1, 0);

// A dowel from one point to another.
export const rod = (a, b, r = 0.03, { seg: segWanted = 10, end = r } = {}) => {
    const seg = facets(segWanted, 5);
    _a.set(...a);
    _b.set(...b);
    const len = _a.distanceTo(_b);
    const part = turn(
        [
            [0, 0],
            [r, 0],
            [end, len],
            [0, len],
        ],
        { seg, exact: true, round: Math.min(r, end) * 0.45, arc: 2 }
    );
    _q.setFromUnitVectors(UP, _b.sub(_a).normalize());
    const m = new Matrix4().compose(new Vector3(...a), _q, new Vector3(1, 1, 1));
    return moved(part, m);
};

// A bent dowel (or a wire) along a smooth path.
export const tube = (points, r = 0.03, { seg: segWanted = 8, steps: stepsWanted = 5, closed = false } = {}) => {
    const seg = facets(segWanted, 5);
    const steps = Math.max(1, facets(stepsWanted, 2));
    const m = points.length;
    const at = (i) => points[closed ? (i + m) % m : Math.min(m - 1, Math.max(0, i))];
    const path = [];
    const spans = closed ? m : m - 1;
    for (let i = 0; i < spans; i++)
        for (let s = 0; s < steps; s++) {
            const t = s / steps;
            const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
            path.push(
                [0, 1, 2].map(
                    (k) =>
                        0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t)
                )
            );
        }
    if (!closed) path.push(points[m - 1]);
    const out = piece();
    const n = path.length;
    const side = new Vector3();
    const up = new Vector3();
    const tan = new Vector3();
    let last = null;
    for (let i = 0; i < n; i++) {
        const a = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
        const b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
        tan.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        if (!last) up.set(0, 1, 0).addScaledVector(tan, -tan.y);
        else up.copy(last).addScaledVector(tan, -last.dot(tan));
        if (up.lengthSq() < 1e-5) up.set(1, 0, 0).addScaledVector(tan, -tan.x);
        up.normalize();
        last = up.clone();
        side.crossVectors(tan, up);
        for (let s = 0; s < seg; s++) {
            const ang = (s / seg) * TAU;
            const nx = side.x * Math.cos(ang) + up.x * Math.sin(ang);
            const ny = side.y * Math.cos(ang) + up.y * Math.sin(ang);
            const nz = side.z * Math.cos(ang) + up.z * Math.sin(ang);
            out.p.push(path[i][0] + nx * r, path[i][1] + ny * r, path[i][2] + nz * r);
            out.n.push(nx, ny, nz);
        }
    }
    const bands = closed ? n : n - 1;
    for (let i = 0; i < bands; i++)
        for (let s = 0; s < seg; s++) {
            const a = i * seg + s;
            const b = i * seg + ((s + 1) % seg);
            const c = ((i + 1) % n) * seg + s;
            const d = ((i + 1) % n) * seg + ((s + 1) % seg);
            out.i.push(a, c, b, b, c, d);
        }
    return out;
};

export const torus = (r, thick, { seg = 28, ring = 10 } = {}) =>
    tube(
        Array.from({ length: seg }, (_, i) => [Math.cos((i / seg) * TAU) * r, Math.sin((i / seg) * TAU) * r, 0]),
        thick,
        { seg: ring, steps: 1, closed: true }
    );

/* ---------- Letters ---------- */

// Drop the points of an outline that lie (nearly) on the line between their neighbours.
const thin = (list, tol) => {
    let pts = [];
    for (let i = 0; i < list.length; i += 2) pts.push([list[i], list[i + 1]]);
    let again = true;
    while (again && pts.length > 8) {
        again = false;
        const next = [];
        for (let i = 0; i < pts.length; i++) {
            const a = next.length ? next[next.length - 1] : pts[pts.length - 1];
            const b = pts[i];
            const c = pts[(i + 1) % pts.length];
            const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
            const off = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l;
            if (off < tol && i % 2) again = true;
            else next.push(b);
        }
        pts = next;
    }
    return pts.flat();
};

// The outlines of a word in Shrikhand, `size` tall per em, and how wide it runs.
export const lettering = (text, size = 1, coarse = 0) => {
    const k = size / font.units;
    const out = [];
    let x = 0;
    [...text].forEach((ch, i, all) => {
        const g = font.glyphs[ch] || font.glyphs[ch.toUpperCase()];
        if (!g) {
            x += (ch === ' ' ? 260 : 0) * k;
            return;
        }
        if (i) x += (font.kern[all[i - 1] + ch] || 0) * k;
        const scale = (list) => {
            const l = list.map((v, j) => v * k + (j % 2 ? 0 : x));
            return coarse ? thin(l, coarse * size) : l;
        };
        out.push({ ch, x, w: g.w * k, solids: g.s.map((s) => ({ o: scale(s.o), h: s.h.map(scale) })) });
        x += g.w * k;
    });
    return { glyphs: out, width: x };
};

// A word carved from one board, centred on x and standing on y = 0. Small words are cut
// from fewer points and left unrounded.
export const word = (text, size, depth, paintwork = {}) => {
    const { glyphs, width } = lettering(text, size, paintwork.flat ? 0.012 : 0.003);
    const shift = (list) => list.map((v, j) => (j % 2 ? v : v - width / 2));
    return { parts: glyphs.flatMap((g) => g.solids.map((s) => slab({ o: shift(s.o), h: s.h.map(shift) }, depth, paintwork))), width };
};

// A carved word that never runs wider than `max`: long names are cut smaller.
export const fitWord = (text, size, max, depth, paintwork) => {
    const { width } = lettering(text, size);
    const k = width > max ? max / width : 1;
    return { ...word(text, size * k, depth, paintwork), size: size * k };
};

/* ---------- Placing pieces ---------- */

const _n3 = new Matrix3();
const _v = new Vector3();

export const moved = (part, matrix) => {
    const out = { p: [], n: [], i: part.i, c: part.c };
    _n3.getNormalMatrix(matrix);
    for (let k = 0; k < part.p.length; k += 3) {
        _v.set(part.p[k], part.p[k + 1], part.p[k + 2]).applyMatrix4(matrix);
        out.p.push(_v.x, _v.y, _v.z);
        _v.set(part.n[k], part.n[k + 1], part.n[k + 2]).applyMatrix3(_n3).normalize();
        out.n.push(_v.x, _v.y, _v.z);
    }
    return out;
};

// Bend a flat piece: `drop(x)` lowers what lies x along it, normals follow.
export const bent = (part, drop) => {
    const out = { p: part.p.slice(), n: part.n.slice(), i: part.i, c: part.c };
    for (let k = 0; k < out.p.length; k += 3) {
        const x = out.p[k];
        const slope = (drop(x + 0.01) - drop(x - 0.01)) / 0.02;
        out.p[k + 1] += drop(x);
        const nx = out.n[k] - slope * out.n[k + 1];
        const l = Math.hypot(nx, out.n[k + 1], out.n[k + 2]) || 1;
        out.n[k] = nx / l;
        out.n[k + 1] /= l;
        out.n[k + 2] /= l;
    }
    return out;
};

const _e = new Euler();
export const place = (pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) =>
    new Matrix4().compose(
        new Vector3(...pos),
        new Quaternion().setFromEuler(_e.set(rot[0], rot[1], rot[2])),
        Array.isArray(scale) ? new Vector3(...scale) : new Vector3(scale, scale, scale)
    );

// Where something stands on a planet of radius R: `a` radians along the road (clockwise,
// from the top), `b` radians toward the viewer, turned by `yaw`, lifted by `up`.
export const stand = (R, a, b = 0, yaw = 0, up = 0) => {
    const y = new Vector3(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b));
    const x = new Vector3(Math.cos(a), -Math.sin(a), 0);
    const z = new Vector3().crossVectors(x, y);
    const m = new Matrix4().makeBasis(x, y, z);
    m.setPosition(y.multiplyScalar(R + up));
    if (yaw) m.multiply(new Matrix4().makeRotationY(yaw));
    return m;
};

/* ---------- The crate ---------- */

/*
 * Per vertex, next to position, normal and colour:
 *   aBase  where the toy this vertex belongs to touches the ground (xyz) and a random
 *          number of its own (w), so the shader can pop, hop and sway each toy by itself
 *   aLook  x: gloss (1 lacquer, 0 bare), y: glow at night, z: wood grain, w: sway
 */
export class Crate {
    constructor() {
        this.items = [];
        this.m = new Matrix4();
        this.stack = [];
        this.base = [0, 0, 0, 0];
    }

    // Work inside a moved frame: crate.in(place([0, 1, 0]), () => …)
    in(matrix, fn) {
        this.stack.push(this.m.clone());
        this.m.multiply(matrix);
        fn(this);
        this.m.copy(this.stack.pop());
        return this;
    }

    // A toy of its own, that pops up and hops around the point where it stands.
    toy(matrix, fn, seed = 0) {
        const before = this.base;
        this.in(matrix, () => {
            const e = this.m.elements;
            this.base = [e[12], e[13], e[14], seed];
            fn(this);
        });
        this.base = before;
        return this;
    }

    add(part, { color = 'white', at, rot, scale, gloss = 1, glow = 0, wood = 0, sway = 0, tint } = {}) {
        const m = this.m.clone();
        if (at || rot || scale) m.multiply(place(at, rot, scale));
        this.items.push({ part, m, color, look: [gloss, glow, wood, sway], base: this.base, tint });
        return this;
    }

    // Several pieces with the same paint.
    all(parts, look) {
        parts.forEach((p) => this.add(p, look));
        return this;
    }

    build() {
        let nv = 0;
        let ni = 0;
        this.items.forEach(({ part }) => {
            nv += part.p.length / 3;
            ni += part.i.length;
        });
        const pos = new Float32Array(nv * 3);
        const nor = new Float32Array(nv * 3);
        const col = new Float32Array(nv * 3);
        const base = new Float32Array(nv * 4);
        const look = new Float32Array(nv * 4);
        const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
        let v = 0;
        let t = 0;
        this.items.forEach(({ part, m, color, look: l, base: b, tint }) => {
            const start = v;
            const plain = paint(color);
            _n3.getNormalMatrix(m);
            const flip = m.determinant() < 0;
            const e = m.elements;
            const q = _n3.elements;
            const P = part.p;
            const N = part.n;
            let named = null;
            let rgb = plain;
            for (let k = 0; k < P.length; k += 3, v++) {
                const x = P[k];
                const y = P[k + 1];
                const z = P[k + 2];
                const at3 = v * 3;
                const at4 = v * 4;
                pos[at3] = e[0] * x + e[4] * y + e[8] * z + e[12];
                pos[at3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
                pos[at3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
                const nx = N[k];
                const ny = N[k + 1];
                const nz = N[k + 2];
                const a = q[0] * nx + q[3] * ny + q[6] * nz;
                const b2 = q[1] * nx + q[4] * ny + q[7] * nz;
                const c = q[2] * nx + q[5] * ny + q[8] * nz;
                const len = Math.sqrt(a * a + b2 * b2 + c * c) || 1;
                nor[at3] = a / len;
                nor[at3 + 1] = b2 / len;
                nor[at3 + 2] = c / len;
                const own = part.c ? part.c[k / 3] : null;
                if (own !== named) {
                    named = own;
                    rgb = own ? paint(own) : plain;
                }
                const shade = tint ? tint(x, y, z) : 1;
                col[at3] = rgb[0] * shade;
                col[at3 + 1] = rgb[1] * shade;
                col[at3 + 2] = rgb[2] * shade;
                base[at4] = b[0];
                base[at4 + 1] = b[1];
                base[at4 + 2] = b[2];
                base[at4 + 3] = b[3];
                look[at4] = l[0];
                look[at4 + 1] = l[1];
                look[at4 + 2] = l[2];
                look[at4 + 3] = l[3];
            }
            if (flip) for (let k = 0; k < part.i.length; k += 3) idx.set([start + part.i[k], start + part.i[k + 2], start + part.i[k + 1]], t + k);
            else for (let k = 0; k < part.i.length; k++) idx[t + k] = start + part.i[k];
            t += part.i.length;
        });
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(pos, 3));
        g.setAttribute('normal', new BufferAttribute(nor, 3));
        g.setAttribute('color', new BufferAttribute(col, 3));
        g.setAttribute('aBase', new BufferAttribute(base, 4));
        g.setAttribute('aLook', new BufferAttribute(look, 4));
        g.setIndex(new BufferAttribute(idx, 1));
        this.items = [];
        return g;
    }
}
