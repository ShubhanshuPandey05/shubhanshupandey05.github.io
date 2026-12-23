"""
Prepares the VRoid sample characters used by the Village design.

The source files are VRoid Studio sample models by the VRoid Project (pixiv Inc.),
released under CC0; their own VRM metadata allows modification and redistribution
with no credit needed. See frontend/public/village/models/README.md.

What this does, and nothing else:
- drops each file's 1024 px thumbnail, the unused vertex colours and the face shapes
  the game never uses (it keeps blinking and smiling), and re-encodes textures at
  512 px (the face at 1024 px), to keep the download small;
- for the player (from Sakurada Fumiriya): dark hair, a warmer skin tone, a short
  beard and moustache painted on the face, and a charcoal jumper in place of navy.

Usage: python3 -I bake-village-models.py <folder with the .vrm files> <output folder>
"""
import io
import json
import struct
import sys

from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]


def read_glb(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    off = 20 + n
    bl = struct.unpack('<I', b[off:off + 4])[0]
    return j, b[off + 8:off + 8 + bl]


def write_glb(path, j, views):
    """views: list of bytes, one per bufferView, in order."""
    bin_ = bytearray()
    for i, data in enumerate(views):
        while len(bin_) % 4:
            bin_ += b'\0'
        bv = j['bufferViews'][i]
        bv['byteOffset'] = len(bin_)
        bv['byteLength'] = len(data)
        bin_ += data
    while len(bin_) % 4:
        bin_ += b'\0'
    j['buffers'] = [{'byteLength': len(bin_)}]
    js = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    total = 12 + 8 + len(js) + 8 + len(bin_)
    with open(path, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total))
        f.write(struct.pack('<I4s', len(js), b'JSON'))
        f.write(js)
        f.write(struct.pack('<I4s', len(bin_), b'BIN\0'))
        f.write(bin_)


def views_of(j, bin_):
    return [bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']] for bv in j['bufferViews']]


def encode(img, keep_alpha):
    buf = io.BytesIO()
    if keep_alpha and img.mode == 'RGBA' and img.getextrema()[3][0] < 255:
        img.save(buf, 'PNG', optimize=True)
        return buf.getvalue(), 'image/png'
    img.convert('RGB').save(buf, 'JPEG', quality=86, optimize=True)
    return buf.getvalue(), 'image/jpeg'


def tint(img, rgb):
    """Multiplies the colour channels, keeping alpha."""
    r, g, b = rgb
    bands = list(img.convert('RGBA').split())
    bands[0] = bands[0].point(lambda v: int(v * r))
    bands[1] = bands[1].point(lambda v: int(v * g))
    bands[2] = bands[2].point(lambda v: int(v * b))
    return Image.merge('RGBA', bands)


def beard(face):
    """Paints a short beard, moustache and stubble on the VRoid face texture (front-projected UVs)."""
    w, h = face.size
    s = w / 1024
    mask = Image.new('L', face.size, 0)
    d = ImageDraw.Draw(mask)
    # A short beard along the jaw: the band between two ellipses, kept below the cheeks.
    d.ellipse([60 * s, 60 * s, 964 * s, 990 * s], fill=95)
    d.ellipse([170 * s, 40 * s, 854 * s, 880 * s], fill=0)
    d.rectangle([0, 0, w, 700 * s], fill=0)
    d.ellipse([400 * s, 830 * s, 624 * s, 930 * s], fill=95)
    # A small patch under the lip and a thin moustache over it.
    d.ellipse([478 * s, 812 * s, 546 * s, 860 * s], fill=110)
    d.ellipse([452 * s, 742 * s, 572 * s, 764 * s], fill=120)
    mask = mask.filter(ImageFilter.GaussianBlur(9 * s))
    dark = Image.new('RGBA', face.size, (52, 34, 26, 255))
    out = face.convert('RGBA').copy()
    out.paste(Image.composite(dark, out, mask), (0, 0))
    return out


def charcoal(img):
    """Turns the navy jumper charcoal; white shirt parts stay white."""
    px = img.convert('RGBA')
    data = list(px.getdata())
    res = []
    for r, g, b, a in data:
        lum = 0.3 * r + 0.59 * g + 0.11 * b
        if b > r + 8 and lum < 150:
            v = int(lum * 1.05 + 6)
            res.append((v, v, int(v * 0.97), a))
        else:
            res.append((r, g, b, a))
    px.putdata(res)
    return px


KEEP_SHAPES = ['blink', 'blink_l', 'blink_r', 'joy', 'a']


def slim(j, views):
    """Removes vertex colours and unused morph targets, then drops whatever is no longer referenced."""
    vrm = j['extensions']['VRM']
    groups = vrm['blendShapeMaster']['blendShapeGroups']
    keep = {}  # mesh -> sorted target indices kept
    for g in groups:
        if g['presetName'] in KEEP_SHAPES:
            for bnd in g['binds']:
                keep.setdefault(bnd['mesh'], set()).add(bnd['index'])
    remap = {m: {old: new for new, old in enumerate(sorted(ix))} for m, ix in keep.items()}
    for mi, mesh in enumerate(j['meshes']):
        for prim in mesh['primitives']:
            prim['attributes'].pop('COLOR_0', None)
            if 'targets' in prim:
                kept = [prim['targets'][i] for i in sorted(keep.get(mi, []))]
                if kept:
                    prim['targets'] = kept
                else:
                    prim.pop('targets')
                prim.get('extras', {}).pop('targetNames', None)
        if 'weights' in mesh:
            ws = [mesh['weights'][i] for i in sorted(keep.get(mi, []))]
            if ws:
                mesh['weights'] = ws
            else:
                mesh.pop('weights')
        names = mesh.get('extras', {}).get('targetNames')
        if names:
            mesh['extras']['targetNames'] = [names[i] for i in sorted(keep.get(mi, []))]
    for g in groups:
        if g['presetName'] in KEEP_SHAPES:
            for bnd in g['binds']:
                bnd['index'] = remap[bnd['mesh']][bnd['index']]
        else:
            g['binds'] = []
    # Compact accessors and buffer views.
    used_acc = set()
    for mesh in j['meshes']:
        for prim in mesh['primitives']:
            used_acc.update(prim['attributes'].values())
            if 'indices' in prim:
                used_acc.add(prim['indices'])
            for t in prim.get('targets', []):
                used_acc.update(t.values())
    for sk in j.get('skins', []):
        if 'inverseBindMatrices' in sk:
            used_acc.add(sk['inverseBindMatrices'])
    for an in j.get('animations', []):
        for smp in an['samplers']:
            used_acc.update([smp['input'], smp['output']])
    acc_map = {old: new for new, old in enumerate(sorted(used_acc))}
    j['accessors'] = [j['accessors'][i] for i in sorted(used_acc)]
    used_bv = {a['bufferView'] for a in j['accessors'] if 'bufferView' in a}
    used_bv.update(im['bufferView'] for im in j['images'])
    bv_map = {old: new for new, old in enumerate(sorted(used_bv))}
    j['bufferViews'] = [j['bufferViews'][i] for i in sorted(used_bv)]
    views = [views[i] for i in sorted(used_bv)]
    for a in j['accessors']:
        if 'bufferView' in a:
            a['bufferView'] = bv_map[a['bufferView']]
    for im in j['images']:
        im['bufferView'] = bv_map[im['bufferView']]
    for mesh in j['meshes']:
        for prim in mesh['primitives']:
            prim['attributes'] = {k: acc_map[v] for k, v in prim['attributes'].items()}
            if 'indices' in prim:
                prim['indices'] = acc_map[prim['indices']]
            if 'targets' in prim:
                prim['targets'] = [{k: acc_map[v] for k, v in t.items()} for t in prim['targets']]
    for sk in j.get('skins', []):
        if 'inverseBindMatrices' in sk:
            sk['inverseBindMatrices'] = acc_map[sk['inverseBindMatrices']]
    for an in j.get('animations', []):
        for smp in an['samplers']:
            smp['input'] = acc_map[smp['input']]
            smp['output'] = acc_map[smp['output']]
    return views


def bake(name, out_name, player=False):
    j, bin_ = read_glb(f'{SRC}/{name}.vrm')
    views = slim(j, views_of(j, bin_))
    vrm = j['extensions']['VRM']
    # Drop the thumbnail picture.
    thumb = vrm['meta'].get('texture')
    for i, im in enumerate(j['images']):
        bv = im['bufferView']
        img = Image.open(io.BytesIO(views[bv]))
        name_ = im.get('name', '')
        if i == thumb or name_ == 'Thumbnail':
            img = Image.new('RGB', (8, 8), (200, 200, 200))
        else:
            size = 1024 if ('Face_00' in name_ and '_nml' not in name_ and '_out' not in name_) else 512
            if img.size[0] > size or img.size[1] > size:
                k = size / max(img.size)
                img = img.resize((max(1, int(img.size[0] * k)), max(1, int(img.size[1] * k))), Image.LANCZOS)
            if player:
                if name_.startswith('M00_000_Face_00') and '_nml' not in name_ and '_out' not in name_:
                    img = beard(tint(img, (0.86, 0.7, 0.6)))
                elif name_.startswith('M00_001_Body_00') and '_nml' not in name_:
                    img = tint(img, (0.86, 0.7, 0.6))
                elif name_.startswith('M00_001_Tops'):
                    img = charcoal(img)
        data, mime = encode(img, keep_alpha=img.mode in ('RGBA', 'LA', 'P'))
        views[bv] = data
        im['mimeType'] = mime
    if player:
        vrm['meta']['title'] = 'Village player (from 桜田 史利矢, VRoid Project, CC0)'
        for mp in vrm['materialProperties']:
            vp = mp['vectorProperties']
            if 'HAIR' in mp['name']:
                vp['_Color'] = [0.12, 0.095, 0.085, 1]
                vp['_ShadeColor'] = [0.05, 0.04, 0.045, 1]
            elif 'SKIN' in mp['name']:
                vp['_ShadeColor'] = [0.62, 0.42, 0.36, 1]
            elif 'FaceBrow' in mp['name'] or 'Eyelash' in mp['name'] or 'Eyeline' in mp['name']:
                vp['_Color'] = [0.13, 0.1, 0.09, 1]
                vp['_ShadeColor'] = [0.1, 0.08, 0.07, 1]
        for m in j['materials']:
            if 'HAIR' in m['name']:
                m['pbrMetallicRoughness']['baseColorFactor'] = [0.12, 0.095, 0.085, 1]
    write_glb(f'{OUT}/{out_name}.vrm', j, views)


bake('fumiriya', 'player', player=True)
bake('fumiriya', 'haru')
for n in ['shino', 'vita', 'vivi', 'victoria']:
    bake(n, n)
