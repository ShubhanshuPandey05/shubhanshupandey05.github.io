/*
 * A person, described as a soft sculpture: rounded shapes blended into one another
 * (a signed distance field), the way a character modeller blocks out a figure. Body,
 * clothes and hair are separate layers, so a shirt sits a little proud of the skin
 * and ends in a hem, and hair has its own curls. Everything about a person (build,
 * skin, hair, clothes, beard) comes from a small description, so the player and each
 * villager are the same recipe with different ingredients.
 *
 * The figure stands in a relaxed A pose, facing +Z, feet on y = 0, about 1.76 m tall.
 */

// ---------------------------------------------------------------- shapes

const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);

export const smin = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
};

// Distance to a capsule from a to b whose radius goes from ra to rb.
const roundCone = (ax, ay, az, bx, by, bz, ra, rb) => {
    const bax = bx - ax;
    const bay = by - ay;
    const baz = bz - az;
    const l2 = bax * bax + bay * bay + baz * baz;
    return (x, y, z) => {
        const pax = x - ax;
        const pay = y - ay;
        const paz = z - az;
        const t = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / l2));
        const dx = pax - bax * t;
        const dy = pay - bay * t;
        const dz = paz - baz * t;
        return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t);
    };
};

const ellipsoid = (cx, cy, cz, rx, ry, rz) => (x, y, z) => {
    const px = (x - cx) / rx;
    const py = (y - cy) / ry;
    const pz = (z - cz) / rz;
    const k0 = Math.sqrt(px * px + py * py + pz * pz);
    const k1 = Math.sqrt((px * px) / (rx * rx) + (py * py) / (ry * ry) + (pz * pz) / (rz * rz));
    return k1 > 0 ? (k0 * (k0 - 1)) / k1 : -Math.min(rx, ry, rz);
};

// An ellipsoid turned to lie along a direction (for hands and feet).
const orientedEllipsoid = (cx, cy, cz, dir, up, rl, rw, rh) => {
    const [fx, fy, fz] = dir;
    const [ux, uy, uz] = up;
    const sx = fy * uz - fz * uy;
    const sy = fz * ux - fx * uz;
    const sz = fx * uy - fy * ux;
    const e = ellipsoid(0, 0, 0, rl, rh, rw);
    return (x, y, z) => {
        const px = x - cx;
        const py = y - cy;
        const pz = z - cz;
        return e(px * fx + py * fy + pz * fz, px * ux + py * uy + pz * uz, px * sx + py * sy + pz * sz);
    };
};

const sphere = (cx, cy, cz, r) => (x, y, z) => len3(x - cx, y - cy, z - cz) - r;

// Cheap curls: a bumpy pattern for hair.
const curls = (x, y, z, f) => Math.sin(x * f) * Math.sin(y * f * 1.13 + 1.7) * Math.sin(z * f * 0.97 + 0.3);

// ---------------------------------------------------------------- the skeleton

/*
 * Joint positions in the rest pose. Bones are listed parent first; each bone's frame is
 * aligned with the world in the rest pose, so poses can be given as plain rotations.
 */
export const skeletonFor = (d) => {
    const b = d.build;
    const sh = (0.19 - (d.female ? 0.022 : 0)) * b.shoulders;
    const hip = 0.092 * b.hips;
    const A = 0.78; // arms 45° down from level
    const ca = Math.cos(A);
    const sa = Math.sin(A);
    const up = 0.275 * b.arms;
    const fore = 0.235 * b.arms;
    const S = { x: sh + 0.015, y: 1.405 };
    const E = { x: S.x + ca * up, y: S.y - sa * up };
    const W = { x: E.x + ca * fore, y: E.y - sa * fore };
    const joints = {
        hips: [0, 0.96, 0, null],
        spine: [0, 1.1, 0, 'hips'],
        chest: [0, 1.26, 0, 'spine'],
        neck: [0, 1.45, -0.005, 'chest'],
        head: [0, 1.535, 0, 'neck'],
    };
    for (const [side, s] of [
        ['left', 1],
        ['right', -1],
    ]) {
        joints[`${side}Shoulder`] = [s * 0.06, 1.39, -0.01, 'chest'];
        joints[`${side}UpperArm`] = [s * S.x, S.y, -0.01, `${side}Shoulder`];
        joints[`${side}LowerArm`] = [s * E.x, E.y, -0.01, `${side}UpperArm`];
        joints[`${side}Hand`] = [s * W.x, W.y, -0.005, `${side}LowerArm`];
        joints[`${side}Fingers`] = [s * (W.x + ca * 0.085), W.y - sa * 0.085, 0.0, `${side}Hand`];
        joints[`${side}UpperLeg`] = [s * hip, 0.915, 0, 'hips'];
        joints[`${side}LowerLeg`] = [s * hip, 0.5, 0.005, `${side}UpperLeg`];
        joints[`${side}Foot`] = [s * hip, 0.085, -0.005, `${side}LowerLeg`];
        joints[`${side}Toes`] = [s * hip, 0.03, 0.12, `${side}Foot`];
    }
    return { joints, armAngle: A, armDir: [ca, -sa, 0] };
};

// ---------------------------------------------------------------- the figure

/*
 * Builds the shapes for a description. Returns three layers (body, cloth, hair), each a
 * list of parts { f, bone, color }, plus the face features placed on the head.
 */
export const designFor = (d) => {
    const sk = skeletonFor(d);
    const J = sk.joints;
    const b = d.build;
    const fem = d.female ? 1 : 0;
    const body = [];
    const cloth = [];
    const hair = [];
    const P = (f, bone, color, k = 0.03) => ({ f, bone, color, k });
    const skin = d.skin;

    // Torso.
    body.push(P(ellipsoid(0, 0.975, -0.005, 0.146 * b.hips + fem * 0.022, 0.115, 0.108), 'hips', skin, 0.05));
    body.push(P(ellipsoid(0, 1.11, 0.0, (0.152 - fem * 0.024) * b.waist, 0.13, 0.098 * b.belly), 'spine', skin, 0.08));
    body.push(P(ellipsoid(0, 1.27, -0.012, (0.185 - fem * 0.02) * b.shoulders, 0.15, 0.098 - fem * 0.006), 'chest', skin, 0.07));
    // A broad, flat upper chest and back across the shoulders.
    body.push(P(ellipsoid(0, 1.36, -0.014, (0.2 - fem * 0.03) * b.shoulders, 0.06, 0.09), 'chest', skin, 0.05));
    if (fem) {
        for (const s of [-1, 1]) body.push(P(ellipsoid(s * 0.06, 1.265, 0.06, 0.06, 0.055, 0.05), 'chest', skin, 0.04));
    }
    for (const s of [-1, 1]) {
        body.push(P(sphere(s * (0.195 - fem * 0.022) * b.shoulders, 1.392, -0.01, 0.056 - fem * 0.006), `${s > 0 ? 'left' : 'right'}UpperArm`, skin, 0.05));
        // Seat.
        body.push({ ...P(ellipsoid(s * 0.068 * b.hips, 0.9, -0.055, 0.078 + fem * 0.01, 0.085, 0.065), 'hips', skin, 0.04), seat: true });
    }
    // Neck.
    body.push(P(roundCone(0, 1.39, -0.012, 0, 1.56, 0.0, 0.064, 0.056), 'neck', skin, 0.05));

    // Arms and hands.
    const [dx, dy] = sk.armDir;
    for (const [side, s] of [
        ['left', 1],
        ['right', -1],
    ]) {
        const S = J[`${side}UpperArm`];
        const E = J[`${side}LowerArm`];
        const W = J[`${side}Hand`];
        body.push(P(roundCone(S[0], S[1], S[2], E[0], E[1], E[2], 0.057 * b.arms, 0.046), `${side}UpperArm`, skin, 0.03));
        body.push(P(roundCone(E[0], E[1], E[2], W[0], W[1], W[2], 0.047, 0.034), `${side}LowerArm`, skin, 0.025));
        const dir = [s * dx, dy, 0];
        const palmC = [W[0] + dir[0] * 0.05, W[1] + dir[1] * 0.05, W[2] + 0.005];
        // The palm faces in towards the thigh.
        const up = [s * Math.sin(sk.armAngle), Math.cos(sk.armAngle), 0];
        body.push(P(orientedEllipsoid(palmC[0], palmC[1], palmC[2], dir, up, 0.056, 0.046, 0.022), `${side}Hand`, skin, 0.02));
        const F = J[`${side}Fingers`];
        body.push(P(orientedEllipsoid(F[0] + dir[0] * 0.035, F[1] + dir[1] * 0.035, F[2] + 0.004, dir, up, 0.05, 0.041, 0.017), `${side}Fingers`, skin, 0.012));
        // Thumb, forward and down from the palm.
        body.push(P(roundCone(W[0] + dir[0] * 0.025, W[1] + dir[1] * 0.025, W[2] + 0.02, W[0] + dir[0] * 0.07, W[1] + dir[1] * 0.07 - 0.005, W[2] + 0.045, 0.014, 0.011), `${side}Hand`, skin, 0.012));

        // Legs.
        const H = J[`${side}UpperLeg`];
        const K = J[`${side}LowerLeg`];
        const A = J[`${side}Foot`];
        body.push(P(roundCone(H[0], H[1], H[2], K[0], K[1], K[2], 0.094 * b.legs, 0.062), `${side}UpperLeg`, skin, 0.05));
        body.push(P(roundCone(K[0], K[1], K[2], A[0], A[1] + 0.02, A[2], 0.057, 0.037), `${side}LowerLeg`, skin, 0.03));
        body.push(P(ellipsoid(K[0], 0.34, -0.022, 0.048, 0.1, 0.048), `${side}LowerLeg`, skin, 0.04));
        body.push(P(orientedEllipsoid(A[0], 0.045, 0.045, [0, 0, 1], [0, 1, 0], 0.115, 0.045, 0.04), `${side}Foot`, skin, 0.03));
    }

    // Head: a stylised face, big eyes set in soft sockets, a small nose, round cheeks.
    const head = [];
    const H = (f, color = skin, k = 0.03) => head.push({ f, bone: 'head', color, k });
    H(ellipsoid(0, 1.665, -0.008, 0.102, 0.118 - fem * 0.004, 0.11), skin, 0.05);
    H(ellipsoid(0, 1.6, 0.02, 0.084 - fem * 0.006, 0.076, 0.086), skin, 0.06);
    H(ellipsoid(0, 1.553, 0.05, 0.04 - fem * 0.006, 0.03, 0.036), skin, 0.04);
    for (const s of [-1, 1]) {
        H(ellipsoid(s * 0.05, 1.605, 0.058, 0.036, 0.034, 0.03), skin, 0.04);
        H(ellipsoid(s * 0.1, 1.632, -0.004, 0.015, 0.03, 0.022), skin, 0.015);
    }
    H(ellipsoid(0, 1.692, 0.08, 0.074, 0.016, 0.024), skin, 0.03); // brow ridge
    H(roundCone(0, 1.668, 0.094, 0, 1.623, 0.108, 0.008, 0.013), skin, 0.02); // nose bridge
    H(ellipsoid(0, 1.62, 0.113, 0.017 + (d.nose || 0) * 0.004, 0.018, 0.017), skin, 0.018); // nose tip
    H(ellipsoid(0, 1.576, 0.096, 0.03, 0.008, 0.012), d.lips || skin, 0.012); // lips
    const eyes = [-1, 1].map((s) => [s * 0.043, 1.664, 0.071]);
    const eyeR = 0.029;

    // Clothes. Each is a body part made a little bigger and cut off at its hem.
    const T = d.top;
    const B = d.bottom;
    const inflate = (part, by, clip, color, bone = part.bone, k = 0.035) => ({
        f: (x, y, z) => Math.max(part.f(x, y, z) - by, clip(x, y, z)),
        bone,
        color,
        k,
    });
    const torsoParts = body.filter((p) => ['hips', 'spine', 'chest'].includes(p.bone) && !p.seat);
    if (T) {
        const hem = Math.max(T.hem ?? 0.99, 0.97);
        const neckHole = (x, y, z) => Math.max(Math.hypot(x, z - 0.015) - (T.neck ?? 0.072), 1.36 - y);
        // An open jacket is cut away down the front, where the shirt shows.
        const front = (x, y, z) => Math.max(Math.abs(x) - 0.045 - Math.max(0, y - 1.25) * 0.5, 0.03 - z, y - 1.44, 0.86 - y);
        const topClip = (x, y, z) => Math.max(hem - y, -neckHole(x, y, z), T.open ? -front(x, y, z) : -1);
        for (const p of torsoParts) cloth.push(inflate(p, T.loose ?? 0.014, topClip, T.color, p.bone, 0.05));
        for (const s of [-1, 1]) cloth.push(inflate({ f: sphere(s * (0.195 - fem * 0.022) * b.shoulders, 1.392, -0.01, 0.056 - fem * 0.006), bone: `${s > 0 ? 'left' : 'right'}UpperArm` }, 0.014, topClip, T.color));
        // Sleeves, down to the elbow or the wrist.
        for (const [side, s] of [
            ['left', 1],
            ['right', -1],
        ]) {
            const S = J[`${side}UpperArm`];
            const E = J[`${side}LowerArm`];
            const W = J[`${side}Hand`];
            const along = (x, y) => (s * (x - S[0]) * dx + (y - S[1]) * dy) / 1;
            const upLen = Math.hypot(E[0] - S[0], E[1] - S[1]);
            const foreLen = Math.hypot(W[0] - E[0], W[1] - E[1]);
            const sleeve = T.sleeve ?? 0.45; // fraction of the whole arm
            const end = sleeve * (upLen + foreLen);
            const clip = (x, y) => along(x, y) - end;
            cloth.push(inflate({ f: roundCone(S[0], S[1], S[2], E[0], E[1], E[2], 0.057 * b.arms, 0.046), bone: `${side}UpperArm` }, T.sleeveLoose ?? 0.013, clip, T.color));
            if (end > upLen) cloth.push(inflate({ f: roundCone(E[0], E[1], E[2], W[0], W[1], W[2], 0.047, 0.034), bone: `${side}LowerArm` }, 0.012, clip, T.color));
        }
        if (T.collar) {
            for (const s of [-1, 1]) cloth.push({ f: orientedEllipsoid(s * 0.05, 1.43, 0.06, [s * 0.5, -0.2, 0.84], [0, 1, 0], 0.045, 0.012, 0.03), bone: 'chest', color: T.collar, k: 0.01 });
        }
        if (T.open) {
            // The shirt underneath, up to a round neck.
            const inner = (x, y, z) => Math.max(hem + 0.02 - y, -Math.max(Math.hypot(x, z - 0.015) - 0.062, 1.38 - y));
            for (const p of torsoParts) cloth.push({ f: (x, y, z) => Math.max(p.f(x, y, z) - 0.008, inner(x, y, z)), bone: p.bone, color: T.inner, k: 0.04 });
        }
    }
    if (B) {
        const top = Math.max(B.waist ?? 1.04, 1.03);
        const hemY = B.hem ?? 0.1;
        const legParts = body.filter((p) => /UpperLeg|LowerLeg/.test(p.bone) || (p.bone === 'hips' && p.f));
        for (const p of legParts) cloth.push(inflate(p, B.loose ?? 0.012, (x, y) => Math.max(y - top, hemY - y), B.color, p.bone, 0.04));
        if (B.skirt) {
            cloth.push({ f: (x, y, z) => Math.max(roundCone(0, top, 0, 0, B.skirt, 0, 0.16, 0.25)(x, y, z), B.skirt - y - 0.01), bone: 'hips', color: B.color, k: 0.03 });
        }
        if (B.belt) cloth.push({ f: (x, y, z) => Math.max(ellipsoid(0, top - 0.02, -0.005, 0.165 * b.hips, 0.1, 0.115)(x, y, z) - 0.015, Math.abs(y - (top - 0.02)) - 0.018), bone: 'hips', color: B.belt, k: 0.005 });
    }
    if (d.apron) {
        cloth.push({ f: (x, y, z) => Math.max(ellipsoid(0, 1.0, 0.04, 0.17, 0.32, 0.13)(x, y, z), 0.06 - z, y - 1.32, 0.62 - y), bone: 'spine', color: d.apron, k: 0.01 });
    }
    // Shoes.
    for (const [side, s] of [
        ['left', 1],
        ['right', -1],
    ]) {
        const A = J[`${side}Foot`];
        cloth.push({ f: orientedEllipsoid(A[0], 0.05, 0.047, [0, 0, 1], [0, 1, 0], 0.13, 0.055, 0.05), bone: `${side}Foot`, color: d.shoes, k: 0.02 });
        cloth.push({ f: (x, y, z) => Math.max(orientedEllipsoid(A[0], 0.03, 0.047, [0, 0, 1], [0, 1, 0], 0.135, 0.058, 0.04)(x, y, z), y - 0.035), bone: `${side}Foot`, color: d.soles || '#f1efe8', k: 0.005 });
        cloth.push({ f: roundCone(A[0], 0.06, 0.0, A[0], 0.12, -0.005, 0.047, 0.042), bone: `${side}LowerLeg`, color: d.shoes, k: 0.02 });
    }

    // Hair.
    const hs = d.hairStyle;
    if (hs !== 'bald') {
        const capR = hs === 'short' ? 0.008 : 0.016;
        const cap = ellipsoid(0, 1.69, -0.012, 0.106 + capR, 0.113 + capR, 0.116 + capR);
        // Keep the face and the neck clear: hair stops at a hairline over the brow and above the ears.
        const hairline = (x, y, z) => {
            const face = Math.max(0.02 - z, y - (1.722 + (hs === 'curly' ? 0 : 0.004)));
            const sides = (hs === 'long' || hs === 'bob' ? 1.58 : hs === 'bun' ? 1.625 : 1.636) - y;
            const back = z < -0.04 ? (hs === 'long' ? 1.36 : hs === 'bob' ? 1.55 : 1.6) - y : sides;
            return Math.max(-face, Math.min(sides, back) * (z > -0.04 ? 1 : 1));
        };
        let f = (x, y, z) => Math.max(cap(x, y, z), hairline(x, y, z));
        if (hs === 'curly' || hs === 'swept') {
            // Thick hair swept up at the front.
            const quiff = ellipsoid(0, 1.775, 0.03, 0.088, 0.048, 0.085);
            const g = f;
            f = (x, y, z) => smin(g(x, y, z), quiff(x, y, z), 0.04);
        }
        if (hs === 'bun') {
            const bun = sphere(0, 1.77, -0.09, 0.055);
            const g = f;
            f = (x, y, z) => smin(g(x, y, z), bun(x, y, z), 0.02);
        }
        if (hs === 'long') {
            const fall = (x, y, z) => Math.max(ellipsoid(0, 1.55, -0.07, 0.115, 0.2, 0.07)(x, y, z), 1.36 - y);
            const g = f;
            f = (x, y, z) => smin(g(x, y, z), fall(x, y, z), 0.04);
        }
        if (hs === 'bob') {
            const sidesBob = (x, y, z) => Math.max(ellipsoid(0, 1.63, -0.015, 0.123, 0.12, 0.125)(x, y, z), Math.max(1.55 - y, -(Math.max(0.035 - z, y - 1.66))));
            const g = f;
            f = (x, y, z) => smin(g(x, y, z), sidesBob(x, y, z), 0.02);
        }
        const amp = hs === 'curly' ? 0.0065 : hs === 'short' ? 0.002 : 0.0035;
        const freq = hs === 'curly' ? 110 : 70;
        const g = f;
        f = (x, y, z) => g(x, y, z) - amp * curls(x, y, z, freq);
        hair.push({ f, bone: 'head', color: d.hair, k: 0.01 });
    }

    // Animated-film proportions: a bigger head, grown from the top of the neck.
    const HS = d.headScale ?? 1.26;
    const hc = [0, 1.53, 0.0];
    const grow = (p) => ({
        ...p,
        f: (x, y, z) => p.f(hc[0] + (x - hc[0]) / HS, hc[1] + (y - hc[1]) / HS, hc[2] + (z - hc[2]) / HS) * HS,
    });
    const head2 = head.map(grow);
    const hair2 = hair.map(grow);
    const eyes2 = eyes.map(([x, y, z]) => [hc[0] + (x - hc[0]) * HS, hc[1] + (y - hc[1]) * HS, hc[2] + (z - hc[2]) * HS]);
    return { body, cloth, hair: hair2, head: head2, eyes: eyes2, eyeR: eyeR * HS, headScale: HS, headCenter: hc, skeleton: sk };
};

// The whole figure as one distance field, and what a point on it is made of.
export const fieldFor = (design, which) => {
    const layers = which === 'head' ? [design.head, design.hair] : [design.body, design.cloth];
    const mix = (parts) => (x, y, z) => {
        let d = 1e9;
        for (const p of parts) d = smin(d, p.f(x, y, z), p.k);
        return d;
    };
    const fs = layers.map(mix);
    if (which === 'head') {
        const [head, hairF] = fs;
        // Hollow out the eye sockets, so the eyes sit in the face.
        const sockets = design.eyes.map(([x, y, z]) => sphere(x, y, z, design.eyeR + 0.002));
        const clipBelow = (x, y, z) => 1.505 - y;
        const neck = design.body.find((p) => p.bone === 'neck');
        return (x, y, z) => {
            let d = smin(head(x, y, z), neck.f(x, y, z) - 0.003, 0.03);
            for (const s of sockets) d = Math.max(d, -s(x, y, z) + 0.001);
            d = Math.min(d, hairF(x, y, z));
            return Math.max(d, clipBelow(x, y, z));
        };
    }
    const [bodyF, clothF] = fs;
    // The body stops at the neck; the head is made separately, finer.
    return (x, y, z) => {
        const d = Math.min(bodyF(x, y, z), clothF(x, y, z));
        return Math.max(d, y - 1.525);
    };
};

// For a point on the surface: its colour and which bones move it, and how much.
export const materialAt = (design, which, x, y, z) => {
    const groups = which === 'head' ? [design.hair, design.head] : [design.cloth, design.body];
    let best = null;
    let bd = 1e9;
    const weights = {};
    for (let gi = 0; gi < groups.length; gi++) {
        for (const p of groups[gi]) {
            const d = Math.abs(p.f(x, y, z));
            // Clothes and hair win where they are on the surface; skin shows elsewhere.
            const bias = gi === 0 ? -0.004 : 0;
            if (d + bias < bd) {
                bd = d + bias;
                best = p;
            }
            const w = Math.exp(-((d / 0.035) ** 2));
            weights[p.bone] = Math.max(weights[p.bone] || 0, w);
        }
    }
    return { color: best ? best.color : '#ff00ff', weights };
};
