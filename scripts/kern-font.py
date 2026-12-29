"""Готує src/fonts/montserrat-cyrillic.woff2: Montserrat із більшими проміжками там, де українські літери злипалися.
Запуск: pip install fonttools brotli && python3 scripts/kern-font.py
"""
from fontTools.otlLib.builder import buildLookup, buildPairPosGlyphs, buildValue
from fontTools.ttLib import TTFont

SRC = 'node_modules/@fontsource-variable/montserrat/files/montserrat-cyrillic-wght-normal.woff2'
OUT = 'src/fonts/montserrat-cyrillic.woff2'
# Додаток до кернінгу, у тисячних частках кегля: перші літери, другі літери, проміжок.
PAIRS = [('тгґ', 'тгґ', 42), ('ГҐ', 'і', 90), ('ГҐ', 'їй', 130), ('ГҐ', 'тгґпнивцшщькм', 70), ('Т', 'їй', 40)]

font = TTFont(SRC)
cmap = font.getBestCmap()
gpos = font['GPOS'].table
pairs = {(cmap[ord(a)], cmap[ord(b)]): (buildValue({'XAdvance': value}), None) for first, second, value in PAIRS for a in first for b in second}
gpos.LookupList.Lookup.append(buildLookup(buildPairPosGlyphs(pairs, font.getReverseGlyphMap())))
gpos.LookupList.LookupCount = len(gpos.LookupList.Lookup)
for record in gpos.FeatureList.FeatureRecord:
    if record.FeatureTag == 'kern':
        record.Feature.LookupListIndex.append(gpos.LookupList.LookupCount - 1)
        record.Feature.LookupCount = len(record.Feature.LookupListIndex)
font.flavor = 'woff2'
font.save(OUT)
