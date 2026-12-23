/*
 * Turns a signed distance function into a smooth triangle mesh with "surface nets":
 * one vertex per grid cell that the surface passes through (pulled onto the surface
 * along the gradient), and a quad for every grid edge the surface crosses. A coarse
 * pass first finds where the surface is, so the fine grid is only evaluated near it.
 */
export const surfaceNets = (sdf, box, cell) => {
    const [x0, y0, z0, x1, y1, z1] = box;
    const nx = Math.ceil((x1 - x0) / cell) + 1;
    const ny = Math.ceil((y1 - y0) / cell) + 1;
    const nz = Math.ceil((z1 - z0) / cell) + 1;
    const field = new Float32Array(nx * ny * nz);
    const at = (i, j, k) => (k * ny + j) * nx + i;

    // Coarse pass: every 4th corner.
    const C = 4;
    const cnx = Math.ceil(nx / C) + 1;
    const cny = Math.ceil(ny / C) + 1;
    const cnz = Math.ceil(nz / C) + 1;
    const coarse = new Float32Array(cnx * cny * cnz);
    for (let k = 0; k < cnz; k++)
        for (let j = 0; j < cny; j++)
            for (let i = 0; i < cnx; i++) coarse[(k * cny + j) * cnx + i] = sdf(x0 + i * C * cell, y0 + j * C * cell, z0 + k * C * cell);
    const band = C * cell * 1.8;
    for (let k = 0; k < nz; k++) {
        const ck = Math.min(cnz - 1, Math.round(k / C));
        for (let j = 0; j < ny; j++) {
            const cj = Math.min(cny - 1, Math.round(j / C));
            for (let i = 0; i < nx; i++) {
                const ci = Math.min(cnx - 1, Math.round(i / C));
                const c = coarse[(ck * cny + cj) * cnx + ci];
                field[at(i, j, k)] = Math.abs(c) > band ? c : sdf(x0 + i * cell, y0 + j * cell, z0 + k * cell);
            }
        }
    }

    const vid = new Int32Array(nx * ny * nz).fill(-1);
    const pos = [];
    const grad = (x, y, z) => {
        const e = cell * 0.25;
        const gx = sdf(x + e, y, z) - sdf(x - e, y, z);
        const gy = sdf(x, y + e, z) - sdf(x, y - e, z);
        const gz = sdf(x, y, z + e) - sdf(x, y, z - e);
        const l = Math.hypot(gx, gy, gz) || 1;
        return [gx / l, gy / l, gz / l];
    };
    const corners = [
        [0, 0, 0],
        [1, 0, 0],
        [0, 1, 0],
        [1, 1, 0],
        [0, 0, 1],
        [1, 0, 1],
        [0, 1, 1],
        [1, 1, 1],
    ];
    const edges = [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [0, 2],
        [1, 3],
        [4, 6],
        [5, 7],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7],
    ];
    const v = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) {
        for (let j = 0; j < ny - 1; j++) {
            for (let i = 0; i < nx - 1; i++) {
                let mask = 0;
                for (let c = 0; c < 8; c++) {
                    const [a, b, d] = corners[c];
                    v[c] = field[at(i + a, j + b, k + d)];
                    if (v[c] < 0) mask |= 1 << c;
                }
                if (mask === 0 || mask === 255) continue;
                let sx = 0;
                let sy = 0;
                let sz = 0;
                let n = 0;
                for (const [a, b] of edges) {
                    if (v[a] < 0 === v[b] < 0) continue;
                    const t = v[a] / (v[a] - v[b]);
                    const ca = corners[a];
                    const cb = corners[b];
                    sx += ca[0] + (cb[0] - ca[0]) * t;
                    sy += ca[1] + (cb[1] - ca[1]) * t;
                    sz += ca[2] + (cb[2] - ca[2]) * t;
                    n++;
                }
                let px = x0 + (i + sx / n) * cell;
                let py = y0 + (j + sy / n) * cell;
                let pz = z0 + (k + sz / n) * cell;
                // Pull onto the surface.
                for (let it = 0; it < 2; it++) {
                    const d = sdf(px, py, pz);
                    const g = grad(px, py, pz);
                    px -= g[0] * d;
                    py -= g[1] * d;
                    pz -= g[2] * d;
                }
                vid[at(i, j, k)] = pos.length / 3;
                pos.push(px, py, pz);
            }
        }
    }
    const index = [];
    const quad = (a, b, c, d, flip) => {
        if (a < 0 || b < 0 || c < 0 || d < 0) return;
        if (flip) index.push(a, b, c, a, c, d);
        else index.push(a, c, b, a, d, c);
    };
    for (let k = 1; k < nz - 1; k++) {
        for (let j = 1; j < ny - 1; j++) {
            for (let i = 1; i < nx - 1; i++) {
                const f0 = field[at(i, j, k)] < 0;
                // Edge along x from (i,j,k) to (i+1,j,k): the four cells around it.
                if (i < nx - 1 && f0 !== field[at(i + 1, j, k)] < 0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], f0);
                if (j < ny - 1 && f0 !== field[at(i, j + 1, k)] < 0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], f0);
                if (k < nz - 1 && f0 !== field[at(i, j, k + 1)] < 0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], f0);
            }
        }
    }
    // Smooth normals from the field itself.
    const normal = new Float32Array(pos.length);
    for (let p = 0; p < pos.length; p += 3) {
        const g = grad(pos[p], pos[p + 1], pos[p + 2]);
        normal[p] = g[0];
        normal[p + 1] = g[1];
        normal[p + 2] = g[2];
    }
    return { position: new Float32Array(pos), normal, index: pos.length / 3 > 65535 ? new Uint32Array(index) : new Uint16Array(index) };
};
