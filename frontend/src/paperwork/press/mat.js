/* Just enough matrix and vector maths for sheets of paper. Column-major, like WebGL. */

export const identity = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

export const multiply = (a, b) => {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
            o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
        }
    }
    return o;
};

export const translate = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
export const scale = (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);

export const rotateX = (a) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
};
export const rotateY = (a) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
};
export const rotateZ = (a) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
};

export const chain = (...ms) => ms.reduce(multiply);
// Where a point ends up.
export const apply = (m, [x, y, z]) => [0, 1, 2].map((r) => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]);

/*
 * The camera hangs straight over the desk, `distance` pixels up, looking down. At height
 * zero one unit is one CSS pixel, so a sheet that lies flat lines up with the page exactly.
 */
export const deskCamera = (w, h, distance) => {
    const near = distance * 0.08;
    const far = distance * 4;
    const f = 1 / (far - near);
    const projection = new Float32Array([
        (2 * distance) / w, 0, 0, 0,
        0, (2 * distance) / h, 0, 0,
        0, 0, -(far + near) * f, -1,
        0, 0, -2 * far * near * f, 0,
    ]);
    return multiply(projection, translate(0, 0, -distance));
};

const normalize = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((c) => c / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// An orthographic view from the lamp: `dir` points from the desk to the light.
export const lampView = (dir, center, radius) => {
    const z = normalize(dir);
    const x = normalize(cross(Math.abs(z[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], z));
    const y = cross(z, x);
    const s = 1 / radius;
    return new Float32Array([
        x[0] * s, y[0] * s, -z[0] * s, 0,
        x[1] * s, y[1] * s, -z[1] * s, 0,
        x[2] * s, y[2] * s, -z[2] * s, 0,
        -dot(x, center) * s, -dot(y, center) * s, dot(z, center) * s, 1,
    ]);
};

export { normalize };
