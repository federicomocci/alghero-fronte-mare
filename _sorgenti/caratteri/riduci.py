"""Riduce Ysabeau (licenza OFL, github.com/CatharsisFonts/Ysabeau) a quello che serve al sito.
Uso: python3 riduci.py Ysabeau.ttf   (pip install fonttools brotli)"""
import io, os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
o = subset.Options(); o.layout_features = ['kern', 'liga', 'lnum', 'tnum', 'pnum', 'ccmp', 'locl', 'mark']; o.hinting = False; o.notdef_outline = True
u = set(range(0x20, 0x7f)) | set(range(0xa0, 0x100)) | {0x104, 0x105, 0x152, 0x153, 0x160, 0x161, 0x178, 0x17d, 0x17e, 0x2013, 0x2014, 0x2018, 0x2019, 0x201a, 0x201c, 0x201d, 0x201e, 0x2022, 0x2026, 0x20ac, 0x2248, 0x2212, 0x2192, 0x202f}
f = TTFont(sys.argv[1]); s = subset.Subsetter(o); s.populate(unicodes=u); s.subset(f)
b = io.BytesIO(); f.save(b); b.seek(0)
g = instancer.instantiateVariableFont(TTFont(b), {'wght': (250, 600)}); g.flavor = 'woff2'
g.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ysabeau.woff2'))
