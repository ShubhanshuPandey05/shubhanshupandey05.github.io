"""Cuts Anek Devanagari and Anek Gujarati down to the words the Paperwork design prints.

The words are read from src/paperwork and shaped with HarfBuzz, and only the glyphs they
pass through are kept, so the Hindi on the forms costs a few kilobytes. Run it again after
changing any Hindi in the design, or a new letter will fall back to the system's own font:

    cd frontend
    npm install --no-save @fontsource-variable/anek-devanagari @fontsource-variable/anek-gujarati
    pip install fonttools brotli uharfbuzz
    python3 scripts/paperwork-fonts.py
"""

import io
import re
from pathlib import Path

import uharfbuzz as hb
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'src/paperwork'
FONTS = ROOT / 'node_modules/@fontsource-variable'

# script, the letters that belong to it, the weight it is printed in
FACES = [
    ('devanagari', r'[\u0900-\u097F][\u0900-\u097F\u200C\u200D]*', 500),
    ('gujarati', r'[\u0A80-\u0AFF][\u0A80-\u0AFF\u200C\u200D]*', 600),
]


def words_in(pattern):
    found = set()
    for file in sorted([*SOURCE.rglob('*.jsx'), *SOURCE.rglob('*.js')]):
        found.update(re.findall(pattern, file.read_text(encoding='utf-8')))
    return sorted(found)


def shape(font, word, on_step=None):
    buf = hb.Buffer()
    buf.add_str(word)
    buf.guess_segment_properties()
    if on_step:
        # Before the first table is applied the buffer still holds characters, not glyphs.
        buf.set_message_func(lambda message: ('lookup' in message and on_step(buf)) or True)
    hb.shape(font, buf)
    return buf


def glyphs_for(font, words):
    """Every glyph the words turn into, and every one they pass through on the way."""
    seen = set()
    for word in words:
        done = shape(font, word, lambda buf: seen.update(g.codepoint for g in buf.glyph_infos))
        seen.update(g.codepoint for g in done.glyph_infos)
    return seen


def look(font, word):
    """What a word looks like, whatever its glyphs are numbered."""
    buf = shape(font, word)
    return [
        (p.x_advance, p.x_offset, p.y_offset, tuple(font.get_glyph_extents(g.codepoint) or ()))
        for g, p in zip(buf.glyph_infos, buf.glyph_positions)
    ]


def hb_font(tt):
    data = io.BytesIO()
    flavor, tt.flavor = tt.flavor, None
    tt.save(data)
    tt.flavor = flavor
    return hb.Font(hb.Face(data.getvalue()))


def main():
    for script, pattern, weight in FACES:
        words = words_in(pattern)
        source = FONTS / f'anek-{script}/files/anek-{script}-{script}-wght-normal.woff2'
        whole = instancer.instantiateVariableFont(TTFont(source), {'wght': weight})
        before = hb_font(whole)
        looks = [look(before, word) for word in words]

        options = subset.Options()
        options.layout_features = ['*']
        options.layout_closure = False
        options.flavor = 'woff2'
        cutter = subset.Subsetter(options)
        order = whole.getGlyphOrder()
        letters = {ord(c) for word in words for c in word}
        cutter.populate(glyphs=[order[g] for g in glyphs_for(before, words)], unicodes=letters)
        cutter.subset(whole)

        after = hb_font(whole)
        for word, was in zip(words, looks):
            assert look(after, word) == was, f'{word} is no longer set the same way'

        out = SOURCE / f'fonts/anek-{script}-form.woff2'
        whole.flavor = 'woff2'
        whole.save(out)
        print(f'{out.relative_to(ROOT)}: {len(words)} words, {len(whole.getGlyphOrder())} glyphs, {out.stat().st_size / 1024:.1f} KB')


main()
