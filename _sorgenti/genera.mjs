/**
 * Genera il sito in sei lingue: italiano (/), inglese (/en/), tedesco (/de/), francese (/fr/), spagnolo (/es/), polacco (/pl/).
 *
 *   node _sorgenti/genera.mjs                            scrive le pagine nella cartella principale
 *   node _sorgenti/genera.mjs --fuori <cartella>         una copia di prova completa, da un'altra parte
 *   node _sorgenti/genera.mjs --artefatto <cartella>     tutto in un file solo, con le foto accanto, da guardare con un link
 *        [--lettura <file.json>]                         prezzi e notti veri di un certo momento (se manca: esempi inventati)
 *   node _sorgenti/genera.mjs --elenco <file.json>       l'elenco dei testi da tradurre
 *        [--bozza]                                       va avanti anche se manca qualche traduzione (resta in inglese)
 *
 * Nessuna dipendenza: basta Node 18 o più recente.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sito, case_, casa, mesi, consigliMese, regolePrezzo, guida, aperture } from './dati.mjs';
import { icone } from './disegni.mjs';
import { misure, serie } from './misure.mjs';
import { LINGUE, LOCALE, MESI, MESI_DA_SOLI, NOMI, PAGINE, doppi, fileDi, inPiu, incontrati, mancano, percorso, voce } from './lingue.mjs';
import { crea } from './pagine.mjs';
import { datiStrutturati } from './schema.mjs';
import { testiAi } from './testi-ai.mjs';
import { esempio } from './esempio.mjs';
import { aIso, giorno, oggiAdAlghero, parti } from './calcoli.mjs';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const RADICE = path.resolve(QUI, '..');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const art = Boolean(arg('--artefatto'));
const modo = art ? 'artefatto' : 'sito';
const FUORI = path.resolve(arg('--artefatto') || arg('--fuori') || RADICE);
const leggi = (f) => fs.readFileSync(path.join(QUI, f), 'utf8');
const scrivi = (f, testo) => { const a = path.join(FUORI, f); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, testo); };
const base = JSON.parse(leggi('prezzi-base.json'));

/** L'impronta di un file sta nel suo indirizzo: se cambia il file cambia l'indirizzo, e nessun browser resta con quello di prima */
const impronta = (x, n) => crypto.createHash('sha256').update(x).digest('hex').slice(0, n);
const impronte = new Map();
const diFoto = (f) => { if (!impronte.has(f)) impronte.set(f, impronta(fs.readFileSync(path.join(RADICE, 'foto', `${f}.webp`)), 6)); return impronte.get(f); };
const FOTO_SCRITTA = /(\/?foto\/)([\w-]+(?:\/[\w-]+)?)\.webp/g;
const conImpronta = (s) => s.replace(FOTO_SCRITTA, (_, dove, f) => (art ? `${dove}${f}.${diFoto(f)}.webp` : `${dove}${f}.webp?v=${diFoto(f)}`));

const S = Object.fromEntries(LINGUE.map((l) => [l, crea(modo, l, base)]));
const V = Object.fromEntries(LINGUE.map((l) => [l, voce(l)]));
const consigli = Object.fromEntries(LINGUE.map((l) => [l, consigliMese.map((x) => V[l].t(x))]));
const piani = Object.fromEntries(case_.map((c) => [c.id, Object.fromEntries(LINGUE.map((l) => [l, V[l].t(c.piani)]))]));

/* ------------------------------------------------------------- pagina non trovata */

const nonTrovata = (l) => {
  const { _ } = V[l];
  const { vai, wa } = S[l];
  return {
    titolo: _('This page isn’t here', 'Questa pagina non c’è'),
    corpo: `<h1>${_('This page isn’t here', 'Questa pagina non c’è')}</h1><p class="guida">${_('It may have a new address, or the link has a typo. These work:', 'Forse ha cambiato indirizzo, o nel link c’è un errore. Questi funzionano:')}</p><ul class="temi-riga">${[
      ['home', _('Home page', 'Pagina iniziale')], ['case', _('The homes', 'Le case')], ['prenota', _('Dates and prices', 'Date e prezzi')], ['guida', _('Alghero guide', 'Guida di Alghero')], ['info', _('Questions', 'Domande')],
    ].map(([k, n]) => `<li><a href="${vai(k)}">${n}</a></li>`).join('')}<li>${wa('WhatsApp')}</li></ul>`,
  };
};
const perse = art ? null : Object.fromEntries(LINGUE.map((l) => [l, nonTrovata(l)]));

// testate e dati per Google si scrivono più avanti, insieme alle pagine: si chiamano già qui, così i loro testi entrano nel conto
for (const l of LINGUE) {
  for (const [k, p] of Object.entries(S[l].pagine)) { S[l].testata(k); S[l].barra(k); S[l].piedePagina(); datiStrutturati(k, p, l, base); }
  for (const k of Object.keys(S[l].nascoste)) S[l].testata(k);
}

/* -------------------------------------------------------------- le traduzioni ci sono? */

if (arg('--elenco')) {
  // i testi senza italiano sono solo per le pagine inglesi: non si traducono
  const voci = [...incontrati].filter(([, x]) => x.it).map(([en, x]) => ({ en, it: x.it, ...(x.nota ? { nota: x.nota } : {}) }));
  fs.writeFileSync(arg('--elenco'), `${JSON.stringify(voci, null, 1)}\n`);
  console.log(`${voci.length} testi in ${arg('--elenco')}`);
  process.exit(0);
}
for (const [en, v] of doppi) console.warn(`Attenzione, una frase inglese con due versioni italiane: «${en}» -> ${v.map((x) => `«${x}»`).join(' e ')}`);
for (const [l, v] of Object.entries(inPiu())) if (v.length) console.warn(`${NOMI[l]}: ${v.length} traduzioni che non servono più, per esempio «${v[0].slice(0, 70)}»`);
const buchi = Object.entries(mancano).filter(([, v]) => v.size);
for (const [l, v] of buchi) console.warn(`${NOMI[l]}: mancano ${v.size} traduzioni, per esempio «${[...v][0].slice(0, 70)}»`);
if (buchi.length && !process.argv.includes('--bozza')) {
  console.error('Mi fermo: aggiungi le traduzioni in _sorgenti/lingue/<lingua>.json, oppure usa --bozza.');
  process.exit(1);
}

/* ------------------------------------------------------------ quando è cambiata ogni pagina */

/**
 * I motori di ricerca si fidano della data di una pagina solo se è vera. Qui si confronta quello che una pagina dice (titolo, descrizione,
 * testi, foto, dati) con l'ultima volta: se è cambiato, la sua data diventa oggi. I prezzi «da», che si muovono ogni giorno, non contano:
 * per il confronto la pagina si scrive con un prezzo finto, uguale dappertutto. Le date stanno in date-pagine.json, che si salva con il sito.
 */
const DATE = 'date-pagine.json';
const dateSalvate = JSON.parse(leggi(DATE));
const datePagine = art ? {} : Object.fromEntries(LINGUE.map((l) => {
  const finto = { ...base, massimo: {}, casa: Object.fromEntries(case_.map((c) => [c.id, Object.fromEntries(mesi.map((m) => [m.n, 100]))])) };
  return [l, Object.fromEntries(Object.entries(crea(modo, l, finto).pagine).map(([k, p]) => {
    const segno = impronta(conImpronta(JSON.stringify([p.titolo, p.descrizione, p.corpo, datiStrutturati(k, p, l, finto)])), 12);
    const [data, prima] = dateSalvate[k]?.[l] || [];
    return [k, [segno === prima ? data : aIso(oggiAdAlghero()), segno]];
  }))];
}));
const cambiata = (k, l) => datePagine[l][k][0];

/* ------------------------------------------------------------------ script */

/** Per il file unico: prezzi e notti veri di un certo momento, oppure inventati */
function lettura() {
  const f = arg('--lettura');
  if (!f) {
    const e = esempio(oggiAdAlghero());
    return { vero: false, case: Object.fromEntries(Object.entries(e).map(([c, k]) => [c, { primo: aIso(k.primo), notti: k.notti }])) };
  }
  const v = JSON.parse(fs.readFileSync(f, 'utf8'));
  const n = oggiAdAlghero(new Date(v.letta_il));
  const a = parti(n).a;
  return { vero: true, letti: Object.fromEntries(LINGUE.map((l) => [l, `${giorno(n, l, MESI[l])}${l === 'en' ? ', ' : l === 'es' ? ' de ' : ' '}${a}`])), case: v.case };
}

const solo = (ls, f) => Object.fromEntries(ls.map((l) => [l, f(l)]));
/** I dati per lo script: nel sito ogni lingua ha il suo file, nel file unico ci sono tutte */
const datiPer = (ls) => ({
  modo,
  wa: sito.wa, tel: sito.tel, telScritto: sito.telScritto, email: sito.email,
  regole: regolePrezzo,
  case: case_.map((c) => ({ id: c.id, nome: c.nome, posti: c.posti, piano: solo(ls, (l) => piani[c.id][l]), foto: `${S.en.FOTO}/${c.cartella}/${c.apertura}-800.webp` })),
  mesi: solo(ls, (l) => MESI[l]),
  mesiDaSoli: solo(ls, (l) => MESI_DA_SOLI[l]),
  stagione: mesi.map((m) => [m.mare, m.aria]),
  consigli: solo(ls, (l) => consigli[l]),
  link: solo(ls, (l) => ({ prenota: S[l].vai('prenota'), privacy: S[l].vai('privacy'), ...Object.fromEntries(case_.map((c) => [c.id, S[l].vai(c.id)])) })),
  icone: { prec: icone.prec, succ: icone.succ, whatsapp: icone.whatsapp },
  ...(art
    // cambi BCE: USD, GBP, CHF, DKK del 23 dicembre 2026; SEK e NOK del 16 dicembre 2026; PLN del 4 dicembre 2026, da un sito che la riporta
    ? { guida: guida.map((x) => x.id), dati: lettura(), cambi: { tassi: { USD: 1.0678, GBP: 0.8367, CHF: 0.9249, DKK: 7.4756, SEK: 11.3685, NOK: 10.8365, PLN: 4.449 } } }
    : { api: '/api/prezzi', apiCambio: '/api/cambio', apiRichiesta: '/api/richiesta', apiCaparra: '/api/caparra', ga: sito.ga }),
});

/** Via i commenti e i rientri: nel sorgente servono, a chi visita il sito no */
const asciutto = (s) => s.replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, '').replace(/^\s*\/\/.*$/gm, '').replace(/^\s+/gm, '');
const scriptPer = (ls) => `(() => {
'use strict';
const D = ${JSON.stringify(datiPer(ls)).replace(/<\//g, '<\\/')};
${asciutto(leggi('calcoli.mjs').replace(/^export /gm, ''))}
const T = {};
${ls.map((l) => asciutto(leggi(`parole/${l}.js`))).join('\n')}
${asciutto(leggi('sito.js'))}
})();
`;

/* ------------------------------------------------------------------- stile */

const stretto = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/ ?([{;,]) /g, '$1').replace(/;}/g, '}').trim();
// I caratteri di riserva hanno le stesse misure di quelli veri: quando arrivano, il testo non si sposta.
const faccia = (nome, peso, src) => `@font-face{font-family:${nome};font-style:normal;font-weight:${peso};font-display:swap;src:url(${src}) format('woff2')}`;
const riserva = (nome, peso, locali, larghezza, su, giu) => `@font-face{font-family:'${nome}';font-weight:${peso};src:${locali.map((x) => `local('${x}')`).join()};size-adjust:${larghezza}%;ascent-override:${su}%;descent-override:${giu}%;line-gap-override:0%}`;

const ASPETTO = {
  tinta: '#f7f3ec',
  file: ['fraunces-700', 'figtree-500', 'figtree-700'],
  css: stretto(leggi('stile.css')),
  caratteri: (src) => [
    faccia('Fraunces', 700, src('fraunces-700')), faccia('Figtree', 500, src('figtree-500')), faccia('Figtree', 700, src('figtree-700')),
    riserva('Fraunces ripiego', 700, ['Times New Roman Bold', 'TimesNewRomanPS-BoldMT', 'Liberation Serif Bold'], 107, 91.4, 23.8),
    riserva('Fraunces ripiego Android', 700, ['Noto Serif Bold', 'NotoSerif-Bold'], 90.7, 107.8, 28.1),
    riserva('Figtree ripiego', 500, ['Arial', 'ArialMT', 'Liberation Sans'], 100.3, 94.7, 24.9),
    riserva('Figtree ripiego', 700, ['Arial Bold', 'Arial-BoldMT', 'Liberation Sans Bold'], 95.7, 99.3, 26.1),
    riserva('Figtree ripiego Android', 500, ['Roboto', 'Roboto Regular', 'Roboto-Regular'], 101.3, 93.8, 24.7),
    riserva('Figtree ripiego Android', 700, ['Roboto Bold', 'Roboto-Bold'], 101.7, 93.4, 24.6),
  ].join('\n') + '\n',
};

/* ------------------------------------------------------------------ pagine */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** Nei testi che si leggono: «8 km», «Wi-Fi», «E-Mail» e i francesi «aimeriez-vous» e «mi-août» non si spezzano a fine riga */
const COL_TRATTINO = /(?<![\p{L}-])(?:Wi-Fi|e-mail(?:-adresse)?|mi-\p{L}+|\p{L}+-(?:t-)?(?:vous|nous|moi|ils?|elles?|on|y|en|ce|ci|là|le|la|les|le-moi))(?![\p{L}-])/giu;
const unito = (s) => s.replace(/(\d) (?=(?:km|m²|m|cm|mi|ft|sq ft|AM|PM)(?![\p{L}\d]))/gu, '$1\u00a0').replace(/Via Lido 113/g, 'Via\u00a0Lido\u00a0113').replace(COL_TRATTINO, '<span class="unito">$&</span>');
/** Via le righe vuote, e le «&» dei testi scritte come vuole l'HTML; script, stile e disegni restano come sono */
const pulisci = (h) => h.replace(/\n\s*\n/g, '\n').split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<title>[^<]*<\/title>|<svg[\s\S]*?<\/svg>)/)
  .map((x, n) => (n % 2 ? x : x.replace(/&(?!(?:[a-z][a-z0-9]*|#\d+|#x[\da-f]+);)/gi, '&amp;').replace(/>[^<]+</g, unito)
    // un pulsante allinea i suoi pezzi: con una parola «unita» il testo va tenuto insieme, o gli spazi si allargano
    .replace(/(<(a|button)\b[^>]*class="btn[^>]*>)([^<]*(?:<span class="unito">[^<]*<\/span>[^<]*)+)(?=<\/\2>)/g, '$1<span>$3</span>'))).join('');

if (art) fileUnico();
else sitoIntero();

function fileUnico() {
  const js = scriptPer(LINGUE);
  const b64 = (f) => `data:font/woff2;base64,${fs.readFileSync(path.join(QUI, `caratteri/${f}.woff2`)).toString('base64')}`;
  // l'italiano per primo: è la pagina che si apre
  const corpo = ['it', ...LINGUE.filter((l) => l !== 'it')].map((l) => `<div data-l="${l}" lang="${l}"${l === 'it' ? '' : ' hidden'}>
${S[l].testata('home')}
<main id="${l}-contenuto" tabindex="-1">${Object.entries(S[l].pagine).map(([k, p]) => `<div id="${l}-${k}" data-pagina="${k}" data-titolo="${esc(p.titolo)}"${k === 'home' ? '' : ' hidden'}>${p.corpo}</div>`).join('\n')}</main>
${S[l].piedePagina()}
${S[l].barra('home')}
${S[l].foglio}
</div>`).join('\n');
  const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>Alghero Fronte Mare, il sito prima di andare in linea</title><meta name="claude:search" content="The whole algherofrontemare.it website with its latest changes, before they go live: five sea-view homes in Alghero, Sardinia, with large photos, comparison, booking calendar and prices, questions, the host, and a local guide to beaches, restaurants, aperitivo, gelato and day trips. English, Italian, German, French, Spanish and Polish.">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="${ASPETTO.tinta}"><meta name="color-scheme" content="light">
<style>${ASPETTO.caratteri(b64)}${ASPETTO.css}</style></head>
<body>${corpo}<script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
  scrivi('index.html', conImpronta(pulisci(html)));
  // solo le foto usate
  fs.rmSync(path.join(FUORI, 'foto'), { recursive: true, force: true });
  const usate = new Set([...html.matchAll(FOTO_SCRITTA)].map((m) => m[2]));
  let peso = 0;
  for (const f of usate) {
    const a = path.join(FUORI, conImpronta(`foto/${f}.webp`));
    fs.mkdirSync(path.dirname(a), { recursive: true });
    fs.copyFileSync(path.join(RADICE, 'foto', `${f}.webp`), a);
    peso += fs.statSync(a).size;
  }
  console.log(`file unico: ${(html.length / 1024).toFixed(0)} KB, ${usate.size} foto (${(peso / 1048576).toFixed(1)} MB), prezzi ${arg('--lettura') ? 'veri' : 'di esempio'}`);
}

function sitoIntero() {
  if (FUORI !== RADICE) for (const d of ['foto', 'logo', 'icone', 'api', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'robots.txt', 'vercel.json', 'package.json']) fs.cpSync(path.join(RADICE, d), path.join(FUORI, d), { recursive: true });
  fs.mkdirSync(path.join(FUORI, 'caratteri'), { recursive: true });
  for (const f of ASPETTO.file) fs.copyFileSync(path.join(QUI, `caratteri/${f}.woff2`), path.join(FUORI, `caratteri/${f}.woff2`));

  const script = {};
  let pesoScript = 0;
  for (const l of LINGUE) {
    const js = conImpronta(scriptPer([l]));
    scrivi(`script/sito-${l}.js`, js);
    script[l] = `/script/sito-${l}.js?v=${impronta(js, 10)}`;
    pesoScript = Math.max(pesoScript, js.length);
  }

  const U = (k, l) => sito.url + percorso(k, l);
  const dove = (f) => `/caratteri/${f}.woff2`;
  const stilePagina = ASPETTO.caratteri(dove) + ASPETTO.css;
  const testaComune = `<meta name="theme-color" content="${ASPETTO.tinta}"><meta name="color-scheme" content="light">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${ASPETTO.file.map((f) => `<link rel="preload" as="font" type="font/woff2" href="${dove(f)}" crossorigin>`).join('')}`;
  /** La foto d'apertura si comincia a scaricare subito: in piedi sugli schermi alti, distesa sugli altri */
  const primaFoto = (k) => {
    if (k !== 'home' && !casa[k] && !aperture[k]) return '';
    const [cartella, nome] = casa[k] ? [casa[k].cartella, casa[k].apertura] : k === 'home' ? [] : aperture[k].foto;
    const alta = casa[k] ? cartella : k === 'home' ? '' : aperture[k].alta || k;
    const [inPiedi, distesa] = k === 'home' ? ['eroe-tel', 'eroe-pc'] : [`grandi/${alta}`, `${cartella}/${nome}`];
    return [['portrait', inPiedi], ['landscape', distesa]].map(([verso, f]) => `<link rel="preload" as="image" media="(orientation:${verso})" href="/foto/${f}-${misure(f)[0]}.webp" imagesrcset="${serie('/foto', f)}" imagesizes="100vw" fetchpriority="high">`).join('\n');
  };
  const scritte = new Set();
  for (const l of LINGUE) {
    for (const [k, p] of [...Object.entries(S[l].pagine), ...Object.entries(S[l].nascoste)]) {
      // una pagina nascosta non si fa trovare e non si fa contare, ma il link mandato su WhatsApp mostra lo stesso titolo e foto
      const nascosta = k in S[l].nascoste;
      const og = `${sito.url}/icone/og-${p.og}.jpg`;
      const html = `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.titolo)}</title>
<meta name="description" content="${esc(p.descrizione)}">
${nascosta ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${U(k, l)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
${LINGUE.map((x) => `<link rel="alternate" hreflang="${x}" href="${U(k, x)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${U(k, 'en')}">`}
<meta property="og:type" content="website"><meta property="og:locale" content="${LOCALE[l]}">${LINGUE.filter((x) => x !== l).map((x) => `<meta property="og:locale:alternate" content="${LOCALE[x]}">`).join('')}<meta property="og:site_name" content="${sito.nome}">
<meta property="og:title" content="${esc(p.titolo)}"><meta property="og:description" content="${esc(p.descrizione)}"><meta property="og:url" content="${U(k, l)}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${testaComune}
${primaFoto(k)}
<style>${stilePagina}</style>
${nascosta ? '' : `<script type="application/ld+json">${JSON.stringify(datiStrutturati(k, p, l, base, cambiata(k, l))).replace(/</g, '\\u003c')}</script>
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/api/*"}}]},"eagerness":"moderate"}]}</script>
<script defer src="/_vercel/insights/script.js"></script>
`}</head>
<body data-l="${l}">
${S[l].testata(k)}
<main id="contenuto" tabindex="-1">${p.corpo}</main>
${S[l].piedePagina()}
${nascosta ? '' : S[l].barra(k)}
${S[l].consenso}
${nascosta ? '' : S[l].foglio}
<script src="${script[l]}" defer></script>
</body>
</html>
`;
      scrivi(fileDi(k, l), conImpronta(pulisci(html)));
      scritte.add(fileDi(k, l));
    }
  }

  // la pagina «non trovata»: è una sola per tutto il sito, e mostra la lingua dell'indirizzo sbagliato (o del browser)
  scrivi('404.html', conImpronta(pulisci(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(perse.en.titolo)} | ${sito.nome}</title>
<meta name="robots" content="noindex">
${testaComune}
<style>${stilePagina}</style>
</head>
<body class="persa">
<header class="testa"><a class="firma" href="/">${sito.nome}</a></header>
<main>${LINGUE.map((l) => `<section class="testo apertura" lang="${l}" data-titolo="${esc(perse[l].titolo)}"${l === 'en' ? '' : ' hidden'}>${perse[l].corpo}</section>`).join('\n')}
<figure><img src="/foto/alghero/lido-800.webp" srcset="${serie('/foto', 'alghero/lido')}" sizes="100vw" width="1600" height="1066" alt=""></figure></main>
<script>(() => {
const L = ${JSON.stringify(LINGUE)};
const strada = (location.pathname.match(/^\\/(${LINGUE.filter((l) => l !== 'it').join('|')})(\\/|$)/) || [])[1];
const l = strada || (navigator.languages || [navigator.language || 'en']).map((x) => x.slice(0, 2)).find((x) => L.includes(x)) || 'en';
document.querySelectorAll('main > section').forEach((s) => { s.hidden = s.lang !== l; if (!s.hidden) document.title = s.dataset.titolo + ' | ${sito.nome}'; });
document.documentElement.lang = l;
document.querySelector('header a').href = l === 'it' ? '/' : '/' + l + '/';
})();</script>
</body>
</html>
`)));
  scritte.add('404.html');

  // mappa del sito, con tutte le lingue di ogni pagina e le foto delle case
  const fotoDi = (k) => (casa[k] ? [[casa[k].cartella, casa[k].apertura], ...casa[k].spazi.flatMap((s) => s.foto).map(([n]) => [casa[k].cartella, n])] : []);
  const voci = Object.keys(PAGINE).flatMap((k) => LINGUE.map((l) => `<url><loc>${U(k, l)}</loc><lastmod>${cambiata(k, l)}</lastmod>${LINGUE.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${U(k, x)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${U(k, 'en')}"/>${fotoDi(k).map(([c, n]) => `<image:image><image:loc>${sito.url}/foto/${c}/${n}-1600.webp</image:loc></image:image>`).join('')}</url>`));
  scrivi('sitemap.xml', conImpronta(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${voci.join('\n')}\n</urlset>\n`));

  // una copia di prova legge le date e non le cambia
  if (FUORI === RADICE) fs.writeFileSync(path.join(QUI, DATE), `{\n${Object.keys(PAGINE).map((k) => ` "${k}": ${JSON.stringify(Object.fromEntries(LINGUE.map((l) => [l, datePagine[l][k]])))}`).join(',\n')}\n}\n`);

  const ai = testiAi(base);
  scrivi('llms.txt', ai.breve);
  scrivi('llms-full.txt', ai.completo);

  // pagine rimaste da prima, che nessuno aggiorna più
  const vecchie = ['', ...LINGUE.filter((l) => l !== 'it').flatMap((l) => [l, `${l}/${PAGINE.guida[l]}`])]
    .flatMap((d) => (fs.existsSync(path.join(FUORI, d)) ? fs.readdirSync(path.join(FUORI, d)).filter((f) => f.endsWith('.html')).map((f) => (d ? `${d}/${f}` : f)) : []))
    .filter((f) => !scritte.has(f));
  if (vecchie.length) console.warn(`Attenzione, ${vecchie.length} pagine non vengono da qui: ${vecchie.join(', ')}`);
  console.log(`${scritte.size} pagine in ${path.relative(process.cwd(), FUORI) || '.'}, script ${(pesoScript / 1024).toFixed(0)} KB, stile ${(ASPETTO.css.length / 1024).toFixed(0)} KB`);
}
