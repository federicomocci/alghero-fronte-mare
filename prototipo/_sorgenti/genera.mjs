/**
 * Genera il sito, in inglese (/en/) e in italiano (/).
 *
 *   node prototipo/_sorgenti/genera.mjs                         anteprima in /prototipo (noindex)
 *   node prototipo/_sorgenti/genera.mjs --pubblica <cartella>   versione definitiva, con gli indirizzi attuali
 *   node prototipo/_sorgenti/genera.mjs --artefatto <cartella>  tutto in un file solo, con le foto accanto
 *        [--lettura <file.json>]  prezzi e notti veri, letti in un certo momento (se manca: esempi inventati)
 *
 * Nessuna dipendenza: basta Node 18 o più recente.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as dati from './dati.mjs';
import { icone } from './disegni.mjs';
import { crea, PAGINE, percorso } from './pagine.mjs';
import { datiStrutturati } from './schema.mjs';
import { testiAi } from './testi-ai.mjs';
import { esempio } from './esempio.mjs';
import { aIso, oggiAdAlghero, giorno, parti } from './calcoli.mjs';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const PROTO = path.resolve(QUI, '..');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const modo = arg('--artefatto') ? 'artefatto' : arg('--pubblica') ? 'pubblica' : 'anteprima';
const art = modo === 'artefatto';
const FUORI = path.resolve(arg('--artefatto') || arg('--pubblica') || PROTO);
const leggi = (f) => fs.readFileSync(path.join(QUI, f), 'utf8');
const { sito, case_, mesi, consigliMese, regolePrezzo } = dati;
const base = JSON.parse(leggi('prezzi-base.json'));
const LINGUE = ['en', 'it'];

const S = Object.fromEntries(LINGUE.map((l) => [l, crea(modo, l, base)]));
fs.mkdirSync(FUORI, { recursive: true });

/* ------------------------------------------------------------------ script */

/** Per il file unico: prezzi e notti veri di un certo momento, oppure inventati */
function lettura() {
  const f = arg('--lettura');
  const nomi = Object.fromEntries(LINGUE.map((l) => [l, mesi.map((m) => m[l])]));
  if (!f) {
    const e = esempio(oggiAdAlghero());
    return { vero: false, case: Object.fromEntries(Object.entries(e).map(([c, k]) => [c, { primo: aIso(k.primo), notti: k.notti }])) };
  }
  const v = JSON.parse(fs.readFileSync(f, 'utf8'));
  const n = oggiAdAlghero(new Date(v.letta_il));
  const a = parti(n).a;
  return { vero: true, letti: { en: `on ${giorno(n, 'en', nomi.en)}, ${a}`, it: `il ${giorno(n, 'it', nomi.it)} ${a}` }, case: v.case };
}

const D = {
  modo,
  wa: sito.wa, tel: sito.tel, telScritto: sito.telScritto, email: sito.email,
  regole: regolePrezzo,
  case: case_.map((c) => ({ id: c.id, nome: c.nome, posti: c.posti, piano: { en: c.piani[0], it: c.piani[1] }, foto: `${c.cartella}/${c.apertura}-800.webp` })),
  mesi: Object.fromEntries(LINGUE.map((l) => [l, mesi.map((m) => m[l])])),
  stagione: mesi.map((m) => [m.mare, m.aria]),
  consigli: { en: consigliMese.map((x) => x[0]), it: consigliMese.map((x) => x[1]) },
  link: Object.fromEntries(LINGUE.map((l) => [l, { prenota: S[l].vai('prenota'), ...Object.fromEntries(case_.map((c) => [c.id, S[l].vai(c.id)])) }])),
  foto: S.en.FOTO,
  icone,
  ...(art
    // cambi BCE: USD, GBP, CHF, DKK del 23 dicembre 2026; SEK e NOK del 16 dicembre 2026
    ? { dati: lettura(), cambi: { tassi: { USD: 1.0678, GBP: 0.8367, CHF: 0.9249, DKK: 7.4756, SEK: 11.3685, NOK: 10.8365 } } }
    : { api: '/api/prezzi', apiCambio: '/api/cambio' }),
};

const calcoli = leggi('calcoli.mjs').replace(/^export /gm, '').replace(/^\/\*\*[\s\S]*?\*\/\n/, '');
const js = `(() => {\n'use strict';\nconst D = ${JSON.stringify(D).replace(/<\//g, '<\\/')};\n${calcoli}\n${leggi('sito.js').replace(/^\/\*.*\*\/\n/, '')}\n})();\n`;

/* ------------------------------------------------------------------- stile */

// I caratteri di riserva hanno le stesse misure di quello vero: quando arriva, il testo non si sposta.
const caratteri = (src) => `@font-face{font-family:Ysabeau;font-style:normal;font-weight:250 600;font-display:swap;src:url(${src}) format('woff2')}
@font-face{font-family:'Ysabeau ripiego';src:local('Arial'),local('ArialMT'),local('Liberation Sans');size-adjust:93.2%;ascent-override:113.1%;descent-override:31%;line-gap-override:0%}
@font-face{font-family:'Ysabeau ripiego Android';src:local('Roboto'),local('Roboto Regular'),local('Roboto-Regular');size-adjust:93.5%;ascent-override:112.7%;descent-override:30.9%;line-gap-override:0%}
`;
const stile = leggi('stile.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').trim();

/* ------------------------------------------------------------------ pagine */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pulisci = (h) => h.replace(/\n\s*\n/g, '\n');

if (art) {
  const b64 = `data:font/woff2;base64,${fs.readFileSync(path.join(QUI, 'caratteri/ysabeau.woff2')).toString('base64')}`;
  const corpo = LINGUE.map((l) => `<div data-l="${l}" lang="${l}"${l === 'en' ? '' : ' hidden'}>
${S[l].testata('home')}
<main id="${l}-contenuto" tabindex="-1">${Object.entries(S[l].pagine).map(([k, p]) => `<div id="${l}-${k}" data-pagina="${k}" data-titolo="${esc(p.titolo)}"${k === 'home' ? '' : ' hidden'}>${p.corpo}</div>`).join('\n')}</main>
${S[l].piedePagina}
${S[l].barra}
${S[l].foglio}
</div>`).join('\n');
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Prototipo Alghero Fronte Mare</title><meta name="claude:search" content="Prototype of the new direct booking website of Alghero Fronte Mare: five sea-view homes in Alghero, Sardinia. Every night shows its price; guests choose dates, compare the free homes, see the full total and write to the host. Also a local guide with a map, sea temperatures month by month, flights, questions and answers. English and Italian, white and deep sea ink, large photographs.">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff"><meta name="color-scheme" content="light">
<style>${caratteri(b64)}${stile}</style></head>
<body>${corpo}<script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
  fs.writeFileSync(path.join(FUORI, 'index.html'), pulisci(html));
  // solo le foto usate
  fs.rmSync(path.join(FUORI, 'foto'), { recursive: true, force: true });
  const usate = new Set([...html.matchAll(/foto\/([a-z0-9-]+(?:\/[a-z0-9-]+)?\.webp)/g)].map((m) => m[1]));
  case_.forEach((c) => usate.add(`${c.cartella}/${c.apertura}-800.webp`));
  let peso = 0;
  for (const f of usate) {
    const a = path.join(FUORI, 'foto', f);
    fs.mkdirSync(path.dirname(a), { recursive: true });
    fs.copyFileSync(path.join(PROTO, 'foto', f), a);
    peso += fs.statSync(a).size;
  }
  console.log(`artefatto: ${(html.length / 1024).toFixed(0)} KB, ${usate.size} foto (${(peso / 1048576).toFixed(1)} MB), prezzi ${D.dati.vero ? `veri, letti ${D.dati.letti.it}` : 'di esempio'}`);
} else {
  const B = S.it.BASE;
  if (modo === 'pubblica') for (const d of ['foto', 'logo', 'icone']) fs.cpSync(path.join(PROTO, d), path.join(FUORI, d), { recursive: true });
  fs.mkdirSync(path.join(FUORI, 'caratteri'), { recursive: true });
  fs.copyFileSync(path.join(QUI, 'caratteri/ysabeau.woff2'), path.join(FUORI, 'caratteri/ysabeau.woff2'));
  fs.writeFileSync(path.join(FUORI, 'sito.js'), js);
  const stilePagina = caratteri(`${B}/caratteri/ysabeau.woff2`) + stile;
  const U = (k, l) => sito.url + percorso(k, l);
  let quante = 0;
  for (const l of LINGUE) {
    for (const [k, p] of Object.entries(S[l].pagine)) {
      const f = path.join(FUORI, l === 'en' ? 'en' : '', PAGINE[k][l] + '.html');
      fs.mkdirSync(path.dirname(f), { recursive: true });
      const eroe = k === 'home'
        ? `<link rel="preload" as="image" media="(max-width:719px)" href="${S[l].FOTO}/eroe-tel-680.webp" imagesrcset="${S[l].FOTO}/eroe-tel-680.webp 680w, ${S[l].FOTO}/eroe-tel-820.webp 820w, ${S[l].FOTO}/eroe-tel-1020.webp 1020w" imagesizes="100vw" fetchpriority="high">\n<link rel="preload" as="image" media="(min-width:720px)" href="${S[l].FOTO}/eroe-pc-1352.webp" imagesrcset="${S[l].FOTO}/eroe-pc-1352.webp 1352w, ${S[l].FOTO}/eroe-pc-2000.webp 2028w" imagesizes="100vw" fetchpriority="high">`
        : '';
      const og = `${sito.url}${modo === 'pubblica' ? '' : '/prototipo'}/icone/og-${p.og}.jpg`;
      const html = `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.titolo)}</title>
<meta name="description" content="${esc(p.descrizione)}">
${modo === 'pubblica' ? `<link rel="canonical" href="${U(k, l)}">\n<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">` : '<meta name="robots" content="noindex">'}
<link rel="alternate" hreflang="en" href="${U(k, 'en')}"><link rel="alternate" hreflang="it" href="${U(k, 'it')}"><link rel="alternate" hreflang="x-default" href="${U(k, 'en')}">
<meta property="og:type" content="website"><meta property="og:locale" content="${l === 'en' ? 'en_US' : 'it_IT'}"><meta property="og:site_name" content="${sito.nome}">
<meta property="og:title" content="${esc(p.titolo)}"><meta property="og:description" content="${esc(p.descrizione)}"><meta property="og:url" content="${U(k, l)}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff"><meta name="color-scheme" content="light">
<link rel="icon" href="${B}/icone/icona.svg" type="image/svg+xml"><link rel="icon" href="${B}/icone/icona-48.png" sizes="48x48" type="image/png"><link rel="apple-touch-icon" href="${B}/icone/icona-180.png">
<link rel="preload" as="font" type="font/woff2" href="${B}/caratteri/ysabeau.woff2" crossorigin>
${eroe}
<style>${stilePagina}</style>
<script type="application/ld+json">${JSON.stringify(datiStrutturati(k, p, l, base)).replace(/</g, '\\u003c')}</script>
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"${B}/*"},{"not":{"href_matches":"/api/*"}}]},"eagerness":"moderate"}]}</script>
</head>
<body data-l="${l}">
${S[l].testata(k)}
<main id="contenuto" tabindex="-1">${p.corpo}</main>
${S[l].piedePagina}
${S[l].barra}
${S[l].foglio}
<script src="${B}/sito.js" defer></script>
</body>
</html>
`;
      fs.writeFileSync(f, pulisci(html));
      quante++;
    }
  }
  const ai = testiAi(base);
  fs.writeFileSync(path.join(FUORI, 'llms.txt'), ai.breve);
  fs.writeFileSync(path.join(FUORI, 'llms-full.txt'), ai.completo);
  if (modo === 'pubblica') {
    const voci = Object.keys(PAGINE).flatMap((k) => LINGUE.map((l) => `<url><loc>${U(k, l)}</loc><lastmod>${sito.aggiornato}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${U(k, 'en')}"/><xhtml:link rel="alternate" hreflang="it" href="${U(k, 'it')}"/><xhtml:link rel="alternate" hreflang="x-default" href="${U(k, 'en')}"/></url>`));
    fs.writeFileSync(path.join(FUORI, 'sitemap-nuove.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${voci.join('\n')}\n</urlset>\n`);
  }
  console.log(`${modo}: ${quante} pagine in ${FUORI}, script ${(js.length / 1024).toFixed(0)} KB, stile ${(stile.length / 1024).toFixed(0)} KB`);
}
