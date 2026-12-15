/*
 * The little WebGL 2 toolkit every Prism canvas is drawn with: compile a program, draw a
 * full-screen triangle, upload a texture, keep a pair of framebuffers to ping-pong between.
 * No framework: each scene is one or a few fragment shaders over a single triangle.
 */

export const VERTEX = /* glsl */ `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const createContext = (canvas, { alpha = true } = {}) => {
    const gl = canvas.getContext('webgl2', {
        alpha,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
    });
    if (!gl) return null;
    // One triangle that covers the screen; every program draws with it.
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.__tri = vao;
    gl.__float = !!gl.getExtension('EXT_color_buffer_float');
    gl.__floatLinear = !!gl.getExtension('OES_texture_float_linear');
    return gl;
};

const compile = (gl, type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        const log = gl.getShaderInfoLog(shader) || '';
        const src = source.split('\n');
        // Show the lines the driver complains about, with a little context.
        const near = [...log.matchAll(/0:(\d+)/g)]
            .map((m) => Number(m[1]))
            .flatMap((n) => [n - 2, n - 1, n, n + 1].filter((k) => k > 0 && k <= src.length))
            .filter((k, i, all) => all.indexOf(k) === i)
            .map((k) => `${String(k).padStart(4)} ${src[k - 1]}`)
            .join('\n');
        gl.deleteShader(shader);
        throw new Error(`Prism shader failed to compile:\n${log}\n${near}`);
    }
    return shader;
};

export const createProgram = (gl, fragment, vertex = VERTEX) => {
    const program = gl.createProgram();
    const vs = compile(gl, gl.VERTEX_SHADER, vertex);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, 'aPos');
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
        throw new Error(`Prism program failed to link: ${gl.getProgramInfoLog(program)}`);
    }
    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        const name = info.name.replace(/\[0\]$/, '');
        uniforms[name] = gl.getUniformLocation(program, info.name);
    }
    return { program, uniforms };
};

/*
 * Switch to a program and set its uniforms by name from plain values: numbers become
 * floats, arrays of 2–4 become vecs, { tex, unit } binds a texture, { i } is an int, and
 * a Float32Array whose length is a multiple of 4 fills a vec4 array.
 */
export const bind = (gl, { program, uniforms }, values = {}) => {
    gl.useProgram(program);
    Object.entries(values).forEach(([name, v]) => {
        const loc = uniforms[name];
        if (loc === undefined || loc === null || v === undefined || v === null) return;
        if (typeof v === 'number') gl.uniform1f(loc, v);
        else if (typeof v === 'boolean') gl.uniform1f(loc, v ? 1 : 0);
        else if (v.tex !== undefined) {
            gl.activeTexture(gl.TEXTURE0 + v.unit);
            gl.bindTexture(gl.TEXTURE_2D, v.tex);
            gl.uniform1i(loc, v.unit);
        } else if (v.i !== undefined) gl.uniform1i(loc, v.i);
        else if (v instanceof Float32Array && v.length > 4) gl.uniform4fv(loc, v);
        else if (v.length === 2) gl.uniform2f(loc, v[0], v[1]);
        else if (v.length === 3) gl.uniform3f(loc, v[0], v[1], v[2]);
        else if (v.length === 4) gl.uniform4f(loc, v[0], v[1], v[2], v[3]);
    });
};

export const draw = (gl, target = null, width, height) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, target ? target.width : width, target ? target.height : height);
    gl.bindVertexArray(gl.__tri);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
};

export const createTexture = (gl, { filter = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE } = {}) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    // A transparent pixel until the real image arrives.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    return tex;
};

// Uploads a canvas or a decoded image. Canvases are drawn with premultiplied alpha.
export const upload = (gl, tex, source) => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
};

/* ---------- Render targets (the fluid needs float ones) ---------- */

export const createTarget = (gl, width, height, { float = true, channels = 4, filter } = {}) => {
    const useFloat = float && gl.__float;
    const linear = !useFloat || gl.__floatLinear;
    const formats = {
        1: [gl.R16F, gl.RED],
        2: [gl.RG16F, gl.RG],
        4: [gl.RGBA16F, gl.RGBA],
    };
    const [internal, format] = useFloat ? formats[channels] : [gl.RGBA8, gl.RGBA];
    const type = useFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const f = filter ?? (linear ? gl.LINEAR : gl.NEAREST);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, width, height, 0, format, type, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, width, height, texel: [1 / width, 1 / height] };
};

export const createPingPong = (gl, width, height, opts) => {
    let read = createTarget(gl, width, height, opts);
    let write = createTarget(gl, width, height, opts);
    return {
        get read() {
            return read;
        },
        get write() {
            return write;
        },
        swap() {
            [read, write] = [write, read];
        },
        width,
        height,
        texel: [1 / width, 1 / height],
    };
};

export const destroyTarget = (gl, t) => {
    if (!t) return;
    if (t.read) {
        destroyTarget(gl, t.read);
        destroyTarget(gl, t.write);
        return;
    }
    gl.deleteTexture(t.tex);
    gl.deleteFramebuffer(t.fb);
};
