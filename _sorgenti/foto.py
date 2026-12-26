"""
Le foto del sito, con la luce di una giornata limpida.

Le case sono state fotografate da persone diverse, con cieli e contrasti diversi. Qui si fanno solo luce e colore:
niente viene aggiunto o tolto.
  viva()    tutte le foto: il mare resta turchese, il cielo resta blu (non viola), i colori troppo accesi si calmano
  sereno()  le foto di Fronte Mare: cielo e mare prendono i colori che lo stesso mare ha nelle foto di Sopra il Mare,
            scattate dallo stesso palazzo in un giorno senza velature
  ombra()   le stesse foto: bianchi e grigi in ombra tornano neutri, senza il marrone

Uso:  python3 foto.py                    tutto: legge originali/, scrive in ../foto ogni foto in più misure, e i ritagli
      python3 foto.py loft attico        solo le foto di quelle case
      python3 foto.py ritagli            solo i ritagli: aperture delle pagine, foto in piedi per il telefono, striscia
      python3 foto.py originale <file del fotografo> <casa/nome> [larghezza]    una foto nuova, da mettere in originali/
Poi:  node icone.mjs                     rifà le immagini per i link condivisi, che usano le stesse copertine
Serve solo per rifare le foto: pip install pillow numpy

Gli originali sono larghi 3200 pixel (4800 quelli da cui si ritaglia) e hanno già i colori dello schermo, sRGB: vedi
originale(), in fondo. Le posizioni scritte qui sotto valgono per una foto larga 1600: k dice quante volte è più grande.
"""
import io
import os
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageCms, ImageFilter, ImageOps

QUI = os.path.dirname(os.path.abspath(__file__))
DA = os.path.join(QUI, 'originali')
A = os.path.join(QUI, '..', 'foto')

# ------------------------------------------------------------------ colori: si lavora in OKLab (luce, quantità di colore, tinta)

M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
I1, I2 = np.linalg.inv(M1), np.linalg.inv(M2)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def gam(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
oklab = lambda a: np.cbrt(np.maximum(lin(a) @ M1.T, 0)) @ M2.T
rgb = lambda L: gam(((L @ I2.T) ** 3) @ I1.T)

def leggi(im): o = oklab(np.asarray(im.convert('RGB')).astype(np.float32) / 255.); return o[..., 0], o[..., 1], o[..., 2]
def scrivi(L, a, b): return Image.fromarray((np.clip(rgb(np.stack([L, a, b], -1)), 0, 1) * 255 + .5).astype(np.uint8))
tinta = lambda a, b: np.degrees(np.arctan2(b, a)) % 360
def gradino(x, da, a): t = np.clip((x - da) / (a - da), 0, 1); return t * t * (3 - 2 * t)
def verso(base, m, L1, C1, h1): r = np.radians(h1); return tuple(x + (y - x) * m for x, y in zip(base, (L1, C1 * np.cos(r), C1 * np.sin(r))))

def sfuma(a, r):
    """Sfocatura gaussiana, sulle righe e poi sulle colonne"""
    n = int(np.ceil(3 * r)); k = np.exp(-.5 * (np.arange(-n, n + 1) / r) ** 2); k /= k.sum()
    def uno(x):
        p = np.pad(x, ((0, 0), (n, n)), mode='edge'); f = int(2 ** np.ceil(np.log2(p.shape[1] + 2 * n + 1)))
        return np.fft.irfft(np.fft.rfft(p, f) * np.fft.rfft(k, f), f)[:, 2 * n:2 * n + x.shape[1]]
    return uno(uno(a.astype(np.float64)).T).T.astype(np.float32)

def viva(im, cmax=.155, blu=.125, apri=.025, cielo=0., caldo=None, azzurro=False, vivo=0., luce=0.):
    """azzurro: per i cieli che nella foto tendono al viola. vivo: per i cieli pallidi. luce: schiarisce pavimenti e muri, non il cielo"""
    L, a, b = leggi(im); C, h = np.hypot(a, b), tinta(a, b)
    w = np.exp(-((h - 240) / 46.) ** 2)                                                # quanto un colore è cielo o mare
    viola = np.clip((h - 248) / 16. if azzurro else (h - 250) / 40., 0, 1) * np.clip((320 - h) / 20., 0, 1)
    if vivo: C = C * (1 + vivo * w * np.clip((C - .02) / .04, 0, 1))
    lim = cmax * (1 - w) + blu * w
    if caldo: r = np.exp(-(((h - 20 + 180) % 360 - 180) / 34.) ** 2); lim = lim * (1 - r) + caldo * r    # rossi e rosa più quieti
    C2 = np.where(C > 1e-5, lim * np.tanh(C / lim), C); h2 = np.radians(h - (h - 248) * viola * (.95 if azzurro else .8))
    L2 = L + apri * (1 - L) ** 2
    if cielo: L2 = L2 + w * np.clip((C - .02) / .07, 0, 1) * cielo * np.clip(.80 - L2, 0, 1) * .62        # cieli troppo scuri
    if luce: L2 = L2 + luce * (1 - w * np.clip((C - .02) / .03, 0, 1)) * np.clip((L2 - .25) / .3, 0, 1) * np.clip((.93 - L2) / .3, 0, 1)
    L2 = np.where(L2 > .88, .88 + (L2 - .88) * .95, L2)
    return scrivi(L2, C2 * np.cos(h2), C2 * np.sin(h2))

def ombra(im):
    """I bianchi in controluce erano marroni: tornano grigi e si schiariscono appena"""
    k0 = im.width / 1600; L, a, b = leggi(im); aS, bS = sfuma(a, 4 * k0), sfuma(b, 4 * k0); C, h = np.hypot(aS, bS), tinta(aS, bS)
    m = sfuma((1 - gradino(np.abs((h - 58 + 180) % 360 - 180), 30, 52)) * (1 - gradino(C, .042, .062)) * gradino(sfuma(L, 2 * k0), .30, .42), 1.5 * k0)
    k = 1 - .55 * m; su = .075 * m * (1 - gradino(L, .60, .80))
    return scrivi(L + su, a * k, b * k)

def sereno(im, oy, riva, vetri, soglia=.735, alto=(.735, .088, 252), basso=(.872, .036, 238), cielo=True, forza=1., davanti=()):
    """oy: riga dell'orizzonte. riva: dove finisce l'acqua. vetri: tratti da sinistra a destra in cui si vede fuori.
    davanti: riquadri (x0, y0, x1, y1) con cose chiare come il cielo, da lasciare come sono."""
    L, a, b = leggi(im); H, W = L.shape; k0 = W / 1600; metro = lambda n: (np.arange(n, dtype=np.float32) + .5) / k0 - .5
    y = metro(H)[:, None] * np.ones((1, W), np.float32); x = metro(W)[None, :] * np.ones((H, 1), np.float32)
    aS, bS = sfuma(a, 2.2 * k0), sfuma(b, 2.2 * k0); C, h = np.hypot(aS, bS), tinta(aS, bS)
    vetro = np.zeros_like(L)
    for x0, x1 in vetri: vetro = np.maximum(vetro, gradino(x, x0 - 1.5, x0 + 1.5) * (1 - gradino(x, x1 - 1.5, x1 + 1.5)))
    for x0, y0, x1, y1 in davanti: vetro = vetro * (1 - gradino(x, x0 - 2, x0 + 2) * (1 - gradino(x, x1 - 2.5, x1 + 2.5)) * gradino(y, y0 - 2, y0 + 2) * (1 - gradino(y, y1 - 2, y1 + 2)))
    fatto = (L, a, b)
    if cielo:   # il blu si schiarisce verso l'orizzonte; le nuvole sono quelle della foto
        neutro = 1 - gradino(np.where((h > 20) & (h < 150), C, 0), .022, .034)
        c = vetro * (1 - gradino(y, oy - .8, oy + .8)) * gradino(sfuma(L, 1.2 * k0), soglia, soglia + .06) * neutro
        m = (c > .5).astype(np.float32); dentro = lambda q, r: sfuma(q * m, r * k0) / np.maximum(sfuma(m, r * k0), 1e-3)
        largo = dentro(L, 60); nuvole = dentro(L, 3.2) - largo
        riga = np.full((H, 1), .9, np.float32)
        for k in range(int(oy * k0)):
            if m[k].any(): riga[k] = np.median(L[k][m[k] > 0])
        riga = dentro(np.repeat(riga, W, 1), 9)
        t = np.clip(y / oy, 0, 1) ** 1.15; Lt, Ct, ht = [p + (q - p) * t for p, q in zip(alto, basso)]
        grana = np.random.default_rng(7).normal(0, .0035, L.shape).astype(np.float32)                    # senza, il cielo fa le righe
        fatto = verso(fatto, c, Lt + np.clip(nuvole * 1.3 + (largo - riga) * .8, -.05, .12) + grana, Ct * (1 - .34 * np.clip(nuvole / .022, 0, 1.5)), ht)
    # l'acqua: blu al largo, turchese sulla sabbia. Ringhiera, scogli e piante restano fuori, li distingue la tinta
    acqua = np.maximum(gradino(h, 146, 166) * (1 - gradino(h, 285, 305)), (1 - gradino(C, .008, .016)) * (1 - gradino(L, .80, .86)) * gradino(L, .40, .48))
    mare = vetro * gradino(y, oy - .8, oy + .8) * (1 - gradino(y, riva - 10, riva + 10)) * acqua * (1 - gradino(L, .90, .94)) * gradino(L, .30, .42)
    vicino = gradino(y, oy + .38 * (riva - oy), oy + .72 * (riva - oy)); turchese = 1 - gradino(h, 196, 236)
    Cm = .116 * np.tanh(np.maximum(C, .022) * (2.9 - .15 * turchese) / .116)
    return scrivi(*verso(fatto, mare * forza, L - .036 * (1 - turchese) * (1 - .5 * vicino) - .012 * turchese, Cm, 244 - 14 * vicino - 22 * turchese))

# ------------------------------------------------------------------ quale trattamento per quale foto

FUORI = lambda cielo=0., **k: {**dict(cielo=cielo, cmax=.17, blu=.15, apri=.02), **k}   # viste e terrazze: vive come le ha viste il fotografo
DENTRO = dict(cmax=.135, blu=.110, apri=.03, caldo=.112)                              # interni: rossi e rosa un po' più quieti
FINESTRA = dict(DENTRO, azzurro=True)                                                 # interni di Sky da cui si vede il cielo
SERENE = {('fronte-mare', 'terrazza-mare-1'): dict(oy=531, riva=792, vetri=[(91, 1218), (1353, 1600)]),
          ('fronte-mare', 'terrazza-mare-2'): dict(oy=498, riva=600, vetri=[(0, 1600)], soglia=.68, alto=(.72, .085, 252), davanti=[(-9, 392, 135, 1080)])}

FOTO = {
    'fronte-mare': {
        'terrazza-mare-1': FUORI(), 'terrazza-mare-2': FUORI(), 'hero-terrazza': FUORI(), 'vista-alghero': FUORI(),
        'soggiorno-vista-mare': DENTRO, 'soggiorno-cucina': DENTRO, 'dettaglio-specchio': DENTRO, 'cucina': DENTRO,
        'camera-matrimoniale-1': DENTRO, 'camera-matrimoniale-2': DENTRO, 'cameretta-1': DENTRO, 'cameretta-2': DENTRO, 'bagno-1': DENTRO, 'bagno-2': DENTRO},
    'loft': {
        'terrazza-vista-mare': FUORI(.12), 'bancone-mare': FUORI(.12), 'soggiorno-terrazza': DENTRO, 'tavolo-colazione': DENTRO, 'open-space-soppalco': DENTRO,
        'vista-dal-soppalco': DENTRO, 'cucina': DENTRO, 'camera-matrimoniale': DENTRO, 'camera-matrimoniale-2': DENTRO, 'soppalco-letti': DENTRO, 'soppalco-scala': DENTRO, 'bagno-doccia': DENTRO},
    'sky-suite': {
        'hero-terrazza': FUORI(.2, azzurro=True, blu=.145), 'cucina-vista': FINESTRA, 'tavolo-dettaglio': FINESTRA, 'interno-esterno': FINESTRA, 'cucina-dettaglio': FINESTRA, 'soggiorno': FINESTRA, 'letto-aperto': DENTRO, 'letto-chiuso': DENTRO,
        'bagno-lavabo': DENTRO, 'bagno-doccia': DENTRO},
    'sea-suite': {
        'terrazza-vista-mare': FUORI(.65, cmax=.165, blu=.135), 'terrazza': FUORI(.65, cmax=.165, blu=.135), 'spumante': FUORI(.55, cmax=.16, blu=.13), 'soggiorno-cucina': DENTRO, 'cucina-terrazza': DENTRO, 'tavolo-divano': DENTRO, 'letto-a-scomparsa': DENTRO, 'zona-giorno': DENTRO, 'vista-ingresso': DENTRO, 'bagno': DENTRO, 'bagno-doccia': DENTRO},
    'attico': {
        'terrazza-sedie': FUORI(.2, vivo=.28, luce=.045), 'terrazza-lettini': FUORI(.2, vivo=.28, luce=.045), 'hero-terrazza': FUORI(.2, vivo=.28, luce=.045), 'soggiorno-1': DENTRO, 'soggiorno-libreria': DENTRO, 'cucina': DENTRO, 'cucina-terrazza': DENTRO,
        'camera-matrimoniale': DENTRO, 'camera-terrazza': DENTRO, 'cameretta': DENTRO, 'bagno-vasca': DENTRO, 'bagno-doccia': DENTRO},
    # Alghero, vista da Via Lido 113: gli originali sono già ritagliati, per lasciare fuori la strada con le macchine parcheggiate, o il muro di fianco
    'alghero': {'citta-dal-lido': FUORI(), 'spiaggia-e-mare': FUORI(), 'capo-caccia': FUORI()},
}

# Cinque terrazze, un orizzonte: (casa, foto, y dell'orizzonte, x del ritaglio). L'orizzonte cade sempre al 46% dell'altezza.
STRISCIA = [('fronte-mare', 'hero-terrazza', 509, 640), ('loft', 'terrazza-vista-mare', 547, 575), ('sky-suite', 'hero-terrazza', 512, 560),
            ('sea-suite', 'terrazza-vista-mare', 533, 862), ('attico', 'terrazza-lettini', 505, 560)]
QUOTA, ALTA, LARGA = .46, 960, 560

# Le misure in cui si scrive ogni foto. Il browser sceglie da solo la più piccola che basta al suo schermo: le pagine le trovano con misure.mjs
DISTESA = (800, 1200, 1600, 2400)     # 1200 è per i telefoni: pesa la metà di 1600
INTERA = (*DISTESA, 3200)             # le foto che occupano tutta la larghezza dello schermo di un computer
IN_PIEDI = (560, 854, 1320, 1600)     # i ritagli in piedi: 1320 copre ogni iPhone pixel per pixel, 1600 è per i tablet
qualita = lambda w: {800: 78, 1200: 66, 2400: 68, 3200: 62}.get(w, 74)     # più è fitta, meno si vede la compressione
# Sul telefono i pixel sono tre volte più piccoli e la rete è più lenta: 1320 pixel compressi di più pesano come 854, e si vedono meglio
telefono = lambda w: 76 if w <= 600 else 70 if w <= 1100 else 36 if w <= 1400 else 55

def salva(im, nome, larghezze, q=qualita):
    """Scrive foto/<nome>-<larghezza>.webp. Una foto non si ingrandisce: le misure più grandi di lei si saltano"""
    f = os.path.join(A, nome); os.makedirs(os.path.dirname(f), exist_ok=True)
    for w in larghezze:
        if w <= im.width * 1.05: im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{f}-{w}.webp', quality=q(w), method=6)

def apri(casa, nome): return Image.open(os.path.join(DA, casa, nome + '.webp') if casa else os.path.join(QUI, '..', 'images', nome + '.webp')).convert('RGB')
def taglia(im, x0, y0, x1, y1): k = im.width / 1600; return im.crop(tuple(round(v * k) for v in (x0, y0, x1, y1)))     # misure di una foto larga 1600

def pronta(casa, nome):
    im = apri(casa, nome)
    if (casa, nome) in SERENE: im = ombra(sereno(im, **SERENE[casa, nome]))
    return viva(im, **FOTO[casa][nome])

def fai(cn):
    casa, nome = cn
    salva(pronta(casa, nome), f'{casa}/{nome}', INTERA if cn in INTERE else DISTESA)

# Le cinque case in piedi, 4 a 5, alte quanto l'originale: per il telefono. (nome, casa, foto, x del ritaglio)
GRANDI = [('fronte-mare', 'fronte-mare', 'hero-terrazza', 490), ('loft', 'loft', 'terrazza-vista-mare', 410),
          ('sky-suite', 'sky-suite', 'hero-terrazza', 372), ('sea-suite', 'sea-suite', 'terrazza-vista-mare', 430), ('attico', 'attico', 'terrazza-lettini', 400)]

# Le due case di Via Lido nella prima pagina: stesso palazzo e stessa vista, una sopra l'altra. I ritagli sono gemelli, così si vede: orizzonte al 42%
# dell'altezza, l'isolotto a sinistra e Capo Caccia che comincia al 73% della larghezza. (nome, casa, foto, x, y, larghezza del ritaglio 4 a 5)
GEMELLE = [('insieme-fronte', 'fronte-mare', 'hero-terrazza', 626, 180, 624), ('insieme-sopra', 'loft', 'terrazza-vista-mare', 621, 168, 717)]

# Le foto con cui si aprono le altre pagine, in piedi per il telefono: (pagina, casa, foto, x, y, larghezza del ritaglio 4 a 5).
# Senza casa è la foto aerea, che è larga 1920 e basta: non c'è un originale più grande. Da distese si usano le foto intere, o i ritagli qui sotto
APERTURE = [('prenota', 'fronte-mare', 'terrazza-mare-2', 430, 0, 854), ('info', 'fronte-mare', 'soggiorno-vista-mare', 130, 0, 854), ('chi', 'loft', 'bancone-mare', 378, 0, 854),
            ('guida', 'fronte-mare', 'vista-alghero', 713, 0, 854), ('mangiare', 'sky-suite', 'tavolo-dettaglio', 240, 167, 720), ('bere', 'sea-suite', 'spumante', 290, 0, 854),
            ('colazione', 'sea-suite', 'cucina-terrazza', 526, 308, 592), ('tramonti', 'alghero', 'capo-caccia', 374, 0, 854),
            ('gelato', 'fronte-mare', 'vista-alghero', 0, 0, 854), ('esperienze', 'fronte-mare', 'vista-alghero', 900, 120, 700), ('nascosti', None, 'hero-alghero', 275, 333, 583),
            ('gite', 'attico', 'terrazza-sedie', 160, 0, 854), ('famiglie', 'fronte-mare', 'cameretta-2', 430, 0, 854),
            ('zone', 'alghero', 'citta-dal-lido', 40, 0, 854), ('quando', 'alghero', 'spiaggia-e-mare', 500, 0, 854)]
DISTESE = [('palme', 'fronte-mare', 'vista-alghero', 0, 133, 960), ('citta-vecchia', 'fronte-mare', 'vista-alghero', 640, 133, 960), ('acqua', None, 'hero-alghero', 0, 367, 1000),
           ('citta-vicina', 'alghero', 'citta-dal-lido', 0, 427, 960)]     # la città più in alto: nelle schede della guida il nome sta in basso, e la coprirebbe
# Le foto che riempiono lo schermo di un computer
INTERE = {(c, f) for _, c, f, _ in GRANDI} | {(c, f) for _, c, f, *_ in APERTURE if c}

def ingrandisci(im, k): return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2))

def liscio(im, fino=7, passo=70):
    """Il cielo quasi bianco sopra la città vecchia: la compressione dell'originale lo divide in riquadri, che a tutto
    schermo si vedono. Dove la foto si allontana di pochi livelli dalla sua sfumatura tiene la sfumatura; tetti, palme,
    erba e mare restano com'erano."""
    a = np.asarray(im).astype('float32'); h, w = a.shape[:2]
    def sfuma(x, p): return np.asarray(Image.fromarray(x.astype('float32')).resize((max(2, w // p), max(2, h // p)), Image.BOX).resize((w, h), Image.BICUBIC))
    m = (a.min(2) > 225).astype('float32'); b = a
    for _ in range(4):      # la sfumatura si calcola solo sul cielo: vicino ai tetti non si sporca
        p = sfuma(m, passo).clip(1e-3); b = np.dstack([sfuma(a[..., k] * m, passo) for k in range(3)]) / p[..., None]
        m = ((np.abs(a - b).max(2) < fino) & (a.min(2) > 215)).astype('float32')
    # si tocca solo il cielo aperto: undici pixel intorno a campanili, alberi delle barche e palme restano fuori
    q = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MinFilter(23)).filter(ImageFilter.GaussianBlur(4))).astype('float32') / 255
    q = (q * ((h * .6 - np.arange(h)) / (h * .06)).clip(0, 1)[:, None])[..., None]
    return Image.fromarray((a * (1 - q) + b * q).round().clip(0, 255).astype('uint8'))

def ritaglio(x):
    """Tutti i ritagli che vengono da una foto sola, così la si prepara una volta"""
    casa, nome = x; lido = not casa; g = viva(apri(None, nome), cielo=.1) if lido else pronta(casa, nome)
    if (casa, nome) == ('fronte-mare', 'hero-terrazza'):
        # l'apertura del sito a tutto schermo: cielo, mare e tavola apparecchiata, senza la tenda e i vasi a sinistra
        salva(taglia(g, 262, 178, 1600, 1067), 'eroe-pc', (1200, 1800, 2400, 3200)); salva(taglia(g, 560, 190, 1100, 1067), 'eroe-tel', (560, 840, 1320, 1600), telefono)
    if lido:
        salva(g, 'alghero/lido', (800, 1200, 1600, 1920)); salva(taglia(g, 560, 0, 1414, 1066), 'grandi/lido', (560, 854, 1024), telefono)
    if nome == 'vista-alghero': g = liscio(g)
    for n, c, f, da in GRANDI:
        if (c, f) == x: salva(taglia(g, da, 0, da + 854, 1067), f'grandi/{n}', IN_PIEDI, telefono)
    for n, c, f, da, su, w in GEMELLE:      # si vedono anche sul computer, a mezzo schermo: meno compresse di quelle solo per il telefono
        if (c, f) == x: salva(taglia(g, da, su, da + w, su + round(w * 1067 / 854)), f'grandi/{n}', IN_PIEDI, lambda k: 76 if k <= 600 else 70 if k <= 1100 else 52)
    # la foto aerea è l'unica che si ingrandisce, e poco: più grande non esiste
    grande = lambda r, w: ingrandisci(r, w / r.width) if lido and r.width < w else r
    for pagina, c, f, da, su, w in APERTURE:
        if (c, f) == x: salva(grande(taglia(g, da, su, da + w, su + round(w * 1067 / 854)), 854), f'grandi/{pagina}', IN_PIEDI, telefono)
    for n, c, f, da, su, w in DISTESE:
        if (c, f) == x: salva(grande(taglia(g, da, su, da + w, su + round(w * 1067 / 1600)), 1600), f'alghero/{n}', INTERA)
    for c, f, oy, da in STRISCIA:
        if (c, f) == x:
            alto = round(oy - QUOTA * ALTA); assert alto >= 0 and alto + ALTA <= 1067, (c, alto)
            salva(taglia(g, da, alto, da + LARGA, alto + ALTA), f'striscia/{c}', (560, 840))

DA_RITAGLIARE = sorted(INTERE | {(None, 'hero-alghero')} | {(c, f) for _, c, f, *_ in DISTESE if c}, key=str)

def originale(da, dove, larga=3200, riquadro=None):
    """Dal file del fotografo a quello da tenere in originali/: dritto, largo quanto serve, e soprattutto con i colori dello schermo.
    La macchina fotografica scrive in Adobe RGB o in Display P3: chi non legge il profilo ottiene colori spenti, un quinto in meno"""
    im = Image.open(da); icc = im.info.get('icc_profile'); im = ImageOps.exif_transpose(im).convert('RGB')
    if riquadro: im = taglia(im, *riquadro)
    im = im.resize((larga, round(im.height * larga / im.width)), Image.LANCZOS)
    if icc: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC, outputMode='RGB', flags=ImageCms.Flags.BLACKPOINTCOMPENSATION)
    f = os.path.join(DA, dove + '.webp'); os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f, quality=88, method=6)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['originale']: originale(a[1], a[2], int(a[3]) if a[3:] else 3200); sys.exit()
    with ProcessPoolExecutor() as ex:
        if a != ['ritagli']: list(ex.map(fai, [(c, n) for c, v in FOTO.items() for n in v if not a or c in a]))
        if not a or a == ['ritagli']: list(ex.map(ritaglio, DA_RITAGLIARE))
    tot = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(A) for f in fs)
    print('foto scritte:', sum(len(fs) for _, _, fs in os.walk(A)), 'peso totale MB', round(tot / 1e6, 1))
