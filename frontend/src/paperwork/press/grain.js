/*
 * The paper itself, made once per visit: a tile of tangled fibres (red), slow mottling
 * (green) and pinholes (blue). WebGL sheets read it as a texture; the pages made of plain
 * HTML use the same tile as a background, so both feel like the same stock.
 */
export const GRAIN = 256;

// A small seeded generator, so the paper is the same on every visit.
export const seeded = (seed = 1) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

// Smooth noise that repeats every `cells` cells, so the tile has no seams.
const tiledNoise = (rand, cells) => {
    const g = Array.from({ length: cells * cells }, rand);
    return (x, y) => {
        const fx = x * cells;
        const fy = y * cells;
        const x0 = Math.floor(fx) % cells;
        const y0 = Math.floor(fy) % cells;
        const x1 = (x0 + 1) % cells;
        const y1 = (y0 + 1) % cells;
        const tx = fx - Math.floor(fx);
        const ty = fy - Math.floor(fy);
        const u = tx * tx * (3 - 2 * tx);
        const v = ty * ty * (3 - 2 * ty);
        const top = g[y0 * cells + x0] * (1 - u) + g[y0 * cells + x1] * u;
        const low = g[y1 * cells + x0] * (1 - u) + g[y1 * cells + x1] * u;
        return top * (1 - v) + low * v;
    };
};

let made = null;

export const grainPixels = () => {
    if (made) return made;
    const N = GRAIN;
    const rand = seeded(2026);
    const fibres = new Float32Array(N * N).fill(0);
    // Fibres: short, curved, slightly lighter or darker than the sheet, wrapping at the edges.
    for (let k = 0; k < 2300; k++) {
        let x = rand() * N;
        let y = rand() * N;
        let a = rand() * Math.PI * 2;
        const bend = (rand() - 0.5) * 0.22;
        const tone = (rand() - 0.46) * 0.36;
        const len = 6 + rand() * 26;
        for (let s = 0; s < len; s++) {
            const fade = Math.sin((s / len) * Math.PI);
            const i = (Math.floor(y + N) % N) * N + (Math.floor(x + N) % N);
            fibres[i] += tone * fade;
            x += Math.cos(a);
            y += Math.sin(a);
            a += bend;
        }
    }
    const slow = [tiledNoise(rand, 5), tiledNoise(rand, 11), tiledNoise(rand, 27)];
    const px = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            const i = y * N + x;
            // One soft pass so the fibres have some body.
            const l = fibres[y * N + ((x + N - 1) % N)];
            const u = fibres[((y + N - 1) % N) * N + x];
            const f = fibres[i] * 0.6 + (l + u) * 0.2 + (rand() - 0.5) * 0.1;
            const m = slow[0](x / N, y / N) * 0.5 + slow[1](x / N, y / N) * 0.3 + slow[2](x / N, y / N) * 0.2;
            px[i * 4] = Math.max(0, Math.min(255, 128 + f * 150));
            px[i * 4 + 1] = Math.max(0, Math.min(255, m * 255));
            px[i * 4 + 2] = Math.floor(rand() * 256);
            px[i * 4 + 3] = 255;
        }
    }
    made = px;
    return px;
};

// The same tile for CSS: grey fibres on nothing, dark ones and light ones.
export const grainUrl = (dark = false) => {
    const px = grainPixels();
    const c = document.createElement('canvas');
    c.width = GRAIN;
    c.height = GRAIN;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(GRAIN, GRAIN);
    for (let i = 0; i < GRAIN * GRAIN; i++) {
        const f = (px[i * 4] - 128) / 128 + (px[i * 4 + 1] - 128) / 640;
        const tone = f > 0 ? 255 : 0;
        img.data[i * 4] = tone;
        img.data[i * 4 + 1] = tone;
        img.data[i * 4 + 2] = tone;
        img.data[i * 4 + 3] = Math.min(255, Math.abs(f) * (dark ? 34 : f > 0 ? 120 : 30));
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
};

// Ink never covers perfectly. A mask with faint mottling and a scatter of pinholes.
export const pinholesUrl = () => {
    const px = grainPixels();
    const c = document.createElement('canvas');
    c.width = GRAIN;
    c.height = GRAIN;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(GRAIN, GRAIN);
    for (let i = 0; i < GRAIN * GRAIN; i++) {
        const mottle = px[i * 4 + 1] / 255;
        const hole = px[i * 4 + 2] + (mottle - 0.5) * 60 > 246 ? 0.42 : 0;
        const fibre = Math.max(0, (px[i * 4] - 150) / 255);
        img.data[i * 4 + 3] = 255 * Math.min(1, 0.93 + mottle * 0.1 - hole - fibre * 0.3);
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
};
