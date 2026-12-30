/**
 * Le sei lingue del sito: indirizzi delle pagine, nomi dei mesi, traduzioni.
 *
 * I testi nascono in coppia [inglese, italiano] dentro dati.mjs, pagine.mjs e privacy.mjs.
 * Tedesco, francese, spagnolo e polacco stanno in lingue/<lingua>.json: { "testo inglese": "traduzione" }.
 * Se cambi una frase inglese, cambia anche la chiave: il generatore si ferma e dice quali traduzioni mancano.
 * Le parole fra graffe, come {sconto}, le riempie il generatore: vanno lasciate così anche nelle traduzioni.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LINGUE = ['en', 'it', 'de', 'fr', 'es', 'pl'];
export const NOMI = { en: 'English', it: 'Italiano', de: 'Deutsch', fr: 'Français', es: 'Español', pl: 'Polski' };
export const LOCALE = { en: 'en_US', it: 'it_IT', de: 'de_DE', fr: 'fr_FR', es: 'es_ES', pl: 'pl_PL' };

/** Come si aprono e si chiudono le virgolette */
export const VIRGOLETTE = { en: ['“', '”'], it: ['«', '»'], de: ['„', '“'], fr: ['«\u00a0', '\u00a0»'], es: ['«', '»'], pl: ['„', '”'] };

/** Come si scrivono nelle date: in polacco cambiano, «12 czerwca» ma «czerwiec» */
export const MESI = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  pl: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'],
};
/** Il nome del mese da solo: nei titoli, nelle tabelle, sopra il calendario */
export const MESI_DA_SOLI = { ...MESI, pl: ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'] };

/* ---------------------------------------------------------------- indirizzi */

const uguale = (x) => Object.fromEntries(LINGUE.map((l) => [l, x]));

/** Gli indirizzi sono quelli che il sito ha sempre avuto, dove la pagina esisteva già: così Google non ricomincia da capo. */
export const PAGINE = {
  home: uguale('index'),
  case: { en: 'holiday-apartment-alghero-beachfront', it: 'case-vacanze-alghero', de: 'ferienwohnung-alghero-am-meer', fr: 'appartement-vacances-alghero-mer', es: 'apartamento-vacaciones-alghero-mar', pl: 'apartamenty-alghero-nad-morzem' },
  fronte: uguale('lido-113-fronte-mare'),
  sopra: uguale('lido-113-loft'),
  sky: uguale('orti-36-sky-suite'),
  sea: uguale('orti-36-sea-suite'),
  attico: uguale('attico-vista-mare'),
  prenota: { en: 'book', it: 'prenota', de: 'buchen', fr: 'reserver', es: 'reservar', pl: 'rezerwacja' },
  guida: { en: 'guide', it: 'guida-alghero', de: 'guide', fr: 'guide', es: 'guia', pl: 'przewodnik' },
  spiagge: { en: 'guide/beaches', it: 'spiagge', de: 'guide/straende', fr: 'guide/plages', es: 'guia/playas', pl: 'przewodnik/plaze' },
  mangiare: { en: 'guide/where-to-eat', it: 'dove-mangiare', de: 'guide/restaurants', fr: 'guide/restaurants', es: 'guia/restaurantes', pl: 'przewodnik/gdzie-zjesc' },
  colazione: { en: 'guide/breakfast', it: 'dove-fare-colazione', de: 'guide/fruehstueck', fr: 'guide/petit-dejeuner', es: 'guia/desayuno', pl: 'przewodnik/sniadanie' },
  bere: { en: 'guide/bars-aperitivo', it: 'bar-e-aperitivi', de: 'guide/bars-aperitivo', fr: 'guide/bars-aperitivo', es: 'guia/bares-aperitivo', pl: 'przewodnik/bary-aperitivo' },
  tramonti: { en: 'guide/sunsets', it: 'tramonti-alghero', de: 'guide/sonnenuntergang', fr: 'guide/couchers-de-soleil', es: 'guia/atardeceres', pl: 'przewodnik/zachody-slonca' },
  gelato: { en: 'guide/gelato', it: 'gelaterie', de: 'guide/eis', fr: 'guide/glaces', es: 'guia/heladerias', pl: 'przewodnik/lody' },
  esperienze: { en: 'guide/experiences', it: 'esperienze', de: 'guide/erlebnisse', fr: 'guide/experiences', es: 'guia/experiencias', pl: 'przewodnik/co-robic' },
  nascosti: { en: 'guide/secret-spots', it: 'luoghi-segreti', de: 'guide/geheimtipps', fr: 'guide/coins-secrets', es: 'guia/rincones-secretos', pl: 'przewodnik/ciche-zakatki' },
  gite: { en: 'guide/day-trips', it: 'gite-da-alghero', de: 'guide/ausfluege', fr: 'guide/excursions', es: 'guia/excursiones', pl: 'przewodnik/wycieczki' },
  famiglie: { en: 'alghero-holiday-with-children', it: 'vacanze-alghero-bambini-famiglia', de: 'alghero-urlaub-mit-kindern', fr: 'vacances-alghero-enfants-famille', es: 'vacaciones-alghero-ninos-familia', pl: 'alghero-z-dziecmi' },
  zone: { en: 'where-to-stay-in-alghero', it: 'dove-dormire-ad-alghero', de: 'alghero-wo-uebernachten', fr: 'ou-dormir-a-alghero', es: 'donde-alojarse-en-alghero', pl: 'gdzie-sie-zatrzymac-alghero' },
  quando: { en: 'best-time-to-visit-alghero', it: 'quando-andare-ad-alghero', de: 'beste-reisezeit-alghero', fr: 'quand-partir-a-alghero', es: 'cuando-ir-a-alghero', pl: 'kiedy-jechac-do-alghero' },
  chi: { en: 'about', it: 'chi-sono', de: 'ueber-mich', fr: 'a-propos', es: 'sobre-mi', pl: 'o-mnie' },
  info: { en: 'info', it: 'info-utili', de: 'info', fr: 'infos', es: 'info', pl: 'informacje' },
  privacy: { en: 'privacy-policy', it: 'privacy-policy', de: 'datenschutz', fr: 'confidentialite', es: 'privacidad', pl: 'polityka-prywatnosci' },
};

/**
 * Le pagine che si aprono solo da un link mandato a una persona: fuori dalla mappa del sito, da Google e dalle statistiche.
 * L'indirizzo della caparra è scritto anche in api/_caparra.mjs: una prova controlla che sia lo stesso.
 */
export const NASCOSTE = {
  caparra: { en: 'deposit', it: 'caparra', de: 'anzahlung', fr: 'arrhes', es: 'senal', pl: 'zadatek' },
};
const dove = (k, l) => (PAGINE[k] ?? NASCOSTE[k])[l];

/** Il percorso di una pagina: /, /en/, /guida-alghero, /en/guide, /de/guide/straende */
export const percorso = (k, l) => {
  const f = dove(k, l);
  const base = l === 'it' ? '/' : `/${l}/`;
  return f === 'index' ? base : base + f;
};
/** L'ancora di un posto nella guida, uguale in tutte le lingue: «Neptune’s Grotto» -> neptunes-grotto */
export const ancora = (nome) => (Array.isArray(nome) ? nome[0] : nome).normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Il file da scrivere per quella pagina */
export const fileDi = (k, l) => `${l === 'it' ? '' : `${l}/`}${dove(k, l)}.html`;

/* -------------------------------------------------------------- traduzioni */

const QUI = path.dirname(fileURLToPath(import.meta.url));
/** In polacco una parola di una lettera non si lascia sola in fondo alla riga */
const senzaOrfane = (s) => s.replace(/(?<![\p{L}\d’])([aiouwz]) /giu, '$1\u00a0');
const DIZIONARI = Object.fromEntries(LINGUE.filter((l) => l !== 'en' && l !== 'it').map((l) => {
  const f = path.join(QUI, 'lingue', `${l}.json`);
  const d = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  return [l, l === 'pl' ? Object.fromEntries(Object.entries(d).map(([k, v]) => [k, senzaOrfane(v)])) : d];
}));

/** Tutti i testi incontrati scrivendo le pagine: inglese -> { it, nota }. Serve per l'elenco da tradurre. */
export const incontrati = new Map();
/** Le traduzioni che mancano, lingua per lingua */
export const mancano = Object.fromEntries(Object.keys(DIZIONARI).map((l) => [l, new Set()]));
/** La stessa frase inglese con due versioni italiane: chi traduce deve saperlo */
export const doppi = new Map();
export const inPiu = () => Object.fromEntries(Object.entries(DIZIONARI).map(([l, d]) => [l, Object.keys(d).filter((k) => !incontrati.has(k))]));

const riempi = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => {
  if (!v || v[k] === undefined) throw new Error(`Manca il valore {${k}} in «${s}»`);
  return v[k];
});

/**
 * La voce di una lingua.
 *   _('inglese', 'italiano', { valori }, 'nota per chi traduce')
 *   t(['inglese', 'italiano', 'nota'], { valori })   e lascia passare com'è quello che non è una coppia
 */
export function voce(l, sempre = {}) {
  const _ = (en, it, v, nota) => {
    const gia = incontrati.get(en);
    if (gia && gia.it !== it) doppi.set(en, [...new Set([...(doppi.get(en) || []), gia.it, it])]);
    if (!gia || (nota && !gia.nota)) incontrati.set(en, { it, ...(nota ? { nota } : {}) });
    let s = l === 'en' ? en : l === 'it' ? it : DIZIONARI[l][en];
    if (s === undefined || s === '') { if (en) mancano[l].add(en); s = en; }
    return s.includes('{') ? riempi(s, { ...sempre, ...v }) : s;
  };
  const t = (x, v) => (Array.isArray(x) ? _(x[0], x[1], v, x[2]) : x);
  return { _, t };
}
