import{r as oe,e as re,c as ae,g as G,h as z}from"./Wipe-B--qhaE7.js";import{r as M}from"./index-CXZqWslM.js";const ve='"Funnel Display Variable", "Funnel Display", system-ui, sans-serif',Te=(e,n,{maxDpr:t=2,minDpr:r=.75,key:l=""}={})=>{const[o,s]=M.useState("idle"),i=M.useRef(n),u=M.useRef({kick:()=>{},scene:null});return M.useLayoutEffect(()=>{i.current=n}),M.useEffect(()=>{const a=e.current;if(!a)return;const d=oe();let c=null,f=0,v=!1,x=!0,h=Math.min(t,window.devicePixelRatio||1),E=0,y=0;const P=performance.now(),m=()=>{if(!c)return;const p=a.getBoundingClientRect();p.width<2||p.height<2||c.resize(Math.round(p.width*h),Math.round(p.height*h),h,p.width,p.height)},b=p=>{if(f=0,!x||!c)return;const g=E?Math.min(.1,(p-E)/1e3):1/60;E=p,d||(y=g>1/40?y+1:Math.max(0,y-2),y>40&&h>r&&(h=Math.max(r,h*.8),y=0,m()));try{c.frame((p-P)/1e3,g)}catch(R){console.error(R),c=null,s("failed");return}v&&!d&&!document.hidden&&(f=requestAnimationFrame(b))},T=()=>{!f&&c&&x&&(f=requestAnimationFrame(b))},D=()=>{try{c=i.current(a,{still:d,invalidate:T})}catch(p){console.error(p),c=null}if(u.current.scene=c,!c){s("failed");return}s("live"),m(),T()},A=new IntersectionObserver(([p])=>{v=p.isIntersecting,v&&!c&&D(),v&&(E=0,T())},{rootMargin:"30% 0px"});A.observe(a);const L=new ResizeObserver(()=>{m(),T()});L.observe(a);const U=()=>{document.hidden?(cancelAnimationFrame(f),f=0):(E=0,T())};document.addEventListener("visibilitychange",U);const F=new MutationObserver(T);F.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});const _=p=>{p.preventDefault(),cancelAnimationFrame(f),f=0,c=null},w=()=>D();return a.addEventListener("webglcontextlost",_),a.addEventListener("webglcontextrestored",w),u.current={kick:T,scene:null},()=>{x=!1,cancelAnimationFrame(f),A.disconnect(),L.disconnect(),F.disconnect(),document.removeEventListener("visibilitychange",U),a.removeEventListener("webglcontextlost",_),a.removeEventListener("webglcontextrestored",w);try{c?.destroy()}catch{}c=null,u.current={kick:()=>{},scene:null}}},[e,t,r,l]),[o,u]},ne=`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
}`,ie=(e,{alpha:n=!0}={})=>{const t=e.getContext("webgl2",{alpha:n,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,powerPreference:"high-performance"});if(!t)return null;const r=t.createVertexArray(),l=t.createBuffer();return t.bindVertexArray(r),t.bindBuffer(t.ARRAY_BUFFER,l),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.bindVertexArray(null),t.__tri=r,t.__float=!!t.getExtension("EXT_color_buffer_float"),t.__floatLinear=!!t.getExtension("OES_texture_float_linear"),t},W=(e,n,t)=>{const r=e.createShader(n);if(e.shaderSource(r,t),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){const l=e.getShaderInfoLog(r)||"",o=t.split(`
`),s=[...l.matchAll(/0:(\d+)/g)].map(i=>Number(i[1])).flatMap(i=>[i-2,i-1,i,i+1].filter(u=>u>0&&u<=o.length)).filter((i,u,a)=>a.indexOf(i)===u).map(i=>`${String(i).padStart(4)} ${o[i-1]}`).join(`
`);throw e.deleteShader(r),new Error(`Prism shader failed to compile:
${l}
${s}`)}return r},$=(e,n,t=ne)=>{const r=e.createProgram(),l=W(e,e.VERTEX_SHADER,t),o=W(e,e.FRAGMENT_SHADER,n);if(e.attachShader(r,l),e.attachShader(r,o),e.bindAttribLocation(r,0,"aPos"),e.linkProgram(r),e.deleteShader(l),e.deleteShader(o),!e.getProgramParameter(r,e.LINK_STATUS)&&!e.isContextLost())throw new Error(`Prism program failed to link: ${e.getProgramInfoLog(r)}`);const s={},i=e.getProgramParameter(r,e.ACTIVE_UNIFORMS)||0;for(let u=0;u<i;u++){const a=e.getActiveUniform(r,u),d=a.name.replace(/\[0\]$/,"");s[d]=e.getUniformLocation(r,a.name)}return{program:r,uniforms:s}},V=(e,{program:n,uniforms:t},r={})=>{e.useProgram(n),Object.entries(r).forEach(([l,o])=>{const s=t[l];s==null||o===void 0||o===null||(typeof o=="number"?e.uniform1f(s,o):typeof o=="boolean"?e.uniform1f(s,o?1:0):o.tex!==void 0?(e.activeTexture(e.TEXTURE0+o.unit),e.bindTexture(e.TEXTURE_2D,o.tex),e.uniform1i(s,o.unit)):o.i!==void 0?e.uniform1i(s,o.i):o instanceof Float32Array&&o.length>4?e.uniform4fv(s,o):o.length===2?e.uniform2f(s,o[0],o[1]):o.length===3?e.uniform3f(s,o[0],o[1],o[2]):o.length===4&&e.uniform4f(s,o[0],o[1],o[2],o[3]))})},q=(e,n=null,t,r)=>{e.bindFramebuffer(e.FRAMEBUFFER,n?n.fb:null),e.viewport(0,0,n?n.width:t,n?n.height:r),e.bindVertexArray(e.__tri),e.drawArrays(e.TRIANGLES,0,3)},se=(e,{filter:n=e.LINEAR,wrap:t=e.CLAMP_TO_EDGE}={})=>{const r=e.createTexture();return e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),r},ce=(e,n,t)=>{e.bindTexture(e.TEXTURE_2D,n),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1)},X=(e,n,t,{float:r=!0,channels:l=4,filter:o}={})=>{const s=r&&e.__float,i=!s||e.__floatLinear,u={1:[e.R16F,e.RED],2:[e.RG16F,e.RG],4:[e.RGBA16F,e.RGBA]},[a,d]=s?u[l]:[e.RGBA8,e.RGBA],c=s?e.HALF_FLOAT:e.UNSIGNED_BYTE,f=o??(i?e.LINEAR:e.NEAREST),v=e.createTexture();e.bindTexture(e.TEXTURE_2D,v),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,f),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,f),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,a,n,t,0,d,c,null);const x=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,x),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,v,0),e.viewport(0,0,n,t),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.FRAMEBUFFER,null),{tex:v,fb:x,width:n,height:t,texel:[1/n,1/t]}},Ee=(e,n,t,r)=>{let l=X(e,n,t,r),o=X(e,n,t,r);return{get read(){return l},get write(){return o},swap(){[l,o]=[o,l]},width:n,height:t,texel:[1/n,1/t]}},I=(e,n)=>{if(n){if(n.read){I(e,n.read),I(e,n.write);return}e.deleteTexture(n.tex),e.deleteFramebuffer(n.fb)}},K=`
#define PI 3.141592653589793
#define TAU 6.283185307179586

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
        v += a * vnoise(p);
        p = p * 2.03 + vec2(17.1, 9.2);
        a *= 0.5;
    }
    return v;
}

// The visible spectrum, t = 0 violet (about 400 nm) to t = 1 red (about 700 nm).
// Three overlapping bumps, after Alan Zucconi's approximation of the spectral colours.
vec3 bump3(vec3 x) {
    return max(1.0 - x * x, 0.0);
}
vec3 spectral(float t) {
    t = 1.0 - clamp(t, 0.0, 1.0);
    const vec3 cs = vec3(3.54541723, 2.86670055, 2.29421995);
    const vec3 xs = vec3(0.69548916, 0.49416934, 0.28269708);
    const vec3 ys = vec3(0.02320775, 0.15936245, 0.53520021);
    return max(bump3(cs * (t - xs)) - ys, 0.0);
}

mat2 rot(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
}

// Polynomial smooth minimum: two shapes melt into one where they meet.
float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / max(k, 1e-4);
    return min(a, b) - h * h * k * 0.25;
}

float sdCircle(vec2 p, float r) {
    return length(p) - r;
}

float sdBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float sdSegment(vec2 p, vec2 a, vec2 b, float r) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
    return length(pa - ba * h) - r;
}

// Equilateral triangle centred on its centroid with circumradius-ish size r.
float sdTri(vec2 p, float r) {
    const float k = 1.7320508;
    p.x = abs(p.x) - r;
    p.y = p.y + r / k;
    if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -2.0 * r, 0.0);
    return -length(p) * sign(p.y);
}

float sdRing(vec2 p, float r, float w) {
    return abs(length(p) - r) - w;
}

// A map pin: a round head that narrows to a point below it.
float sdPin(vec2 p, float r) {
    float head = sdCircle(p - vec2(0.0, r * 0.4), r);
    float tip = sdTri(vec2(p.x, -(p.y + r * 0.35)), r * 0.7);
    return smin(head, tip, r * 0.6);
}

// Worley edges: thin bright lines where two cells meet, which reads as light through water.
float cellEdge(vec2 p, float t) {
    vec2 ip = floor(p);
    vec2 fp = fract(p);
    float d1 = 8.0;
    float d2 = 8.0;
    for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
            vec2 g = vec2(float(x), float(y));
            vec2 o = hash22(ip + g);
            o = 0.5 + 0.42 * sin(t + TAU * o);
            float d = length(g + o - fp);
            if (d < d1) {
                d2 = d1;
                d1 = d;
            } else if (d < d2) {
                d2 = d;
            }
        }
    }
    return d2 - d1;
}

float caustic(vec2 p, float t) {
    float a = exp(-cellEdge(p, t) * 7.0);
    float b = exp(-cellEdge(p * 1.63 + 4.7, t * 1.27 + 1.3) * 8.0);
    return a * 0.7 + b * 0.5;
}
`,le=`
uniform vec2 uRes;
uniform float uBevel;
uniform float uDepth;
uniform float uThick;
uniform float uIor;
uniform float uDisp;
uniform vec2 uLight;
uniform float uDark;
uniform float uShadow;
uniform vec3 uTint;

float glassHeight(vec2 p) {
    float d = map(p);
    float x = clamp(-d / uBevel, 0.0, 1.0);
    return sqrt(x * (2.0 - x));
}

vec3 glassNormal(vec2 p) {
    const float e = 1.25;
    float hx = glassHeight(p + vec2(e, 0.0)) - glassHeight(p - vec2(e, 0.0));
    float hy = glassHeight(p + vec2(0.0, e)) - glassHeight(p - vec2(0.0, e));
    vec2 g = vec2(hx, hy) / (2.0 * e) * uDepth;
    return normalize(vec3(-g, 1.0));
}

vec3 sceneAt(vec2 p) {
    return texture(uScene, clamp(p / uRes, vec2(0.0), vec2(1.0))).rgb;
}

// What a pixel inside the glass sees: the scene bent through it, split into colours.
vec3 glassColor(vec2 p, float d) {
    vec3 n = glassNormal(p);
    vec3 I = vec3(0.0, 0.0, -1.0);
    vec3 acc = vec3(0.0);
    vec3 wsum = vec3(0.0);
    for (int i = 0; i < TAPS; i++) {
        float t = (float(i) + 0.5) / float(TAPS);
        // Violet bends the most, red the least.
        float ior = uIor + (0.5 - t) * uDisp;
        vec3 T = refract(I, n, 1.0 / ior);
        vec2 off = T.xy / max(-T.z, 0.3) * uThick;
        vec3 w = spectral(t) + 0.02;
        acc += sceneAt(p + off) * w;
        wsum += w;
    }
    vec3 col = acc / wsum;
    col *= uTint;

    // Beer-Lambert: the thick middle of the glass absorbs a little more, a little more of
    // the red than the blue, so the glass has a faint cool body (HAOQI.DESIGN tints its
    // glass the same way).
    float body = glassHeight(p);
    col *= exp(-mix(vec3(0.15, 0.07, 0.04), vec3(0.08, 0.04, 0.02), uDark) * body);

    // Reflection of a studio: a bright softbox on the light's side, a dark floor opposite.
    // Glass shows it most at grazing angles (Schlick's Fresnel).
    float cosT = clamp(n.z, 0.0, 1.0);
    float F = 0.04 + 0.96 * pow(1.0 - cosT, 5.0);
    vec3 R = reflect(I, n);
    float side = dot(normalize(R.xy + 1e-5), uLight) * 0.5 + 0.5;
    vec3 envLo = mix(vec3(0.16, 0.17, 0.2), vec3(0.0, 0.0, 0.01), uDark);
    vec3 envMid = mix(vec3(0.72, 0.74, 0.78), vec3(0.05, 0.05, 0.07), uDark);
    vec3 envHi = mix(vec3(1.0), vec3(0.92, 0.94, 1.0), uDark);
    vec3 env = side < 0.5 ? mix(envLo, envMid, smoothstep(0.0, 0.5, side)) : mix(envMid, envHi, smoothstep(0.55, 1.0, side));
    col = mix(col, env, clamp(F * 0.9, 0.0, 1.0));

    // Highlights where the surface faces the light (the pointer).
    vec3 L = normalize(vec3(uLight * 0.9, 0.5));
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float nh = max(dot(n, H), 0.0);
    col += pow(nh, 260.0) * 1.7 + pow(nh, 26.0) * mix(0.05, 0.1, uDark);

    // A thin lit rim on the side toward the light and a darker one away from it.
    float edge = 1.0 - smoothstep(0.0, 2.4, -d);
    float facing = dot(normalize(n.xy + 1e-5), uLight);
    col += edge * smoothstep(0.0, 1.0, facing) * mix(0.6, 0.9, uDark);
    col *= 1.0 - edge * smoothstep(0.0, 1.0, -facing) * mix(0.42, 0.25, uDark);
    return col;
}

// What a pixel outside the glass sees: the scene, the glass's shadow and the light it focuses.
vec3 groundColor(vec2 p) {
    vec3 col = sceneAt(p);
    vec2 so = -uLight * uShadow + vec2(0.0, -uShadow * 0.55);
    float ds = map(p - so);
    float soft = uShadow * 0.9 + 6.0;
    float sh = 1.0 - smoothstep(-soft, soft, ds);
    col *= 1.0 - sh * mix(0.075, 0.42, uDark);
    // Light gathered by the glass lands inside its shadow, with colour at its edge.
    float h = glassHeight(p - so * 0.85);
    float core = smoothstep(0.62, 1.0, h);
    col += core * core * mix(0.09, 0.16, uDark);
    float fringe = smoothstep(0.08, 0.4, h) * (1.0 - smoothstep(0.4, 0.75, h));
    col += fringe * spectral(clamp(h * 1.8 - 0.15, 0.0, 1.0)) * mix(0.07, 0.12, uDark);
    return col;
}

vec3 composite(vec2 p) {
    float d = map(p);
    vec3 ground = groundColor(p);
    if (d > 1.5) return ground;
    vec3 g = glassColor(p, d);
    return mix(ground, g, smoothstep(0.75, -0.75, d));
}
`,ue=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform sampler2D uText;
uniform float uGrid;   // px between dots
uniform float uDpr;
uniform float uExpose; // 1 = lit; above 1 the light is still settling after the intro's flash
uniform vec2 uLight;
${K}

// The sheet: a slow wash of light, a faint dot grid, and the name in ink.
vec3 field(vec2 p) {
    vec3 col = uPaper;
    vec2 uv = p / uRes;

    // A large, slow wash, warmer on the side the light comes from, so the white is never flat.
    float w1 = fbm(uv * vec2(1.4, 1.0) + vec2(uTime * 0.016, -uTime * 0.011));
    float side = dot(uv - 0.5, uLight) * 0.9 + 0.5;
    vec3 warm = vec3(1.035, 0.995, 0.955);
    vec3 cool = vec3(0.955, 0.975, 1.035);
    vec3 wash = mix(cool, warm, smoothstep(0.15, 0.95, side * 0.8 + w1 * 0.45));
    col *= mix(wash, vec3(1.0), uDark);
    vec3 glow = mix(vec3(0.25, 0.3, 1.0), vec3(1.0, 0.3, 0.55), smoothstep(0.2, 0.8, uv.x + (w1 - 0.5) * 0.6));
    col += uDark * 0.045 * glow * smoothstep(0.25, 0.85, w1) * (0.6 + 0.4 * side);

    // Dot grid, so the glass has something to bend even where there are no letters.
    vec2 g = (mod(p + uGrid * 0.5, uGrid) - uGrid * 0.5) / uDpr;
    float grid = 1.0 - smoothstep(0.5, 1.3, length(g));
    col = mix(col, uInk, grid * mix(0.12, 0.16, uDark));
    return col;
}

void main() {
    vec2 p = vUv * uRes;
    vec3 col = field(p);
    float ink = texture(uText, vUv).a;
    col = mix(col, uInk, ink);
    // Just after the intro's white flash, the sheet is overexposed and settles, like eyes adjusting.
    col = mix(col, vec3(1.0), clamp(uExpose - 1.0, 0.0, 1.0));
    outColor = vec4(col, 1.0);
}
`,fe=e=>`#version 300 es
precision highp float;
#define TAPS ${e}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uScene;
uniform vec4 uPrism;    // x, y, size, rotation
uniform vec4 uLens;     // x, y, radius, -
uniform vec4 uPill;     // x, y, half length, rotation
uniform vec4 uDrop;     // x, y, radius, -
uniform vec2 uTail;     // where the drop is stretching from
uniform float uMelt;    // how readily pieces melt together (px)
${K}

float map(vec2 p) {
    vec2 q = rot(uPrism.w) * (p - uPrism.xy);
    float d = sdTri(q, uPrism.z) - uPrism.z * 0.16;
    d = smin(d, sdCircle(p - uLens.xy, uLens.z), uMelt);
    vec2 c = rot(uPill.w) * (p - uPill.xy);
    d = smin(d, sdSegment(c, vec2(-uPill.z, 0.0), vec2(uPill.z, 0.0), uPill.z * 0.46), uMelt);
    if (uDrop.z > 0.5) {
        float drop = sdSegment(p, uDrop.xy, uTail, uDrop.z);
        d = smin(d, drop, uMelt * 1.6);
    }
    return d;
}
${le}

void main() {
    vec2 p = vUv * uRes;
    outColor = vec4(composite(p), 1.0);
}
`,pe=(e,{taps:n=6}={})=>{const t=ie(e,{alpha:!1});if(!t)return null;const r=$(t,ue),l=$(t,fe(n)),o=se(t);let s=null,i=0,u=0;return{gl:t,get size(){return[i,u]},resize(a,d){a===i&&d===u||(i=Math.max(2,Math.round(a)),u=Math.max(2,Math.round(d)),e.width=i,e.height=u,I(t,s),s=X(t,i,u,{float:!1}))},setText(a){ce(t,o,a)},render(a){s&&(V(t,r,{uRes:[i,u],uTime:a.time,uPaper:a.paper,uInk:a.ink,uDark:a.dark,uText:{tex:o,unit:0},uGrid:a.grid,uDpr:a.dpr,uExpose:a.expose,uLight:a.light}),q(t,s),V(t,l,{uRes:[i,u],uScene:{tex:s.tex,unit:1},uPrism:a.prism,uLens:a.lens,uPill:a.pill,uDrop:a.drop,uTail:a.tail,uMelt:a.melt,uBevel:a.bevel,uDepth:a.depth,uThick:a.thick,uIor:a.ior,uDisp:a.disp,uLight:a.light,uDark:a.dark,uShadow:a.shadow,uTint:a.tint}),q(t,null,i,u))},destroy(){I(t,s),t.deleteTexture(o),t.deleteProgram(r.program),t.deleteProgram(l.program),t.getExtension("WEBGL_lose_context")?.loseContext()}}},Y=typeof document<"u"?document.createElement("canvas").getContext("2d"):null,ye=(e,n)=>{const t=n.getBoundingClientRect();return e.filter(Boolean).map(r=>{const l=getComputedStyle(r),o=r.getBoundingClientRect(),s=`${l.fontStyle} ${l.fontWeight} ${l.fontSize} ${l.fontFamily}`;Y.font=s;const i=Y.measureText("Hg"),u=i.fontBoundingBoxAscent??i.actualBoundingBoxAscent,a=i.fontBoundingBoxDescent??i.actualBoundingBoxDescent,d=parseFloat(l.lineHeight)||o.height,f=o.top-t.top+(o.height-d)/2+(d-(u+a))/2+u;return{text:r.textContent,x:o.left-t.left,y:f,font:s,spacing:l.letterSpacing==="normal"?"0px":l.letterSpacing,width:o.width,top:o.top-t.top,height:o.height}})},me=(e,n,t,r,l)=>{let o=t;[...n].forEach(s=>{e.fillText(s,o,r),o+=e.measureText(s).width+l})},de=(e,n,t,r,l=document.createElement("canvas"))=>{l.width=Math.max(1,Math.round(n)),l.height=Math.max(1,Math.round(t));const o=l.getContext("2d");return o.setTransform(r,0,0,r,0,0),o.clearRect(0,0,n,t),o.fillStyle="#fff",o.textBaseline="alphabetic",e.forEach(s=>{o.font=s.font;const i=parseFloat(s.spacing)||0;"letterSpacing"in o?(o.letterSpacing=`${i}px`,o.fillText(s.text,s.x,s.y),o.letterSpacing="0px"):me(o,s.text,s.x,s.y,i)}),l},be=e=>(n,{still:t})=>{const r=pe(n,{taps:e.taps||6});if(!r)return null;const l=document.createElement("canvas");let o=0,s=0,i=1,u=0,a=0,d=!0;const c={x:0,y:0,px:0,py:0,tx:0,ty:0,r:0,ready:!1},f={x:-.62,y:.78,a:2.25},v=(x,h)=>[x*i,(a-h)*i];return{resize(x,h,E,y,P){o=x,s=h,i=E,u=y,a=P,r.resize(x,h),d=!0},refresh(){d=!0},frame(x,h){if(d){const C=e.lines();C&&C.length&&(r.setText(de(C,o,s,i,l)),d=!1,e.painted?.())}const E=re(),y=n.getBoundingClientRect(),P=ae(-y.top/Math.max(1,y.height),0,1),m=e.layout(u,a,x,P,t),b=G.x-y.left,T=G.y-y.top,D=G.active&&b>=0&&T>=0&&b<=u&&T<=a,A=D&&e.drop&&!t;A&&(c.tx=b,c.ty=T,(!c.ready||c.r<1)&&(c.x=b,c.y=T,c.ready=!0)),c.px=c.x,c.py=c.y;const L=1-Math.exp(-h*15);c.x+=(c.tx-c.x)*L,c.y+=(c.ty-c.y)*L;const U=(c.x-c.px)/Math.max(h,.001),F=(c.y-c.py)/Math.max(h,.001);c.r=z(c.r,A?m.drop:0,A?9:6,h);let _=-U*.04,w=-F*.04;const p=Math.hypot(_,w),g=m.drop*1.5;p>g&&(_*=g/p,w*=g/p);let R,S;D&&!t?(R=b-u*.5,S=-(T-a*.42)):(f.a=t?2.25:2.25+Math.sin(x*.16)*.5,R=Math.cos(f.a),S=Math.sin(f.a));const B=Math.hypot(R,S)||1;f.x=t?R/B:z(f.x,R/B,4,h),f.y=t?S/B:z(f.y,S/B,4,h);const N=Math.hypot(f.x,f.y)||1,[j,J]=v(m.prism.x,m.prism.y),[Q,Z]=v(m.lens.x,m.lens.y),[ee,te]=v(m.pill.x,m.pill.y),[H,O]=v(c.x,c.y),k=m.unit*i;r.render({time:t?4:x,paper:E.paper,ink:E.ink,dark:E.dark,tint:E.tint,grid:Math.max(18,Math.round(m.unit*.16))*i,dpr:i,expose:e.expose?e.expose():1,light:[f.x/N,f.y/N],prism:[j,J,m.prism.s*i,-m.prism.rot],lens:[Q,Z,m.lens.r*i,0],pill:[ee,te,m.pill.h*i,-m.pill.rot],drop:[H,O,c.r>1?c.r*i:0,0],tail:[H+_*i,O-w*i],melt:k*.22,bevel:k*.55,depth:k*.5,thick:k*.55,ior:1.5,disp:.1,shadow:k*.24})},destroy(){r.destroy()}}};export{K as C,ve as D,le as G,$ as a,se as b,ie as c,ce as d,V as e,q as f,X as g,be as h,I as i,Ee as j,ye as m,de as p,Te as u};
