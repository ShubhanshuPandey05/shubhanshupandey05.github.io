"""
Prepares the VRoid Hub characters used by the Village design (VRM 1.0 files).

Each model's creator allows, on its VRoid Hub page and in the file's own VRM licence
metadata, use by anyone, commercial use, modification and redistribution of the
modified file. See frontend/public/village/models/README.md for who made each one.

What this does, and nothing else:
- drops the thumbnail picture and every face shape the game doesn't use (it keeps
  blinking, smiling and one mouth shape), and re-encodes textures at 512 px (the face
  at 1024 px), so each file is a few MB instead of about 15;
- for the male player (choclate boy): removes the cat ears.

Usage: python3 -I bake-village-vroidhub.py <source .vrm> <output .vrm> [--no-cat-ears]
"""
import io
import json
import struct
import sys

from PIL import Image

KEEP = ['blink', 'blinkLeft', 'blinkRight', 'happy', 'aa']


def read_glb(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    off = 20 + n
    bl = struct.unpack('<I', b[off:off + 4])[0]
    return j, b[off + 8:off + 8 + bl]


def write_glb(path, j, views):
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


def encode(img):
    buf = io.BytesIO()
    if img.mode in ('RGBA', 'LA', 'P'):
        img = img.convert('RGBA')
        if img.getextrema()[3][0] < 255:
            img.save(buf, 'PNG', optimize=True)
            return buf.getvalue(), 'image/png'
    img.convert('RGB').save(buf, 'JPEG', quality=86, optimize=True)
    return buf.getvalue(), 'image/jpeg'


def main(src, out, no_cat_ears=False):
    j, bin_ = read_glb(src)
    views = [bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']] for bv in j['bufferViews']]
    vrm = j['extensions']['VRMC_vrm']

    # Cat ears: drop the primitives drawn with the ear material.
    if no_cat_ears:
        ears = {i for i, m in enumerate(j['materials']) if 'CatEar' in m.get('name', '')}
        for mesh in j['meshes']:
            mesh['primitives'] = [p for p in mesh['primitives'] if p.get('material') not in ears]

    # Morph targets: keep only those the kept expressions use.
    node_mesh = {i: n['mesh'] for i, n in enumerate(j['nodes']) if 'mesh' in n}
    presets = vrm.get('expressions', {}).get('preset', {})
    keep = {}
    for name in KEEP:
        for bnd in presets.get(name, {}).get('morphTargetBinds', []):
            keep.setdefault(node_mesh[bnd['node']], set()).add(bnd['index'])
    remap = {m: {old: new for new, old in enumerate(sorted(ix))} for m, ix in keep.items()}
    for mi, mesh in enumerate(j['meshes']):
        idx = sorted(keep.get(mi, []))
        for prim in mesh['primitives']:
            prim['attributes'].pop('COLOR_0', None)
            if 'targets' in prim:
                kept = [prim['targets'][i] for i in idx]
                if kept:
                    prim['targets'] = kept
                else:
                    prim.pop('targets')
            prim.get('extras', {}).pop('targetNames', None)
        if 'weights' in mesh:
            ws = [mesh['weights'][i] for i in idx]
            if ws:
                mesh['weights'] = ws
            else:
                mesh.pop('weights')
        names = mesh.get('extras', {}).get('targetNames')
        if names:
            mesh['extras']['targetNames'] = [names[i] for i in idx]
    for name, ex in list(presets.items()):
        if name in KEEP:
            for bnd in ex.get('morphTargetBinds', []):
                bnd['index'] = remap[node_mesh[bnd['node']]][bnd['index']]
        else:
            ex['morphTargetBinds'] = []
    vrm.get('expressions', {}).pop('custom', None)

    # The thumbnail becomes a tiny grey square (the meta still points at an image).
    thumb = vrm['meta'].get('thumbnailImage')
    for i, im in enumerate(j['images']):
        bv = im['bufferView']
        name = im.get('name', '')
        if i == thumb:
            img = Image.new('RGB', (8, 8), (200, 200, 200))
        else:
            img = Image.open(io.BytesIO(views[bv]))
            face = 'Face_00' in name and '_nml' not in name and '_out' not in name
            size = 1024 if face else 512
            if max(img.size) > size:
                k = size / max(img.size)
                img = img.resize((max(1, int(img.size[0] * k)), max(1, int(img.size[1] * k))), Image.LANCZOS)
        views[bv], im['mimeType'] = encode(img)

    # Drop accessors and buffer views nothing uses any more.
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
    write_glb(out, j, views)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], '--no-cat-ears' in sys.argv[3:])
