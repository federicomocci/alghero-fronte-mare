"""Riduce i caratteri del sito alle lettere che servono, e li salva qui accanto in woff2.

  Fraunces 700, per i titoli          (licenza OFL, github.com/undercasetype/Fraunces)
  Figtree 500 e 700, per tutto il resto (licenza OFL, github.com/erikdkennedy/figtree)

Uso:  python3 riduci.py        li prende da Google Fonts già al peso giusto (pip install fonttools brotli)
Fraunces ha due regolazioni in più: opsz 72 e SOFT 100, cioè contrasto da titolo e angoli morbidi.
"""
import io, os, re, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont

QUI = os.path.dirname(os.path.abspath(__file__))
FONTI = {
    'fraunces-700': 'Fraunces:opsz,wght,SOFT,WONK@72,700,100,0',
    'figtree-500': 'Figtree:wght@500',
    'figtree-700': 'Figtree:wght@700',
}
# le lettere di inglese, italiano, tedesco, francese, spagnolo e polacco, più la punteggiatura e i segni usati nelle pagine
LETTERE = set(range(0x20, 0x7f)) | set(range(0xa0, 0x100)) | {
    0x104, 0x105, 0x106, 0x107, 0x118, 0x119, 0x141, 0x142, 0x143, 0x144, 0x15a, 0x15b, 0x179, 0x17a, 0x17b, 0x17c,
    0x152, 0x153, 0x160, 0x161, 0x178, 0x17d, 0x17e, 0x2009, 0x2013, 0x2014, 0x2018, 0x2019, 0x201a, 0x201c, 0x201d, 0x201e,
    0x2022, 0x2026, 0x202f, 0x2039, 0x203a, 0x20ac, 0x2192, 0x2212, 0x2248}

def scarica(famiglia):
    css = urllib.request.urlopen('https://fonts.googleapis.com/css2?family=' + famiglia, timeout=60).read().decode()
    return urllib.request.urlopen(re.search(r'https://fonts\.gstatic\.com[^)]+', css)[0], timeout=60).read()

for nome, famiglia in FONTI.items():
    f = TTFont(io.BytesIO(scarica(famiglia)))
    o = subset.Options()
    o.layout_features = ['kern', 'liga', 'lnum', 'tnum', 'pnum', 'ccmp', 'locl', 'mark']
    o.hinting = False; o.notdef_outline = True; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]   # 13 e 14: la licenza resta dentro il file
    s = subset.Subsetter(o); s.populate(unicodes=LETTERE); s.subset(f)
    f.flavor = 'woff2'
    a = os.path.join(QUI, nome + '.woff2'); f.save(a)
    manca = sorted(hex(x) for x in LETTERE - set(f.getBestCmap()))
    print(nome, os.path.getsize(a), 'byte', 'non ha: ' + ' '.join(manca) if manca else '')
