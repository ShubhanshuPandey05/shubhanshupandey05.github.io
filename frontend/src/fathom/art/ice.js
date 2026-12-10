/*
 * Procedural low-poly icebergs.
 *
 * An outline is drawn around a waterline at y = 0 (a small tip above, a large
 * mass below), filled with random interior points, triangulated (Delaunay),
 * and every facet is shaded from a fake height field: points deep inside the
 * outline stand taller than points on its edge, so the facets catch the light
 * like cut ice. Everything is seeded, so an iceberg is the same on every visit.
 */

export const rng = (seed) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

export const hashString = (s = '') => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

const lerp = (a, b, t) => a + (b - a) * t;

const inside = (x, y, poly) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
};

const segmentDistance = (px, py, [ax, ay], [bx, by]) => {
    const dx = bx - ax;
    const dy = by - ay;
    const len = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

const edgeDistance = (x, y, poly) => {
    let best = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) best = Math.min(best, segmentDistance(x, y, poly[j], poly[i]));
    return best;
};

// Bowyer-Watson. Fine for the hundred-odd points an iceberg needs.
const triangulate = (pts) => {
    const n = pts.length;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    pts.forEach(([x, y]) => {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
    });
    const dm = Math.max(maxX - minX, maxY - minY) || 1;
    const mx = (minX + maxX) / 2;
    const my = (minY + maxY) / 2;
    const all = pts.concat([
        [mx - 20 * dm, my - dm],
        [mx, my + 20 * dm],
        [mx + 20 * dm, my - dm],
    ]);

    const make = (a, b, c) => {
        const [ax, ay] = all[a];
        const [bx, by] = all[b];
        const [cx, cy] = all[c];
        const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)) || 1e-9;
        const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
        const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
        return { v: [a, b, c], ux, uy, r2: (ax - ux) ** 2 + (ay - uy) ** 2 };
    };

    let tris = [make(n, n + 1, n + 2)];
    for (let i = 0; i < n; i++) {
        const [x, y] = all[i];
        const keep = [];
        const edges = new Map();
        tris.forEach((t) => {
            if ((x - t.ux) ** 2 + (y - t.uy) ** 2 <= t.r2) {
                const [a, b, c] = t.v;
                [
                    [a, b],
                    [b, c],
                    [c, a],
                ].forEach(([p, q]) => {
                    const key = p < q ? `${p},${q}` : `${q},${p}`;
                    edges.set(key, edges.has(key) ? null : [p, q]);
                });
            } else keep.push(t);
        });
        edges.forEach((edge) => edge && keep.push(make(edge[0], edge[1], i)));
        tris = keep;
    }
    return tris.filter((t) => t.v.every((v) => v < n)).map((t) => t.v);
};

/*
 * width: drawing width. tip: height above the water. depth: height below it.
 * span: how wide the tip is at the waterline, as a share of the width.
 * offset: where the tip sits, -0.5 (left edge) to 0.5 (right edge).
 */
export const iceberg = ({ seed = 1, width = 600, tip = 120, depth = 700, span = 0.4, offset = 0, detail = 1, peaks = 2 }) => {
    const r = rng(seed);
    const cx = width / 2 + offset * width;
    const half = (width * span) / 2;
    const xL = cx - half;
    const xR = cx + half;

    // The ridge above the water: a few pinnacles, one of them full height.
    const tops = Array.from({ length: peaks }, (_, i) => ({
        x: lerp(xL + half * 0.35, xR - half * 0.35, peaks === 1 ? 0.35 + r() * 0.3 : (i + 0.15 + r() * 0.7) / peaks),
        h: tip * (i === 0 ? 1 : 0.45 + r() * 0.4),
        w: half * (0.55 + r() * 0.5),
    }));
    const ridge = (x) => Math.max(...tops.map((p) => p.h * Math.max(0, 1 - Math.abs(x - p.x) / p.w) ** 1.15));
    const steps = 7 + Math.floor(r() * 4);
    const outline = [];
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const jitter = i > 0 && i < steps ? (r() - 0.5) * ((2 * half) / steps) * 0.55 : 0;
        const x = lerp(xL, xR, t) + jitter;
        const edge = Math.min(1, t * 3, (1 - t) * 3);
        const h = i === 0 || i === steps ? 0 : Math.max(tip * 0.08 * edge, ridge(x) * (0.86 + r() * 0.28) * edge ** 0.35);
        outline.push([x, -h]);
    }

    // The mass below: wider than the tip straight away, widest near the top,
    // then tapering into a keel. Sides are jagged on their own schedules.
    const maxHalf = width * 0.48;
    const profile = (t) => (t < 0.24 ? lerp(span * 1.08, 1, 1 - (1 - t / 0.24) ** 2) : lerp(1, 0.16, ((t - 0.24) / 0.76) ** 1.5));
    const side = (sign) => {
        const pts = [];
        const count = 9 + Math.floor(r() * 4);
        const lean = (r() - 0.5) * 0.12 * width;
        for (let j = 1; j <= count; j++) {
            const t = j / (count + 1);
            const w = profile(t) * maxHalf * (0.86 + r() * 0.24);
            const x = cx + sign * w + lean * t;
            pts.push([Math.max(1, Math.min(width - 1, x)), t * depth + (r() - 0.5) * (depth / count) * 0.5]);
        }
        return pts;
    };
    const right = side(1);
    const left = side(-1).reverse();
    const keel = [
        [cx + maxHalf * 0.08 + r() * maxHalf * 0.06, depth * (0.97 + r() * 0.03)],
        [cx - maxHalf * 0.04 + r() * maxHalf * 0.05, depth],
    ];
    outline.push(...right, ...keel, ...left);

    // Interior points, spaced roughly evenly so facets come out similar in size.
    const minY = -tip;
    const cell = (width / 9) / detail;
    const points = outline.map(([x, y]) => [x, y]);
    const boundary = points.length;
    for (let y = minY + cell * 0.5; y < depth; y += cell) {
        for (let x = cell * 0.5; x < width; x += cell) {
            const px = x + (r() - 0.5) * cell * 0.9;
            const py = y + (r() - 0.5) * cell * 0.9;
            if (inside(px, py, outline) && edgeDistance(px, py, outline) > cell * 0.28) points.push([px, py]);
        }
    }
    // A row of points along the waterline gives the tip and the mass clean facets.
    for (let x = xL + cell * 0.6; x < xR - cell * 0.3; x += cell * 0.8) points.push([x + (r() - 0.5) * cell * 0.3, 0]);

    // Height field: distance from the edge, plus a little noise.
    let maxD = 1;
    const heights = points.map(([x, y], i) => {
        if (i < boundary) return 0;
        const d = edgeDistance(x, y, outline);
        maxD = Math.max(maxD, d);
        return d;
    });
    const z = heights.map((h, i) => (i < boundary ? 0 : Math.sqrt(h / maxD) * width * 0.16 * (0.75 + r() * 0.5)));

    // Light from the upper left, a little in front.
    const L = [-0.42, -0.72, 0.55];
    const ll = Math.hypot(...L);
    const light = L.map((c) => c / ll);

    const facets = triangulate(points).map(([a, b, c]) => {
        const A = [points[a][0], points[a][1], z[a]];
        const B = [points[b][0], points[b][1], z[b]];
        const C = [points[c][0], points[c][1], z[c]];
        const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
        const v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        let nx = u[1] * v[2] - u[2] * v[1];
        let ny = u[2] * v[0] - u[0] * v[2];
        let nz = u[0] * v[1] - u[1] * v[0];
        if (nz < 0) {
            nx = -nx;
            ny = -ny;
            nz = -nz;
        }
        const nl = Math.hypot(nx, ny, nz) || 1;
        const lit = (nx * light[0] + ny * light[1] + nz * light[2]) / nl;
        return {
            points: `${A[0].toFixed(1)},${A[1].toFixed(1)} ${B[0].toFixed(1)},${B[1].toFixed(1)} ${C[0].toFixed(1)},${C[1].toFixed(1)}`,
            lit: Math.max(0, Math.min(1, (lit + 0.15) / 1.1)),
            top: Math.min(A[1], B[1], C[1]),
            bottom: Math.max(A[1], B[1], C[1]),
        };
    });

    return {
        width,
        tip,
        depth,
        facets,
        outline: outline.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
        foot: [xL, xR],
    };
};

/* Colour ramps, mixed in sRGB. */
const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const ramp = (stops) => {
    const rgb = stops.map(hex);
    return (t) => {
        const x = Math.max(0, Math.min(1, t)) * (rgb.length - 1);
        const i = Math.min(rgb.length - 2, Math.floor(x));
        const f = x - i;
        const c = rgb[i].map((v, k) => Math.round(lerp(v, rgb[i + 1][k], f)));
        return `rgb(${c[0]},${c[1]},${c[2]})`;
    };
};
