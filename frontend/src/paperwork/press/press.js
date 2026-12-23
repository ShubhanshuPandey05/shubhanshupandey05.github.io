import { GRAIN, grainPixels } from './grain';
import { deskCamera, identity, lampView, normalize } from './mat';
import { DEPTH_FRAGMENT, DEPTH_VERTEX, FLOOR_FRAGMENT, PAPER_FRAGMENT, VERTEX } from './shaders';

/*
 * The press: a small WebGL 2 renderer for sheets of paper. It knows meshes that change
 * every frame (paper bends), printing plates (see plates.js), one lamp with soft shadows
 * and a floor that is only its shadow. Nothing here is specific to a scene.
 */

const SHADOW_SIZE = 1024;

const compile = (gl, type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
};

const link = (gl, vertex, fragment) => {
    const program = gl.createProgram();
    const vs = compile(gl, gl.VERTEX_SHADER, vertex);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
        throw new Error(`Paperwork: a shader failed\n${gl.getShaderInfoLog(vs) || ''}${gl.getShaderInfoLog(fs) || ''}${gl.getProgramInfoLog(program) || ''}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    const at = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < count; i++) {
        const { name } = gl.getActiveUniform(program, i);
        at[name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, name);
    }
    return { program, at };
};

const flat3 = (list, count) => {
    const out = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) out.set(list[i] || list[list.length - 1] || [1, 1, 1], i * 3);
    return out;
};

// Asked once, so a page without WebGL 2 is laid out without paper from the start.
let able = null;
export const canPress = () => {
    if (able === null) {
        try {
            const gl = document.createElement('canvas').getContext('webgl2');
            able = !!gl;
            gl?.getExtension('WEBGL_lose_context')?.loseContext();
        } catch {
            able = false;
        }
    }
    return able;
};

export const createPress = (canvas) => {
    const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        depth: true,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
    });
    if (!gl) return null;

    const paper = link(gl, VERTEX, PAPER_FRAGMENT);
    const floor = link(gl, VERTEX, FLOOR_FRAGMENT);
    const depth = link(gl, DEPTH_VERTEX, DEPTH_FRAGMENT);
    const maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');

    /* ---------- Textures ---------- */

    const texture = ({ mip = false, repeat = false } = {}) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
        if (mip && aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        return t;
    };

    const blank = texture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 255, 255]));

    const grain = texture({ mip: true, repeat: true });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GRAIN, GRAIN, 0, gl.RGBA, gl.UNSIGNED_BYTE, grainPixels());
    gl.generateMipmap(gl.TEXTURE_2D);

    // Hands a pair of painted plates to the graphics card.
    const upload = (set) => {
        const pairs = [
            [set.a, 'texA'],
            [set.b, 'texB'],
        ];
        // A unit nothing else is bound to, so uploading never disturbs a texture in use.
        gl.activeTexture(gl.TEXTURE0 + 6);
        pairs.forEach(([source, key]) => {
            if (!source) return;
            if (!set[key]) set[key] = texture({ mip: true, repeat: set.repeat });
            gl.bindTexture(gl.TEXTURE_2D, set[key]);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.generateMipmap(gl.TEXTURE_2D);
        });
        set.dirty = false;
        return set;
    };
    const scrap = (set) => {
        if (!set) return;
        if (set.texA) gl.deleteTexture(set.texA);
        if (set.texB) gl.deleteTexture(set.texB);
        set.texA = null;
        set.texB = null;
    };

    /* ---------- Meshes: position, normal and uv, rewritten whenever the paper moves ---------- */

    const mesh = (vertices, indices) => {
        const data = new Float32Array(vertices * 8);
        const vao = gl.createVertexArray();
        const vbo = gl.createBuffer();
        const ibo = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        [
            [0, 3, 0],
            [1, 3, 12],
            [2, 2, 24],
        ].forEach(([slot, size, offset]) => {
            gl.enableVertexAttribArray(slot);
            gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 32, offset);
        });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
        gl.bindVertexArray(null);
        return {
            data,
            vao,
            count: indices.length,
            send() {
                gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
            },
            free() {
                gl.deleteVertexArray(vao);
                gl.deleteBuffer(vbo);
                gl.deleteBuffer(ibo);
            },
        };
    };

    const ground = mesh(4, [0, 1, 2, 0, 2, 3]);
    ground.data.set([-1, -1, 0, 0, 0, 1, 0, 0, 1, -1, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, -1, 1, 0, 0, 0, 1, 0, 1]);
    ground.send();

    /* ---------- The shadow map ---------- */

    const depthMap = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, depthMap);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const depthTarget = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, depthTarget);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthMap, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    let size = { w: 1, h: 1, cssW: 1, cssH: 1 };

    const bindTex = (at, unit, tex) => {
        if (at === undefined) return;
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(at, unit);
    };

    const still = identity();

    /*
     * Draws one frame. A sheet is { mesh, model, plates, back, stock, backStock, inks,
     * backInks, reg, pass, roll, size, mask, fade, casts, over }. A sheet with `over` lies on
     * top of all the sheets before it, however they are bent.
     */
    const render = ({ sheets, distance = 1600, sun = [-0.42, 0.62, 1], center = [0, 0, 0], radius = 1000, shadow = 1, floorZ = null, floorShade = [0.05, 0.1, 0.09], dark = false, softness = 0.5 }) => {
        const lampDir = normalize(sun);
        const lamp = lampView(lampDir, center, radius);
        const view = deskCamera(size.cssW, size.cssH, distance);
        const list = sheets.filter((s) => s && s.fade !== 0);
        list.forEach((s) => {
            if (s.plates?.dirty) upload(s.plates);
            if (s.back?.dirty) upload(s.back);
        });

        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);

        if (shadow > 0.001) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, depthTarget);
            gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
            gl.clear(gl.DEPTH_BUFFER_BIT);
            gl.disable(gl.BLEND);
            gl.useProgram(depth.program);
            gl.uniformMatrix4fv(depth.at.uLamp, false, lamp);
            list.forEach((s) => {
                if (s.casts === false) return;
                gl.uniformMatrix4fv(depth.at.uModel, false, s.model || still);
                gl.uniform1f(depth.at.uMask, s.mask ? 1 : 0);
                bindTex(depth.at.uB, 0, s.plates?.texB || blank);
                gl.bindVertexArray(s.mesh.vao);
                gl.drawElements(gl.TRIANGLES, s.mesh.count, gl.UNSIGNED_INT, 0);
            });
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        }

        gl.viewport(0, 0, size.w, size.h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        const common = (p) => {
            gl.useProgram(p.program);
            gl.uniformMatrix4fv(p.at.uView, false, view);
            gl.uniformMatrix4fv(p.at.uLamp, false, lamp);
            gl.uniform1f(p.at.uShadow, shadow);
            gl.uniform1f(p.at.uSpread, softness);
            gl.uniform1f(p.at.uDark, dark ? 1 : 0);
            bindTex(p.at.uDepth, 7, depthMap);
        };

        if (floorZ !== null && shadow > 0.001) {
            common(floor);
            const reach = Math.max(size.cssW, size.cssH) * 2;
            gl.uniformMatrix4fv(floor.at.uModel, false, new Float32Array([reach, 0, 0, 0, 0, reach, 0, 0, 0, 0, 1, 0, 0, 0, floorZ, 1]));
            gl.uniform3fv(floor.at.uShade, floorShade);
            gl.depthMask(false);
            gl.bindVertexArray(ground.vao);
            gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, 0);
            gl.depthMask(true);
        }

        common(paper);
        gl.uniform3fv(paper.at.uSun, lampDir);
        bindTex(paper.at.uGrain, 4, grain);
        list.forEach((s) => {
            const p = s.plates;
            if (s.over) gl.clear(gl.DEPTH_BUFFER_BIT);
            gl.uniformMatrix4fv(paper.at.uModel, false, s.model || still);
            bindTex(paper.at.uA, 0, p?.texA || blank);
            bindTex(paper.at.uB, 1, p?.texB || blank);
            bindTex(paper.at.uBackA, 2, s.back?.texA || blank);
            gl.uniform1f(paper.at.uHasBack, s.back ? 1 : 0);
            gl.uniform3fv(paper.at.uStock, s.stock);
            gl.uniform3fv(paper.at.uBackStock, s.backStock || s.stock);
            gl.uniform3fv(paper.at.uInk, flat3(s.inks, 5));
            gl.uniform3fv(paper.at.uBackInk, flat3(s.backInks || s.inks, 3));
            gl.uniform2fv(paper.at.uReg, s.reg || new Float32Array(6));
            gl.uniform1fv(paper.at.uPass, s.pass || new Float32Array([1, 1, 1, 1, 1]));
            gl.uniform2fv(paper.at.uRoll, s.roll || [0.5, -1]);
            gl.uniform2fv(paper.at.uSize, s.size);
            gl.uniform1f(paper.at.uMask, s.mask ? 1 : 0);
            gl.uniform1f(paper.at.uFade, s.fade ?? 1);
            gl.bindVertexArray(s.mesh.vao);
            gl.drawElements(gl.TRIANGLES, s.mesh.count, gl.UNSIGNED_INT, 0);
        });
        gl.bindVertexArray(null);
    };

    return {
        gl,
        maxTexture,
        mesh,
        upload,
        scrap,
        render,
        resize(w, h, cssW, cssH) {
            if (canvas.width !== w) canvas.width = w;
            if (canvas.height !== h) canvas.height = h;
            size = { w, h, cssW, cssH };
        },
        destroy() {
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        },
    };
};
