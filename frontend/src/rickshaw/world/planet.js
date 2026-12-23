import { BufferAttribute, BufferGeometry } from 'three';
import { Crate, block, paint, stand, turn } from './kit';

/*
 * The planet: one ball turned on a lathe. Its axis lies along z (toward the viewer), so
 * the painted bands run around it like the rings on a spinning top, the road is the
 * middle band, and riding along the road turns the ball under the wheels.
 */
const RAD = Math.PI / 180;

export const ROAD = 0.92; // half the road's width

// Bands from the road outward, as [distance along the surface, colour], the same on both
// sides. Grooves are cut where the paint changes, as a turner would.
const BANDS = [
    [0, 'ink'],
    [ROAD, 'cream'],
    [ROAD + 0.92, 'green'],
    [ROAD + 6.1, 'yellow'],
    [ROAD + 7.0, 'red'],
    [ROAD + 8.7, 'cream'],
    [ROAD + 9.3, 'blue'],
    [ROAD + 11.6, 'yellow'],
    [ROAD + 12.3, 'rani'],
    [ROAD + 14.2, 'cream'],
    [ROAD + 14.8, 'teal'],
    [ROAD + 17.6, 'yellow'],
    [ROAD + 18.4, 'orange'],
    [ROAD + 20.6, 'cream'],
    [ROAD + 21.2, 'green'],
    [ROAD + 23.6, 'yellow'],
    [ROAD + 24.3, 'red'],
    [ROAD + 26.4, 'cream'],
    [ROAD + 27, 'blue'],
    [ROAD + 29, 'marigold'],
    [ROAD + 29.8, 'rani'],
];

export const ballGeometry = (R, seg = 144) => {
    const quarter = (Math.PI / 2) * R;
    const pos = [];
    const nor = [];
    const col = [];
    const idx = [];
    const bands = BANDS.filter(([d]) => d < quarter - 0.4);
    // Where to put rings: evenly, plus a few around every groove.
    const stops = [];
    for (let i = 0; i <= 26; i++) stops.push({ d: (i / 26) * quarter });
    const cut = 0.075;
    bands.slice(1).forEach(([d], i) => {
        [-1, -0.55, -0.2].forEach((k) => stops.push({ d: d + k * cut }));
        stops.push({ d, edge: i });
        [0.2, 0.55, 1].forEach((k) => stops.push({ d: d + k * cut }));
    });
    stops.sort((a, b) => a.d - b.d);
    const colourAt = (d) => {
        let c = bands[0][1];
        bands.forEach(([from, name]) => {
            if (d >= from) c = name;
        });
        return paint(c);
    };
    const groove = (d) => bands.slice(1).reduce((dip, [at]) => (Math.abs(d - at) < cut ? 0.5 + 0.5 * Math.cos(((d - at) / cut) * Math.PI) : dip), 0) * 0.04;
    let rings = 0;
    const ring = (b, d, rgb) => {
        const r = R - groove(d);
        const slope = (groove(d + 0.004) - groove(d - 0.004)) / 0.008;
        // The surface tips into a groove; away from grooves this is the plain sphere normal.
        const nb = b + Math.atan(slope) * Math.sign(b || 1);
        for (let s = 0; s <= seg; s++) {
            const a = (s / seg) * Math.PI * 2;
            pos.push(Math.sin(a) * Math.cos(b) * r, Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r);
            nor.push(Math.sin(a) * Math.cos(nb), Math.cos(a) * Math.cos(nb), Math.sin(nb));
            col.push(...rgb);
        }
        rings++;
    };
    const side = (sign) => {
        const list = sign > 0 ? stops : [...stops].reverse();
        list.forEach((st) => {
            const b = (st.d / R) * sign;
            if (st.edge === undefined) ring(b, st.d, colourAt(st.d));
            else {
                const inner = paint(bands[st.edge][1]);
                const outer = paint(bands[st.edge + 1][1]);
                ring(b, st.d, sign > 0 ? inner : outer);
                ring(b, st.d, sign > 0 ? outer : inner);
            }
        });
    };
    side(-1);
    side(1);
    const w = seg + 1;
    for (let k = 0; k < rings - 1; k++)
        for (let s = 0; s < seg; s++) {
            const a = k * w + s;
            idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
        }
    const g = new BufferGeometry();
    const n = pos.length / 3;
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('aBase', new BufferAttribute(new Float32Array(n * 4), 4));
    const look = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) look[i * 4] = 1;
    g.setAttribute('aLook', new BufferAttribute(look, 4));
    g.setIndex(new BufferAttribute(n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
    return g;
};

// The kerbs (painted black and yellow, as on Indian roads), the dashes and the axle caps.
export const roadGeometry = (R) => {
    const crate = new Crate();
    const n = Math.round((Math.PI * 2 * R) / 0.5 / 2) * 2;
    const long = (Math.PI * 2 * R) / n;
    const stone = block(long * 0.985, 0.13, 0.13, 0.035, 1);
    for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * Math.PI * 2;
        [-1, 1].forEach((s) => crate.in(stand(R, a, (s * (ROAD + 0.05)) / R, 0, -0.045), () => crate.add(stone, { color: (i + (s > 0 ? 1 : 0)) % 2 ? 'ink' : 'yellow' })));
    }
    const dashes = Math.round((Math.PI * 2 * R) / 1.5);
    const dash = block(0.62, 0.02, 0.085, 0.009, 1);
    for (let i = 0; i < dashes; i++) crate.in(stand(R, ((i + 0.5) / dashes) * Math.PI * 2, 0, 0, -0.008), () => crate.add(dash, { color: 'white', gloss: 0.7 }));
    // The ends of the axle the ball was turned on.
    [-1, 1].forEach((s) =>
        crate.in(stand(R, 0, (s * 90 * RAD), 0, -0.1), () =>
            crate.add(
                turn(
                    [
                        [0, 0, 'wood'],
                        [1.5, 0],
                        [1.5, 0.22, 'red'],
                        [1.05, 0.36, 'wood'],
                        [1.05, 0.5, 'marigold'],
                        [0.5, 0.66, 'wood'],
                        [0.5, 0.8],
                        [0, 0.8],
                    ],
                    { seg: 48, round: 0.06 }
                )
            )
        )
    );
    return crate.build();
};
