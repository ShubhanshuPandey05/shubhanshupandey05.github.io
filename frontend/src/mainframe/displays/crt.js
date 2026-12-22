import { LETTERING } from '../fonts';

/*
 * A picture tube, as a fragment shader. The picture is drawn on a flat canvas first and then
 * sent through everything a tube does to it: curved glass, scan lines, a shadow mask, noise,
 * a hum bar, a picture that rolls when the hold is off, a magnet that bends the beams, and
 * the collapse to a line and a dot when it is switched off.
 */

const VERTEX = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D picture, stain;
uniform vec2 size, magnet;
uniform float time, lines, bright, contrast, roll, tear, pull, wobble, power, snow, still;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

vec3 beam(vec2 at, vec2 bend) {
    // Three beams, and a magnet pushes each one a different way.
    float r = texture2D(picture, at + bend * 0.02).r;
    float g = texture2D(picture, at - bend * 0.007).g;
    float b = texture2D(picture, at - bend.yx * vec2(0.024, -0.016)).b;
    return vec3(r, g, b);
}

void main() {
    // The glass bulges, and its corners are round.
    vec2 c = uv * 2.0 - 1.0;
    vec2 q = c * (1.0 + 0.055 * c.yx * c.yx + 0.012 * dot(c, c));
    vec2 e = abs(q);
    float shape = pow(e.x, 9.0) + pow(e.y, 9.0);
    float glass = 1.0 - smoothstep(0.93, 1.0, shape);
    if (glass <= 0.0) { gl_FragColor = vec4(0.0); return; }

    // Switching on opens a line into a picture; switching off closes it to a line, then a dot.
    float open = clamp(power, 0.0, 1.0);
    float high = max(0.004, smoothstep(0.25, 1.0, open));
    float wide = max(0.006, smoothstep(0.0, 0.3, open));
    vec2 at = q / vec2(wide, high);
    float inside = step(abs(at.x), 1.0) * step(abs(at.y), 1.0);
    at = at * 0.5 + 0.5;

    // A magnet near the glass drags the picture toward itself.
    vec2 away = uv - magnet;
    away.x *= size.x / size.y;
    float near = pull * exp(-dot(away, away) * 26.0);
    at += (magnet - uv) * near * 0.55;

    // Degaussing shakes everything.
    at += wobble * 0.018 * vec2(sin(at.y * 38.0 + time * 60.0), cos(at.x * 30.0 + time * 71.0));

    // Off the hold: the picture climbs, and tears at the seam.
    float y = at.y + roll;
    float frame = fract(y);
    float seam = smoothstep(0.06, 0.0, min(frame, 1.0 - frame)) * min(1.0, tear * 4.0);
    at.x += tear * 0.05 * sin(at.y * 9.0 + time * 7.0) + seam * 0.09 * sin(time * 90.0 + at.y * 160.0) * tear * 3.0;
    at.x += (hash(vec2(floor(at.y * lines), floor(time * 24.0))) - 0.5) * (0.0012 + snow * 0.05) * (1.0 - still);
    at.y = frame;

    vec2 bend = (texture2D(stain, uv).rg - 0.5) * 2.0 + away * near * 9.0;
    vec3 pic = beam(at, bend);
    // A little bloom from the neighbours, so whites are soft.
    pic += 0.16 * beam(at + vec2(2.2 / size.x, 0.0), bend) + 0.16 * beam(at - vec2(2.2 / size.x, 0.0), bend) + 0.12 * beam(at + vec2(0.0, 3.0 / size.y), bend);
    pic /= 1.44;
    pic *= step(0.0, at.x) * step(at.x, 1.0);
    pic *= 1.0 - seam * 0.92;
    // Beams that land on the wrong phosphor colour the picture.
    pic *= 1.0 + 1.5 * vec3(bend.x, bend.y * 0.6 - bend.x * 0.6, -bend.y) * clamp(length(bend) * 3.0, 0.0, 1.0);

    pic = (pic - 0.5) * contrast + 0.5 + bright;
    float grain = hash(uv * size * 0.5 + fract(time) * 91.7) - 0.5;
    pic += grain * (0.055 * (1.0 - still) + snow * 0.9);
    pic = max(pic, 0.0);

    float phase = uv.y * lines * 6.2831853;
    float scan = 0.8 + 0.2 * cos(phase);
    float col = mod(floor(gl_FragCoord.x), 3.0);
    vec3 mask = vec3(0.92) + 0.16 * vec3(col < 0.5 ? 1.0 : 0.0, col > 0.5 && col < 1.5 ? 1.0 : 0.0, col > 1.5 ? 1.0 : 0.0);
    float hum = 1.0 + 0.045 * smoothstep(0.35, 0.0, abs(fract(uv.y + time * 0.11) - 0.5)) * (1.0 - still);
    vec3 tint = vec3(0.93, 1.0, 1.03);
    pic *= scan * mask * hum * tint * 1.12;
    pic *= 1.0 - 0.42 * pow(dot(c, c) * 0.5, 1.5);

    // While the line opens or closes it is far brighter than any picture.
    float flash = (1.0 - smoothstep(0.35, 1.0, open)) * step(0.001, open);
    pic = mix(pic, vec3(0.92, 1.0, 1.0), flash) * inside * smoothstep(0.0, 0.12, open);

    // The tube itself is never quite black.
    pic += vec3(0.02, 0.027, 0.025);
    gl_FragColor = vec4(pic * glass, glass);
}`;

const program = (gl) => {
    const shader = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
        return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(p);
    return p;
};

// How the magnet has marked the tube: a coarse field, painted by the pointer.
export const FIELD = { w: 48, h: 36 };

// Returns null where WebGL is not available; the panel shows the photo instead.
export const createTube = (canvas) => {
    let gl;
    try {
        gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
        if (!gl) return null;
        const p = program(gl);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(p, 'p');
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

        const at = {};
        const u = (name) => (at[name] ??= gl.getUniformLocation(p, name));
        const texture = (unit) => {
            const t = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, t);
            [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
            [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
            return t;
        };
        texture(0);
        texture(1);
        gl.uniform1i(u('picture'), 0);
        gl.uniform1i(u('stain'), 1);
        const bytes = new Uint8Array(FIELD.w * FIELD.h * 4).fill(128);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FIELD.w, FIELD.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);

        return {
            resize(w, h) {
                canvas.width = w;
                canvas.height = h;
                gl.viewport(0, 0, w, h);
            },
            picture(source) {
                gl.activeTexture(gl.TEXTURE0);
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
            },
            // `field` holds pairs from -1 to 1; `gain` lets a degauss swing it to and fro.
            stain(field, gain) {
                for (let i = 0; i < FIELD.w * FIELD.h; i++) {
                    bytes[i * 4] = 128 + field[i * 2] * gain * 127;
                    bytes[i * 4 + 1] = 128 + field[i * 2 + 1] * gain * 127;
                }
                gl.activeTexture(gl.TEXTURE1);
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FIELD.w, FIELD.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
            },
            draw(values) {
                gl.uniform2f(u('size'), canvas.width, canvas.height);
                gl.uniform2f(u('magnet'), values.magnet[0], values.magnet[1]);
                Object.entries(values).forEach(([k, v]) => k !== 'magnet' && gl.uniform1f(u(k), v));
                gl.clearColor(0, 0, 0, 0);
                gl.clear(gl.COLOR_BUFFER_BIT);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
            },
            destroy() {
                gl.getExtension('WEBGL_lose_context')?.loseContext();
            },
        };
    } catch {
        return null;
    }
};

/* ---------- What is on ---------- */

const W = 768;
const H = 576;

const caption = (g, text, x, y, size, { weight = 760, align = 'left', space = '0.02em' } = {}) => {
    g.font = `${weight} ${size}px ${LETTERING}`;
    g.letterSpacing = space;
    g.textAlign = align;
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    g.lineWidth = size * 0.2;
    g.strokeStyle = 'rgba(0,0,0,.78)';
    g.strokeText(text, x, y);
    g.fillStyle = '#fff';
    g.fillText(text, x, y);
    g.letterSpacing = '0px';
};

// The studio: a lit backdrop, the photo (a cut-out, in greys) and a caption along the bottom.
const studio = (g, photo, { name, role, channel }) => {
    const back = g.createRadialGradient(W * 0.52, H * 0.36, 40, W * 0.5, H * 0.5, W * 0.66);
    back.addColorStop(0, '#a3a6a4');
    back.addColorStop(0.55, '#585c5a');
    back.addColorStop(1, '#1b1e1d');
    g.fillStyle = back;
    g.fillRect(0, 0, W, H);
    // Slatted light across the wall behind him.
    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(-0.16);
    for (let i = -8; i < 9; i++) {
        g.fillStyle = 'rgba(255,255,255,.055)';
        g.fillRect(-W, i * 56, W * 2, 26);
    }
    g.restore();
    if (photo) {
        const scale = (H * 1.36) / photo.naturalHeight;
        const w = photo.naturalWidth * scale;
        g.save();
        g.shadowColor = 'rgba(0,0,0,.5)';
        g.shadowBlur = 46;
        g.shadowOffsetX = 26;
        g.drawImage(photo, W * 0.5 - w / 2, H * 0.07, w, photo.naturalHeight * scale);
        g.restore();
    }
    const foot = g.createLinearGradient(0, H * 0.66, 0, H);
    foot.addColorStop(0, 'rgba(0,0,0,0)');
    foot.addColorStop(1, 'rgba(0,0,0,.72)');
    g.fillStyle = foot;
    g.fillRect(0, H * 0.66, W, H * 0.34);
    caption(g, name.toUpperCase(), 58, H - 82, 42);
    caption(g, role.toUpperCase(), 58, H - 46, 23, { weight: 650, space: '0.14em' });
    caption(g, `CH ${channel}`, W - 58, 78, 34, { align: 'right' });
};

// A test card: what a tube is lined up with. The circle must be round, the grid square, and
// the grey steps all different.
const testCard = (g, { role, channel }) => {
    g.fillStyle = '#555a58';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = '#e8ece9';
    g.lineWidth = 2.5;
    for (let x = 0; x <= W; x += 48) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, H);
        g.stroke();
    }
    for (let y = 0; y <= H; y += 48) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(W, y);
        g.stroke();
    }
    const [cx, cy, r] = [W / 2, H / 2, 236];
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fillStyle = '#111413';
    g.fill();
    g.clip();
    const bars = ['#efb526', '#3a9a9a', '#3f9d68', '#a14a86', '#cf3a20', '#3a78b5'];
    bars.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(cx - r + (i * r) / 3, cy - r, r / 3 + 1, 120);
    });
    g.fillStyle = '#f4f4ee';
    g.fillRect(cx - r, cy - 116, r * 2, 62);
    g.fillStyle = '#111413';
    g.font = `760 38px ${LETTERING}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(role.toUpperCase(), cx, cy - 84);
    g.fillStyle = '#f4f4ee';
    g.font = `800 150px ${LETTERING}`;
    g.fillText('SP', cx, cy + 32);
    for (let i = 0; i < 6; i++) {
        const v = Math.round((i / 5) * 255);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(cx - r + (i * r) / 3, cy + 108, r / 3 + 1, 60);
    }
    // Resolution gratings, finer to the right.
    for (let x = cx - r, step = 14; x < cx + r; x += step, step = Math.max(3, step * 0.965)) {
        g.fillStyle = '#f4f4ee';
        g.fillRect(x, cy + 168, step / 2, 80);
    }
    g.restore();
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.lineWidth = 5;
    g.stroke();
    caption(g, `CH ${channel}`, W - 58, 78, 34, { align: 'right' });
};

export const drawPicture = (canvas, { photo, card, ...info }) => {
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    if (card) testCard(g, info);
    else studio(g, photo, info);
    return canvas;
};
