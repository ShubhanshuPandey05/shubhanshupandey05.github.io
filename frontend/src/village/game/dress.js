import * as THREE from 'three';

/*
 * New clothes for the same people. Several villagers are made from one VRoid model, and
 * each wears their own colours: every part of a VRoid model (top, bottoms, shoes, hair,
 * eyes, skin) is a material of its own, so a part is recoloured in its shader, and the
 * copies go on sharing the model's textures (avatar.js loadVrm with share).
 *
 * A part can be shifted round the colour wheel, or dyed: given a colour, it takes that
 * hue and saturation and keeps the light and shade of the texture, scaled so the part's
 * usual brightness (`ref`, measured from the texture) comes out as the colour's own.
 * Near-black parts have no shading to scale, so they are lifted to the colour instead.
 * `mask` limits a change to the texels between two brightnesses, as when a dress and
 * the white apron over it share one texture.
 */

// The parts of each model, by material name, with how bright each part usually is.
export const PARTS = {
    neo: {
        hair: { re: /HAIR/, ref: 0.85 },
        dress: { re: /Onepiece/, ref: 0 },
        shoes: { re: /Shoes/, ref: 0.17 },
        eyes: { re: /EyeIris/ },
        skin: { re: /SKIN/ },
    },
    gakuran: {
        hair: { re: /HAIR/, ref: 0.18 },
        top: { re: /Tops/, ref: 0.19 },
        bottoms: { re: /Bottoms/, ref: 0.19 },
        shoes: { re: /Shoes/, ref: 0.13 },
        eyes: { re: /EyeIris/ },
        skin: { re: /SKIN/ },
    },
    maid: {
        hair: { re: /HairBack|Hair_00_HAIR_01/, ref: 0.3 },
        dress: { re: /Tops_01_CLOTH_03/, ref: 0.19 },
        // The sleeves and bodice share a texture with the white apron and frills.
        sleeves: { re: /Tops_01_CLOTH_01/, ref: 0.66, mask: [0.9, 0.78] },
        headdress: { re: /Hair_00_HAIR_0[23]/ },
        shoes: { re: /Shoes/, ref: 0.66 },
        eyes: { re: /EyeIris/ },
        skin: { re: /SKIN/ },
    },
    infosec: {
        hair: { re: /HAIR/, ref: 0.83 },
        top: { re: /Tops/, ref: 0.99 },
        tie: { re: /Tie/, ref: 0.57 },
        glasses: { re: /Glasses/ },
        bottoms: { re: /Bottoms/, ref: 0.65 },
        shoes: { re: /Shoes/, ref: 0.9 },
        eyes: { re: /EyeIris/ },
        skin: { re: /SKIN/ },
    },
};

const GLSL = /* glsl */ `
uniform vec4 vlgShift; // hue turn, saturation scale, brightness scale, dye (0 or 1)
uniform vec4 vlgDye; // dye hue, dye saturation, brightness lift, lift in shade
uniform vec2 vlgMask; // change only texels this bright (from x to y; equal for all)
vec3 vlgToHsv( vec3 c ) {
  vec4 K = vec4( 0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0 );
  vec4 p = mix( vec4( c.bg, K.wz ), vec4( c.gb, K.xy ), step( c.b, c.g ) );
  vec4 q = mix( vec4( p.xyw, c.r ), vec4( c.r, p.yzx ), step( p.x, c.r ) );
  float d = q.x - min( q.w, q.y );
  return vec3( abs( q.z + ( q.w - q.y ) / ( 6.0 * d + 1e-10 ) ), d / ( q.x + 1e-10 ), q.x );
}
vec3 vlgToRgb( vec3 c ) {
  vec3 p = abs( fract( c.xxx + vec3( 1.0, 2.0 / 3.0, 1.0 / 3.0 ) ) * 6.0 - 3.0 );
  return c.z * mix( vec3( 1.0 ), clamp( p - 1.0, 0.0, 1.0 ), c.y );
}
vec3 villageRecolor( vec3 lin, float lift ) {
  vec3 c = pow( max( lin, vec3( 0.0 ) ), vec3( 1.0 / 2.2 ) );
  vec3 h = vlgToHsv( c );
  vec3 o = vec3(
    mix( fract( h.x + vlgShift.x ), vlgDye.x, vlgShift.w ),
    clamp( mix( h.y * vlgShift.y, vlgDye.y, vlgShift.w ), 0.0, 1.0 ),
    h.z * vlgShift.z + lift
  );
  float w = vlgMask.x == vlgMask.y ? 1.0 : clamp( ( h.z - vlgMask.x ) / ( vlgMask.y - vlgMask.x ), 0.0, 1.0 );
  return pow( mix( c, vlgToRgb( o ), w ), vec3( 2.2 ) );
}
`;

const patch = (src) => {
    const lit = 'diffuseColor *= sampledDiffuseColor;\n  #endif';
    const shade = 'material.shadingShift = shadingShiftFactor;';
    if (!src.includes(lit) || !src.includes(shade) || !src.includes('void main() {')) return null;
    return src
        .replace('void main() {', `${GLSL}\nvoid main() {`)
        .replace(lit, `${lit}\n  diffuseColor.rgb = villageRecolor( diffuseColor.rgb, vlgDye.z );`)
        .replace(shade, `material.shadeColor = villageRecolor( material.shadeColor, vlgDye.w );\n  ${shade}`);
};

const hsv = (hex) => {
    const c = new THREE.Color(hex); // in the working (linear) space; the shader works on display values
    const r = Math.pow(c.r, 1 / 2.2);
    const g = Math.pow(c.g, 1 / 2.2);
    const b = Math.pow(c.b, 1 / 2.2);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d > 1e-6) {
        if (max === r) h = ((g - b) / d) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h /= 6;
        if (h < 0) h += 1;
    }
    return { h, s: max > 0 ? d / max : 0, v: max };
};

/*
 * The shader settings for one part. `look` is a colour ('#7a4a2a') to dye the part, or
 * { color, v, mask } to dye it with its brightness scaled by v as well, or
 * { turn, s, v } to turn its hue (in turns of the wheel) and scale saturation and brightness.
 */
const settings = (part, look) => {
    const L = typeof look === 'string' ? { color: look } : look;
    const out = { shift: new THREE.Vector4(L.turn || 0, L.s ?? 1, L.v ?? 1, 0), dye: new THREE.Vector4(0, 0, 0, 0), mask: new THREE.Vector2(0, 0) };
    if (L.color) {
        const c = hsv(L.color);
        const ref = part.ref ?? 1;
        out.shift.w = 1;
        out.dye.x = c.h;
        out.dye.y = c.s;
        if (ref < 0.05) {
            // Black all over: lift it to the colour, a little less in shade.
            out.shift.z = 1;
            out.dye.z = c.v * (L.v ?? 1);
            out.dye.w = c.v * 0.62 * (L.v ?? 1);
        } else out.shift.z = (c.v / ref) * (L.v ?? 1);
    }
    const mask = L.mask || part.mask;
    if (mask) out.mask.set(mask[0], mask[1]);
    return out;
};

const recolor = (mat, s) => {
    if (!mat.isMToonMaterial) return;
    mat.uniforms.vlgShift = { value: s.shift };
    mat.uniforms.vlgDye = { value: s.dye };
    mat.uniforms.vlgMask = { value: s.mask };
    if (mat.userData.recolored) return;
    mat.userData.recolored = true;
    const compile = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
        compile.call(mat, shader, renderer);
        const src = patch(shader.fragmentShader);
        if (src) shader.fragmentShader = src;
        else console.warn('village: could not recolour', mat.name);
    };
    const key = mat.customProgramCacheKey;
    mat.customProgramCacheKey = () => `${key.call(mat)},village-recolor`;
    mat.needsUpdate = true;
};

const materialsOf = (mesh) => (Array.isArray(mesh.material) ? mesh.material : [mesh.material]);

/*
 * Dresses a loaded VRM. look: { hair, top, bottoms, dress, sleeves, shoes, eyes, skin, ...
 * as above, and hide: [part names] to take parts off (a tie, glasses) }.
 */
export const dress = (vrm, model, look = {}) => {
    const parts = PARTS[model];
    if (!parts) return;
    const hide = (look.hide || []).map((k) => parts[k]?.re).filter(Boolean);
    vrm.scene.traverse((o) => {
        if (!o.isMesh) return;
        const mats = materialsOf(o);
        const name = mats[0]?.name || '';
        if (hide.some((re) => re.test(name))) {
            o.visible = false;
            return;
        }
        for (const [k, part] of Object.entries(parts)) {
            if (look[k] == null || !part.re.test(name)) continue;
            const s = settings(part, look[k]);
            for (const m of mats) recolor(m, s);
        }
    });
};
