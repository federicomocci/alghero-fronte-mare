/**
 * Prove del modulo «Invia la richiesta», con un'app finta: che cosa arriva all'app, che cosa legge chi scrive
 * quando qualcosa è cambiato o si guasta, e che né il link né i dati di chi scrive escano da dove devono stare.
 *
 *   npm install && node --test "_sorgenti/prove/*.test.mjs"
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { CASE, REGOLE, conto as contoServer } from '../../api/_prezzi.mjs';
import { readFileSync } from 'node:fs';
import handler, { LIMITI, dividi, leggiModulo, passa } from '../../api/richiesta.mjs';
import { linea } from '../../api/_comune.mjs';
import { aIso, conto, daIso, oggiAdAlghero } from '../calcoli.mjs';
import { case_, regolePrezzo } from '../dati.mjs';

const leggiFile = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const OGGI = oggiAdAlghero();
const fra = (n) => aIso(OGGI + n);
const finto = (c) => `https://app.invalid/notti/${Buffer.from(c).toString('hex').padStart(40, '0')}`;
const env = Object.fromEntries(Object.entries(CASE).map(([id, c]) => [c.variabile, finto(id)]));
const casaDelLink = (u) => Object.keys(CASE).find((id) => u.startsWith(finto(id)));

/** Un'app finta: ogni notte costa 100, `prezzi[casa][giorno]` la cambia ('occupata', null o un numero), `risponde` decide che cosa dire alla richiesta */
function app({ prezzi = {}, risponde = () => [200, { ricevuta: true }] } = {}) {
  const arrivate = [];
  const chiama = async (u, o = {}) => {
    const casa = casaDelLink(u);
    if (o.method === 'POST') {
      assert.equal(u, `${finto(casa)}/richiesta`);
      arrivate.push({ casa, ...JSON.parse(o.body) });
      const [codice, corpo] = await risponde(casa, arrivate.length);
      return new Response(typeof corpo === 'string' ? corpo : JSON.stringify(corpo), { status: codice });
    }
    const notti = Array.from({ length: 365 }, (_, i) => {
      const v = prezzi[casa]?.[fra(i)];
      return v === 'occupata' ? { data: fra(i), stato: 'occupata', prezzo: null } : { data: fra(i), stato: 'libera', prezzo: v === undefined ? 100 : v };
    });
    return Response.json({ versione: 1, appartamento: CASE[casa].nome, aggiornato_il: new Date().toISOString(), valuta: 'EUR', notti });
  };
  return { arrivate, chiama };
}
const memoria = () => { const m = new Map(); return { m, scrivi: async (c, r) => void m.set(c, r) }; };
const modulo = (cambia = {}) => ({
  casa: 'fronte', arrivo: fra(30), partenza: fra(34), adulti: 2, bambini: 1, animali: false, lingua: 'en', totale: 360,
  nome: ' Anna Smith ', email: ' anna@example.com ', telefono: '+1 (555) 123-4567', testo: ' Late arrival. ', ...cambia,
});
/** Zittisce i registri e li restituisce, per controllare che cosa ci finisce */
async function registri(f) {
  const veri = ['warn', 'error'].map((k) => [k, console[k]]);
  const righe = [];
  for (const [k] of veri) console[k] = (...x) => righe.push(x.join(' '));
  try { return [await f(), righe]; } finally { for (const [k, v] of veri) console[k] = v; }
}
const prova = (cambia, a, altro = {}) => registri(() => passa(leggiModulo(modulo(cambia)), { env, chiama: a.chiama, memoria: memoria(), troppi: async () => false, ip: '203.0.113.7', ...altro }));

test('server e pagina fanno lo stesso conto, con le stesse regole e gli stessi posti letto', () => {
  assert.deepEqual(REGOLE, { minNotti: regolePrezzo.minNotti, settimana: regolePrezzo.settimana });
  for (const c of case_) assert.equal(CASE[c.id].posti, c.posti, c.id);
  let seme = 7;
  const caso = (n) => { seme = (seme * 48271) % 2147483647; return seme % n; };
  const primo = OGGI;
  const notti = Array.from({ length: 365 }, () => (caso(20) === 0 ? 0 : caso(25) === 0 ? null : 40 + caso(400)));
  let conPrezzo = 0;
  for (let i = 0; i < 4000; i++) {
    const da = primo + caso(360);
    const a = da + 3 + caso(12);
    const s = contoServer({ primo: aIso(primo), notti }, aIso(da), aIso(a));
    const p = conto({ primo, notti }, da, a, regolePrezzo);
    const libere = a <= primo + 365 && notti.slice(da - primo, a - primo).every((v) => v !== 0);
    assert.equal(s.libere, libere, `${aIso(da)} ${aIso(a)}`);
    if (!libere) continue;
    assert.equal(s.totale, p.totale, `${aIso(da)} ${aIso(a)}`);
    if (s.totale !== null) conPrezzo++;
  }
  assert.ok(conPrezzo > 500, `solo ${conPrezzo} soggiorni confrontati`);
});

test('la richiesta arriva all’app come l’app la vuole', async () => {
  const a = app();
  const m = memoria();
  const [r] = await prova({}, a, { memoria: m });
  assert.deepEqual(r, { esito: 'ricevuta' });
  const [{ impronta, ...x }] = a.arrivate;
  assert.deepEqual(x, {
    casa: 'fronte', data_checkin: fra(30), data_checkout: fra(34), num_adulti: 2, num_bambini: 1, ospite_nome: 'Anna Smith', ospite_email: 'anna@example.com',
    ospite_telefono: '+15551234567', note: 'Late arrival.', totale: 360, lingua: 'en', animale: false,
  });
  assert.match(impronta, /^[0-9a-f]{32}$/);
  const { notti } = m.m.get('fronte');
  assert.deepEqual(notti.slice(28, 36), [90, 90, 0, 0, 0, 0, 90, 90], 'le notti chieste sul sito sono già occupate');
});

test('se la carta funziona, con la richiesta parte anche quanto è la caparra e dove si paga', async () => {
  const conChiave = { ...env, CHIAVE_STRIPE: ['rk', 'live', 'Finta'.repeat(5)].join('_') };
  const due = app();
  await prova({ casa: 'due', adulti: 4, lingua: 'fr', totale: 720 }, due, { env: conChiave });
  assert.deepEqual(due.arrivate.map((x) => [x.casa, x.caparra]), ['fronte', 'sopra'].map((c) => [c, { percento: 30, pagina: `https://www.algherofrontemare.it/fr/arrhes#${c}-` }]));
  const senza = app();
  await prova({}, senza);
  assert.ok(!('caparra' in senza.arrivate[0]), 'senza la chiave il messaggio di conferma non deve promettere un link che non va');
});

test('dal sito in polacco: all’app si dice inglese, che lei sa scrivere, e la caparra resta in polacco', async () => {
  const conChiave = { ...env, CHIAVE_STRIPE: ['rk', 'live', 'Finta'.repeat(5)].join('_') };
  const a = app();
  const testo = 'x'.repeat(800);
  const [r] = await prova({ casa: 'due', adulti: 4, lingua: 'pl', totale: 720, testo }, a, { env: conChiave });
  assert.deepEqual(r, { esito: 'ricevuta' });
  for (const x of a.arrivate) {
    assert.equal(x.lingua, 'en');
    assert.equal(x.caparra.pagina, `https://www.algherofrontemare.it/pl/zadatek#${x.casa}-`);
    assert.match(x.note, /^Chiede insieme [^\n]+\n\nHa letto il sito in polacco[^\n]+\n\nx{800}$/);
    assert.ok(x.note.length <= 1000, `la nota è di ${x.note.length} caratteri: l’app ne vuole al massimo 1000`);
  }
});

test('una notte senza prezzo: la richiesta parte lo stesso, con il prezzo da concordare', async () => {
  const a = app({ prezzi: { fronte: { [fra(31)]: null } } });
  const [r] = await prova({ totale: null }, a);
  assert.equal(r.esito, 'ricevuta');
  assert.equal(a.arrivate[0].totale, null);
});

test('le due case insieme: due richieste, ognuna con il suo totale e i suoi ospiti, e lo dicono', async () => {
  const a = app({ prezzi: { sopra: Object.fromEntries([30, 31, 32, 33].map((i) => [fra(i), 200])) } });
  const [r] = await prova({ casa: 'due', adulti: 4, bambini: 2, totale: 360 + 720 }, a);
  assert.equal(r.esito, 'ricevuta');
  assert.deepEqual(a.arrivate.map((x) => [x.casa, x.num_adulti, x.num_bambini, x.totale]), [['fronte', 3, 1, 360], ['sopra', 1, 1, 720]]);
  for (const x of a.arrivate) assert.equal(x.note, 'Chiede insieme Alghero Fronte Mare e Alghero Sopra il Mare. In tutto: adulti 4, bambini 2.\n\nLate arrival.');
  assert.equal(a.arrivate[0].impronta, a.arrivate[1].impronta);
});

test('in due case si dorme sempre con almeno un adulto per casa, e mai in più dei posti', () => {
  const due = [CASE.fronte, CASE.sopra];
  for (let ad = 1; ad <= 8; ad++) for (let b = 0; b <= 8; b++) {
    const g = dividi(ad, b, due);
    if (ad < 2 || ad + b > 8) { assert.equal(g, null, `${ad}+${b}`); continue; }
    assert.ok(g, `${ad}+${b}`);
    assert.equal(g[0][0] + g[1][0], ad);
    assert.equal(g[0][1] + g[1][1], b);
    g.forEach(([x, y], i) => assert.ok(x >= 1 && y >= 0 && x + y <= due[i].posti, `${ad}+${b}: ${g}`));
  }
});

for (const [che, prezzi] of [['il prezzo è un altro', { fronte: { [fra(31)]: 120 } }], ['una notte non ha più un prezzo', { fronte: { [fra(33)]: null } }]]) {
  test(`${che}: non parte niente, e la pagina riceve i prezzi di adesso`, async () => {
    const a = app({ prezzi });
    const [r] = await prova({}, a);
    assert.equal(r.esito, 'cambiata');
    assert.equal(a.arrivate.length, 0);
    assert.deepEqual(r.prezzi.map((p) => [p.casa, p.notti.length]), [['fronte', 365]]);
    assert.ok(!JSON.stringify(r).includes('app.invalid'));
  });
}

for (const [dice, codice] of [['le notti sono di un altro', 409], ['troppe richieste', 429]]) {
  test(`una notte risulta presa, e l’app risponde «${dice}»: la pagina riceve le notti di adesso`, async () => {
    const a = app({ prezzi: { fronte: { [fra(33)]: 'occupata' } }, risponde: () => [codice, { error: dice }] });
    const [r] = await prova({}, a);
    assert.equal(r.esito, 'cambiata');
    assert.deepEqual(a.arrivate.map((x) => x.totale), [null], 'mai un totale che il server non ha potuto rifare');
    assert.equal(r.prezzi[0].notti[33], 0);
  });
}

test('la risposta di prima si è persa: chi riprova legge «ricevuta», non che gli hanno preso le notti', async () => {
  const mie = Object.fromEntries([30, 31, 32, 33].map((i) => [fra(i), 'occupata'])); // le ha occupate la sua prima richiesta
  const una = app({ prezzi: { fronte: mie } });
  assert.deepEqual((await prova({}, una))[0], { esito: 'ricevuta' });
  // della coppia era arrivata solo la prima: riprovando arriva anche la seconda, col suo totale
  const due = app({ prezzi: { fronte: mie } });
  assert.deepEqual((await prova({ casa: 'due', adulti: 4, bambini: 0, totale: 720 }, due))[0], { esito: 'ricevuta' });
  assert.deepEqual(due.arrivate.map((x) => [x.casa, x.totale]), [['fronte', null], ['sopra', 360]]);
});

test('una notte risulta presa e l’app non risponde: può averla presa questa stessa richiesta, quindi non si dice «occupata»', async () => {
  const [r] = await prova({}, app({ prezzi: { fronte: { [fra(33)]: 'occupata' } }, risponde: () => [503, { error: 'Riprova.' }] }));
  assert.deepEqual(r, { esito: 'incerta' });
});

test('della coppia una casa è stata presa da un altro: l’altra non parte da sola', async () => {
  const a = app({ prezzi: { sopra: { [fra(31)]: 'occupata' } }, risponde: () => [409, { error: 'x' }] });
  const [r] = await prova({ casa: 'due', adulti: 4, bambini: 0, totale: 720 }, a);
  assert.equal(r.esito, 'cambiata');
  assert.deepEqual(a.arrivate.map((x) => x.casa), ['sopra']);
});

test('prese da un altro nello stesso istante: lo dice l’app, e si rileggono le notti', async () => {
  const [r] = await prova({}, app({ risponde: () => [409, { error: 'Le date selezionate non sono disponibili. Scegli altre date.' }] }));
  assert.equal(r.esito, 'cambiata');
  assert.equal(r.prezzi.length, 1);
});

for (const [che, risponde] of [
  ['404, un’app che non sa ricevere', () => [404, '<html>']], ['405', () => [405, '']], ['400', () => [400, { error: 'Massimo 2 ospiti per questo appartamento' }]],
  ['429', () => [429, { error: 'Troppe richieste.' }]],
]) {
  test(`${che}: di sicuro non è arrivata, e non si insiste`, async () => {
    const a = app({ risponde });
    const [r, righe] = await prova({}, a);
    assert.deepEqual(r, { esito: 'fallita' });
    assert.equal(a.arrivate.length, 1);
    assert.equal(righe.length, 1);
    assert.match(righe[0], /^\[richiesta\] Alghero Fronte Mare: non è partita \(4/);
    assert.doesNotMatch(righe[0], /app\.invalid|Anna|example\.com|555|Late/);
  });
}

const GUASTI = [
  ['503', () => [503, { error: 'Riprova.' }]], ['504, tagliata mentre salvava', () => [504, '<html>']], ['200 ma non è la sua risposta', () => [200, '<html>']],
  ['rete giù', () => { throw new TypeError('fetch failed https://app.invalid/segreto'); }], ['troppo lenta', () => { throw new DOMException('tempo scaduto', 'TimeoutError'); }],
];
for (const [che, risponde] of GUASTI) {
  test(`${che}: può averla salvata, quindi si rimanda da sola; se non va resta «incerta»`, async () => {
    const a = app({ risponde });
    const [r, righe] = await prova({}, a);
    assert.deepEqual(r, { esito: 'incerta' });
    assert.equal(a.arrivate.length, 2);
    assert.deepEqual(a.arrivate[0], a.arrivate[1], 'identica: è così che l’app la riconosce');
    assert.match(righe.join('\n'), /^\[richiesta\] Alghero Fronte Mare: non si sa se è arrivata \(.+\), si riprova\n\[richiesta\] Alghero Fronte Mare: non si sa se è arrivata \([^)]+\)$/);
    assert.doesNotMatch(righe.join('\n'), /app\.invalid|Anna|example\.com|555|Late/);

    const poi = app({ risponde: (casa, volta) => (volta === 1 ? risponde() : [200, { ricevuta: true }]) });
    assert.deepEqual((await prova({}, poi))[0], { esito: 'ricevuta' });
  });
}

test('finito il tempo non si riprova: la pagina deve ricevere una risposta prima di stancarsi', async () => {
  const vera = Date.now;
  try {
    const a = app({ risponde: () => { const t = vera() + 77_000; Date.now = () => t; return [503, '']; } });
    const [r] = await prova({}, a);
    assert.deepEqual(r, { esito: 'incerta' });
    assert.equal(a.arrivate.length, 1);
  } finally { Date.now = vera; }
  const pagina = Number(leggiFile('_sorgenti/sito.js').match(/method: 'POST'.*AbortSignal\.timeout\((\d+)\)/)[1]);
  const server = Number(leggiFile('api/richiesta.mjs').match(/const ENTRO = (\d+) \* 1000;/)[1]) * 1000;
  assert.ok(pagina >= server + 10_000, `la pagina aspetta ${pagina}, il server ${server}`);
});

test('della coppia arriva solo la prima: chi scrive lo sa, e riprovando non ne arriva una terza', async () => {
  for (const no of [() => [503, ''], () => [429, { error: 'Troppe richieste.' }]]) {
    const [r] = await prova({ casa: 'due', adulti: 5, bambini: 0, totale: 720 }, app({ risponde: (casa) => (casa === 'fronte' ? [200, { ricevuta: true }] : no()) }));
    assert.deepEqual(r, { esito: 'meta', arrivata: 'fronte' });
  }
});

test('della coppia arriva la prima, e la seconda la prende un altro nello stesso istante: lo si dice, con le notti di adesso', async () => {
  const a = app({ risponde: (casa) => (casa === 'fronte' ? [200, { ricevuta: true }] : [409, { error: 'x' }]) });
  const [r] = await prova({ casa: 'due', adulti: 5, bambini: 0, totale: 720 }, a);
  assert.deepEqual([r.esito, r.arrivata, r.prezzi.map((p) => p.casa)], ['cambiata', 'fronte', ['fronte', 'sopra']]);
  assert.equal(a.arrivate.length, 2);
});

test('della coppia non si sa della prima: la seconda non parte, e si riprova con tutte e due', async () => {
  const a = app({ risponde: () => [503, ''] });
  const [r] = await prova({ casa: 'due', adulti: 5, bambini: 0, totale: 720 }, a);
  assert.deepEqual(r, { esito: 'incerta' });
  assert.deepEqual(a.arrivate.map((x) => x.casa), ['fronte', 'fronte']);
});

test('l’app non risponde nemmeno per i prezzi, o i link mancano: «fallita»', async () => {
  const [r] = await prova({}, { chiama: async () => new Response('', { status: 503 }) });
  assert.deepEqual(r, { esito: 'fallita' });
  const [s] = await prova({}, app(), { env: {} });
  assert.deepEqual(s, { esito: 'fallita' });
});

test('troppi invii dalla stessa connessione: l’app non si disturba', async () => {
  const [r] = await prova({}, { chiama: async () => assert.fail('non doveva chiamare') }, { troppi: async () => true });
  assert.deepEqual(r, { esito: 'fallita' });
});

test('la stessa connessione ha la stessa impronta, e l’indirizzo non si ricava', async () => {
  const di = async (ip) => { const a = app(); await prova({}, a, { ip }); return a.arrivate[0].impronta; };
  assert.equal(await di('203.0.113.7'), await di('::ffff:203.0.113.7'));
  assert.notEqual(await di('203.0.113.7'), await di('203.0.113.8'));
  assert.equal(await di('2001:db8:1:2:aaaa::1'), await di('2001:db8:1:2:bbbb:0:0:9'));
  assert.notEqual(await di('2001:db8:1:2::1'), await di('2001:db8:1:3::1'));
  assert.equal(linea('2001:db8::1'), '2001:db8:0:0');
  assert.equal(linea('::1'), '0:0:0:0');
  assert.equal(linea(''), '');
});

test('il modulo si controlla prima di chiamare l’app', () => {
  assert.ok(leggiModulo(modulo()));
  assert.ok(leggiModulo(modulo({ telefono: undefined, testo: undefined, totale: null, bambini: 0 })));
  for (const [k, ...v] of [
    ['casa', 'castello', 'toString', undefined, null], ['arrivo', fra(0), fra(-1), '2027-02-30', 'domani', 20270610, undefined], ['partenza', fra(32), fra(30), fra(61), '9999-12-31', undefined],
    ['adulti', 0, 9, 1.5, '2', undefined], ['bambini', -1, 9, '1', null], ['animali', 'no', undefined], ['lingua', 'pt', undefined], ['totale', '360', 12.5, NaN, undefined],
    ['nome', '', ' A ', 'x'.repeat(101), 5, undefined], ['email', '', 'anna', 'anna@example', 'a b@example.com', `${'x'.repeat(250)}@example.com`, undefined], ['telefono', 5], ['testo', 'x'.repeat(801), {}],
  ]) for (const x of v) assert.equal(leggiModulo(modulo({ [k]: x })), null, `${k}: ${String(x).slice(0, 30)}`);
  for (const x of [null, 'ciao', 5, []]) assert.equal(leggiModulo(x), null);
  assert.ok(leggiModulo(modulo({ partenza: fra(60) })), 'trenta notti si possono chiedere');
  assert.ok(leggiFile('_sorgenti/sito.js').includes(`S.a - S.da <= ${LIMITI.notti} &&`), 'il modulo compare solo dove il server lo accetta');
});

test('il telefono arriva in cifre, e uno che non lo è si lascia fuori', () => {
  const di = (telefono) => leggiModulo(modulo({ telefono })).telefono;
  assert.equal(di('+49 (0) 151 1234 5678'), '+4915112345678');
  assert.equal(di('0039 347.123.45.67'), '00393471234567');
  assert.equal(di('347 1234567'), '3471234567');
  for (const x of ['', 'chiamami', '123', '1'.repeat(30)]) assert.equal(di(x), '', x);
});

/* ------------------------------------------------------ l'indirizzo, come lo vede il browser */

test('/api/richiesta: codici, corpo troppo lungo, niente link nelle risposte', async () => {
  const s = http.createServer(handler).listen(0);
  await new Promise((r) => s.once('listening', r));
  const via = `http://127.0.0.1:${s.address().port}/api/richiesta`;
  const vera = globalThis.fetch;
  const a = app();
  globalThis.fetch = async (u, o) => (String(u) === via ? vera(u, o) : a.chiama(String(u), o));
  const prima = { ...process.env };
  Object.assign(process.env, env);
  const manda = (corpo, tipo = 'application/json') => vera(via, { method: 'POST', headers: { 'content-type': tipo }, body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) });
  try {
    const [, righe] = await registri(async () => {
      const g = await vera(via);
      assert.deepEqual([g.status, g.headers.get('allow')], [405, 'POST']);
      assert.equal((await manda(modulo(), 'text/plain')).status, 415);
      assert.equal((await manda('{')).status, 400);
      assert.equal((await manda(modulo({ email: 'no' }))).status, 400);
      assert.equal((await manda(modulo({ testo: 'x'.repeat(20000) })).catch(() => ({ status: 400 }))).status, 400);
      const ok = await manda(modulo());
      assert.deepEqual([ok.status, ok.headers.get('cache-control'), ok.headers.get('x-robots-tag'), await ok.json()], [200, 'no-store', 'noindex', { esito: 'ricevuta' }]);
      const no = await manda(modulo({ totale: 1 }));
      const testo = await no.text();
      assert.equal(no.status, 409);
      assert.ok(testo.includes('"esito":"cambiata"') && !testo.includes('app.invalid'));
    });
    assert.ok(!righe.join('\n').includes('app.invalid'));
    assert.equal(a.arrivate.length, 1);
  } finally { globalThis.fetch = vera; s.close(); for (const k of Object.keys(env)) if (!(k in prima)) delete process.env[k]; }
});
