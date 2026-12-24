"""
Le foto del sito, portate tutte alla stessa luce.

Le case sono state fotografate da persone diverse, con cieli e contrasti diversi. Qui si riducono
i colori troppo accesi, si avvicinano i blu e si aprono appena le ombre: cambia il tono, non il contenuto.

Uso:  python3 foto.py        legge ../../images, scrive in ../foto (800 e 1600 px) e i ritagli speciali
Serve solo per rifare le foto: pip install pillow numpy
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

QUI = os.path.dirname(os.path.abspath(__file__))
DA = os.path.join(QUI, '..', '..', 'images')
A = os.path.join(QUI, '..', 'foto')

M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
I1, I2 = np.linalg.inv(M1), np.linalg.inv(M2)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def gam(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
oklab = lambda a: np.cbrt(np.maximum(lin(a) @ M1.T, 0)) @ M2.T
rgb = lambda L: gam(((L @ I2.T) ** 3) @ I1.T)

def grada(im, cmax=.105, blu=.060, apri=.03, cielo=0., tinta=238., caldo=None):
    o = oklab(np.asarray(im.convert('RGB')).astype(np.float32) / 255.); L, a, b = o[..., 0], o[..., 1], o[..., 2]
    C = np.hypot(a, b); h = np.degrees(np.arctan2(b, a)) % 360
    w = np.exp(-((h - 245) / 42.) ** 2)                       # quanto un colore e' cielo o mare
    r = np.exp(-(((h - 20 + 180) % 360 - 180) / 34.) ** 2)    # quanto e' rosso o rosa
    lim = cmax * (1 - w) + blu * w
    if caldo: lim = lim * (1 - r) + caldo * r
    k = np.where(C > 1e-5, lim * np.tanh(C / lim) / np.maximum(C, 1e-5), 1)
    h2 = np.radians(h + ((tinta - h + 180) % 360 - 180) * w * .55); Cn = C * k
    L2 = L + apri * (1 - L) ** 2
    L2 = L2 + w * np.clip(C / .12, 0, 1) * .15 * (1 - L2) * np.clip((L2 - .35) / .3, 0, 1)
    if cielo: L2 = L2 + w * np.clip((C - .02) / .07, 0, 1) * cielo * np.clip(.86 - L2, 0, 1) * .62   # cieli troppo scuri
    L2 = np.where(L2 > .86, .86 + (L2 - .86) * .93, L2)
    out = rgb(np.stack([L2, Cn * np.cos(h2), Cn * np.sin(h2)], -1))
    return Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8))

FUORI = dict(cmax=.100, blu=.055)          # viste e terrazze
DENTRO = dict(cmax=.090, blu=.058, caldo=.072)   # interni: rossi e rosa un po' piu' quieti
E_ = lambda c, **k: dict(FUORI, cielo=c, **k)

FOTO = {
    'fronte-mare': {
        'terrazza-mare-1': E_(0), 'terrazza-mare-2': E_(0), 'hero-terrazza': E_(.8), 'vista-alghero': E_(0),
        'soggiorno-vista-mare': DENTRO, 'soggiorno-cucina': DENTRO, 'dettaglio-specchio': DENTRO, 'cucina': DENTRO,
        'camera-matrimoniale-1': DENTRO, 'camera-matrimoniale-2': DENTRO, 'cameretta-1': DENTRO, 'cameretta-2': DENTRO, 'bagno-1': DENTRO, 'bagno-2': DENTRO},
    'loft': {
        'terrazza-vista-mare': E_(.8), 'terrazza-tenda': E_(.8), 'soggiorno-terrazza': DENTRO, 'tavolo-colazione': DENTRO, 'open-space-soppalco': DENTRO,
        'vista-dal-soppalco': DENTRO, 'cucina': DENTRO, 'camera-matrimoniale': DENTRO, 'camera-matrimoniale-2': DENTRO, 'soppalco-letti': DENTRO, 'soppalco-scala': DENTRO, 'bagno-doccia': DENTRO},
    'sky-suite': {
        'hero-terrazza': E_(.8), 'cucina-vista': DENTRO, 'tavolo-dettaglio': DENTRO, 'interno-esterno': DENTRO, 'cucina-dettaglio': DENTRO, 'soggiorno': DENTRO, 'bagno-lavabo': DENTRO, 'bagno-doccia': DENTRO},
    'sea-suite': {
        'terrazza-vista-mare': E_(1), 'terrazza': E_(1), 'soggiorno-cucina': DENTRO, 'cucina-terrazza': DENTRO, 'tavolo-divano': DENTRO, 'letto-a-scomparsa': DENTRO, 'zona-giorno': DENTRO, 'vista-ingresso': DENTRO, 'bagno': DENTRO, 'bagno-doccia': DENTRO},
    'attico': {
        'terrazza-sedie': E_(.5), 'terrazza-lettini': E_(.7), 'hero-terrazza': E_(.7), 'soggiorno-1': DENTRO, 'soggiorno-libreria': DENTRO, 'cucina': DENTRO, 'cucina-terrazza': DENTRO,
        'camera-matrimoniale': DENTRO, 'camera-terrazza': DENTRO, 'cameretta': DENTRO, 'bagno-vasca': DENTRO, 'bagno-doccia': DENTRO},
}

# Cinque terrazze, un orizzonte: (casa, foto, y dell'orizzonte, x del ritaglio). L'orizzonte cade sempre al 46% dell'altezza.
STRISCIA = [('fronte-mare', 'terrazza-mare-2', 498, 560), ('loft', 'terrazza-vista-mare', 547, 575), ('sky-suite', 'hero-terrazza', 512, 560),
            ('sea-suite', 'terrazza-vista-mare', 533, 862), ('attico', 'terrazza-lettini', 505, 560)]
QUOTA, ALTA, LARGA = .46, 960, 560

def salva(im, nome, q=80):
    f = os.path.join(A, nome + '.webp'); os.makedirs(os.path.dirname(f), exist_ok=True)
    im.save(f, quality=q, method=6)

def apri(casa, nome): return Image.open(os.path.join(DA, casa, nome + '.webp') if casa else os.path.join(DA, nome + '.webp')).convert('RGB')

if __name__ == '__main__':
    pronte = {}
    for casa, foto in FOTO.items():
        for nome, p in foto.items():
            g = grada(apri(casa, nome), **p); pronte[casa, nome] = g
            salva(g, f'{casa}/{nome}-1600', 78)
            salva(g.resize((800, 534), Image.LANCZOS), f'{casa}/{nome}-800', 78)
    # l'apertura: il nome del sito sta in piedi su questo orizzonte (y 531)
    g = pronte['fronte-mare', 'terrazza-mare-1']
    pc = g.crop((0, 197, 1352, 840)); tel = g.crop((112, 0, 1132, 1067))
    grande = pc.resize((2028, round(643 * 1.5)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 55, 2))
    salva(grande, 'eroe-pc-2000', 76); salva(pc, 'eroe-pc-1352', 80); salva(tel, 'eroe-tel-1020', 74); salva(tel.resize((820, 858), Image.LANCZOS), 'eroe-tel-820', 74); salva(tel.resize((680, 711), Image.LANCZOS), 'eroe-tel-680', 76)
    for casa, nome, oy, x in STRISCIA:
        alto = round(oy - QUOTA * ALTA); r = pronte[casa, nome].crop((x, alto, x + LARGA, alto + ALTA))
        assert alto >= 0 and alto + ALTA <= 1067, (casa, alto)
        salva(r, f'striscia/{casa}-560', 80)
    lido = grada(apri(None, 'hero-alghero'), cmax=.085, blu=.062, cielo=.35)
    salva(lido.resize((1600, 1066), Image.LANCZOS), 'alghero/lido-1600', 78); salva(lido.resize((800, 533), Image.LANCZOS), 'alghero/lido-800', 78)
    tot = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(A) for f in fs)
    print('foto scritte:', sum(len(fs) for _, _, fs in os.walk(A)), 'peso totale MB', round(tot / 1e6, 1))
