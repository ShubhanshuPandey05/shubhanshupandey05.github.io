/*
 * How paper moves. A sheet can roll but not stretch, so every shape here is one that a real
 * sheet can take: a curl around a cylinder, a fold along a crease, a strip that loops.
 */

const cross = (ax, ay, az, bx, by, bz) => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];

/* ---------- A sheet that bends: a grid whose normals follow its shape ---------- */

// `repeat` prints the plates that many times along the sheet, for a strip with a pattern.
export const createSheet = (press, nu, nv, { repeat = 1 } = {}) => {
    const index = [];
    const at = (i, j) => j * (nu + 1) + i;
    for (let j = 0; j < nv; j++) {
        for (let i = 0; i < nu; i++) index.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1));
    }
    const mesh = press.mesh((nu + 1) * (nv + 1), index);
    const d = mesh.data;
    const out = [0, 0, 0];
    for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
            const o = at(i, j) * 8;
            d[o + 6] = (i / nu) * repeat;
            d[o + 7] = j / nv;
        }
    }
    // place(u, v, out) says where the point at (u, v) goes; v runs up the sheet.
    mesh.shape = (place) => {
        for (let j = 0; j <= nv; j++) {
            for (let i = 0; i <= nu; i++) {
                const o = at(i, j) * 8;
                place(i / nu, j / nv, out);
                d[o] = out[0];
                d[o + 1] = out[1];
                d[o + 2] = out[2];
            }
        }
        for (let j = 0; j <= nv; j++) {
            for (let i = 0; i <= nu; i++) {
                const l = at(Math.max(0, i - 1), j) * 8;
                const r = at(Math.min(nu, i + 1), j) * 8;
                const b = at(i, Math.max(0, j - 1)) * 8;
                const t = at(i, Math.min(nv, j + 1)) * 8;
                const [x, y, z] = cross(d[r] - d[l], d[r + 1] - d[l + 1], d[r + 2] - d[l + 2], d[t] - d[b], d[t + 1] - d[b + 1], d[t + 2] - d[b + 2]);
                const len = Math.hypot(x, y, z) || 1;
                const o = at(i, j) * 8;
                d[o + 3] = x / len;
                d[o + 4] = y / len;
                d[o + 5] = z / len;
            }
        }
        mesh.send();
        return mesh;
    };
    return mesh;
};

/* ---------- A sheet that folds: flat panels that meet at sharp creases ---------- */

// uvAt(i, j) says where crease point (i, j) sits on the flat sheet, from 0 to 1.
export const createPanels = (press, cols, rows, uvAt = (i, j) => [i / cols, j / rows]) => {
    const index = [];
    for (let k = 0; k < cols * rows; k++) index.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
    const mesh = press.mesh(cols * rows * 4, index);
    const d = mesh.data;
    const spots = Array.from({ length: (cols + 1) * (rows + 1) }, () => [0, 0, 0]);
    const spot = (i, j) => spots[j * (cols + 1) + i];
    mesh.shape = (place) => {
        for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) place(i, j, spot(i, j));
        for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
                const c = [spot(i, j), spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1)];
                const uv = [uvAt(i, j), uvAt(i + 1, j), uvAt(i + 1, j + 1), uvAt(i, j + 1)];
                const n = cross(c[2][0] - c[0][0], c[2][1] - c[0][1], c[2][2] - c[0][2], c[3][0] - c[1][0], c[3][1] - c[1][1], c[3][2] - c[1][2]);
                const len = Math.hypot(...n) || 1;
                for (let k = 0; k < 4; k++) {
                    const o = ((j * cols + i) * 4 + k) * 8;
                    d[o] = c[k][0];
                    d[o + 1] = c[k][1];
                    d[o + 2] = c[k][2];
                    d[o + 3] = n[0] / len;
                    d[o + 4] = n[1] / len;
                    d[o + 5] = n[2] / len;
                    d[o + 6] = uv[k][0];
                    d[o + 7] = uv[k][1];
                }
            }
        }
        mesh.send();
        return mesh;
    };
    return mesh;
};

/* ---------- Curling ---------- */

// How far round the cylinder a corner has to travel to end up `pull` away from where it was.
const windingFor = (pull, r) => {
    if (pull <= 0) return 0;
    if (pull >= Math.PI * r) return (pull + Math.PI * r) / 2 / r;
    let a = Math.cbrt((6 * pull) / r);
    for (let k = 0; k < 6; k++) a -= (r * (a - Math.sin(a)) - pull) / (r * (1 - Math.cos(a)) || 1);
    return Math.min(Math.PI, Math.max(0, a));
};

/*
 * The roll that carries a corner from `from` to `to`: everything past the line through
 * (cx, cy) goes round a cylinder of radius r and comes back over the sheet.
 */
export const rollBetween = (from, to, r) => {
    const dx = from[0] - to[0];
    const dy = from[1] - to[1];
    const pull = Math.hypot(dx, dy);
    if (pull < 0.01) return null;
    const nx = dx / pull;
    const ny = dy / pull;
    const s = windingFor(pull, r) * r;
    return { cx: from[0] - nx * s, cy: from[1] - ny * s, nx, ny, r };
};

export const rollPoint = (x, y, roll, out) => {
    out[0] = x;
    out[1] = y;
    out[2] = 0;
    if (!roll) return out;
    const s = (x - roll.cx) * roll.nx + (y - roll.cy) * roll.ny;
    if (s <= 0) return out;
    const a = s / roll.r;
    const [d, z] = a < Math.PI ? [roll.r * Math.sin(a), roll.r * (1 - Math.cos(a))] : [Math.PI * roll.r - s, 2 * roll.r];
    out[0] = x + roll.nx * (d - s);
    out[1] = y + roll.ny * (d - s);
    out[2] = z;
    return out;
};

/* ---------- The Miura fold ---------- */

/*
 * A crease pattern that opens and shuts in one movement: pull two opposite corners and the
 * whole sheet unfolds. Koryo Miura worked it out for solar panels on satellites; it also
 * makes the best folding maps. `t` runs from 0 (flat) to 1 (shut). Lengths are for the
 * parallelogram panels; the closed form is from Schenk and Guest, "Geometry of Miura-folded
 * metamaterials" (PNAS, 2013).
 */
export const miura = ({ cols, rows, width, height, slant = 0.13 }) => {
    const s0 = width / cols;
    const l0 = height / rows;
    const v0 = l0 * slant;
    const b = Math.hypot(s0, v0);
    const angle = Math.acos(v0 / b);
    const sin = Math.sin(angle);
    const tan = Math.tan(angle);
    const flat = (i, j) => {
        const edge = j === 0 || j === rows;
        return [i * s0, edge ? j * l0 : j * l0 + (i % 2 ? v0 : 0)];
    };
    return {
        flat,
        uv: (i, j) => {
            const [x, y] = flat(i, j);
            return [x / width, y / height];
        },
        // Where crease point (i, j) sits when the sheet is folded by `t`, centred on zero.
        place: (t) => {
            const fold = t * (Math.PI / 2) * 0.985;
            const c = Math.cos(fold);
            const under = Math.sqrt(1 + c * c * tan * tan);
            const S = (b * c * tan) / under;
            const V = b / under;
            const H = l0 * Math.sin(fold) * sin;
            const L = l0 * Math.sqrt(1 - Math.sin(fold) ** 2 * sin * sin);
            const w = cols * S;
            const h = rows * L;
            return (i, j, out) => {
                const odd = i % 2;
                // The top and bottom edges are cut straight, part of the way along a panel.
                const y = j === 0 ? (odd ? -v0 / l0 : 0) : j === rows ? rows - (odd ? v0 / l0 : 0) : j;
                const row = Math.floor(Math.min(rows - 1, Math.max(0, y)));
                const part = y - row;
                const z0 = row % 2 ? H : 0;
                const z1 = row % 2 ? 0 : H;
                out[0] = i * S - w / 2;
                out[1] = y * L + (odd ? V : 0) - h / 2;
                out[2] = z0 + (z1 - z0) * part - H / 2;
                return out;
            };
        },
    };
};

/* ---------- A strip ---------- */

/*
 * A long strip that follows a curve lying in the x–z plane, its width standing along y.
 * curve(s) gives [x, z, lift] at distance s; because the strip only bends one way it is
 * still something paper can do.
 */
export const stripPoint = (curve, length, width) => (u, v, out) => {
    const [x, z, lift = 0] = curve(u * length);
    out[0] = x;
    out[1] = lift + (v - 0.5) * width;
    out[2] = z;
    return out;
};

/* ---------- Springs ---------- */

export const createSpring = (value = 0, { stiffness = 170, damping = 22 } = {}) => {
    const s = { value, target: value, velocity: 0, stiffness, damping };
    s.step = (dt) => {
        // Small steps keep stiff springs steady when a frame runs long.
        const steps = Math.max(1, Math.ceil(dt / 0.008));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
            s.velocity += (s.stiffness * (s.target - s.value) - s.damping * s.velocity) * h;
            s.value += s.velocity * h;
        }
        return s.value;
    };
    s.set = (v) => {
        s.value = v;
        s.target = v;
        s.velocity = 0;
    };
    s.moving = () => Math.abs(s.target - s.value) > 0.001 || Math.abs(s.velocity) > 0.001;
    return s;
};
