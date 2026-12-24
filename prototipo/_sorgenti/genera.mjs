/**
 * Genera il sito.
 *
 *   node prototipo/_sorgenti/genera.mjs                      anteprima in /prototipo (noindex)
 *   node prototipo/_sorgenti/genera.mjs --pubblica <cartella>  versione definitiva, con gli indirizzi attuali
 *   node prototipo/_sorgenti/genera.mjs --artefatto <cartella> tutto in un file solo, con foto copiate
 *
 * Nessuna dipendenza: basta Node 18 o più recente.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as dati from './dati.mjs';
import { segno, icone } from './disegni.mjs';
import { crea, PAGINE } from './pagine.mjs';
import { testiAi } from './testi-ai.mjs';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const RADICE = path.resolve(QUI, '../..');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const modo = arg('--artefatto') ? 'artefatto' : arg('--pubblica') ? 'pubblica' : 'anteprima';
const FUORI = path.resolve(arg('--artefatto') || arg('--pubblica') || path.join(RADICE, 'prototipo'));
const leggi = (f) => fs.readFileSync(path.join(QUI, f), 'utf8');
const { sito, case_, altre, mesi, consigliMese, domande, luoghi, esempi } = dati;

const S = crea(modo);
const art = modo === 'artefatto';
fs.mkdirSync(FUORI, { recursive: true });

/* ------------------------------------------------------------------ script */

// chiave pubblica e identificativi stanno già nel calendario del sito attuale: si leggono da lì
const vecchio = fs.readFileSync(path.join(RADICE, 'calendario-disponibilita.js'), 'utf8');
const preso = (re) => (vecchio.match(re) || [])[1];
const ids = Object.fromEntries([...vecchio.matchAll(/'([a-z0-9-]+)':\s*'([0-9a-f-]{36})'/g)].map((m) => [m[1], m[2]]));
const pieno = (colore) => `<svg class="segno" viewBox="0 0 24 24" aria-hidden="true"><path d="M.75.75h22.5v22.5H.75Z" fill="${colore}" stroke="#0B4EA2" stroke-width="1.5"/></svg>`;

const D = {
  modo,
  wa: sito.wa, tel: sito.tel, telScritto: sito.telScritto, email: sito.email,
  minNotti: sito.minNotti, acconto: sito.acconto,
  prezzi: { fronte: case_.fronte.prezzi, sopra: case_.sopra.prezzi },
  nomi: { fronte: case_.fronte.nome, sopra: case_.sopra.nome },
  brevi: { fronte: case_.fronte.breve, sopra: case_.sopra.breve },
  slug: { fronte: case_.fronte.calendario, sopra: case_.sopra.calendario },
  mesi: mesi.map(({ nome, mare, aria }) => ({ nome, mare, aria })),
  consigli: consigliMese,
  domande: domande.flatMap((g) => g.voci.map(([d, r]) => ({ d, r }))),
  luoghi: luoghi.map(({ nome, dove, km, testo, q, link, preferito }) => ({ nome, dove, km, testo, q, link, preferito })),
  altre: altre.map(({ nome, posti, calendario }) => ({ nome, posti, slug: calendario })),
  segni: { due: segno('due'), fronte: segno('fronte'), sopra: segno('sopra'), niente: segno('niente'), pienaf: pieno('#A9D3C5'), pienas: pieno('#0B4EA2') },
  icone: { wa: icone.wa, prec: icone.prec, succ: icone.succ, chiudi: icone.chiudi },
  link: { prenota: S.vai('prenota') },
  ...(art ? { esempi } : { ids, sb: { url: preso(/SUPABASE_URL = '([^']+)'/), chiave: preso(/SUPABASE_ANON_KEY = '([^']+)'/) } }),
};
if (!art && (!D.sb.url || !D.sb.chiave || Object.keys(ids).length < 5)) throw new Error('Non trovo i dati del calendario in calendario-disponibilita.js');

const calcoli = leggi('calcoli.mjs').replace(/^export /gm, '').replace(/^\/\*\*[\s\S]*?\*\/\n/, '');
const js = `(() => {\n'use strict';\nconst D = ${JSON.stringify(D).replace(/<\//g, '<\\/')};\n${calcoli}\n${leggi('sito.js').replace(/^\/\*.*\*\/\n/, '')}\n})();\n`;

/* ------------------------------------------------------------------- stile */

// Le riserve hanno le stesse larghezze dei caratteri veri: quando questi arrivano, il testo non si sposta.
const riserva = (nome, peso, locali, largo, su, giu) =>
  `@font-face{font-family:'${nome}';font-weight:${peso};src:${locali.map((l) => `local('${l}')`).join(',')};size-adjust:${largo}%;ascent-override:${su}%;descent-override:${giu}%;line-gap-override:0%}\n`;
const caratteri = (src) => `@font-face{font-family:Besley;font-style:normal;font-weight:700 900;font-display:swap;src:url(${src('besley')}) format('woff2')}
@font-face{font-family:Commissioner;font-style:normal;font-weight:400 700;font-display:swap;src:url(${src('commissioner')}) format('woff2')}
`
  + riserva('Besley ripiego', '700 900', ['Georgia Bold', 'Georgia-Bold'], 110.3, 113.4, 38.5)
  + riserva('Besley ripiego Android', '700 900', ['Noto Serif Bold', 'NotoSerif-Bold'], 111.7, 111.9, 38.1)
  + riserva('Commissioner ripiego', '100 500', ['Arial', 'ArialMT'], 99.7, 102, 20.7)
  + riserva('Commissioner ripiego', '501 900', ['Arial Bold', 'Arial-BoldMT'], 94.1, 108.1, 21.9)
  + riserva('Commissioner ripiego Android', '100 500', ['Roboto', 'Roboto Regular', 'Roboto-Regular'], 100, 101.6, 20.6)
  + riserva('Commissioner ripiego Android', '501 900', ['Roboto Bold', 'Roboto-Bold'], 99.8, 101.9, 20.6);
// Lo stile sta dentro ogni pagina: una richiesta in meno prima di vedere qualcosa.
const stile = leggi('stile.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').trim();

/* ------------------------------------------------------------------ pagine */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const og = (n) => `${sito.url}/images/og/${n}.jpg`;
const pulisci = (h) => h.replace(/\n\s*\n/g, '\n');

if (art) {
  const b64 = (n) => `data:font/woff2;base64,${fs.readFileSync(path.join(QUI, 'caratteri', n + '.woff2')).toString('base64')}`;
  const corpo = Object.entries(S.pagine)
    .map(([k, p]) => `<div id="${PAGINE[k].hash}" data-pagina="${k}" data-titolo="${esc(p.titolo)}"${k === 'home' ? '' : ' hidden'}>${p.corpo}</div>`)
    .join('\n');
  const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>Prototipo Alghero Fronte Mare</title><meta name="claude:search" content="Prototipo del nuovo sito di prenotazione diretta di Alghero Fronte Mare: due case vacanza in Via Lido 113 ad Alghero, a 10 metri dalla spiaggia. Calendario a maioliche, prezzi, richiesta via WhatsApp, mappa, guida, domande.">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff">
<style>${caratteri(b64)}${stile}</style></head>
<body>${S.testata('home')}<main id="contenuto" tabindex="-1">${corpo}</main>${S.finale}${S.fregio}${S.piede}${S.barra}<script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
  fs.writeFileSync(path.join(FUORI, 'index.html'), pulisci(html));
  // solo le foto usate, nelle tre misure
  const usate = new Set([...html.matchAll(/img\/([a-z0-9-]+\/[a-z0-9-]+\.webp)/g)].map((m) => m[1]));
  for (const f of usate) {
    const a = path.join(FUORI, 'img', f);
    fs.mkdirSync(path.dirname(a), { recursive: true });
    fs.copyFileSync(path.join(RADICE, 'images', f), a);
  }
  console.log(`artefatto: ${(html.length / 1024).toFixed(0)} KB, ${usate.size} foto`);
} else {
  const B = S.BASE;
  fs.mkdirSync(path.join(FUORI, 'caratteri'), { recursive: true });
  for (const n of ['besley', 'commissioner']) fs.copyFileSync(path.join(QUI, 'caratteri', n + '.woff2'), path.join(FUORI, 'caratteri', n + '.woff2'));
  const stilePagina = caratteri((n) => `${B}/caratteri/${n}.woff2`) + stile;
  fs.writeFileSync(path.join(FUORI, 'sito.js'), js);
  for (const [k, p] of Object.entries(S.pagine)) {
    const f = PAGINE[k].file;
    const definitivo = f === 'index' ? `${sito.url}/` : `${sito.url}/${f}`;
    const eroe = k === 'home' ? `<link rel="preload" as="image" href="${S.IMG}/loft/terrazza-vista-mare-1200.webp" imagesrcset="${S.IMG}/loft/terrazza-vista-mare-800.webp 800w, ${S.IMG}/loft/terrazza-vista-mare-1200.webp 1200w, ${S.IMG}/loft/terrazza-vista-mare.webp 1600w" imagesizes="(min-width:900px) 58vw, 100vw" fetchpriority="high">` : '';
    const html = `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.titolo)}</title>
<meta name="description" content="${esc(p.descrizione)}">
${modo === 'pubblica' ? `<link rel="canonical" href="${definitivo}">\n<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website"><meta property="og:locale" content="it_IT"><meta property="og:site_name" content="${sito.nome}">
<meta property="og:title" content="${esc(p.titolo)}"><meta property="og:description" content="${esc(p.descrizione)}"><meta property="og:url" content="${definitivo}"><meta property="og:image" content="${og(p.og)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${B}/icona.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${eroe}
<style>${stilePagina}</style>
<script type="application/ld+json">${JSON.stringify(p.schema).replace(/</g, '\\u003c')}</script>
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"${B}/*"},"eagerness":"moderate"}]}</script>
</head>
<body>
${S.testata(k)}
<main id="contenuto" tabindex="-1">${p.corpo}</main>
${S.finale}
${S.fregio}
${S.piede}
${S.barra}
<script src="${B}/sito.js" defer></script>
</body>
</html>
`;
    fs.writeFileSync(path.join(FUORI, f + '.html'), pulisci(html));
  }
  fs.writeFileSync(path.join(FUORI, 'icona.svg'), segno('due').replace(' class="segno"', ' xmlns="http://www.w3.org/2000/svg"').replace(' aria-hidden="true" focusable="false"', ''));
  const ai = testiAi(PAGINE);
  fs.writeFileSync(path.join(FUORI, 'llms.txt'), ai.breve);
  fs.writeFileSync(path.join(FUORI, 'llms-full.txt'), ai.completo);
  console.log(`${modo}: ${Object.keys(S.pagine).length} pagine in ${FUORI}, script ${(js.length / 1024).toFixed(0)} KB, stile ${(stile.length / 1024).toFixed(0)} KB`);
}
