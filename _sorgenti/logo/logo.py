"""
Il logo di Alghero Fronte Mare, disegnato da zero (nessun carattere di altri).

L'idea: in tutte le lettere le barre stanno alla stessa altezza, bassa. Quella linea
e' l'orizzonte. Prolungata a sinistra e a destra attraversa la pagina e, a destra,
diventa il profilo di Capo Caccia e Punta Giglio ricavato dalla foto della terrazza.

Uso:  python3 logo.py            scrive logo.json (tracciati) e i file SVG in ../../logo/
"""
import json, math, os, sys
import numpy as np
import skia

QUI = os.path.dirname(os.path.abspath(__file__))
H = 64.0           # altezza dell'orizzonte, misurata dall'alto (0 = cima delle maiuscole, 100 = base)
R, C = 51.2, 50.0  # raggio dei tondi: sporgono di poco, come in ogni buon alfabeto

def tondo_x(y): return math.sqrt(R * R - (y - C) ** 2)

def glifi(s):
    """Assi dei tratti. Ogni voce: larghezza, comandi, sbarra (da, a), tagliare le punte?"""
    e = 1 - (H + 1.5) / 101.5
    vm = H - s * .44                       # il vertice della M tocca l'orizzonte, senza bucarlo
    gy = 17.5
    return {
        'A': (91, [('M', -4.48, 110), ('L', 45.5, -1.5), ('L', 95.48, 110)], (45.5 * e, 91 - 45.5 * e), True),
        'L': (43, [('M', 0, 0), ('L', 0, 100), ('L', 43, 100)], None, True),
        'G': (R + tondo_x(H), [('G', gy)], (R + 5, R + tondo_x(H)), False),
        'H': (70, [('M', 0, 0), ('L', 0, 100), ('M', 70, 0), ('L', 70, 100)], (0, 70), True),
        'E': (44, [('M', 44, 0), ('L', 0, 0), ('L', 0, 100), ('L', 44, 100)], (0, 38), True),
        'R': (56, [('M', 0, 100), ('L', 0, 0), ('L', 24, 0), ('P',), ('L', 0, H), ('M', 23, H), ('L', 65.17, 110)], None, True),
        'O': (2 * R, [('O',)], None, False),
        'F': (42, [('M', 42, 0), ('L', 0, 0), ('L', 0, 100)], (0, 36), True),
        'N': (74, [('M', 0, 100), ('L', 0, 0), ('L', 74, 100), ('L', 74, 0)], None, True),
        'T': (62, [('M', 0, 0), ('L', 62, 0), ('M', 31, 0), ('L', 31, 100)], None, True),
        'M': (99, [('M', -.95, 110), ('L', 9.5, 0), ('L', 49.5, vm), ('L', 89.5, 0), ('L', 99.95, 110)], None, True),
    }

def tratto(asse, s, unione=skia.Paint.kMiter_Join):
    p = skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=s, StrokeJoin=unione, StrokeMiter=20)
    out = skia.Path(); p.getFillPath(asse, out); return out

def glifo(c, s):
    w, cmd, barra, taglia = glifi(s)[c]
    a = skia.Path()
    for k in cmd:
        if k[0] == 'M': a.moveTo(k[1], k[2])
        elif k[0] == 'L': a.lineTo(k[1], k[2])
        elif k[0] == 'P': a.arcTo(skia.Rect.MakeXYWH(24 - H / 2, 0, H, H), -90, 180, False)
        elif k[0] == 'O': a.addOval(skia.Rect.MakeXYWH(0, C - R, 2 * R, 2 * R))
        elif k[0] == 'G':
            da = math.degrees(math.atan2(k[1] - C, tondo_x(k[1])))
            fino = math.degrees(math.atan2(H - C, tondo_x(H)))
            a.arcTo(skia.Rect.MakeXYWH(0, C - R, 2 * R, 2 * R), da, -(360 + da - fino), True)
    f = tratto(a, s)
    if barra:
        b = skia.Path(); b.moveTo(barra[0], H); b.lineTo(barra[1], H)
        f = skia.Op(f, tratto(b, s), skia.PathOp.kUnion_PathOp)
    f = skia.Simplify(f)
    if taglia:                              # le punte finiscono in piano, a filo con le altre lettere
        r = skia.Path(); r.addRect(skia.Rect.MakeLTRB(-60, -s / 2 - (1 if c == 'A' else 0), w + 60, 100 + s / 2))
        f = skia.Op(f, r, skia.PathOp.kIntersect_PathOp)
    return f, w

def profili(f, w, z=4):
    """Bordo sinistro e destro del segno, riga per riga, per la spaziatura ottica."""
    im = np.zeros((int(110 * z), int((w + 80) * z), 4), np.uint8)
    cv = skia.Canvas(im); cv.scale(z, z); cv.translate(40, 5); cv.drawPath(f, skia.Paint(AntiAlias=False, Color=skia.ColorBLACK))
    a = im[..., 3] > 0
    righe = range(int(5 * z), int(105 * z))
    sx = np.array([(np.argmax(a[y]) if a[y].any() else 10**6) for y in righe]) / z - 40
    dx = np.array([(a.shape[1] - 1 - np.argmax(a[y][::-1]) if a[y].any() else -10**6) for y in righe]) / z - 40
    return sx, dx

def parola(testo, s, aria=36.0, spazio=62.0, prof=20.0):
    """Mette le lettere una dopo l'altra con la stessa quantita' di bianco fra loro."""
    x, fuori, pos, prima = 0.0, skia.Path(), [], None
    for c in testo:
        if c == ' ':
            x = fine + spazio; prima = None; continue
        f, w = glifo(c, s); sx, dx = profili(f, w)
        if prima is not None:
            d = np.minimum(prima[1].max() - prima[1], prof) + np.minimum(sx - sx.min(), prof)
            x = xp + prima[1].max() - sx.min() + aria - d.mean() * .82
        elif pos: x = x - sx.min()
        else: x = -sx.min()
        fuori.addPath(f, x, 0); pos.append((c, round(x, 2), round(w, 2)))
        prima, xp, fine = (sx, dx), x, x + dx.max()
    return fuori, fine, pos

# Profilo vero (foto della terrazza di Fronte Mare): x in pixel dalla falesia, y in pixel sopra l'orizzonte
PROFILO = [(0,0),(4,0),(5.5,10),(8,13.6),(14,14.8),(20,14),(25,12),(28.5,9.3),(33,9.6),(40,12),(56,15),(72,19),(88,22.4),(98,23.3),
           (108,21.8),(122,18.4),(132,18.2),(144,20),(158,22.8),(172,24.2),(190,24.6),(206,23.2),(224,22.6),(240,22.3),(264,21),
           (290,19.5),(306,19.8),(322,19.8),(338,21.2),(352,23.2),(362,23.4),(376,22),(392,17.6),(404,14.6),(420,12.6),(440,11.6),(470,11)]

def promontorio(sx, sy, x0, y0):
    q = [(x0 + x * sx, y0 - y * sy) for x, y in PROFILO]
    p = skia.Path(); p.moveTo(*q[0])
    for i in range(len(q) - 1):
        a, b, c = q[max(i - 1, 0)], q[i], q[i + 1]; e = q[min(i + 2, len(q) - 1)]; t = 1 / 6
        p.cubicTo(b[0] + (c[0] - a[0]) * t, b[1] + (c[1] - a[1]) * t, c[0] - (e[0] - b[0]) * t, c[1] - (e[1] - b[1]) * t, *c)
    return p

def conica(p0, p1, p2, w, passi):
    """Una conica diventa 2^passi quadratiche (errore sotto il centesimo di unita')."""
    if passi == 0: return [(p1, p2)]
    k = 1 / (1 + w)
    a = tuple((p0[i] + w * p1[i]) * k for i in (0, 1)); b = tuple((w * p1[i] + p2[i]) * k for i in (0, 1))
    m = tuple((p0[i] + 2 * w * p1[i] + p2[i]) * k / 2 for i in (0, 1)); w2 = math.sqrt((1 + w) / 2)
    return conica(p0, a, m, w2, passi - 1) + conica(m, b, p2, w2, passi - 1)

def svg(p, cifre=2):
    """Path skia -> attributo d compatto."""
    n = lambda v: ('%.*f' % (cifre, v)).rstrip('0').rstrip('.').replace('-0', '0' ) if abs(v) < 10 ** -cifre / 2 else ('%.*f' % (cifre, v)).rstrip('0').rstrip('.')
    q = lambda t: n(t[0]) + ' ' + n(t[1])
    d, it = [], skia.Path.Iter(p, False)
    while True:
        verbo, pt = it.next()
        if verbo == skia.Path.kDone_Verb: break
        P = [(float(t.x()), float(t.y())) for t in pt]
        if verbo == skia.Path.kMove_Verb: d.append('M' + q(P[0]))
        elif verbo == skia.Path.kLine_Verb: d.append('L' + q(P[1]))
        elif verbo == skia.Path.kQuad_Verb: d.append('Q' + q(P[1]) + ' ' + q(P[2]))
        elif verbo == skia.Path.kConic_Verb:
            d += ['Q' + q(u) + ' ' + q(v) for u, v in conica(P[0], P[1], P[2], it.conicWeight(), 2)]
        elif verbo == skia.Path.kCubic_Verb: d.append('C' + q(P[1]) + ' ' + q(P[2]) + ' ' + q(P[3]))
        elif verbo == skia.Path.kClose_Verb: d.append('Z')
    return ''.join(d)

def misura(testo, s, **k):
    f, w, pos = parola(testo, s, **k)
    pos = [(c, float(x), float(l)) for c, x, l in pos]
    e = 1 - (H + 1.5) / 101.5
    return dict(d=svg(f), w=round(float(w), 2), s=s,
                inizio=round(pos[0][1] + 45.5 * e, 2),   # dove l'orizzonte incontra la A
                fine=round(pos[-1][1] + 38, 2) if testo.endswith('E') else round(pos[-1][1] + R + tondo_x(H), 2),
                pos=pos)

INK, CARTA = '#13252f', '#ffffff'

def linea(L, k, x0, y0, lunga_sx, stacco, larga, alto, coda, colore, s):
    """Orizzonte: dalla sinistra alla A, dalla E finale al promontorio, poi la costa che scende."""
    oy = y0 + H * k; a = x0 + L['inizio'] * k; b = x0 + L['fine'] * k; px = b + stacco; sc = larga / 470
    q = svg(promontorio(sc, sc * alto, px, oy)); q = q[q.index('C'):]
    fine_x, fine_y = px + larga, oy - 11 * sc * alto
    giu = 'C%.2f %.2f %.2f %.2f %.2f %.2fH%.2f' % (fine_x + coda * .35, fine_y, fine_x + coda * .55, oy, fine_x + coda, oy, fine_x + coda * 1.5) if coda else ''
    return ('<path fill="none" stroke="%s" stroke-width="%.2f" stroke-linejoin="round" d="M%.2f %.2fH%.2fM%.2f %.2fH%.2f%s%s"/>'
            % (colore, s, a - lunga_sx, oy, a, b, oy, px, q, giu))

def doc(w, h, dentro, vb=None):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" role="img" aria-label="Alghero Fronte Mare">%s</svg>\n' % (vb or '0 0 %g %g' % (w, h), dentro)

def riga(L, colore):
    k = 1; x0, y0 = 420, 60
    larga = int(x0 + L['fine'] + 300 + 760 + 180)  # finisce dove finisce la linea
    return doc(round(larga), 220, '<path fill="%s" fill-rule="evenodd" transform="translate(%d %d)" d="%s"/>%s' % (
        colore, x0, y0, L['d'], linea(L, k, x0, y0, 420 + L['inizio'], 300, 760, 1.35, 120, colore, L['s'])))

def due(sopra, sotto, colore, W=1000):
    ka, kb = W / sopra['w'], W / sotto['w']; ha, hb = 100 * ka, 100 * kb; g = W * .066; m = 40
    return doc(W + 2 * m, round(ha + hb + g + 2 * m, 1), '<g fill="%s" fill-rule="evenodd"><path transform="translate(%d %d) scale(%.5f)" d="%s"/><path transform="translate(%d %.2f) scale(%.5f)" d="%s"/></g>' % (
        colore, m, m, ka, sopra['d'], m, m + ha + g, kb, sotto['d']))

def simbolo(forma='tondo', s=8.5, bordo=2.4):
    """La A di Alghero in piedi nel mare: inchiostro nel cielo, bianco nell'acqua."""
    V, oy = 100.0, 60.0
    k = .64 if forma == 'tondo' else .62
    x, y = (V - 91 * k) / 2, oy - H * k
    a = skia.Path(); a.moveTo(-4.48, 110); a.lineTo(45.5, -1.5); a.lineTo(95.48, 110)
    f = tratto(a, s); r = skia.Path(); r.addRect(skia.Rect.MakeLTRB(-60, -s / 2 - 1, 151, 100 + s / 2)); f = skia.Op(f, r, skia.PathOp.kIntersect_PathOp)
    f.transform(skia.Matrix().setScale(k, k).postTranslate(x, y))
    cielo, mare, fuori = skia.Path(), skia.Path(), skia.Path()
    cielo.addRect(skia.Rect.MakeLTRB(-5, -5, 105, oy)); mare.addRect(skia.Rect.MakeLTRB(-5, oy, 105, 105))
    (fuori.addOval if forma == 'tondo' else fuori.addRect)(skia.Rect.MakeLTRB(0, 0, V, V))
    dentro = skia.Path(); b = bordo
    (dentro.addOval if forma == 'tondo' else dentro.addRect)(skia.Rect.MakeLTRB(b, b, V - b, V - b))
    anello = skia.Op(fuori, dentro, skia.PathOp.kDifference_PathOp)
    acqua = skia.Op(skia.Op(fuori, mare, skia.PathOp.kIntersect_PathOp), f, skia.PathOp.kDifference_PathOp)
    segno = skia.Op(skia.Op(f, cielo, skia.PathOp.kIntersect_PathOp), acqua, skia.PathOp.kUnion_PathOp)
    segno = skia.Op(segno, anello, skia.PathOp.kUnion_PathOp)
    base = '<circle cx="50" cy="50" r="49.5" fill="#fff"/>' if forma == 'tondo' else '<path fill="#fff" d="M0 0H100V100H0Z"/>'
    return svg(segno), base

if __name__ == '__main__':
    fuori = {'H': H, 'profilo': PROFILO}
    for nome, s in (('fine', 3.6), ('media', 5.4), ('forte', 8.4)):
        L = dict(riga=misura('ALGHERO FRONTE MARE', s), sopra=misura('ALGHERO', s, aria=42))
        # la seconda riga e' piu' piccola: il tratto si ingrossa quanto basta perche' le due righe sembrino pesare uguale
        s2 = s
        for _ in range(4): s2 = .87 * s * (misura('FRONTE MARE', s2, aria=42, spazio=74)['w'] / L['sopra']['w'])
        L['sotto'] = misura('FRONTE MARE', s2, aria=42, spazio=74)
        L['eroe'] = misura('ALGHERO FRONTE MARE', s, aria=40, spazio=128)   # sulla foto: il faro sta fra FRONTE e MARE
        fuori[nome] = L
    fuori['tondo'], _ = simbolo('tondo'); fuori['tondoPiccolo'], _ = simbolo('tondo', 12.5, 4.5); fuori['quadro'], _ = simbolo('quadro', 9, 0.01)
    json.dump(fuori, open(os.path.join(QUI, 'logo.json'), 'w'), separators=(',', ':'))
    D = os.path.join(QUI, '..', '..', 'logo'); os.makedirs(D, exist_ok=True)
    F = {'alghero-fronte-mare.svg': riga(fuori['media']['riga'], INK), 'alghero-fronte-mare-bianco.svg': riga(fuori['media']['riga'], CARTA),
         'alghero-fronte-mare-due-righe.svg': due(fuori['media']['sopra'], fuori['media']['sotto'], INK),
         'alghero-fronte-mare-due-righe-bianco.svg': due(fuori['media']['sopra'], fuori['media']['sotto'], CARTA)}
    for f, chi in (('simbolo.svg', 'tondo'), ('simbolo-quadrato.svg', 'quadro'), ('simbolo-piccolo.svg', 'tondoPiccolo')):
        base = '<path fill="#fff" d="M0 0H100V100H0Z"/>' if chi == 'quadro' else '<circle cx="50" cy="50" r="49" fill="#fff"/>'
        F[f] = doc(100, 100, base + '<path fill="%s" fill-rule="evenodd" d="%s"/>' % (INK, fuori[chi]))
    for f, t in F.items(): open(os.path.join(D, f), 'w').write(t)
    for k in ('fine', 'media', 'forte'):
        print(k, {n: (v['w'], v['s'].__round__(2), v['inizio'], v['fine'], len(v['d'])) for n, v in fuori[k].items()})
    e = fuori['media']['eroe']['pos']; print('faro: centro del secondo spazio a', round((e[12][1] + 44 + e[13][1]) / 2 / fuori['media']['eroe']['w'], 4))
