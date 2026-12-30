/**
 * Prove dei prezzi letti dall'app, con un'app finta.
 *
 *   npm install && node --test "_sorgenti/prove/*.test.mjs"
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { CASE, SCONTO, chiedi, leggi } from '../../api/_prezzi.mjs';
import prezzi from '../../api/prezzi.mjs';
import chiedeLApp, { leggiDomanda, soggiorno } from '../../api/soggiorno.mjs';
import stato from '../../api/stato.mjs';
import cambio from '../../api/cambio.mjs';
import { case_, regolePrezzo } from '../dati.mjs';

const ORA = 3600 * 1000;
const finto = (c) => `https://app.invalid/notti/${Buffer.from(c).toString('hex').padStart(40, '0')}`;
const env = Object.fromEntries(Object.entries(CASE).map(([id, c]) => [c.variabile, finto(id)]));
const giorni = (da, n) => Array.from({ length: n }, (_, i) => new Date(Date.parse(da) + i * 864e5).toISOString().slice(0, 10));
const risposta = (nome, cambia = {}) => ({
  versione: 1, appartamento: nome, aggiornato_il: '2026-12-24T09:00:00.000Z', valuta: 'EUR',
  notti: giorni('2026-12-24', 365).map((data, i) => (i % 5 === 0 ? { data, stato: 'occupata', prezzo: null } : { data, stato: 'libera', prezzo: i % 7 === 0 ? null : 95 + i })),
  ...cambia,
});
const di = (codice, corpo, h) => async () => new Response(typeof corpo === 'string' ? corpo : JSON.stringify(corpo), { status: codice, headers: h });
const memoria = () => { const m = new Map(); return { m, leggi: async (c) => m.get(c) ?? null, scrivi: async (c, r) => void m.set(c, r), togli: async (c) => void m.delete(c) }; };

test('risposta buona: 10% in meno, occupata 0, senza prezzo null', async () => {
  const { esito, risposta: r } = await chiedi('fronte', { env, chiama: di(200, risposta('Alghero Fronte Mare')) });
  assert.equal(esito, 'ok');
  assert.equal(r.primo, '2026-12-24');
  assert.equal(r.notti.length, 365);
  assert.deepEqual(r.notti.slice(0, 8), [0, 86, 87, 88, 89, 0, 91, null]); // 96→86,4 97→87,3 98→88,2 99→89,1 101→90,9
  assert.ok(!JSON.stringify(r).includes('app.invalid'));
});

test('404: il link è cambiato o spento, e i dati di prima non tornano', async () => {
  const m = memoria();
  await leggi('fronte', { env, memoria: m, adesso: () => 0, chiama: di(200, risposta('Alghero Fronte Mare')) });
  assert.equal(m.m.size, 1);
  assert.equal((await leggi('fronte', { env, memoria: m, adesso: () => ORA, chiama: di(404, { error: 'x' }) })).esito, 'link');
  assert.equal(m.m.size, 0);
  assert.equal((await leggi('fronte', { env, memoria: m, adesso: () => 2 * ORA, chiama: di(503, {}) })).esito, 'riprova');
});

for (const [nome, chiama] of [
  ['429', di(429, {}, { 'retry-after': '30' })], ['503', di(503, {})], ['500', di(500, '<html>')], ['pagina al posto dei dati', di(200, '<html>')],
  ['rete giù', async (u) => { throw new TypeError(`fetch failed ${u}`); }],
  ['troppo lenta', async () => { throw new DOMException('tempo scaduto', 'TimeoutError'); }],
  ['una notte che manca', async () => { const r = risposta('Alghero Fronte Mare'); r.notti.splice(40, 1); return Response.json(r); }],
  ['uno stato mai visto', async () => { const r = risposta('Alghero Fronte Mare'); r.notti[3].stato = 'forse'; return Response.json(r); }],
  ['un prezzo a zero', async () => { const r = risposta('Alghero Fronte Mare'); r.notti[3].prezzo = 0; return Response.json(r); }],
]) {
  test(`${nome}: vale l'ultima buona, per 24 ore al massimo`, async () => {
    const m = memoria();
    await leggi('fronte', { env, memoria: m, adesso: () => 0, chiama: di(200, risposta('Alghero Fronte Mare')) });
    const dopo = (ore) => leggi('fronte', { env, memoria: m, adesso: () => ore * ORA, chiama });
    const a = await dopo(23.9);
    assert.equal(a.esito, 'ultima');
    assert.equal(a.risposta.letta_il, new Date(0).toISOString());
    assert.equal((await dopo(24)).esito, 'riprova');
    assert.ok(!JSON.stringify(await dopo(30)).includes('app.invalid'), 'il link non esce nemmeno negli errori');
  });
}

test('due link scambiati: la casa non mostra i prezzi di un\'altra', async () => {
  const r = await chiedi('sky', { env, chiama: di(200, risposta('Orti 36 SEA Suite')) });
  assert.deepEqual(r, { esito: 'scambiato', trovato: 'Orti 36 SEA Suite' });
  assert.equal((await chiedi('sky', { env, chiama: di(200, risposta(' orti 36  sky suite')) })).esito, 'ok', 'maiuscole e spazi non contano');
});

test('risposta di una versione nuova o in un\'altra valuta: non si indovina', async () => {
  assert.equal((await chiedi('fronte', { env, chiama: di(200, risposta('Alghero Fronte Mare', { versione: 2 })) })).esito, 'versione');
  assert.equal((await chiedi('fronte', { env, chiama: di(200, risposta('Alghero Fronte Mare', { valuta: 'USD' })) })).esito, 'versione');
});

test('variabile vuota o incollata male: non si chiama nessuno', async () => {
  const mai = async () => assert.fail('non doveva chiamare');
  for (const v of [undefined, '', 'ciao', 'http://app.invalid/x/' + '0'.repeat(40), 'https://app.invalid/x/123']) {
    assert.equal((await chiedi('fronte', { env: { PREZZI_FRONTE_MARE: v }, chiama: mai })).esito, 'manca');
  }
});

test('entro cinque minuti non si disturba di nuovo l\'app', async () => {
  const m = memoria(); let n = 0;
  const chiama = async () => { n++; return Response.json(risposta('Alghero Fronte Mare')); };
  await leggi('fronte', { env, memoria: m, adesso: () => 0, chiama });
  await leggi('fronte', { env, memoria: m, adesso: () => 4 * 60e3, chiama });
  assert.equal(n, 1);
  await leggi('fronte', { env, memoria: m, adesso: () => 6 * 60e3, chiama });
  assert.equal(n, 2);
});

/* ------------------------------------------------------ gli indirizzi, come li vede il browser */

const veroFetch = globalThis.fetch;
async function conServer(gestore, app, prova) {
  const s = http.createServer(gestore).listen(0); await new Promise((r) => s.once('listening', r));
  const base = `http://127.0.0.1:${s.address().port}`;
  const zitti = ['warn', 'error'].map((k) => { const v = console[k]; const righe = []; console[k] = (...x) => righe.push(x.join(' ')); return () => { console[k] = v; return righe; }; });
  globalThis.fetch = async (u, o) => (String(u).startsWith(base) ? veroFetch(u, o) : app(String(u)));
  Object.assign(process.env, env);
  try { await prova((p, o) => veroFetch(base + p, o)); } finally { globalThis.fetch = veroFetch; s.close(); }
  return zitti.flatMap((f) => f());
}

test('/api/prezzi: codici, durata delle copie, niente link nei registri', async () => {
  let app = di(200, risposta('Alghero Fronte Mare'));
  const registri = await conServer(prezzi, (u) => app(u), async (vai) => {
    assert.equal((await vai('/api/prezzi?casa=castello')).status, 404);
    assert.equal((await vai('/api/prezzi')).status, 404);
    assert.equal((await vai('/api/prezzi?casa=fronte', { method: 'POST' })).status, 405);

    const r = await vai('/api/prezzi?casa=fronte');
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('x-robots-tag'), 'noindex');
    const c = Object.fromEntries(r.headers.get('cache-control').split(', ').map((x) => x.split('=')).filter((x) => x[1]).map(([k, v]) => [k, +v]));
    assert.ok(c['s-maxage'] + Math.max(c['stale-while-revalidate'], c['stale-if-error']) <= 86400, 'mai oltre le 24 ore');
    assert.equal((await r.json()).stato, 'ok');

    app = di(404, { error: 'Link non trovato.' });
    const k = await vai('/api/prezzi?casa=sopra');
    assert.deepEqual([k.status, await k.json()], [200, { casa: 'sopra', stato: 'link' }]);

    app = di(503, {});
    const g = await vai('/api/prezzi?casa=attico');
    assert.deepEqual([g.status, g.headers.get('cache-control')], [500, 'no-store']);
  });
  assert.ok(registri.some((x) => x.includes('Sopra il Mare: link')));
  assert.ok(!registri.join('\n').includes('app.invalid'));
});

test('/api/stato: dice in chiaro che cosa fare, senza mostrare i link', async () => {
  const nomi = { [finto('fronte')]: di(200, risposta('Alghero Fronte Mare')), [finto('sopra')]: di(404, {}), [finto('attico')]: di(503, {}) };
  await conServer(stato, (u) => (nomi[u] || di(200, risposta('Attico Vista Mare')))(), async (vai) => {
    const r = await vai('/api/stato');
    const t = await r.text();
    assert.equal(r.status, 500);
    assert.match(t, /Alghero Fronte Mare: tutto bene\. 365 notti: 292 libere/);
    assert.match(t, /Sopra il Mare: IL LINK NON VALE PIÙ.*PREZZI_SOPRA_IL_MARE/);
    assert.match(t, /SKY Suite: LINK SCAMBIATO.*Attico Vista Mare/);
    assert.match(t, /Attico Vista Mare: L'APP NON RISPONDE \(503\) e non c'è una lettura delle ultime 24 ore/);
    assert.ok(!t.includes('app.invalid') && !/[0-9a-f]{40}/.test(t));
  });
  await conServer(stato, (u) => di(200, risposta(Object.values(CASE).find((c) => env[c.variabile] === u).nome))(), async (vai) => assert.equal((await vai('/api/stato')).status, 200));
});

test('/api/stato: se l\'app non sa ricevere le richieste del modulo lo dice, un guasto passeggero invece no', async () => {
  const con = (codice) => (u) => (u.endsWith('/richiesta') ? di(codice, '') : di(200, risposta(Object.values(CASE).find((c) => env[c.variabile] === u).nome)))();
  for (const [codice, esito, testo] of [[405, 200, /Modulo delle richieste: tutto bene\./], [503, 200, /Modulo delle richieste: tutto bene\./], [404, 500, /Modulo delle richieste: L'APP NON LO RICEVE/]]) {
    await conServer(stato, con(codice), async (vai) => { const r = await vai('/api/stato'); assert.equal(r.status, esito, codice); assert.match(await r.text(), testo); });
  }
});

test('/api/stato: un guasto passeggero, con una lettura buona di oggi, non fa scattare l\'avviso', async () => {
  const buona = (u) => di(200, risposta(Object.values(CASE).find((c) => env[c.variabile] === u).nome))();
  await conServer(prezzi, buona, async (vai) => { for (const id of Object.keys(CASE)) await vai(`/api/prezzi?casa=${id}`); });
  await conServer(stato, (u) => (u === env.PREZZI_ATTICO ? di(503, {})() : buona(u)), async (vai) => {
    const r = await vai('/api/stato');
    assert.match(await r.text(), /Attico Vista Mare: l'app adesso non risponde \(503\)/);
    assert.equal(r.status, 200);
  });
});

test('/api/cambio: legge il file della BCE, e se manca non inventa', async () => {
  const xml = `<gesmes:Envelope><Cube><Cube time='2026-12-23'><Cube currency='USD' rate='1.0678'/><Cube currency='DKK' rate='7.4756'/><Cube currency='GBP' rate='0.8367'/><Cube currency='SEK' rate='11.3685'/><Cube currency='CHF' rate='0.9249'/><Cube currency='NOK' rate='11.8365'/><Cube currency='PLN' rate='4.449'/></Cube></Cube></gesmes:Envelope>`;
  await conServer(cambio, di(200, xml), async (vai) => assert.deepEqual(await (await vai('/api/cambio')).json(), { data: '2026-12-23', tassi: { USD: 1.0678, GBP: 0.8367, CHF: 0.9249, DKK: 7.4756, SEK: 11.3685, NOK: 11.8365, PLN: 4.449 } }));
  await conServer(cambio, di(200, '<html>'), async (vai) => assert.equal((await vai('/api/cambio')).status, 503));
});

/* --------------------------------------------------------------- quello che l'app chiede per un messaggio di WhatsApp */

const CHIAVE_STRIPE = ['rk', 'live', 'Finta'.repeat(5)].join('_'); // a pezzi: intera sembrerebbe vera
/** Tutte libere a 220 €, che sul sito sono 198: quattro notti fanno 792 €, sette 1.386 meno il 10% */
const tutteLibere = (cambia = {}) => ({ ...risposta('Alghero Fronte Mare'), notti: giorni('2026-12-24', 365).map((data) => ({ data, stato: 'libera', prezzo: 220, ...cambia[data] })) });
const caparraDi = (casa, via) => ({ percento: 30, pagina: `https://www.algherofrontemare.it${via}#${casa}-` });

test('/api/soggiorno: lo stesso prezzo che vede chi sceglie quelle date, e la caparra nella sua lingua', async () => {
  const chiedi_ = (domanda, dati = tutteLibere(), altro = {}) =>
    soggiorno({ appartamento: 'Alghero Fronte Mare', lingua: 'it', ...domanda }, { env: { ...env, CHIAVE_STRIPE }, memoria: memoria(), chiama: di(200, dati), ...altro });
  const quattro = { arrivo: '2027-04-05', partenza: '2027-04-09' };
  const caparra = caparraDi('fronte', '/caparra');

  assert.deepEqual(await chiedi_(quattro), { casa: 'fronte', notti: 'libere', totale: 792, caparra });
  assert.equal((await chiedi_({ arrivo: '2027-04-05', partenza: '2027-04-12' })).totale, 1247); // con lo sconto da sette notti
  assert.deepEqual((await chiedi_({ ...quattro, lingua: 'de' })).caparra, caparraDi('fronte', '/de/anzahlung'));
  // meno di tre notti dal calendario non si prenotano, ma si possono chiedere: il conto è lo stesso
  assert.equal((await chiedi_({ arrivo: '2027-04-05', partenza: '2027-04-07' })).totale, 396);

  assert.deepEqual(await chiedi_(quattro, tutteLibere({ '2027-04-08': { stato: 'occupata', prezzo: null } })), { casa: 'fronte', notti: 'occupate', totale: null, caparra });
  assert.equal((await chiedi_(quattro, tutteLibere({ '2027-04-09': { stato: 'occupata', prezzo: null } }))).notti, 'libere', 'la notte della partenza non conta');
  assert.deepEqual(await chiedi_(quattro, tutteLibere({ '2027-04-07': { prezzo: null } })), { casa: 'fronte', notti: 'libere', totale: null, caparra });

  // fuori dal calendario, prima o dopo, non è «occupata»: non si sa
  for (const [arrivo, partenza] of [['2026-12-23', '2026-12-27'], ['2027-12-22', '2027-12-25'], ['2028-04-05', '2028-04-09']]) {
    assert.deepEqual(await chiedi_({ arrivo, partenza }), { casa: 'fronte', notti: null, totale: null, caparra }, arrivo);
  }
  assert.equal((await chiedi_({ arrivo: '2027-12-21', partenza: '2027-12-24' })).notti, 'libere', 'fino all\'ultima notte del calendario');
});

test('/api/soggiorno: se i prezzi non si leggono lo dice, e senza date risponde con la caparra e non disturba l\'app', async () => {
  const domanda = { appartamento: 'orti 36  sky suite', lingua: 'en' };
  const caparra = caparraDi('sky', '/en/deposit');
  const conDate = { ...domanda, arrivo: '2027-04-05', partenza: '2027-04-09' };
  const conChiave = { ...env, CHIAVE_STRIPE };
  for (const chiama of [di(503, {}), di(404, {}), async () => { throw new TypeError('fetch failed'); }]) {
    assert.equal(await soggiorno(conDate, { env: conChiave, memoria: memoria(), chiama }), 'non_letto'); // non è «per quelle notti non c'è un prezzo»
  }
  let chiamate = 0;
  assert.deepEqual(await soggiorno(domanda, { env: conChiave, memoria: memoria(), chiama: async () => { chiamate++; return Response.json({}); } }), { casa: 'sky', notti: null, totale: null, caparra });
  assert.equal(chiamate, 0);
  assert.equal((await soggiorno(domanda, { env })).caparra, null, 'senza la chiave di Stripe il sito la caparra non la chiede');
  assert.equal(await soggiorno({ ...domanda, appartamento: 'Casa al Castello' }, { env: conChiave }), null);
});

test('/api/soggiorno: che cosa si può chiedere, e i codici', async () => {
  const via = (x) => `/api/soggiorno?${new URLSearchParams({ appartamento: 'Alghero Fronte Mare', lingua: 'it', ...x })}`;
  assert.deepEqual(leggiDomanda(via({})), { appartamento: 'Alghero Fronte Mare', lingua: 'it' });
  for (const x of [
    { lingua: 'pt' }, { lingua: 'constructor' }, { appartamento: '' }, { arrivo: '2027-04-05' }, { partenza: '2027-04-05' },
    { arrivo: '2027-04-09', partenza: '2027-04-05' }, { arrivo: '2027-04-05', partenza: '2027-04-05' }, { arrivo: '2027-02-30', partenza: '2027-03-04' },
    { arrivo: '2027-13-01', partenza: '2027-13-04' }, { arrivo: '05/04/2027', partenza: '09/04/2027' }, { arrivo: '2027-01-01', partenza: '2029-01-01' },
  ]) assert.equal(leggiDomanda(via(x)), null, JSON.stringify(x));

  const registri = await conServer(chiedeLApp, di(200, tutteLibere()), async (vai) => {
    const r = await vai(via({ arrivo: '2027-04-05', partenza: '2027-04-09' }));
    assert.deepEqual([r.status, r.headers.get('cache-control'), r.headers.get('x-robots-tag')], [200, 'no-store', 'noindex']);
    // le notti possono essere quelle lette nelle prove qui sopra, ancora fresche: qui conta la forma
    assert.deepEqual(Object.keys(await r.json()), ['casa', 'notti', 'totale', 'caparra']);
    assert.equal((await vai(via({}), { method: 'POST' })).status, 405);
    assert.equal((await vai('/api/soggiorno')).status, 400);
    assert.equal((await vai(via({ appartamento: 'Casa al Castello' }))).status, 404);
  });
  assert.ok(!registri.join('\n').includes('app.invalid'));
});

/* --------------------------------------------------------------- le due metà del sito vanno d'accordo */

test('server e pagine usano le stesse case e lo stesso sconto', () => {
  assert.deepEqual(Object.keys(CASE).sort(), case_.map((c) => c.id).sort());
  assert.equal(Math.round(SCONTO * 100), regolePrezzo.sconto);
});

test('nessun link segreto nel repository', () => {
  const radice = new URL('../../', import.meta.url).pathname;
  const file = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: radice, encoding: 'utf8' }).trim().split('\n').filter((f) => /\.(m?js|cjs|json|html|css|md|txt|xml|py|env|ya?ml)$/.test(f));
  for (const f of file) if (fs.existsSync(radice + f)) assert.ok(!/prezzi\/[0-9a-f]{16,}/i.test(fs.readFileSync(radice + f, 'utf8')), f);
});
