"""
Le foto del sito, con la luce di una giornata limpida.

Le case sono state fotografate da persone diverse, con cieli e contrasti diversi. Qui si fanno solo luce e colore:
niente viene aggiunto o tolto.
  viva()    tutte le foto: il mare resta turchese, il cielo resta blu (non viola), i colori troppo accesi si calmano
  sereno()  le foto di Fronte Mare: cielo e mare prendono i colori che lo stesso mare ha nelle foto di Sopra il Mare,
            scattate dallo stesso palazzo in un giorno senza velature
  ombra()   le stesse foto: bianchi e grigi in ombra tornano neutri, senza il marrone

Uso:  python3 foto.py            legge ../images, scrive in ../foto (800 e 1600 px) e i ritagli speciali
      python3 foto.py ritagli    solo i ritagli: aperture delle pagine, foto grandi della prima pagina, striscia
Poi:  node icone.mjs         rifà le immagini per i link condivisi, che usano le stesse copertine
Serve solo per rifare le foto: pip install pillow numpy
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageFilter

QUI = os.path.dirname(os.path.abspath(__file__))
DA = os.path.join(QUI, '..', 'images')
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
    L, a, b = leggi(im); aS, bS = sfuma(a, 4), sfuma(b, 4); C, h = np.hypot(aS, bS), tinta(aS, bS)
    m = sfuma((1 - gradino(np.abs((h - 58 + 180) % 360 - 180), 30, 52)) * (1 - gradino(C, .042, .062)) * gradino(sfuma(L, 2), .30, .42), 1.5)
    k = 1 - .55 * m; su = .075 * m * (1 - gradino(L, .60, .80))
    return scrivi(L + su, a * k, b * k)

def sereno(im, oy, riva, vetri, soglia=.735, alto=(.735, .088, 252), basso=(.872, .036, 238), cielo=True, forza=1., davanti=()):
    """oy: riga dell'orizzonte. riva: dove finisce l'acqua. vetri: tratti da sinistra a destra in cui si vede fuori.
    davanti: riquadri (x0, y0, x1, y1) con cose chiare come il cielo, da lasciare come sono."""
    L, a, b = leggi(im); H, W = L.shape
    y = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32); x = np.arange(W, dtype=np.float32)[None, :] * np.ones((H, 1), np.float32)
    aS, bS = sfuma(a, 2.2), sfuma(b, 2.2); C, h = np.hypot(aS, bS), tinta(aS, bS)
    vetro = np.zeros_like(L)
    for x0, x1 in vetri: vetro = np.maximum(vetro, gradino(x, x0 - 1.5, x0 + 1.5) * (1 - gradino(x, x1 - 1.5, x1 + 1.5)))
    for x0, y0, x1, y1 in davanti: vetro = vetro * (1 - gradino(x, x0 - 2, x0 + 2) * (1 - gradino(x, x1 - 2.5, x1 + 2.5)) * gradino(y, y0 - 2, y0 + 2) * (1 - gradino(y, y1 - 2, y1 + 2)))
    fatto = (L, a, b)
    if cielo:   # il blu si schiarisce verso l'orizzonte; le nuvole sono quelle della foto
        neutro = 1 - gradino(np.where((h > 20) & (h < 150), C, 0), .022, .034)
        c = vetro * (1 - gradino(y, oy - .8, oy + .8)) * gradino(sfuma(L, 1.2), soglia, soglia + .06) * neutro
        m = (c > .5).astype(np.float32); dentro = lambda q, r: sfuma(q * m, r) / np.maximum(sfuma(m, r), 1e-3)
        largo = dentro(L, 60); nuvole = dentro(L, 3.2) - largo
        riga = np.full((H, 1), .9, np.float32)
        for k in range(int(oy)):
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

FUORI = lambda cielo=0., **k: dict(cielo=cielo, **k)                                  # viste e terrazze
DENTRO = dict(cmax=.120, blu=.098, apri=.03, caldo=.092)                              # interni: rossi e rosa un po' più quieti
FINESTRA = dict(DENTRO, azzurro=True)                                                 # interni di Sky da cui si vede il cielo
SERENE = {('fronte-mare', 'terrazza-mare-1'): dict(oy=531, riva=792, vetri=[(91, 1218), (1353, 1600)]),
          ('fronte-mare', 'terrazza-mare-2'): dict(oy=498, riva=600, vetri=[(0, 1600)], soglia=.68, alto=(.72, .085, 252), davanti=[(-9, 392, 135, 1080)]),
          ('fronte-mare', 'hero-terrazza'): dict(oy=509, riva=572, vetri=[(0, 1600)], cielo=False, forza=.8)}

FOTO = {
    'fronte-mare': {
        'terrazza-mare-1': FUORI(), 'terrazza-mare-2': FUORI(), 'hero-terrazza': FUORI(.35, azzurro=True), 'vista-alghero': FUORI(),
        'soggiorno-vista-mare': DENTRO, 'soggiorno-cucina': DENTRO, 'dettaglio-specchio': DENTRO, 'cucina': DENTRO,
        'camera-matrimoniale-1': DENTRO, 'camera-matrimoniale-2': DENTRO, 'cameretta-1': DENTRO, 'cameretta-2': DENTRO, 'bagno-1': DENTRO, 'bagno-2': DENTRO},
    'loft': {
        'terrazza-vista-mare': FUORI(.25), 'terrazza-tenda': FUORI(.25), 'soggiorno-terrazza': DENTRO, 'tavolo-colazione': DENTRO, 'open-space-soppalco': DENTRO,
        'vista-dal-soppalco': DENTRO, 'cucina': DENTRO, 'camera-matrimoniale': DENTRO, 'camera-matrimoniale-2': DENTRO, 'soppalco-letti': DENTRO, 'soppalco-scala': DENTRO, 'bagno-doccia': DENTRO},
    'sky-suite': {
        'hero-terrazza': FUORI(.35, azzurro=True), 'cucina-vista': FINESTRA, 'tavolo-dettaglio': FINESTRA, 'interno-esterno': FINESTRA, 'cucina-dettaglio': FINESTRA, 'soggiorno': FINESTRA, 'bagno-lavabo': DENTRO, 'bagno-doccia': DENTRO},
    'sea-suite': {
        'terrazza-vista-mare': FUORI(.75), 'terrazza': FUORI(.75), 'soggiorno-cucina': DENTRO, 'cucina-terrazza': DENTRO, 'tavolo-divano': DENTRO, 'letto-a-scomparsa': DENTRO, 'zona-giorno': DENTRO, 'vista-ingresso': DENTRO, 'bagno': DENTRO, 'bagno-doccia': DENTRO},
    'attico': {
        'terrazza-sedie': FUORI(.2, vivo=.28, luce=.045), 'terrazza-lettini': FUORI(.2, vivo=.28, luce=.045), 'hero-terrazza': FUORI(.2, vivo=.28, luce=.045), 'soggiorno-1': DENTRO, 'soggiorno-libreria': DENTRO, 'cucina': DENTRO, 'cucina-terrazza': DENTRO,
        'camera-matrimoniale': DENTRO, 'camera-terrazza': DENTRO, 'cameretta': DENTRO, 'bagno-vasca': DENTRO, 'bagno-doccia': DENTRO},
}

# Cinque terrazze, un orizzonte: (casa, foto, y dell'orizzonte, x del ritaglio). L'orizzonte cade sempre al 46% dell'altezza.
STRISCIA = [('fronte-mare', 'hero-terrazza', 509, 640), ('loft', 'terrazza-vista-mare', 547, 575), ('sky-suite', 'hero-terrazza', 512, 560),
            ('sea-suite', 'terrazza-vista-mare', 533, 862), ('attico', 'terrazza-lettini', 505, 560)]
QUOTA, ALTA, LARGA = .46, 960, 560

def salva(im, nome, q=80):
    f = os.path.join(A, nome + '.webp'); os.makedirs(os.path.dirname(f), exist_ok=True)
    im.save(f, quality=q, method=6)

def apri(casa, nome): return Image.open(os.path.join(DA, casa, nome + '.webp') if casa else os.path.join(DA, nome + '.webp')).convert('RGB')

def pronta(casa, nome):
    im = apri(casa, nome)
    if (casa, nome) in SERENE: im = ombra(sereno(im, **SERENE[casa, nome]))
    return viva(im, **FOTO[casa][nome])

def fai(cn):
    casa, nome = cn; g = pronta(casa, nome)
    salva(g, f'{casa}/{nome}-1600', 78); salva(g.resize((800, 534), Image.LANCZOS), f'{casa}/{nome}-800', 78)

# Cinque foto grandi in prima pagina: al telefono sono in piedi, 4 a 5, alte quanto l'originale. (casa, foto, x del ritaglio)
GRANDI = [('fronte-mare', 'hero-terrazza', 490), ('loft', 'terrazza-vista-mare', 410), ('sky-suite', 'hero-terrazza', 372),
          ('sea-suite', 'terrazza-vista-mare', 430), ('attico', 'terrazza-lettini', 400)]

# Le foto con cui si aprono le altre pagine, in piedi per il telefono: (pagina, casa, foto, x, y, larghezza del ritaglio 4 a 5).
# Senza casa è la foto aerea, larga 1920. Da distese si usano le foto intere, o i tre ritagli qui sotto
APERTURE = [('prenota', 'fronte-mare', 'terrazza-mare-2', 430, 0, 854), ('info', 'fronte-mare', 'soggiorno-vista-mare', 130, 0, 854), ('chi', 'loft', 'terrazza-tenda', 420, 0, 854),
            ('guida', 'fronte-mare', 'vista-alghero', 713, 0, 854), ('mangiare', 'sky-suite', 'tavolo-dettaglio', 240, 167, 720), ('bere', 'sea-suite', 'terrazza', 230, 0, 854),
            ('gelato', 'fronte-mare', 'vista-alghero', 0, 0, 854), ('esperienze', 'fronte-mare', 'vista-alghero', 900, 120, 700), ('nascosti', None, 'hero-alghero', 330, 400, 700),
            ('gite', 'attico', 'terrazza-sedie', 160, 0, 854), ('famiglie', 'fronte-mare', 'cameretta-2', 430, 0, 854)]
DISTESE = [('palme', 'fronte-mare', 'vista-alghero', 0, 133, 960), ('citta-vecchia', 'fronte-mare', 'vista-alghero', 640, 133, 960), ('acqua', None, 'hero-alghero', 0, 440, 1200)]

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

def ritagli():
    # l'apertura a tutto schermo: cielo, mare e tavola, senza i bordi scuri della porta finestra
    g = pronta('fronte-mare', 'terrazza-mare-1')
    pc = g.crop((92, 190, 1218, 830)); tel = g.crop((476, 0, 1036, 1067))
    salva(pc, 'eroe-pc-1126', 80); salva(ingrandisci(pc, 1.8), 'eroe-pc-2026', 70)
    salva(tel, 'eroe-tel-560', 80); salva(ingrandisci(tel, 1.5), 'eroe-tel-840', 70); salva(ingrandisci(tel, 2), 'eroe-tel-1120', 64)
    for casa, nome, x in GRANDI:
        r = pronta(casa, nome).crop((x, 0, x + 854, 1067))
        salva(r, f'grandi/{casa}-854', 74); salva(r.resize((560, 700), Image.LANCZOS), f'grandi/{casa}-560', 76)
    lido = viva(apri(None, 'hero-alghero'), cielo=.1); grande = lido.resize((1600, 1066), Image.LANCZOS)
    salva(grande, 'alghero/lido-1600', 78); salva(lido.resize((800, 533), Image.LANCZOS), 'alghero/lido-800', 78)
    r = grande.crop((560, 0, 1414, 1066)); salva(r, 'grandi/lido-854', 74); salva(r.resize((560, 699), Image.LANCZOS), 'grandi/lido-560', 76)
    citta = liscio(pronta('fronte-mare', 'vista-alghero'))
    intera = lambda casa, nome: citta if nome == 'vista-alghero' else pronta(casa, nome) if casa else lido
    for pagina, casa, nome, x, y, w in APERTURE:
        r = intera(casa, nome).crop((x, y, x + w, y + round(w * 1067 / 854)))
        salva(r if w == 854 else ingrandisci(r, 854 / w), f'grandi/{pagina}-854', 74); salva(r.resize((560, 700), Image.LANCZOS), f'grandi/{pagina}-560', 76)
    for nome, casa, da, x, y, w in DISTESE:
        r = intera(casa, da).crop((x, y, x + w, y + round(w * 1067 / 1600)))
        salva(ingrandisci(r, 1600 / w), f'alghero/{nome}-1600', 70); salva(r.resize((800, 534), Image.LANCZOS), f'alghero/{nome}-800', 78)
    for casa, nome, oy, x in STRISCIA:
        alto = round(oy - QUOTA * ALTA); r = pronta(casa, nome).crop((x, alto, x + LARGA, alto + ALTA))
        assert alto >= 0 and alto + ALTA <= 1067, (casa, alto)
        salva(r, f'striscia/{casa}-560', 80)

if __name__ == '__main__':
    if sys.argv[1:] != ['ritagli']:
        with ProcessPoolExecutor() as ex: list(ex.map(fai, [(c, n) for c, v in FOTO.items() for n in v]))
    ritagli()
    tot = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(A) for f in fs)
    print('foto scritte:', sum(len(fs) for _, _, fs in os.walk(A)), 'peso totale MB', round(tot / 1e6, 1))
