/**
 * Controlla le pagine scritte nella cartella principale, quelle che Vercel mette in linea:
 * sono aggiornate, i titoli e gli indirizzi sono in regola per Google, nessun collegamento è rotto,
 * nessun vecchio indirizzo va perso.
 *
 *   node --test "_sorgenti/prove/*.test.mjs"
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { case_, sito } from '../dati.mjs';
import { LINGUE, NASCOSTE, PAGINE, fileDi, percorso } from '../lingue.mjs';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const leggi = (f, da = RADICE) => fs.readFileSync(path.join(da, f), 'utf8');
const elenco = (x) => Object.keys(x).flatMap((k) => LINGUE.map((l) => ({ k, l, file: fileDi(k, l), via: percorso(k, l) })));
const pagine = elenco(PAGINE);
/** Quelle che si aprono solo da un link mandato a una persona */
const nascoste = elenco(NASCOSTE);
const vercel = JSON.parse(leggi('vercel.json'));
const senzaFile = (x) => x.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');

/** Un indirizzo del sito porta a un file vero? (Vercel toglie .html e apre index.html nelle cartelle) */
const esiste = (via) => {
  const v = decodeURIComponent(via.split(/[?#]/)[0]).replace(/^\//, '');
  return [v, `${v}.html`, path.join(v, 'index.html')].some((f) => { const a = path.join(RADICE, f); return fs.existsSync(a) && fs.statSync(a).isFile(); });
};

test('le pagine sono quelle dei sorgenti di adesso', () => {
  const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'sito-'));
  execFileSync(process.execPath, [path.join(RADICE, '_sorgenti/genera.mjs'), '--fuori', copia]);
  const file = [...[...pagine, ...nascoste].map((p) => p.file), '404.html', 'sitemap.xml', 'llms.txt', 'llms-full.txt', ...LINGUE.map((l) => `script/sito-${l}.js`)];
  const diverse = file.filter((f) => !fs.existsSync(path.join(RADICE, f)) || leggi(f) !== leggi(f, copia));
  fs.rmSync(copia, { recursive: true });
  assert.deepEqual(diverse, [], 'hai cambiato i sorgenti: rilancia node _sorgenti/genera.mjs');
});

test('non ci sono pagine rimaste da prima', () => {
  const giuste = new Set([...[...pagine, ...nascoste].map((p) => p.file), '404.html']);
  const cartelle = ['.', ...new Set(pagine.map((p) => path.dirname(p.file)).filter((d) => d !== '.'))];
  const trovate = cartelle.flatMap((d) => fs.readdirSync(path.join(RADICE, d)).filter((f) => f.endsWith('.html')).map((f) => path.join(d, f)));
  assert.deepEqual(trovate.filter((f) => !giuste.has(f)), []);
});

test('titoli, descrizioni e indirizzi', () => {
  const titoli = new Map();
  const guai = [];
  for (const { k, l, file, via } of pagine) {
    const h = leggi(file);
    const uno = (r) => { const m = [...h.matchAll(r)]; if (m.length !== 1) guai.push(`${file}: ${m.length} volte ${r}`); return m[0] ? senzaFile(m[0][1]) : ''; };
    const titolo = uno(/<title>([^<]*)<\/title>/g);
    const descrizione = uno(/<meta name="description" content="([^"]*)"/g);
    if (titolo.length < 15 || titolo.length > 65) guai.push(`${file}: titolo di ${titolo.length} caratteri «${titolo}»`);
    if (descrizione.length < 70 || descrizione.length > 165) guai.push(`${file}: descrizione di ${descrizione.length} caratteri`);
    if (titoli.has(`${l} ${titolo}`)) guai.push(`${file}: stesso titolo di ${titoli.get(`${l} ${titolo}`)}`);
    titoli.set(`${l} ${titolo}`, file);
    if (uno(/<link rel="canonical" href="([^"]*)"/g) !== sito.url + via) guai.push(`${file}: canonical`);
    if ((h.match(/<h1[ >]/g) || []).length !== 1) guai.push(`${file}: i titoli h1 devono essere uno`);
    if (!h.startsWith(`<!DOCTYPE html>\n<html lang="${l}">`)) guai.push(`${file}: lingua`);
    if (/noindex/.test(h)) guai.push(`${file}: noindex`);
    for (const x of LINGUE) if (!h.includes(`<link rel="alternate" hreflang="${x}" href="${sito.url}${percorso(k, x)}">`)) guai.push(`${file}: manca il rimando a ${x}`);
    if (!h.includes(`hreflang="x-default" href="${sito.url}${percorso(k, 'en')}"`)) guai.push(`${file}: x-default`);
  }
  assert.deepEqual(guai, []);
});

test('negli elenchi a righe ogni voce è un pezzo solo, sennò «Wi-Fi» finisce dall’altra parte', () => {
  const sciolte = pagine.flatMap((p) => [...leggi(p.file).matchAll(/<ul class="righe">([\s\S]*?)<\/ul>/g)]
    .flatMap((m) => [...m[1].matchAll(/<li>(?!<span>).{0,60}/g)].map((x) => `${p.file}: ${x[0]}`)));
  assert.deepEqual(sciolte, []);
});

test('i dati strutturati si leggono e non dicono cose diverse dalla pagina', () => {
  for (const { file } of pagine) {
    const blocchi = [...leggi(file).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    assert.ok(blocchi.length >= 1, file);
    const testo = JSON.stringify(blocchi);
    assert.ok(!/undefined|\[object|NaN|\{\w+\}/.test(testo), `${file}: un valore è rimasto vuoto`);
  }
});

test('ogni pagina dice la data in cui è cambiata davvero, la stessa ai motori e nella mappa del sito', () => {
  const date = JSON.parse(leggi('_sorgenti/date-pagine.json'));
  assert.deepEqual(Object.keys(date).sort(), Object.keys(PAGINE).sort(), 'rilancia node _sorgenti/genera.mjs');
  const mappa = new Map([...leggi('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
  const domani = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  for (const { k, l, file, via } of pagine) {
    const [data] = date[k][l];
    assert.match(data, /^20\d\d-\d\d-\d\d$/, file);
    assert.ok(data <= domani, `${file}: ${data} deve ancora venire`);
    assert.equal(mappa.get(sito.url + via), data, `${file}: nella mappa del sito`);
    assert.ok(leggi(file).includes(`"dateModified":"${data}"`), `${file}: nei dati per i motori`);
  }
});

test('ogni casa ha il suo punto sulla mappa e dice che cos’è', () => {
  for (const c of case_) {
    for (const l of LINGUE) {
      const h = leggi(fileDi(c.id, l));
      const casa = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph']).find((x) => x['@type'] === 'VacationRental');
      const { latitude, longitude } = casa.geo || casa;
      assert.ok(latitude > 40.54 && latitude < 40.6 && longitude > 8.28 && longitude < 8.33, `${c.id} ${l}: ${latitude}, ${longitude}`);
      assert.equal(casa.containsPlace.numberOfBedrooms, c.camere, `${c.id} ${l}`);
      assert.match(h, /<section class="testo casa-intro"><p>[^<]+<\/p><p class="guida">[^<]{80,}<\/p>/, `${c.id} ${l}: manca la frase che dice che cos’è`);
    }
  }
});

test('nessun collegamento rotto', () => {
  const rotti = new Set();
  for (const { file } of [...pagine, ...nascoste, { file: '404.html' }]) {
    const h = leggi(file).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
    const id = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const vie = [...h.matchAll(/\s(?:href|src|action)="([^"]*)"/g)].map((m) => m[1]);
    for (const m of h.matchAll(/\s(?:srcset|imagesrcset)="([^"]*)"/g)) vie.push(...m[1].split(',').map((x) => x.trim().split(' ')[0]));
    for (const via of vie.map(senzaFile)) {
      if (/^(https?:|mailto:|tel:|data:)/.test(via) || via.startsWith('/_vercel/')) continue;
      if (via.startsWith('#')) { if (via.length > 1 && !id.has(via.slice(1))) rotti.add(`${file} -> ${via}`); continue; }
      if (!via.startsWith('/')) { rotti.add(`${file} -> ${via} (non comincia con /)`); continue; }
      if (!esiste(via)) { rotti.add(`${file} -> ${via}`); continue; }
      const [strada, ancora] = via.split('#');
      if (ancora) {
        const p = pagine.find((x) => x.via === strada.split('?')[0]);
        if (p && !leggi(p.file).includes(` id="${ancora}"`)) rotti.add(`${file} -> ${via} (l’ancora non c’è)`);
      }
    }
  }
  assert.deepEqual([...rotti], []);
});

/** Gli indirizzi che il sito aveva fino a dicembre 2026: Google e chi ha salvato un link devono arrivare da qualche parte */
const PRIMA = `
/ /affitto-casa-sardegna-nord-ovest /appartamento-vacanze-alghero-mare /attico-vista-mare /bar-e-aperitivi /case-vacanze-alghero /chi-sono
/cookie-policy /cosa-fare-alghero /dove-mangiare /esperienze /gelaterie /guida-alghero /info-utili /last-minute-alghero /lido-113-fronte-mare
/lido-113-loft /luoghi-segreti /orti-36-sea-suite /orti-36-sky-suite /prenotazione-diretta-alghero /privacy-policy /spiagge
/vacanze-alghero-bambini-famiglia /dove-siamo /foto-casa-del-professore /foto-lido /foto-studio-flat
/en/ /en/about /en/alghero-holiday-with-children /en/direct-booking-alghero /en/guide /en/guide/bars-aperitivo /en/guide/beaches
/en/guide/experiences /en/guide/gelato /en/guide/secret-spots /en/guide/where-to-eat /en/holiday-apartment-alghero-beachfront
/en/holiday-rental-sardinia-northwest /en/info /en/last-minute-alghero /en/lido-113-fronte-mare /en/lido-113-loft
/de/ /de/alghero-urlaub-mit-kindern /de/direktbuchung-alghero /de/ferienhaus-sardinien-nordwesten /de/ferienwohnung-alghero-am-meer /de/guide
/de/guide/bars-aperitivo /de/guide/eis /de/guide/erlebnisse /de/guide/geheimtipps /de/guide/restaurants /de/guide/straende /de/info
/de/last-minute-alghero /de/lido-113-fronte-mare /de/lido-113-loft /de/ueber-mich
/fr/ /fr/a-propos /fr/appartement-vacances-alghero-mer /fr/guide /fr/guide/bars-aperitivo /fr/guide/coins-secrets /fr/guide/experiences
/fr/guide/glaces /fr/guide/plages /fr/guide/restaurants /fr/infos /fr/last-minute-alghero /fr/lido-113-fronte-mare /fr/lido-113-loft
/fr/location-maison-sardaigne-nord-ouest /fr/reservation-directe-alghero /fr/vacances-alghero-enfants-famille
/es/ /es/alquiler-casa-cerdena-noroeste /es/apartamento-vacaciones-alghero-mar /es/guia /es/guia/bares-aperitivo /es/guia/experiencias
/es/guia/heladerias /es/guia/playas /es/guia/restaurantes /es/guia/rincones-secretos /es/info /es/last-minute-alghero /es/lido-113-fronte-mare
/es/lido-113-loft /es/reserva-directa-alghero /es/sobre-mi /es/vacaciones-alghero-ninos-familia`.trim().split(/\s+/);

test('la pagina della caparra si apre solo dal suo link: i motori non la trovano e nessuno la conta', () => {
  assert.equal(nascoste.length, LINGUE.length);
  const altrove = [...pagine.map((p) => p.file), '404.html', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'robots.txt'].map((f) => [f, leggi(f)]);
  for (const { l, file, via } of nascoste) {
    const h = leggi(file);
    assert.ok(h.startsWith(`<!DOCTYPE html>\n<html lang="${l}">`), `${file}: lingua`);
    assert.match(h, /<meta name="robots" content="noindex/, file);
    for (const x of ['rel="canonical"', 'rel="alternate"', 'application/ld+json', '/_vercel/insights', 'data-pr=']) assert.ok(!h.includes(x), `${file}: ${x}`);
    // «Un momento…» si vede finché il server non risponde: ogni altra situazione è già scritta, ma nascosta
    const stati = [...h.matchAll(/<div data-quando="(\w+)"( hidden)?><h1>/g)].map((m) => [m[1], Boolean(m[2])]);
    assert.deepEqual(stati, [['carico', false], ...['da_pagare', 'spento', 'pagata', 'verifica', 'persa', 'attesa', 'annullata', 'passata', 'niente', 'errore'].map((x) => [x, true])], file);
    for (const [f, testo] of altrove) assert.ok(!testo.includes(`"${via}"`) && !testo.includes(sito.url + via), `${f} porta a ${via}`);
  }
});

test('i vecchi indirizzi funzionano ancora, e i rimandi portano a pagine vere', () => {
  const vie = new Set(pagine.map((p) => p.via));
  const da = new Map(vercel.redirects.map((r) => [r.source.replace(/\/:path\*$|\{\/\}\?$/, ''), r]));
  assert.deepEqual(PRIMA.filter((v) => !vie.has(v) && !da.has(v)), [], 'indirizzi persi');
  for (const r of vercel.redirects) {
    assert.ok(vie.has(r.destination), `${r.source}: ${r.destination} non è una pagina`);
    assert.ok(![...pagine, ...nascoste].some((p) => p.via === r.source.replace(/\/:path\*$|\{\/\}\?$/, '')), `${r.source} è una pagina: il rimando la nasconderebbe`);
    assert.equal(r.permanent, true, r.source);
  }
});

test('la mappa del sito ha tutte le pagine, una volta sola', () => {
  const loc = [...leggi('sitemap.xml').matchAll(/<url><loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual([...loc].sort(), pagine.map((p) => sito.url + p.via).sort());
  assert.match(leggi('robots.txt'), new RegExp(`^Sitemap: ${sito.url}/sitemap\\.xml$`, 'm'));
});

test('la lingua si vede in alto su ogni pagina, fuori dal menu, e la domanda sulle statistiche ha il suo WhatsApp', () => {
  for (const { l, file } of [...pagine, ...nascoste]) {
    const h = fs.readFileSync(path.join(RADICE, file), 'utf8');
    const testata = h.match(/<header class="testa"[\s\S]*?<\/header>/)[0];
    const fuori = testata.replace(/<nav class="menu"[\s\S]*?<\/nav>/, '');
    assert.match(fuori, new RegExp(`<details class="lingue" data-lingue><summary>${l.toUpperCase()}<`), file);
    assert.equal((fuori.match(/data-lingua="/g) || []).length, LINGUE.length, file);
    assert.match(h.match(/<section class="consenso"[\s\S]*?<\/section>/)[0], /<a class="tondo" href="https:\/\/wa\.me\//, file);
  }
});

test('in polacco i numeri vanno d’accordo con le parole, e i mesi hanno la forma giusta', () => {
  const T = {};
  new Function('T', 'D', fs.readFileSync(path.join(RADICE, '_sorgenti/parole/pl.js'), 'utf8'))(T, { regole: {} });
  assert.deepEqual([1, 2, 4, 5, 12, 14, 21, 22, 30].map((n) => T.pl.notti(n)), ['1 noc', '2 noce', '4 noce', '5 nocy', '12 nocy', '14 nocy', '21 nocy', '22 noce', '30 nocy']);
  assert.deepEqual([1, 2, 5].map((n) => T.pl.adulti(n)), ['1 osoba dorosła', '2 osoby dorosłe', '5 osób dorosłych']);
  for (const { file } of [...pagine, ...nascoste].filter((x) => x.l === 'pl')) {
    const testo = fs.readFileSync(path.join(RADICE, file), 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\u00a0/g, ' ');
    // «22 miejsca» e non «22 miejsc»: da 2 a 4 la parola cambia
    for (const [tutto, n] of testo.matchAll(/(?<![\d,.:-])(\d+) (?:miejsc|plaż|restauracji|nocy|sypialni|łazienek)(?!\p{L})/gu)) assert.ok(+n === 0 || (+n > 4 && (+n % 10 < 2 || +n % 10 > 4 || (+n % 100 > 11 && +n % 100 < 15))), `${file}: ${tutto}`);
    // il mese da solo vuole l'altra forma: «czerwiec», non «czerwca»
    for (const [, m] of fs.readFileSync(path.join(RADICE, file), 'utf8').matchAll(/<(?:h3|th scope="row")>(Stycznia|Lutego|Marca|Kwietnia|Maja|Czerwca|Lipca|Sierpnia|Września|Października|Listopada|Grudnia)</g)) assert.fail(`${file}: ${m}`);
  }
});
