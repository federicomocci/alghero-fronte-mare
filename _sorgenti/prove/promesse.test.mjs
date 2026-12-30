/**
 * Quello che il sito promette è uguale dappertutto: i gradi scritti nelle risposte sono quelli del grafico,
 * WhatsApp è su ogni pagina, le dotazioni e il soggiorno minimo sono quelli detti dal padrone di casa,
 * una foto rifatta arriva subito anche a chi aveva già visitato il sito.
 *
 *   node --test "_sorgenti/prove/*.test.mjs"
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { case_, conPosti, domande, famiglie, luoghi, mesi, parcheggi, quando, quantiPosti, regolePrezzo, sito } from '../dati.mjs';
import { aIso, daIso, giorno, ultimoRimborso } from '../calcoli.mjs';
import { LINGUE, MESI, NASCOSTE, PAGINE, fileDi, percorso } from '../lingue.mjs';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const RADICE = path.resolve(QUI, '../..');
const leggi = (f) => fs.readFileSync(path.join(RADICE, f), 'utf8');
const pagine = Object.keys(PAGINE).flatMap((k) => LINGUE.map((l) => ({ k, l, file: fileDi(k, l) })));
const numeri = (s) => (s.match(/\d+/g) || []).map(Number);
const TRADOTTE = ['de', 'fr', 'es', 'pl'];
const traduzioni = TRADOTTE.map((l) => JSON.parse(fs.readFileSync(path.join(QUI, `../lingue/${l}.json`), 'utf8')));

test('i gradi scritti nelle risposte sono quelli del grafico', () => {
  const F = (c) => Math.round(c * 1.8 + 32);
  const estremi = (cosa, da, a) => { const v = mesi.filter((m) => m.n >= da && m.n <= a).map((m) => m[cosa]); return [Math.min(...v), Math.max(...v)]; };
  const due = (cosa, ...n) => { const v = n.map((x) => mesi[x - 1][cosa]); return [Math.min(...v), Math.max(...v)]; };
  const voce = (id) => domande.flatMap((g) => g.voci).find((x) => x.id === id).r;
  const bambini = famiglie.domande.find((x) => /sea warm/.test(x.d[0])).r;
  const attesi = [
    [voce('mese'), [due('mare', 6, 9)]],
    [voce('bagno'), [estremi('mare', 6, 10), [mesi[4].mare]]],
    [voce('caldo'), [due('aria', 7, 8), due('aria', 6, 9)]],
    [bambini, [estremi('mare', 6, 9)]],
    [quando.scelte.find(([a]) => a[0] === 'To swim')[1], [estremi('mare', 6, 10)]],
  ];
  for (const [[en, it], gruppi] of attesi) {
    const gradi = gruppi.flat();
    const inglesi = [...en.matchAll(/(\d+)(?: (?:to|and) (\d+))?°F \((\d+)(?: to (\d+))?°C\)/g)].map((m) => m.slice(1).filter(Boolean).map(Number));
    assert.deepEqual(inglesi, gruppi.map((g) => [...g.map(F), ...g]), en);
    for (const x of [it, ...traduzioni.map((d) => d[en])]) assert.deepEqual(numeri(x), gradi, x);
  }
});

test('ogni pagina apre WhatsApp con un tocco, con il messaggio già cominciato nella sua lingua', () => {
  const saluti = new Map();
  for (const { l, file } of pagine) {
    const h = leggi(file);
    const b = [...h.matchAll(/<a class="wa[^>]*data-wa-veloce[^>]*>/g)].map((m) => m[0]);
    assert.equal(b.length, 1, `${file}: ${b.length} pulsanti`);
    const via = b[0].match(/href="([^"]+)"/)[1].replace(/&amp;/g, '&');
    assert.ok(via.startsWith(`https://wa.me/${sito.wa}?text=`), `${file}: ${via}`);
    assert.match(b[0], /aria-label="[^"]*WhatsApp[^"]*"/, file);
    const ciao = decodeURIComponent(via.split('?text=')[1]);
    assert.match(ciao, /Federico/, file);
    saluti.set(l, new Set([...(saluti.get(l) || []), ciao.split(/[!,]/)[0]]));
  }
  assert.equal((leggi('404.html').match(/href="https:\/\/wa\.me\//g) || []).length, LINGUE.length, 'la pagina non trovata');
  for (const [l, s] of saluti) assert.equal(s.size, 1, `${l}: ${[...s].join(' / ')}`);
  assert.equal(new Set([...saluti.values()].map((s) => [...s][0])).size, LINGUE.length, 'due lingue salutano allo stesso modo');
});

test('teli mare e ombrellone in tutte le case, garage a Sky, su richiesta a Sea', () => {
  for (const c of case_) {
    const h = leggi(fileDi(c.id, 'it'));
    const compreso = (h.match(/<section[^>]*class="[^"]*compreso[\s\S]*?<\/section>/) || [''])[0];
    assert.match(compreso, /Teli mare e ombrellone</, c.id);
    assert.doesNotMatch(compreso, /[Ss]edie|[Aa]ttrezzatura da spiaggia/, c.id);
    assert.ok(parcheggi[c.parcheggio], c.id);
    assert.equal(/[Gg]arage/.test(compreso), c.parcheggio === 'garage', `${c.id}: garage fra le cose comprese`);
  }
  assert.deepEqual(case_.filter((c) => c.parcheggio === 'garage').map((c) => c.id), ['sky']);
  assert.deepEqual(case_.filter((c) => c.parcheggio === 'richiesta').map((c) => c.id), ['sea']);
  for (const { file } of pagine.filter((p) => p.l === 'it')) assert.doesNotMatch(leggi(file), /[Nn]iente (codici|cassett)|sempre di persona/, file);
});

test('tre notti è il minimo, e chi ne vuole meno trova a chi scrivere, in ogni lingua', () => {
  assert.equal(regolePrezzo.minNotti, 3);
  const minimo = domande.flatMap((g) => g.voci).find((x) => x.id === 'minimo').r;
  assert.match(minimo[0], /^Three nights\. .*write to me/);
  assert.match(minimo[1], /^Tre notti\. .*scrivimi/);
  assert.ok(traduzioni.every((d) => d[minimo[0]]), 'manca una traduzione');
  for (const l of LINGUE) {
    const D = { regole: regolePrezzo };
    const T = {};
    new Function('T', 'D', leggi(`_sorgenti/parole/${l}.js`))(T, D);
    const t = T[l];
    assert.ok(t.nota(true, 2, '', '<a>x</a>').includes('<a>x</a>'), `${l}: la nota sotto il calendario non dice a chi scrivere`);
    assert.match(t.minimo, /\?$/, `${l}: la partenza si sposta senza chiedere se bastano meno notti`);
    const x = { casa: 'Fronte Mare', adulti: t.adulti(2), bambini: '', animali: false, perFederico: '(in italiano)' };
    const chiesto = t.messaggioBreve({ ...x, notti: t.notti(2), periodo: '10–12', arrivo: '10', anno: 2027 });
    const aperto = t.messaggioBreve({ ...x, notti: '', periodo: '', arrivo: '', anno: '' });
    for (const m of [chiesto, aperto]) { assert.match(m, /Federico[\s\S]*Fronte Mare/, l); assert.doesNotMatch(m, /undefined|null|\$\{/, l); }
    assert.ok(chiesto.includes(t.notti(2)) && chiesto.includes('10–12') && chiesto.includes('2027'), `${l}: mancano le date`);
    assert.match(aperto, /: $/, `${l}: senza date il messaggio deve finire dove l’ospite le scrive`);
    if (!['en', 'it'].includes(l)) for (const m of [chiesto, aperto]) assert.ok(m.includes('(in italiano)'), `${l}: manca il riassunto per Federico`);
  }
});

test('chi disdice riceve tutto fino a 30 giorni prima, poi perde la caparra: lo stesso dappertutto, in ogni lingua', () => {
  // la regola di chi ospita, 25 dicembre 2026
  assert.deepEqual([regolePrezzo.disdetta, regolePrezzo.acconto], [30, 30]);
  const regola = domande.flatMap((g) => g.voci).find((x) => x.id === 'cancellare').r;
  assert.match(regola[0], /^Up to \{disdetta\} days .*in full.*the \{acconto\}% deposit isn’t refunded\.$/);
  assert.match(regola[1], /^Fino a \{disdetta\} giorni .*tutto.*la caparra del \{acconto\}% non si rimborsa\.$/);

  // il trentesimo giorno prima dell'arrivo è ancora buono, quello dopo no
  const arrivo = daIso('2027-06-10');
  const ultimo = (oggi) => { const n = ultimoRimborso(arrivo, daIso(oggi), regolePrezzo); return n === null ? null : aIso(n); };
  assert.deepEqual(['2026-12-25', '2027-05-11', '2027-05-12', '2027-06-09'].map(ultimo), ['2027-05-11', '2027-05-11', null, null]);

  const T = {};
  for (const l of LINGUE) new Function('T', 'D', leggi(`_sorgenti/parole/${l}.js`))(T, { regole: regolePrezzo });
  for (const l of LINGUE) {
    const g = giorno(daIso('2027-05-11'), l, MESI[l]);
    const x = T[l].disdetta(g);
    assert.ok(x.includes(g) && /Federico.*30/.test(x), `${l}: ${x}`);
    assert.match(T[l].disdettaTardi, /30.*30/, l);
    const scritta = (l === 'en' ? regola[0] : l === 'it' ? regola[1] : traduzioni[TRADOTTE.indexOf(l)][regola[0]]).replace(/\{\w+\}/g, '30');
    for (const k of ['info', 'home']) assert.ok(leggi(fileDi(k, l)).includes(scritta), `${l}: nella pagina «${k}» manca la regola`);
    assert.match(leggi(fileDi('prenota', l)).match(/<section class="testo tre come">[\s\S]*?<\/section>/)[0], /30[\s\S]*30/, `${l}: fra i passi per prenotare manca la regola`);
  }
  assert.deepEqual(['1º', '8', '10', '11'].map((n) => T.it.disdetta(`${n} maggio`).split(',')[0]), ['Se disdici entro il 1º maggio', 'Se disdici entro l’8 maggio', 'Se disdici entro il 10 maggio', 'Se disdici entro l’11 maggio']);
  assert.match(leggi('llms.txt'), /Cancellation: full refund up to 30 days before arrival; after that the 30% deposit/);

  // «acconto» e «acompte» vogliono dire un'altra cosa: chi li riceve deve restituirli
  const altre = { it: /\baccont/i, fr: /\bacompte/i, es: /\banticipo/i, pl: /\bzaliczk/i };
  const nascoste = Object.keys(NASCOSTE).flatMap((k) => LINGUE.map((l) => ({ l, file: fileDi(k, l) })));
  for (const { l, file } of [...pagine, ...nascoste]) if (altre[l]) assert.doesNotMatch(leggi(file), altre[l], file);
});

test('calendario e modulo hanno tutte le parole, in ogni lingua', () => {
  const T = {};
  for (const l of LINGUE) new Function('T', 'D', leggi(`_sorgenti/parole/${l}.js`))(T, { regole: regolePrezzo });
  const chiavi = Object.keys(T.en).sort();
  for (const l of LINGUE) {
    assert.deepEqual(Object.keys(T[l]).sort(), chiavi, l);
    assert.deepEqual(Object.keys(T[l].errori), ['nome', 'email', 'telefono'], l);
    assert.match(T[l].rispondeA('anna@example.com'), /Federico[\s\S]*<b>anna@example\.com<\/b>/, l);
    assert.match(T[l].rispondeA(''), /Federico/, l);
    for (const k of ['fallita', 'incerta', 'moduloProva', 'cambiata', 'inviata', 'nonAncora']) assert.ok(T[l][k].length > 8, `${l}: ${k}`);
    const [meta, presa] = [T[l].meta('Uno', 'Due'), T[l].presa('Uno', 'Due')];
    for (const x of [T[l].fallita, T[l].incerta, meta, presa]) assert.match(x, /WhatsApp/, `${l}: se non parte deve dire dove scrivere`);
    // prima la casa arrivata a Federico, poi l'altra: scambiate direbbero il contrario
    for (const x of [meta, presa]) assert.match(x, /Uno.*Due/, l);
  }
});

test('nel confronto si dice quanti si è, e restano solo le case con posto per tutti', () => {
  // la regola è quella vera, presa dallo script del sito
  const adatte = new Function('CASE', 'DUE', `${leggi('_sorgenti/sito.js').match(/^const adatte = .*$/m)[0]} return adatte;`)(case_, { case: ['fronte', 'sopra'] });
  const tutte = case_.map((c) => c.id);
  const grandi = tutte.filter((c) => !['sky', 'sea'].includes(c));
  const ospiti = [1, 2, 3, 4, 5, 6, 7, 8];
  assert.deepEqual(ospiti.map(adatte), [tutte, tutte, grandi, grandi, ['attico'], ['attico'], ['fronte', 'sopra'], ['fronte', 'sopra']]);
  const T = {};
  for (const l of LINGUE) {
    const confronto = leggi(fileDi('case', l));
    assert.deepEqual([...confronto.matchAll(/<button type="button" data-per="(\d)" aria-pressed="false" aria-label="[^"]*\1/g)].map((m) => +m[1]), ospiti, l);
    assert.deepEqual([...confronto.matchAll(/<li data-di="(\w+)"/g)].map((m) => m[1]), tutte, l);
    // nella home gli stessi numeri portano al confronto della stessa lingua
    assert.deepEqual([...leggi(fileDi('home', l)).matchAll(/<a href="([^"]+)" data-per="(\d)"/g)].map((m) => `${m[1]} ${m[2]}`), ospiti.map((n) => `${percorso('case', l)} ${n}`), l);
    new Function('T', 'D', leggi(`_sorgenti/parole/${l}.js`))(T, { regole: regolePrezzo });
    const frasi = ospiti.map((n) => { const v = adatte(n).map((c) => case_.find((x) => x.id === c).nome); const f = T[l].inQuanti(n, v.join(T[l].e), v.length); if (n > 2) for (const x of v) assert.ok(f.includes(x), `${l} ${n}: manca ${x}`); return f; });
    assert.equal(new Set(frasi).size, 8, l);
    for (const f of frasi) assert.doesNotMatch(f, /undefined|Sky|Sea Suite/, l);
    // oltre i quattro posti si dice sempre che le due di Via Lido si prendono insieme
    for (const f of frasi.slice(4)) assert.match(f, /Fronte Mare.*Sopra il Mare/, l);
  }
});

test('la frase grande della home: a dieci metri dalla sabbia, e Federico vive ad Alghero, non nelle case', () => {
  for (const l of LINGUE) {
    const frase = leggi(fileDi('home', l)).match(/<p class="frase-grande">([\s\S]*?)<\/p>/)[1];
    assert.match(frase, />Federico<\/a>[^<]*Alghero[^<]*\.<\/span>$/, l);
    assert.equal(frase.match(/<span>[^<]*(?:<a [^>]*>Federico<\/a>[^<]*)?\.<\/span>/g).length, 3, `${l}: ogni frase comincia a capo`);
  }
  assert.match(leggi(fileDi('home', 'it')), /<span>A dieci metri dalla sabbia\.<\/span> <span>Il caffè in terrazza\.<\/span> <span>E per tutto il resto c’è <a [^>]*>Federico<\/a>, che vive qui ad Alghero\.<\/span>/);
});

test('la guida dice quanti posti ci sono, e sono quelli', () => {
  const PAROLE = { en: 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen'.split(' '), it: 'uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto'.split(' ') };
  const COSE = { en: 'tables|places|quiet places|shops|trips|restaurants', it: 'tavoli|posti|gelaterie|gite|ristoranti' };
  const detti = (l, frase) => [...frase.toLowerCase().matchAll(new RegExp(`(?<![\\p{L}\\d])(${PAROLE[l].join('|')}|\\d+) (?:${COSE[l]})(?!\\p{L})`, 'gu'))].map((m) => PAROLE[l].indexOf(m[1]) + 1 || +m[1]);
  const conto = {};
  for (const x of conPosti) {
    const n = (x.luoghi || luoghi.filter((p) => p.c === x.id)).length;
    assert.ok(n > 0, x.id);
    ['en', 'it'].forEach((l, i) => {
      const [, titolo] = leggi(fileDi(x.id, l)).match(/<title>([^<]+)</), [, descrizione] = leggi(fileDi(x.id, l)).match(/<meta name="description" content="([^"]+)"/);
      for (const frase of [x.intro[i], x.apre[i], titolo, descrizione]) for (const q of detti(l, frase)) { assert.equal(q, n, `${x.id}, ${l}: «${frase}» ma i posti sono ${n}`); (conto[x.id] ||= new Set()).add(l); }
    });
  }
  for (const id of ['mangiare', 'colazione', 'tramonti', 'gelato', 'nascosti', 'gite']) assert.equal(conto[id]?.size, 2, `${id}: nessun numero trovato`);
  for (const l of LINGUE) assert.match(leggi(fileDi('guida', l)), new RegExp(`<meta name="description" content="${quantiPosti} `));
  // chi sta in più di un tema si conta una volta sola, dappertutto: anche nella home
  assert.ok(luoghi.length > quantiPosti);
  for (const l of LINGUE) for (const k of ['home', 'guida']) {
    const h = leggi(fileDi(k, l)).replace(/<script[\s\S]*?<\/script>/g, '');
    assert.match(h, new RegExp(`(?<!\\d)${quantiPosti} `), `${k}, ${l}`);
    assert.doesNotMatch(h, new RegExp(`(?<!\\d)${luoghi.length} (?:posti|places|Orte|lieux|adresses|sitios|lugares)`), `${k}, ${l}`);
  }
});

test('la privacy racconta il modulo e la caparra come sono', () => {
  for (const { file } of pagine.filter((p) => p.k === 'privacy')) {
    const h = leggi(file);
    for (const x of ['ToDo Host', 'Supabase', 'Resend', 'Apple', 'Google', 'https://stripe.com/privacy', 'Stripe Payments Europe']) assert.ok(h.includes(x), `${file}: manca ${x}`);
  }
  const vercel = JSON.parse(leggi('vercel.json'));
  assert.deepEqual(vercel.regions, ['arn1'], 'la pagina dice che il server è a Stoccolma');
  const s = leggi('_sorgenti/sito.js');
  assert.match(s, /const M = \{ email: '', telefono: '', testo: '' \};/);
  assert.match(s, /const fermo = \(\) => \(\{ \.\.\.S,/, 'nella memoria del browser va S, dove email, telefono e messaggio non ci sono');
});

test('la chiave per Bing è la stessa nel file pubblico e nell’avviso', () => {
  const chiave = (leggi('.github/workflows/avviso-motori.yml').match(/CHIAVE: ([0-9a-f]{32})\n/) || [])[1];
  assert.ok(chiave);
  assert.equal(leggi(`${chiave}.txt`), chiave);
});

test('l’indirizzo di ogni foto cambia quando cambia la foto', () => {
  const vera = new Map();
  const impronta = (f) => { if (!vera.has(f)) vera.set(f, crypto.createHash('sha256').update(fs.readFileSync(path.join(RADICE, 'foto', f))).digest('hex').slice(0, 6)); return vera.get(f); };
  const guai = new Set();
  let viste = 0;
  for (const file of [...pagine.map((p) => p.file), ...LINGUE.map((l) => `script/sito-${l}.js`), 'sitemap.xml']) {
    for (const m of leggi(file).matchAll(/\/foto\/([\w/-]+\.webp)(?:\?v=([0-9a-f]+))?/g)) { viste++; if (m[2] !== impronta(m[1])) guai.add(`${file}: ${m[0]}`); }
  }
  assert.ok(viste > 1000, `solo ${viste} foto trovate`);
  assert.deepEqual([...guai].slice(0, 10), [], 'rilancia node _sorgenti/genera.mjs');
});

test('gli annunci Airbnb: ognuno nei dati per Google della sua casa, mai come link da toccare', () => {
  const numeri = case_.map((c) => c.annuncio);
  for (const c of case_) assert.match(c.annuncio || '', /^\d{8,19}$/, `${c.nome}: manca il numero dell'annuncio`);
  assert.equal(new Set(numeri).size, case_.length, 'due case hanno lo stesso annuncio');
  for (const { k, l, file } of pagine) {
    const html = leggi(file);
    assert.doesNotMatch(html, /<a\b[^>]*href="[^"]*airbnb\./i, `${file}: un link manda gli ospiti su Airbnb`);
    const dati = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'] || []);
    for (const n of dati.filter((x) => x['@type'] === 'VacationRental' && x.identifier)) {
      const c = case_.find((x) => x.cin === n.identifier);
      assert.deepEqual(n.sameAs, [`https://www.airbnb.it/rooms/${c.annuncio}`], `${file} (${k}, ${l}): ${c.nome} ha l'annuncio di un'altra casa`);
    }
    if (case_.some((c) => c.id === k)) assert.equal(html.split('airbnb.it/rooms/').length - 1, 1, `${file}: un solo annuncio, il suo`);
  }
});

test('ogni casa mostra il suo voto, e quello che può deludere si legge prima di prenotare', () => {
  const T = { // ascensore, fino a dove arriva all'Attico, auto piccola, animali di piccola taglia
    en: ['elevator', 'to the fifth', 'for a small car', 'Small pets'],
    it: ['ascensore', 'fino al quinto', 'per un’auto piccola', 'animali di piccola taglia'],
    de: ['Aufzug', 'bis zum fünften', 'für ein kleines Auto', 'Kleine Haustiere'],
    fr: ['ascenseur', 'jusqu’au cinquième', 'pour une petite voiture', 'animaux de petite taille'],
    es: ['ascensor', 'hasta la quinta', 'para un coche pequeño', 'mascotas pequeñas'],
    pl: ['winda', 'do piątego', 'na\u0020mały samochód', 'Małe zwierzęta'],
  };
  const pezzo = (h, inizio, fine) => { const i = h.indexOf(inizio); assert.ok(i > 0, inizio); return h.slice(i, h.indexOf(fine, i)); };
  for (const l of LINGUE) {
    const [ascensore, quinto, auto, taglia] = T[l];
    const confronto = leggi(fileDi('case', l));
    const spazi = +confronto.match(/\.confronto ul\s*\{[^}]*grid-template-rows:\s*auto repeat\((\d+),/)[1];
    for (const c of case_) {
      assert.equal(pezzo(confronto, `<li data-di="${c.id}">`, '</dl>').split('<dt>').length - 1, spazi, `${l}: le ultime righe del confronto si sovrappongono`);
      const h = leggi(fileDi(c.id, l)), dati = pezzo(h, '<ul class="dati">', '</ul>'), voto = pezzo(h, '<p class="voto-casa">', '</p>');
      const colonna = pezzo(confronto, `<li data-di="${c.id}">`, '</dl>');
      const [n, r] = [l === 'en' ? String(c.voto) : String(c.voto).replace('.', ','), String(c.recensioni)];
      assert.ok(c.voto >= 1 && c.voto <= 5 && c.recensioni > 0, c.nome);
      for (const x of [voto, colonna]) assert.ok(x.includes(`${n} `) && x.includes(r), `${l}, ${c.nome}: il voto non è il suo`);
      for (const x of [dati, colonna]) { assert.ok(x.includes(ascensore), `${l}, ${c.nome}: manca l'ascensore`); assert.equal(x.includes(quinto), c.id === 'attico', `${l}, ${c.nome}: dove arriva l'ascensore`); }
      const compreso = pezzo(h, 'class="compreso-liste"', '</section>');
      for (const x of [compreso, colonna]) assert.equal(x.includes(auto), c.id === 'sky', `${l}, ${c.nome}: il garage di Sky va bene per un'auto piccola`);
      assert.equal(compreso.includes(taglia), c.animali === 'piccoli', `${l}, ${c.nome}: animali`);
    }
  }
  assert.deepEqual(case_.filter((c) => c.animali === 'piccoli').map((c) => c.id), ['sea']);
});
