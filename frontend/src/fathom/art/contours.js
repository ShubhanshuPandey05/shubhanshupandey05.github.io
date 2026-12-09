import { rng } from './ice';

/*
 * Bathymetric contour lines (isobaths) over a made-up trench, the way a sea
 * chart draws the floor. Value noise for the terrain, a valley for the
 * trench, marching squares for the lines. Seeded, computed once.
 */

const valueNoise = (seed) => {
    const r = rng(seed);
    const size = 64;
    const grid = Array.from({ length: size * size }, () => r());
    const at = (x, y) => grid[((y % size) + size) % size * size + (((x % size) + size) % size)];
    const smooth = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const fx = smooth(x - x0);
        const fy = smooth(y - y0);
        const a = at(x0, y0);
        const b = at(x0 + 1, y0);
        const c = at(x0, y0 + 1);
        const d = at(x0 + 1, y0 + 1);
        return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    };
};

// Marching squares: for each corner pattern, which cell edges the line joins.
// Edges: 0 top, 1 right, 2 bottom, 3 left.
const CASES = {
    1: [[3, 2]],
    2: [[2, 1]],
    3: [[3, 1]],
    4: [[0, 1]],
    5: [
        [3, 0],
        [2, 1],
    ],
    6: [[0, 2]],
    7: [[3, 0]],
    8: [[3, 0]],
    9: [[0, 2]],
    10: [
        [3, 2],
        [0, 1],
    ],
    11: [[0, 1]],
    12: [[3, 1]],
    13: [[2, 1]],
    14: [[3, 2]],
};

export const isobaths = ({ seed = 5, width = 1600, height = 520, cell = 14, levels = 12, trench = 0.62 }) => {
    const noise = valueNoise(seed);
    const cols = Math.ceil(width / cell) + 1;
    const rows = Math.ceil(height / cell) + 1;
    const field = new Float32Array(cols * rows);
    let min = Infinity;
    let max = -Infinity;
    for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
            const x = i * cell;
            const y = j * cell;
            const n = noise(x / 260, y / 260) * 0.55 + noise(x / 110 + 9, y / 110 + 3) * 0.3 + noise(x / 45, y / 45) * 0.15;
            // The trench: a long valley that wanders across the chart.
            const axis = height * (0.5 + 0.22 * Math.sin(x / 420 + 1.1) + 0.08 * Math.sin(x / 150));
            const valley = Math.exp(-(((y - axis) / (height * 0.2)) ** 2)) * (0.55 + 0.45 * Math.sin((x / width) * Math.PI));
            const v = n - valley * trench * 1.6;
            field[j * cols + i] = v;
            min = Math.min(min, v);
            max = Math.max(max, v);
        }
    }

    const lines = [];
    for (let k = 1; k <= levels; k++) {
        const level = min + ((max - min) * k) / (levels + 1);
        let d = '';
        for (let j = 0; j < rows - 1; j++) {
            for (let i = 0; i < cols - 1; i++) {
                const tl = field[j * cols + i];
                const tr = field[j * cols + i + 1];
                const br = field[(j + 1) * cols + i + 1];
                const bl = field[(j + 1) * cols + i];
                const index = (tl > level ? 8 : 0) | (tr > level ? 4 : 0) | (br > level ? 2 : 0) | (bl > level ? 1 : 0);
                const segs = CASES[index];
                if (!segs) continue;
                const x = i * cell;
                const y = j * cell;
                const point = (edge) => {
                    if (edge === 0) return [x + (cell * (level - tl)) / (tr - tl), y];
                    if (edge === 1) return [x + cell, y + (cell * (level - tr)) / (br - tr)];
                    if (edge === 2) return [x + (cell * (level - bl)) / (br - bl), y + cell];
                    return [x, y + (cell * (level - tl)) / (bl - tl)];
                };
                segs.forEach(([a, b]) => {
                    const [ax, ay] = point(a);
                    const [bx, by] = point(b);
                    d += `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`;
                });
            }
        }
        if (d) lines.push({ key: k, d, major: k % 4 === 0 });
    }
    return lines;
};
