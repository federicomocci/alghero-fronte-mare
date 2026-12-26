"""
Il nome del sito come disegno, per quando serve un file: insegne, firme delle email, volantini, icone.
E' lo stesso Fraunces 700 dei titoli, preso da ../caratteri e trasformato in tracciati: si vede
uguale dappertutto, anche dove il carattere non c'e'. Nelle pagine il nome e' testo vero, non un'immagine.

Uso:  python3 logo.py      scrive i file SVG in ../../logo/      (pip install fonttools brotli uharfbuzz)
"""
import io, os
import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

QUI = os.path.dirname(os.path.abspath(__file__))
FUORI = os.path.join(QUI, '..', '..', 'logo')
NOTTE, SABBIA = '#06324A', '#F7F3EC'

f = TTFont(os.path.join(QUI, '..', 'caratteri', 'fraunces-700.woff2')); f.flavor = None
b = io.BytesIO(); f.save(b)
lettere, nomi, em = f.getGlyphSet(), f.getGlyphOrder(), f['head'].unitsPerEm
carattere = hb.Font(hb.Face(b.getvalue()))

def riga(testo, spazio=-.008):
    """Le lettere una per una, con le distanze del carattere; `spazio` le stringe come nei titoli del sito."""
    t = hb.Buffer(); t.add_str(testo); t.guess_segment_properties(); hb.shape(carattere, t, {'kern': True, 'liga': False})
    x, fuori = 0, []
    for i, p in zip(t.glyph_infos, t.glyph_positions):
        fuori.append((nomi[i.codepoint], x + p.x_offset)); x += p.x_advance + spazio * em
    return fuori

def disegna(righe, alto):
    """righe: [(testo, altezza della riga di base in unita' del carattere)] -> tracciato e misure, con `alto` = altezza della A."""
    k = alto / f['OS/2'].sCapHeight
    pezzi = [(n, x, y) for testo, y in righe for n, x in riga(testo)]
    m = BoundsPen(lettere)
    for n, x, y in pezzi: lettere[n].draw(TransformPen(m, (k, 0, 0, -k, x * k, y * k)))
    x0, y0, x1, y1 = m.bounds
    p = SVGPathPen(lettere, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
    for n, x, y in pezzi: lettere[n].draw(TransformPen(p, (k, 0, 0, -k, x * k - x0, y * k - y0)))
    return p.getCommands(), x1 - x0, y1 - y0

def scrivi(nome, w, h, dentro, titolo='Alghero Fronte Mare'):
    with open(os.path.join(FUORI, nome + '.svg'), 'w') as o:
        o.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" role="img" aria-label="{titolo}">{dentro}</svg>\n'.replace('.0 ', ' ').replace('.0"', '"'))

for nome, righe in (('alghero-fronte-mare', [('Alghero Fronte Mare', 0)]), ('alghero-fronte-mare-due-righe', [('Alghero', 0), ('Fronte Mare', em * 1.02)])):
    d, w, h = disegna(righe, 100)
    scrivi(nome, w, h, f'<path fill="{NOTTE}" d="{d}"/>'); scrivi(nome + '-bianco', w, h, f'<path fill="#fff" d="{d}"/>')

def simbolo(alto, forma, colore, fondo):
    """La A dei titoli al centro di un campo di 100: l'occhio la vuole un filo piu' su del centro esatto."""
    d, w, h = disegna([('A', 0)], alto)
    return f'{forma.format(fondo)}<g transform="translate({50 - w / 2:.2f} {49.4 - h / 2:.2f})"><path fill="{colore}" d="{d}"/></g>'

TONDO, QUADRATO = '<circle cx="50" cy="50" r="50" fill="{}"/>', '<path fill="{}" d="M0 0h100v100H0z"/>'
scrivi('simbolo', 100, 100, simbolo(54, TONDO, SABBIA, NOTTE))
scrivi('simbolo-piccolo', 100, 100, simbolo(62, TONDO, SABBIA, NOTTE))      # nella scheda del browser: la lettera riempie di piu' il tondo
scrivi('simbolo-quadrato', 100, 100, simbolo(52, QUADRATO, SABBIA, NOTTE))  # sul telefono: gli angoli li arrotonda il telefono
print('\n'.join(f'{x} {os.path.getsize(os.path.join(FUORI, x))} byte' for x in sorted(os.listdir(FUORI))))
