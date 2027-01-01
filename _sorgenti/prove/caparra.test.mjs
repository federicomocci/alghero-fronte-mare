/**
 * Prove della caparra con la carta, con uno Stripe e un'app finti: quanto si chiede e con quali parole, che cosa legge chi paga in ogni
 * situazione, che l'app lo venga a sapere sempre e una volta sola, e che chiave, link e codici non escano da dove devono stare.
 *
 *   npm install && node --test "_sorgenti/prove/*.test.mjs"
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { createRequire } from 'node:module';
import { CASE, deposito } from '../../api/_prezzi.mjs';
import { NOMI, PAGINA, REGOLA, caparraPer, chiaveDi, oggiARoma, parole, ripassa } from '../../api/_caparra.mjs';
import handler, { guarda, leggiDomanda } from '../../api/caparra.mjs';
import stato from '../../api/stato.mjs';
import { aIso, daIso, oggiAdAlghero } from '../calcoli.mjs';
import { case_, regolePrezzo } from '../dati.mjs';
import { LINGUE, percorso } from '../lingue.mjs';

const OGGI = oggiAdAlghero();
const fra = (n) => aIso(OGGI + n);
const finto = (c) => `https://app.invalid/notti/${Buffer.from(c).toString('hex').padStart(40, '0')}`;
// scritte a pezzi: intere sembrerebbero vere a chi cerca chiavi dimenticate nei progetti pubblici
const VERA = ['rk', 'live', 'Finta'.repeat(5)].join('_');
const DI_PROVA = ['rk', 'test', 'Finta'.repeat(5)].join('_');
const LINK = Object.fromEntries(Object.entries(CASE).map(([id, c]) => [c.variabile, finto(id)]));
const ENV = { ...LINK, CHIAVE_STRIPE: VERA };
const json = (corpo, status = 200, headers = {}) => new Response(JSON.stringify(corpo), { status, headers });
/** Al posto della memoria di Vercel, una per ogni prova */
const ricordi = () => { const m = new Map(); return { leggi: async (k) => m.get(k) ?? null, scrivi: async (k, v) => { m.set(k, v); } }; };
/** Le pagine aperte per gli ospiti, senza quella che il controllo apre e chiude da sé */
const vere = (m) => m.sessioni.filter((x) => !/-0{8}-/.test(x.client_reference_id));

/** Uno Stripe e un'app finti. `guasti.stripe` e `guasti.app` sono funzioni che, per una certa richiesta, danno una risposta sbagliata */
function mondo(guasti = {}) {
  const [prenotazioni, sessioni, avvisi, chieste, gia, memoria, qui] = [new Map(), [], [], [], new Map(), ricordi(), randomUUID()];
  const prenota = (cambia = {}) => {
    const p = { id: randomUUID(), casa: 'fronte', stato: 'confermata', arrivo: fra(60), partenza: fra(67), totale: 2746, pagata: null, email: 'anna@example.com', ...cambia };
    p.caparra = 'caparra' in cambia ? cambia.caparra : Math.round(p.totale * 0.3);
    prenotazioni.set(p.id, p);
    return p;
  };
  const diStripe = (u, o) => {
    const campi = Object.fromEntries(new URLSearchParams(o.body ?? ''));
    const guasto = guasti.stripe?.(o.method, u, campi, chieste.length);
    if (guasto) return guasto;
    const { pathname, searchParams: q } = new URL(u);
    const [id, azione] = pathname.split('/').slice(4);
    if (o.method === 'GET' && !id) return json({ data: [...sessioni].reverse().filter((x) => !q.get('status') || x.status === q.get('status')).filter((x) => x.created >= Number(q.get('created[gte]') ?? 0)).slice(0, Number(q.get('limit') ?? 10)) });
    if (id) {
      const x = sessioni.find((y) => y.id === id);
      if (!x) return json({ error: { type: 'invalid_request_error', code: 'resource_missing' } }, 404);
      if (azione === 'expire') {
        if (x.status !== 'open') return json({ error: { type: 'invalid_request_error' } }, 400);
        Object.assign(x, { status: 'expired', url: null });
      }
      return json(x);
    }
    const ripeti = o.headers['idempotency-key'];
    if (gia.has(ripeti)) return json(gia.get(ripeti));
    const x = {
      id: `cs_live_${createHash('md5').update(`${qui} ${sessioni.length}`).digest('hex')}`, status: 'open', payment_status: 'unpaid', amount_total: Number(campi['line_items[0][price_data][unit_amount]']),
      client_reference_id: campi.client_reference_id, customer_email: campi.customer_email ?? null, metadata: Object.fromEntries(Object.entries(campi).filter(([k]) => k.startsWith('metadata[')).map(([k, v]) => [k.slice(9, -1), v])),
      created: Math.floor(Date.now() / 1000), expires_at: Number(campi.expires_at), url: `https://checkout.stripe.com/c/pay/${sessioni.length + 1}`, campi,
    };
    sessioni.push(x);
    gia.set(ripeti, structuredClone(x));
    return json(x);
  };
  const dellApp = (u, o) => {
    const guasto = guasti.app?.(o.method ?? 'GET', u);
    if (guasto) return guasto;
    const [, link, id] = /^(.*)\/richiesta\/(.*)$/.exec(u) ?? [];
    if (!link) return u.endsWith('/richiesta') ? json({}, 405) : json({ versione: 1, appartamento: CASE[Object.keys(CASE).find((c) => finto(c) === u)].nome, aggiornato_il: new Date().toISOString(), valuta: 'EUR', notti: Array.from({ length: 400 }, (_, i) => ({ data: fra(i), stato: 'libera', prezzo: 100 })) });
    const p = prenotazioni.get(id);
    if (!p || (p.senzaRiga && o.method !== 'POST')) return json({ error: 'Prenotazione non trovata.' }, 404);
    if (o.method === 'POST') {
      const c = JSON.parse(o.body);
      if (!p.carta) { Object.assign(p, { pagata: c.il, caparra: c.importo, carta: true }); avvisi.push({ casa: p.casa, ...c }); }
      return json({ segnata: true });
    }
    const { arrivo, partenza, totale, caparra, pagata, email } = p;
    return json({ appartamento: p.appartamento ?? CASE[p.casa].nome, stato: p.stato, arrivo, partenza, totale, caparra, pagata, email });
  };
  const chiama = async (u, o = {}) => {
    u = String(u);
    chieste.push([o.method ?? 'GET', u, o]);
    return u.startsWith('https://api.stripe.com/v1/') ? diStripe(u, o) : dellApp(u, o);
  };
  /** Come va avanti chi arriva sulla pagina, o preme «Paga» */
  const va = (p, altro = {}, opzioni = {}) => guarda({ casa: p.casa, id: p.id, lingua: 'it', paga: false, s: null, ...altro }, { env: ENV, chiama, memoria, ...opzioni });
  const paga = (x) => Object.assign(x, { status: 'complete', payment_status: 'paid', url: null });
  return { prenota, sessioni, avvisi, chieste, chiama, va, paga, prenotazioni, memoria };
}
/** Zittisce i registri e li restituisce, per controllare che cosa ci finisce */
async function registri(f) {
  const vero = console.error;
  const righe = [];
  console.error = (...x) => righe.push(x.join(' '));
  try { return [await f(), righe]; } finally { console.error = vero; }
}

test('caparra, giorni per disdire, nomi e indirizzi sono quelli del sito', () => {
  assert.deepEqual(REGOLA, { percento: regolePrezzo.acconto, disdetta: regolePrezzo.disdetta });
  assert.deepEqual(NOMI, Object.fromEntries(case_.map((c) => [c.id, c.nome])));
  assert.deepEqual(PAGINA, Object.fromEntries(LINGUE.map((l) => [l, percorso('caparra', l)])));
});

test('la chiave: quella vera sempre, quella di prova solo nelle anteprime', () => {
  const di = (CHIAVE_STRIPE, VERCEL_ENV) => chiaveDi({ CHIAVE_STRIPE, VERCEL_ENV }).esito;
  assert.deepEqual([di(VERA, 'production'), di(` ${VERA}\n`, 'preview'), di(VERA.replace('rk', 'sk'))], ['ok', 'ok', 'ok']);
  assert.deepEqual([di(DI_PROVA, 'preview'), di(DI_PROVA, 'production'), di(DI_PROVA)], ['ok', 'prova', 'prova']);
  assert.deepEqual([di(undefined), di('  '), di(VERA.replace('rk', 'pk')), di('mk_123'), di(`${VERA} qualcosa`)], ['manca', 'manca', 'sbagliata', 'sbagliata', 'sbagliata']);
});

test('una richiesta porta con sé la caparra solo se la carta funziona', () => {
  assert.deepEqual(caparraPer('sky', 'en', ENV), { caparra: { percento: 30, pagina: 'https://www.algherofrontemare.it/en/deposit#sky-' } });
  assert.deepEqual(caparraPer('sky', 'it', { ...ENV, VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: 'prova.vercel.app' }), { caparra: { percento: 30, pagina: 'https://prova.vercel.app/caparra#sky-' } });
  for (const CHIAVE_STRIPE of [undefined, 'boh', DI_PROVA]) assert.deepEqual(caparraPer('sky', 'en', { ...ENV, CHIAVE_STRIPE }), {});
});

test('si paga il 30%, in euro, su una pagina di Stripe che dice tutto nella lingua di chi paga', async () => {
  const m = mondo();
  const p = m.prenota({ casa: 'attico', totale: 3101.5, arrivo: '2027-08-01', partenza: '2027-08-08' });
  const adesso = Date.parse('2027-03-10T14:40:00Z');
  assert.deepEqual(await m.va(p, { lingua: 'en', paga: true }, { adesso }), { esito: 'paga', indirizzo: 'https://checkout.stripe.com/c/pay/1' });
  const [metodo, via, { headers, body }] = m.chieste.at(-1);
  assert.deepEqual([metodo, via, headers.authorization, headers['stripe-version']], ['POST', 'https://api.stripe.com/v1/checkout/sessions', `Bearer ${VERA}`, '2025-09-30.clover']);
  assert.match(headers['idempotency-key'], /^[0-9a-f]{64}$/);
  assert.doesNotMatch(body, /undefined|null|NaN/);
  const c = m.sessioni[0].campi;
  const torna = `https://www.algherofrontemare.it/en/deposit`;
  assert.deepEqual(Object.fromEntries(['mode', 'payment_method_types[0]', 'line_items[0][quantity]', 'line_items[0][price_data][currency]', 'line_items[0][price_data][unit_amount]', 'locale', 'customer_email', 'payment_intent_data[receipt_email]', 'client_reference_id', 'success_url', 'cancel_url', 'expires_at'].map((k) => [k, c[k]])), {
    mode: 'payment', 'payment_method_types[0]': 'card', 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': '93000',
    locale: 'en', customer_email: 'anna@example.com', 'payment_intent_data[receipt_email]': 'anna@example.com', client_reference_id: `attico-${p.id}`,
    success_url: `${torna}?s={CHECKOUT_SESSION_ID}#attico-${p.id}`, cancel_url: `${torna}#attico-${p.id}`, expires_at: String(Date.parse('2027-03-10T16:00:00Z') / 1000),
  });
  assert.equal(c['line_items[0][price_data][product_data][name]'], 'Deposit for Attico Vista Mare, Alghero');
  assert.match(c['line_items[0][price_data][product_data][description]'], /^August 1\s–\s8, 2027, 7 nights\. The balance, €2,171\.50, is due when you arrive\.$/);
  assert.match(c['custom_text[submit][message]'], /full refund: July 2, 2027\./);
  assert.ok(c['custom_text[submit][message]'].length < 1200);
});

test('le parole su Stripe: quelle giuste per una caparra, con l’ultimo giorno per disdire', () => {
  const parola = { en: 'deposit', it: 'caparra', de: 'Anzahlung', fr: 'arrhes', es: 'señal', pl: 'zadatek' };
  const adesso = Date.parse('2027-03-10T14:40:00Z');
  const di = (l, arrivo, altro = {}) => parole({ nome: 'Sea Suite', arrivo, partenza: aIso(daIso(arrivo) + 3), totale: 600, caparra: 180, ...altro }, l, adesso);
  for (const l of LINGUE) {
    const x = di(l, '2027-06-10');
    assert.ok(x.cosa.toLowerCase().includes(parola[l].toLowerCase()) && x.cosa.includes('Sea Suite'), x.cosa);
    assert.ok(x.regola.includes(parola[l]) && /\b11\b.*2027/.test(x.regola), x.regola);
    assert.match(x.dettagli, /420/, l);
    // il trentesimo giorno prima dell'arrivo è ancora buono, il giorno dopo no
    assert.match(di(l, '2027-04-09').regola, /\b10\b.*2027/, l);
    assert.match(di(l, '2027-04-08').regola, /\b30\b/, l);
    assert.doesNotMatch(di(l, '2027-04-08').regola, /2027/, l);
    assert.doesNotMatch(di(l, '2027-06-10', { caparra: 600 }).dettagli, /\b0\b/, `${l}: se non resta niente non si parla del saldo`);
    assert.doesNotMatch(JSON.stringify(x), /accont|acompte|anticipo|zaliczk/i, l);
    assert.doesNotMatch(di(l, '2027-06-28').dettagli, /\b0\d\b/, `${l}: a cavallo di due mesi`);
  }
  assert.match(di('it', '2027-06-28').dettagli, /^28 giugno\s–\s1 luglio 2027, 3 notti\. Il saldo, 420\s€, si paga all’arrivo\.$/);
});

test('di pagine di pagamento ce n’è una sola per volta, anche con due clic insieme', async () => {
  const m = mondo();
  const p = m.prenota();
  const due = await Promise.all([m.va(p, { paga: true }), m.va(p, { paga: true })]);
  assert.deepEqual(due.map((x) => x.indirizzo), ['https://checkout.stripe.com/c/pay/1', 'https://checkout.stripe.com/c/pay/1']);
  assert.equal((await m.va(p, { paga: true })).indirizzo, 'https://checkout.stripe.com/c/pay/1');
  assert.equal(m.sessioni.length, 1);

  // Federico concorda uno sconto: quella di prima si chiude e la nuova chiede la cifra giusta
  Object.assign(m.prenotazioni.get(p.id), { totale: 2000, caparra: 600 });
  assert.equal((await m.va(p)).caparra, 600);
  assert.equal((await m.va(p, { paga: true })).indirizzo, 'https://checkout.stripe.com/c/pay/2');
  assert.equal((await m.va(p, { paga: true, lingua: 'de' })).indirizzo, 'https://checkout.stripe.com/c/pay/3');
  assert.deepEqual(m.sessioni.map((x) => [x.status, x.amount_total, x.campi.locale]), [['expired', 82400, 'it'], ['expired', 60000, 'it'], ['open', 60000, 'de']]);

  // se sta per scadere non si riusa
  m.sessioni[2].expires_at = Math.floor(Date.now() / 1000) + 300;
  assert.equal((await m.va(p, { paga: true, lingua: 'de' })).indirizzo, 'https://checkout.stripe.com/c/pay/4');
});

test('due aperte nello stesso istante, o l’email corretta: alla volta dopo ne resta una sola, quella giusta', async () => {
  const m = mondo();
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.sessioni.push({ ...m.sessioni[0], id: 'cs_live_gemella0000', url: 'https://checkout.stripe.com/c/pay/gemella' });
  assert.equal((await m.va(p, { paga: true })).esito, 'paga');
  assert.equal(m.sessioni.filter((x) => x.status === 'open').length, 1);

  Object.assign(m.prenotazioni.get(p.id), { email: 'anna.giusta@example.com' });
  await m.va(p, { paga: true });
  assert.deepEqual(m.sessioni.filter((x) => x.status === 'open').map((x) => x.customer_email), ['anna.giusta@example.com']);

  // se nell'app l'email viene svuotata, la pagina senza email si ritrova come le altre
  Object.assign(m.prenotazioni.get(p.id), { email: '' });
  const { indirizzo } = await m.va(p, { paga: true });
  assert.equal((await m.va(p, { paga: true })).indirizzo, indirizzo);
});

test('una pagina aperta si ritrova anche se dopo ne sono state aperte altre venti', async () => {
  const m = mondo();
  const p = m.prenota();
  const { indirizzo } = await m.va(p, { paga: true });
  for (let i = 0; i < 20; i++) m.sessioni.push({ ...m.sessioni[0], id: `cs_live_altra${i}`, client_reference_id: `sky-${randomUUID()}` });
  const prima = m.chieste.length;
  assert.equal((await m.va(p, { paga: true })).indirizzo, indirizzo);
  assert.ok(m.chieste.slice(prima).every(([metodo]) => metodo === 'GET'), 'l’ha ritrovata nell’elenco, non l’ha chiesta di nuovo');
});

test('cambiati totale, date o caparra, chi riapre il link non trova più aperta la pagina di prima', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  await m.va(p, { paga: true });
  await m.va(p);
  assert.equal(m.sessioni[0].status, 'open', 'la cifra è ancora quella: chi sta pagando non si disturba');
  Object.assign(m.prenotazioni.get(p.id), { totale: 2000, caparra: 600 });
  // se Stripe in quel momento non risponde si legge lo stesso quanto pagare
  guasti.stripe = () => json({ error: { type: 'api_error' } }, 500);
  await registri(async () => assert.partialDeepStrictEqual(await m.va(p), { esito: 'da_pagare', caparra: 600 }));
  guasti.stripe = null;
  assert.partialDeepStrictEqual(await m.va(p), { esito: 'da_pagare', caparra: 600 });
  assert.deepEqual(m.sessioni.map((x) => [x.status, x.amount_total]), [['expired', 82400]]);

  for (const cambiato of [{ arrivo: fra(20), partenza: fra(27) }, { caparra: 400 }]) {
    await m.va(p, { paga: true });
    Object.assign(m.prenotazioni.get(p.id), cambiato);
    assert.partialDeepStrictEqual(await m.va(p), { esito: 'da_pagare', ...cambiato });
    assert.equal(m.sessioni.at(-1).status, 'expired', Object.keys(cambiato)[0]);
  }
});

test('se quella di prima non si chiude non se ne apre un’altra: può essere stata pagata in quell’istante', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  await m.va(p, { paga: true });
  Object.assign(m.prenotazioni.get(p.id), { totale: 2000, caparra: 600 });
  guasti.stripe = (metodo, u) => { if (!u.endsWith('/expire')) return null; m.paga(m.sessioni[0]); return json({ error: { type: 'invalid_request_error' } }, 400); };
  const [r] = await registri(() => m.va(p, { paga: true }));
  assert.deepEqual([r.esito, m.sessioni.length], ['errore', 1]);
  assert.equal((await m.va(p, { paga: true })).esito, 'pagata');
});

test('chi ha pagato lo legge subito, e l’app lo sa una volta sola', async () => {
  const m = mondo();
  const p = m.prenota({ casa: 'sky', totale: 990, caparra: 297 });
  await m.va(p, { paga: true });
  const [x] = m.sessioni;
  m.paga(x);
  const primo = await m.va(p, { s: x.id });
  assert.deepEqual(primo, { esito: 'pagata', carta: true, ricevuta: true, casa: 'sky', nome: 'Sky Suite', arrivo: p.arrivo, partenza: p.partenza, totale: 990, caparra: 297, pagata: oggiARoma() });
  assert.deepEqual(m.avvisi, [{ casa: 'sky', importo: 297, il: oggiARoma() }]);
  for (const altro of [{}, { s: x.id }, { paga: true }]) assert.equal((await m.va(p, altro)).esito, 'pagata');
  assert.deepEqual([m.avvisi.length, m.sessioni.length], [1, 1]);

  // il codice di pagamento di un'altra prenotazione non conta
  const altra = m.prenota({ casa: 'sea', totale: 600 });
  assert.equal((await m.va(altra, { s: x.id })).esito, 'da_pagare');
  assert.equal(m.avvisi.length, 1);
});

test('chi ha scritto su WhatsApp non ha lasciato l’email: paga lo stesso, e la ricevuta non gli si promette', async () => {
  const m = mondo();
  const p = m.prenota({ email: null });
  const { esito, indirizzo } = await m.va(p, { paga: true });
  const { campi } = m.sessioni[0];
  assert.deepEqual([esito, 'customer_email' in campi, 'payment_intent_data[receipt_email]' in campi], ['paga', false, false]);
  assert.equal((await m.va(p, { paga: true })).indirizzo, indirizzo, 'la seconda volta è la stessa pagina');
  m.paga(m.sessioni[0]);
  const r = await m.va(p, { s: m.sessioni[0].id });
  assert.deepEqual([r.esito, r.carta, 'ricevuta' in r], ['pagata', true, false]);
  assert.equal(m.avvisi.length, 1);
});

test('se dopo il pagamento l’app è ferma, chi ha pagato lo legge lo stesso e l’app lo sa al controllo dopo', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  await m.va(p, { paga: true });
  const memoria = ricordi();
  const controlla = async () => (await registri(() => ripassa({ env: ENV, chiama: m.chiama, memoria })))[0];
  assert.deepEqual(await controlla(), { esito: 'ok' });
  m.paga(m.sessioni[0]);
  // una vendita che con le case non c'entra, sullo stesso account
  m.sessioni.push({ ...m.sessioni[0], id: 'cs_live_altro', client_reference_id: 'maglietta-12' }, { ...m.sessioni[0], id: 'cs_live_niente', client_reference_id: null });
  guasti.app = () => json({}, 503);
  const [r, righe] = await registri(() => m.va(p, { s: m.sessioni[0].id }));
  assert.deepEqual(r, { esito: 'pagata', carta: true, ricevuta: true, nome: 'Fronte Mare', arrivo: p.arrivo, partenza: p.partenza, totale: 2746, caparra: 824, pagata: oggiARoma() });
  assert.match(righe.join('\n'), /pagata su Stripe, ma l'app non l'ha ancora segnata/);
  assert.equal((await controlla()).esito, 'indietro');
  assert.equal(m.avvisi.length, 0);

  guasti.app = null;
  assert.deepEqual([await controlla(), await controlla()], [{ esito: 'ok' }, { esito: 'ok' }]);
  assert.deepEqual(m.avvisi, [{ casa: 'fronte', importo: 824, il: oggiARoma() }]);

  // la chiave non apre più pagine nuove, ma quelle già pagate l'app le deve sapere lo stesso
  Object.assign(m.prenotazioni.get(p.id), { pagata: null, carta: false });
  guasti.stripe = (metodo) => (metodo === 'POST' ? json({ error: { type: 'invalid_request_error' } }, 403) : null);
  assert.equal((await registri(() => ripassa({ env: ENV, chiama: m.chiama, memoria: ricordi() })))[0].esito, 'permessi');
  assert.equal(m.avvisi.length, 2);
  guasti.stripe = null;

  // la stessa caparra pagata due volte: i soldi in più vanno resi
  m.sessioni.push({ ...m.sessioni[0], id: 'cs_live_bis' });
  const due = await controlla();
  assert.deepEqual(due, { esito: 'ok', casi: [{ che: 'doppia', casa: 'fronte', codice: due.casi[0].codice, il: oggiARoma() }] });
  assert.match(due.casi[0].codice, /^[0-9a-f]{8}$/);
  assert.deepEqual(await controlla(), due, 'il codice resta lo stesso: la segnalazione è una');
  assert.equal(m.avvisi.length, 2);
  m.sessioni.pop();

  // nell'app non c'è più: ci vuole una persona
  m.prenotazioni.delete(p.id);
  assert.deepEqual((await controlla()).casi.map((x) => x.che), ['persa']);
});

test('il controllo guarda tre giorni indietro, e il giorno del pagamento è quello italiano', async () => {
  const m = mondo();
  const adesso = Date.parse('2027-07-02T10:00:00Z');
  for (const quando of ['2027-06-29T09:00:00Z', '2027-06-29T11:00:00Z', '2027-06-30T22:30:00Z']) {
    const p = m.prenota({ arrivo: '2027-08-01', partenza: '2027-08-08' });
    await m.va(p, { paga: true }, { adesso });
    m.paga(Object.assign(m.sessioni.at(-1), { created: Date.parse(quando) / 1000 }));
  }
  await registri(() => ripassa({ env: ENV, chiama: m.chiama, memoria: ricordi(), adesso }));
  assert.deepEqual(m.avvisi.map((x) => x.il).sort(), ['2027-06-29', '2027-07-01'], 'quella di tre giorni e un’ora fa no; quella di mezzanotte e mezza è del giorno dopo');
});

test('il controllo dice all’app anche dodici caparre pagate negli stessi giorni', async () => {
  const m = mondo();
  for (let i = 0; i < 12; i++) {
    await m.va(m.prenota(), { paga: true });
    m.paga(m.sessioni.at(-1));
  }
  await ripassa({ env: ENV, chiama: m.chiama, memoria: ricordi() });
  assert.equal(m.avvisi.length, 12);
});

test('una caparra si dice all’app una volta sola: se Federico toglie la riga non torna da sola, ma lo si segnala', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.paga(m.sessioni[0]);
  const memoria = ricordi();
  const controlla = async () => (await registri(() => ripassa({ env: ENV, chiama: m.chiama, memoria })))[0];
  await controlla();
  assert.equal(m.avvisi.length, 1);
  guasti.app = () => json({}, 503);
  assert.deepEqual(await controlla(), { esito: 'indietro' }, 'l’app è solo ferma: nessuna caparra è sparita');
  guasti.app = null;
  Object.assign(m.prenotazioni.get(p.id), { senzaRiga: true, carta: false, pagata: null });
  assert.deepEqual([await controlla(), await controlla()].map((r) => r.casi.map((x) => x.che)), [['persa'], ['persa']]);
  assert.equal(m.avvisi.length, 1, 'nessun altro avviso, e la riga non è tornata');
  assert.equal(m.prenotazioni.get(p.id).pagata, null);
});

test('pagata da più di un giorno e l’app non riesce a segnarla: lo si dice, prima che il controllo smetta di guardarla', async () => {
  const guasti = { app: (metodo) => (metodo === 'POST' ? json({}, 503) : null) };
  const m = mondo(guasti);
  await m.va(m.prenota(), { paga: true });
  m.paga(m.sessioni[0]);
  const dopo = async (ore) => (await registri(() => ripassa({ env: ENV, chiama: m.chiama, memoria: m.memoria, adesso: Date.now() + ore * 36e5 })))[0];
  assert.deepEqual(await dopo(23), { esito: 'indietro' });
  const { esito, casi } = await dopo(25);
  assert.deepEqual([esito, casi.map((c) => [c.che, c.casa])], ['indietro', [['muta', 'fronte']]]);
  guasti.app = null;
  assert.deepEqual(await dopo(26), { esito: 'ok' });
  assert.equal(m.avvisi.length, 1);
});

test('se da un giorno l’app non risponde sulle caparre ci vuole una persona, anche se nessuno ha pagato', async () => {
  const guasti = {};
  const m = mondo(guasti);
  // il link di Fronte Mare può mancare: per chiederlo all'app va bene quello di un'altra casa
  const env = { ...ENV, [CASE.fronte.variabile]: '' };
  const controlla = async () => (await registri(() => ripassa({ env, chiama: m.chiama, memoria: m.memoria })))[0];
  assert.deepEqual(await controlla(), { esito: 'ok' });
  guasti.app = (metodo, u) => (u.includes('/richiesta/') ? json({}, 503) : null);
  assert.deepEqual(await controlla(), { esito: 'indietro' }, 'può passare da solo');
  await m.memoria.scrivi('caparra-app', null); // la memoria dura un giorno
  assert.deepEqual(await controlla(), { esito: 'guasta', perche: '503' });
});

test('aperta prima di mezzanotte e pagata dopo: il giorno è quello in cui si è pagato', async () => {
  const m = mondo();
  const p = m.prenota({ arrivo: '2027-06-10', partenza: '2027-06-17' });
  const aperta = Date.parse('2027-01-10T22:40:00Z'); // a Roma sono le 23:40
  await m.va(p, { paga: true }, { adesso: aperta });
  const [x] = m.sessioni;
  m.paga(x).created = aperta / 1000;
  const r = await m.va(p, { s: x.id }, { adesso: aperta + 40 * 6e4 });
  assert.deepEqual([r.pagata, m.avvisi[0].il], ['2027-01-11', '2027-01-11']);

  // chi non torna subito: Stripe sa dire solo quando si è aperta la pagina
  const altra = m.prenota();
  await m.va(altra, { paga: true }, { adesso: aperta });
  m.paga(m.sessioni[1]).created = aperta / 1000;
  assert.equal((await m.va(altra, { s: m.sessioni[1].id }, { adesso: aperta + 9 * 36e5 })).pagata, '2027-01-10');
});

test('tolta dalla nota dopo un rimborso, non torna quando l’ospite riapre il link: né subito né dopo giorni', async () => {
  const m = mondo();
  const p = m.prenota();
  await m.va(p, { paga: true });
  const [x] = m.sessioni;
  m.paga(x);
  assert.equal((await m.va(p, { s: x.id })).esito, 'pagata');
  Object.assign(m.prenotazioni.get(p.id), { senzaRiga: true, carta: false, pagata: null });
  const dopoGiorni = { adesso: Date.now() + 5 * 864e5, memoria: ricordi() }; // e la memoria non se ne ricorda più
  for (const opzioni of [{}, dopoGiorni]) for (const altro of [{}, { s: x.id }]) assert.equal((await m.va(p, altro, opzioni)).esito, 'persa');
  const { casi } = await ripassa({ env: ENV, chiama: m.chiama, memoria: m.memoria });
  assert.deepEqual([casi.map((c) => c.che), m.avvisi.length], [['persa'], 1]);
});

test('una volta al giorno si prova ad aprire una pagina vera, e la si chiude subito', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const memoria = ricordi();
  const controlla = async (altro) => (await registri(() => ripassa({ env: ENV, chiama: m.chiama, memoria, ...altro })))[0];
  assert.deepEqual([await controlla(), await controlla()], [{ esito: 'ok' }, { esito: 'ok' }]);
  assert.deepEqual(m.sessioni.map((x) => [x.status, x.amount_total, x.client_reference_id]), [['expired', 30000, 'fronte-00000000-0000-0000-0000-000000000000']]);
  assert.equal((await controlla({ env: { ...ENV, CHIAVE_STRIPE: `${VERA}2` } })).esito, 'ok');
  assert.equal(m.sessioni.length, 1, 'nella stessa ora Stripe ridà quella di prima');
  assert.equal(m.chieste.filter(([k, u]) => k === 'POST' && u.endsWith('/sessions')).length, 2, 'con una chiave nuova si riprova');

  // finché non si apre si riprova ogni volta, e si dice perché
  const altra = { env: { ...ENV, CHIAVE_STRIPE: `${VERA}3` } };
  guasti.stripe = (metodo) => (metodo === 'POST' ? json({ error: { type: 'invalid_request_error', code: 'account_invalid', message: 'Your account cannot currently make live charges.' } }, 400) : null);
  assert.deepEqual([await controlla(altra), await controlla(altra)], Array(2).fill({ esito: 'chiusa', perche: '400 invalid_request_error account_invalid' }));
  guasti.stripe = (metodo) => (metodo === 'POST' ? json({ error: { type: 'invalid_request_error', message: `The key ${VERA} needs 'rak_product_write'` } }, 403) : null);
  assert.deepEqual(await controlla(altra), { esito: 'permessi', perche: '403 invalid_request_error rak_product_write' });
  guasti.stripe = (metodo) => (metodo === 'POST' ? json({}, 503) : null);
  assert.equal((await controlla(altra)).esito, 'riprova');
  guasti.stripe = (metodo, u, campi) => (campi['branding_settings[font_family]'] ? json({ error: { type: 'invalid_request_error', param: 'branding_settings[font_family]' } }, 400) : null);
  assert.deepEqual([await controlla(altra), await controlla(altra)], Array(2).fill({ esito: 'semplice', perche: '400 invalid_request_error branding_settings[font_family]' }));
  assert.equal(vere(m).length, 0);
});

test('se Stripe ripete un errore di prima, chi riprova arriva lo stesso a pagare', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  const errori = new Map();
  let guasto = true;
  // come fa Stripe: per un giorno la stessa domanda ha la stessa risposta, anche se era un errore
  guasti.stripe = (metodo, u, campi) => {
    if (metodo !== 'POST' || !u.endsWith('/sessions')) return null;
    const k = m.chieste.at(-1)[2].headers['idempotency-key'];
    if (errori.has(k)) return json({ error: { type: 'api_error' } }, errori.get(k), { 'idempotent-replayed': 'true' });
    if (!guasto) return null;
    errori.set(k, guasto === true ? 500 : guasto);
    return json({ error: { type: 'api_error' } }, errori.get(k));
  };
  for (const codice of [500, 403]) {
    guasto = codice;
    assert.equal((await registri(() => m.va(p, { paga: true })))[0].esito, codice === 403 ? 'spento' : 'errore');
  }
  guasto = false;
  assert.equal((await registri(() => m.va(p, { paga: true })))[0].esito, 'paga');
  assert.equal(m.sessioni.length, 1);
});

test('ogni situazione ha la sua pagina, e si paga solo quando ha senso', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const esito = async (p, altro, opzioni) => (await registri(() => m.va(p, altro, opzioni)))[0].esito;
  const casi = [
    ['da_pagare', {}], ['attesa', { stato: 'in_attesa' }], ['attesa', { totale: 0, caparra: null }], ['annullata', { stato: 'annullata' }],
    ['passata', { arrivo: fra(-1), partenza: fra(3) }], ['da_pagare', { arrivo: fra(0), partenza: fra(3) }], ['pagata', { pagata: fra(-2) }],
  ];
  for (const [come, cambia] of casi) {
    const p = m.prenota(cambia);
    assert.equal(await esito(p), come, JSON.stringify(cambia));
    if (come !== 'da_pagare') assert.equal(await esito(p, { paga: true }), come, `premendo «Paga»: ${JSON.stringify(cambia)}`);
  }
  assert.equal(m.sessioni.length, 0);
  const bonifico = await m.va(m.prenota({ pagata: '2026-12-20' }));
  assert.ok(!('carta' in bonifico), 'la ricevuta di Stripe si promette solo a chi ha pagato con la carta');

  const p = m.prenota();
  assert.equal(await esito({ ...p, id: randomUUID() }), 'niente');
  assert.equal(await esito(p, { paga: true }, { env: LINK }), 'spento');
  for (const codice of [401, 403]) {
    guasti.stripe = () => json({ error: { type: 'x', message: `no ${VERA}` } }, codice);
    assert.equal(await esito(p, { paga: true }), 'spento', codice);
  }
  guasti.stripe = () => json({}, 500);
  assert.equal(await esito(p), 'da_pagare', 'un guasto di Stripe non nasconde la pagina');
  assert.equal(await esito(p, { paga: true }), 'errore');
  guasti.stripe = null;
  guasti.app = () => { throw new TypeError(`fetch failed ${finto('fronte')}`); };
  assert.equal(await esito(p, { paga: true }), 'errore');
  assert.equal(m.sessioni.length, 0);
});

test('chi ha pagato e poi vede annullare la prenotazione non legge «ci vediamo ad Alghero»', async () => {
  const m = mondo();
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.paga(m.sessioni[0]);
  m.prenotazioni.get(p.id).stato = 'annullata';
  assert.equal((await m.va(p, { s: m.sessioni[0].id })).esito, 'annullata');
  assert.equal(m.avvisi.length, 1, 'ma l’app deve sapere che i soldi sono arrivati');
});

test('finito il soggiorno la casa non aspetta più nessuno', async () => {
  const m = mondo();
  const p = m.prenota({ arrivo: fra(-7), partenza: fra(0), pagata: fra(-60) });
  assert.equal((await m.va(p)).esito, 'pagata', 'il giorno della partenza sì');
  Object.assign(m.prenotazioni.get(p.id), { partenza: fra(-1) });
  assert.equal((await m.va(p)).esito, 'passata');
});

test('spostata in un’altra casa, il link già mandato vale ancora e parla di quella giusta', async () => {
  const m = mondo();
  const p = m.prenota();
  await m.va(p, { paga: true });
  const link = { ...p, casa: 'fronte' };
  Object.assign(m.prenotazioni.get(p.id), { casa: 'sopra' });
  assert.deepEqual([(await m.va(link)).casa, (await m.va(link)).nome], ['sopra', 'Sopra il Mare']);
  assert.equal((await m.va(link, { paga: true })).esito, 'paga');
  assert.deepEqual(m.sessioni.map((x) => [x.status, x.campi['line_items[0][price_data][product_data][name]'], x.client_reference_id]), [
    ['expired', 'Caparra per Fronte Mare, Alghero', `fronte-${p.id}`], ['open', 'Caparra per Sopra il Mare, Alghero', `fronte-${p.id}`]]);
  m.paga(m.sessioni[1]);
  assert.equal((await m.va(link, { s: m.sessioni[1].id })).nome, 'Sopra il Mare');
  assert.equal(m.avvisi[0].casa, 'sopra');
  // una casa di Federico che sul sito non c'è: il nome è quello dell'app, la foto nessuna
  Object.assign(m.prenotazioni.get(p.id), { appartamento: 'Trilocale Centro' });
  assert.deepEqual([(await m.va(link)).casa, (await m.va(link)).nome], ['', 'Trilocale Centro']);
});

test('chi torna dopo aver pagato non legge mai di pagare ancora', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  await m.va(p, { paga: true });
  const [x] = m.sessioni;
  m.paga(x);
  for (const codice of [500, 403]) {
    guasti.stripe = () => json({}, codice);
    assert.equal((await registri(() => m.va(p, { s: x.id })))[0].esito, 'verifica', codice);
  }
  // una risposta su due: se l'elenco la dà per pagata basta quello, se non ne sa niente non gli si chiede di pagare
  const stripeGiu = guasti.stripe;
  guasti.stripe = (metodo, u) => (u.endsWith(x.id) ? json({}, 503) : null);
  assert.equal((await registri(() => m.va(p, { s: x.id })))[0].esito, 'pagata');
  Object.assign(m.prenotazioni.get(p.id), { pagata: null, carta: false });
  const tutte = m.sessioni.splice(0);
  assert.equal((await registri(() => m.va(p, { s: x.id })))[0].esito, 'verifica');
  m.sessioni.push(...tutte);
  guasti.stripe = stripeGiu;
  // o se intanto la chiave è stata tolta
  assert.equal((await registri(() => m.va(p, { s: x.id }, { env: LINK })))[0].esito, 'verifica');
  guasti.app = () => json({}, 503);
  assert.equal((await registri(() => m.va(p, { s: x.id })))[0].esito, 'verifica');
  Object.assign(guasti, { stripe: null, app: null });
  assert.equal((await m.va(p, { s: x.id })).esito, 'pagata');

  // la prenotazione intanto è stata tolta dall'app: non c'è nessuna casa che aspetta
  m.prenotazioni.delete(p.id);
  const [r] = await registri(() => m.va(p, { s: x.id }));
  assert.deepEqual([r.esito, r.nome, r.arrivo, r.caparra], ['persa', 'Fronte Mare', p.arrivo, 824]);
});

test('due pagine aperte nello stesso istante: tornando dopo averne pagata una, l’altra si chiude', async () => {
  const m = mondo();
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.sessioni.push({ ...m.sessioni[0], id: 'cs_live_gemella0000', url: 'https://checkout.stripe.com/c/pay/gemella' });
  m.paga(m.sessioni[0]);
  assert.equal((await m.va(p, { s: m.sessioni[0].id })).esito, 'pagata');
  assert.deepEqual(m.sessioni.map((x) => x.status), ['complete', 'expired']);
});

test('se nell’app manca proprio la pagina delle caparre, nessuna prenotazione è sparita', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.paga(m.sessioni[0]);
  // quello che risponde Next quando una pagina non c'è
  guasti.app = () => new Response('<!DOCTYPE html><title>404: This page could not be found.</title>', { status: 404, headers: { 'content-type': 'text/html' } });
  const [r, righe] = await registri(() => m.va(p, { s: m.sessioni[0].id }));
  assert.deepEqual([r.esito, r.nome, r.caparra], ['pagata', 'Fronte Mare', 824], 'chi ha pagato lo legge');
  assert.match(righe.join('\n'), /l'app non l'ha ancora segnata \(manca la pagina delle caparre\)/);
  assert.equal((await registri(() => m.va(m.prenota())))[0].esito, 'errore', 'chi deve pagare può riprovare');
  const memoria = ricordi();
  const controlla = async () => (await registri(() => ripassa({ env: ENV, chiama: m.chiama, memoria })))[0];
  assert.deepEqual(await controlla(), { esito: 'assente' }, 'nessun caso da rimborsare');
  assert.equal(m.avvisi.length, 0);
  guasti.app = null;
  assert.deepEqual(await controlla(), { esito: 'ok' });
  assert.equal(m.avvisi.length, 1, 'quando la pagina torna si recupera');
});

test('una caparra già detta che torna «da pagare» si ridice: i soldi ci sono', async () => {
  const m = mondo();
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.paga(m.sessioni[0]);
  const memoria = ricordi();
  const controlla = async () => (await registri(() => ripassa({ env: ENV, chiama: m.chiama, memoria })))[0];
  await controlla();
  // una scheda dell'app aperta da prima, salvata dopo: il link è tornato al posto della caparra pagata
  Object.assign(m.prenotazioni.get(p.id), { pagata: null, carta: false });
  assert.deepEqual([await controlla(), await controlla()], [{ esito: 'ok' }, { esito: 'ok' }]);
  assert.equal(m.avvisi.length, 2);
  assert.equal((await m.va(p)).esito, 'pagata');
});

test('pagata con un bonifico, annullata o tolta: la pagina di Stripe rimasta aperta si chiude', async () => {
  for (const [cambia, atteso] of [[{ pagata: fra(0) }, 'pagata'], [{ stato: 'annullata' }, 'annullata'], [{ stato: 'in_attesa' }, 'attesa'], [null, 'niente']]) {
    const m = mondo();
    const p = m.prenota();
    await m.va(p, { paga: true });
    if (cambia) Object.assign(m.prenotazioni.get(p.id), cambia); else m.prenotazioni.delete(p.id);
    assert.equal((await m.va(p)).esito, atteso);
    assert.equal(m.sessioni[0].status, 'expired', atteso);
  }
});

test('se il bonifico era già segnato e poi arriva anche la carta, l’app lo sa subito', async () => {
  const m = mondo();
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.prenotazioni.get(p.id).pagata = fra(-1);
  m.paga(m.sessioni[0]);
  assert.equal((await m.va(p, { s: m.sessioni[0].id })).esito, 'pagata');
  assert.deepEqual(m.avvisi, [{ casa: 'fronte', importo: 824, il: oggiARoma() }]);
});

test('un guasto passeggero si riprova una volta, un’email scritta male non ferma il pagamento', async () => {
  const guasti = {};
  const m = mondo(guasti);
  let volte = 0;
  guasti.stripe = (metodo) => (metodo === 'POST' && ++volte === 1 ? json({}, 502) : null);
  const p = m.prenota();
  assert.equal((await m.va(p, { paga: true })).esito, 'paga');
  const crea = m.chieste.filter(([k, u]) => k === 'POST' && u.endsWith('/sessions'));
  assert.equal(crea.length, 2);
  assert.equal(crea[0][2].headers['idempotency-key'], crea[1][2].headers['idempotency-key'], 'riprovando non si crea una seconda pagina');

  guasti.stripe = (metodo, u, campi) => (campi.customer_email ? json({ error: { type: 'invalid_request_error', code: 'email_invalid', param: 'customer_email', message: 'Invalid email address: anna@' } }, 400) : null);
  const q = m.prenota({ email: 'anna@' });
  const [r, righe] = await registri(() => m.va(q, { paga: true }));
  assert.equal(r.esito, 'paga');
  const c = m.sessioni.at(-1).campi;
  assert.deepEqual([c['line_items[0][price_data][unit_amount]'], c.client_reference_id, 'customer_email' in c], ['82400', `fronte-${q.id}`, false]);
  assert.match(righe.join(), /email_invalid/);
  assert.doesNotMatch(righe.join(), /anna@/);
});

test('la domanda si controlla prima di chiamare chiunque', () => {
  const buona = { casa: 'sopra', id: randomUUID(), lingua: 'fr' };
  assert.deepEqual(leggiDomanda({ ...buona, paga: true, s: 'cs_live_a1b2c3d4e5' }), { ...buona, paga: true, s: 'cs_live_a1b2c3d4e5' });
  assert.deepEqual(leggiDomanda({ ...buona, paga: 'sì', s: '../refunds' }), { ...buona, paga: false, s: null });
  for (const [k, ...v] of [['casa', 'castello', 'toString', '', 5, undefined], ['id', 'abc', `${buona.id}/..`, buona.id.toUpperCase(), ` ${buona.id}`, 5, undefined], ['lingua', 'pt', 'constructor', undefined]]) {
    for (const x of v) assert.equal(leggiDomanda({ ...buona, [k]: x }), null, `${k}: ${x}`);
  }
  for (const x of [null, 'ciao', 5, []]) assert.equal(leggiDomanda(x), null);
});

/* ------------------------------------------------------ gli indirizzi, come li vede il browser */

/** Avvia le due funzioni vere, con Stripe e l'app finti al posto della rete */
async function inLinea(m, env, f) {
  const s = http.createServer((q, r) => (q.url.startsWith('/api/stato') ? stato : handler)(q, r)).listen(0);
  await new Promise((r) => s.once('listening', r));
  const base = `http://127.0.0.1:${s.address().port}`;
  const vera = globalThis.fetch;
  const prima = { ...process.env };
  globalThis.fetch = (u, o) => (String(u).startsWith(base) ? vera(u, o) : m.chiama(u, o));
  Object.assign(process.env, env);
  try { return await registri(() => f((via, o) => vera(`${base}${via}`, o))); } finally {
    globalThis.fetch = vera;
    s.close();
    for (const k of Object.keys(env)) if (k in prima) process.env[k] = prima[k]; else delete process.env[k];
  }
}

test('/api/caparra: codici, troppe volte, e niente di segreto nelle risposte e nei registri', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota({ casa: 'sopra' });
  const corpo = (altro = {}) => ({ casa: p.casa, id: p.id, lingua: 'es', ...altro });
  const viste = [];
  const [, righe] = await inLinea(m, ENV, async (vai) => {
    const manda = async (x, tipo = 'application/json') => {
      const r = await vai('/api/caparra', { method: 'POST', headers: { 'content-type': tipo }, body: typeof x === 'string' ? x : JSON.stringify(x) });
      const testo = await r.text();
      viste.push(testo);
      return [r.status, JSON.parse(testo).esito, r.headers.get('cache-control')];
    };
    const g = await vai('/api/caparra');
    assert.deepEqual([g.status, g.headers.get('allow'), g.headers.get('x-robots-tag')], [405, 'POST', 'noindex']);
    assert.deepEqual(await manda(corpo(), 'text/plain'), [415, 'errore', 'no-store']);
    assert.deepEqual(await manda('{'), [400, 'niente', 'no-store']);
    assert.deepEqual(await manda(corpo({ id: 'abc' })), [400, 'niente', 'no-store']);
    assert.deepEqual(await manda(corpo()), [200, 'da_pagare', 'no-store']);
    assert.deepEqual(await manda(corpo({ paga: true })), [200, 'paga', 'no-store']);
    m.paga(m.sessioni[0]);
    guasti.app = (metodo) => (metodo === 'POST' ? json({}, 500) : null);
    assert.deepEqual(await manda(corpo({ s: m.sessioni[0].id })), [200, 'pagata', 'no-store']);
    guasti.app = null;
    guasti.stripe = () => json({ error: { type: 'authentication_error', message: `Invalid API Key provided: ${VERA} for anna@example.com` } }, 401);
    assert.deepEqual(await manda(corpo()), [200, 'spento', 'no-store']);
    guasti.stripe = null;
    let ultimo;
    for (let i = 0; i < 60; i++) ultimo = await manda(corpo());
    assert.deepEqual(ultimo, [429, 'errore', 'no-store']);
  });
  const tutto = [...viste, ...righe].join('\n');
  assert.ok(righe.length >= 2);
  for (const x of [VERA, 'app.invalid', finto('sopra').slice(-40), p.id, 'anna@example.com', 'cs_live_']) assert.ok(!tutto.includes(x), `esce: ${x.slice(0, 12)}`);
});

test('/api/stato dice della caparra: che cosa fare, e l’allarme solo quando serve una persona', async () => {
  const no = (codice, message) => () => json({ error: { type: 'invalid_request_error', message } }, codice);
  const scrive = (metodo) => (metodo === 'POST' ? no(403, `The key '${VERA}' does not have the 'rak_checkout_session_write' permission`)() : null);
  const senzaPagina = (metodo, u) => (/\/richiesta\/./.test(u) ? new Response('<!doctype html>', { status: 404 }) : null);
  for (const [chiave, stripe, codice, testo, app] of [
    [VERA, null, 200, /Caparra con la carta: tutto bene\.\n$/],
    [VERA, null, 500, /L'APP NON HA LA PAGINA DELLE CAPARRE/, senzaPagina],
    ['', null, 200, /Caparra con la carta: non attiva\./],
    [VERA, no(500), 200, /Stripe adesso non risponde \(500/],
    ['sbagliata', null, 500, /NON È DEL TIPO GIUSTO/],
    [DI_PROVA, null, 500, /È QUELLA DI PROVA/],
    [VERA, no(401, `Invalid API Key provided: ${VERA}`), 500, /NON ACCETTA PIÙ LA CHIAVE/],
    [VERA, scrive, 500, /MANCA UN PERMESSO \(403 invalid_request_error rak_checkout_session_write\)/],
    [VERA, (metodo) => (metodo === 'POST' ? no(403, `Having the 'rak_product_write' permission would allow this request to continue`)() : null), 500, /rak_product_write\)\. Su Stripe apri la chiave e dai «Scrittura» a «Products»\./],
    [VERA, (metodo) => (metodo === 'POST' ? no(400)() : null), 500, /NON APRE LA PAGINA DI PAGAMENTO \(400 invalid_request_error\)/],
    [VERA, (metodo, u, campi) => (campi.locale && campi['custom_text[submit][message]'] ? no(400)() : null), 200, /si paga, ma Stripe non accetta la pagina completa \(400 invalid_request_error\)/],
  ].map(([k, ...x], i) => [k === VERA ? `${VERA}${i}` : k, ...x])) { // ogni volta una chiave mai vista: di quelle buone il sito si ricorda
    const m = mondo({ stripe, app });
    const [, righe] = await inLinea(m, { ...LINK, CHIAVE_STRIPE: chiave }, async (vai) => {
      const r = await vai('/api/stato');
      const x = await r.text();
      assert.match(x, testo);
      assert.equal(r.status, codice, x);
      assert.ok(!x.includes(VERA) && !x.includes('app.invalid'));
    });
    assert.ok(!righe.join().includes(VERA));
  }

  // un pagamento da guardare a mano: lo dice, con un codice e nient'altro, e il resto del sito resta «tutto bene»
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.paga(m.sessioni[0]);
  m.prenotazioni.delete(p.id);
  await inLinea(m, { ...LINK, CHIAVE_STRIPE: `${VERA}caso` }, async (vai) => {
    const r = await vai('/api/stato');
    const x = await r.text();
    assert.equal(r.status, 200);
    assert.match(x, /Caparra con la carta: tutto bene\.\nDA GUARDARE \(caso [0-9a-f]{8}\): la caparra pagata con la carta il \d+ [a-z]+ nell'app non risulta: .* Cercala su Stripe e, se serve, rimborsala\.\n$/);
    // il codice del caso è a caso: una volta su settecento contiene «824» anche lui
    const resto = x.replace(/\(caso [0-9a-f]{8}\)/, '');
    for (const y of [p.id, 'cs_live', '824', 'anna@']) assert.ok(!resto.includes(y), y);
  });

  // l'app c'è, ma da due giorni non riesce a segnarla
  const altro = mondo({ app: (metodo) => (metodo === 'POST' ? json({}, 503) : null) });
  await altro.va(altro.prenota(), { paga: true });
  altro.paga(altro.sessioni[0]).created -= 2 * 86400;
  await inLinea(altro, { ...LINK, CHIAVE_STRIPE: `${VERA}muta` }, async (vai) => {
    const r = await vai('/api/stato');
    assert.match(await r.text(), /\nDA GUARDARE \(caso [0-9a-f]{8}\): la caparra pagata con la carta il \d+ [a-z]+ l'app non riesce a segnarla\. .* con «Segna come ricevuta»\.\n$/);
    assert.equal(r.status, 200);
  });

  // nessuno ha pagato, ma da un giorno chi apre il link non può farlo
  await deposito.togli('caparra-app');
  await inLinea(mondo({ app: (metodo, u) => (u.includes('/richiesta/') ? json({}, 503) : null) }), { ...LINK, CHIAVE_STRIPE: `${VERA}guasta` }, async (vai) => {
    const r = await vai('/api/stato');
    assert.match(await r.text(), /Alghero Fronte Mare: tutto bene.*Caparra con la carta: L'APP NON RISPONDE SULLE CAPARRE \(503\)/s);
    assert.equal(r.status, 500);
  });

  // se il link di quella casa è stato cambiato non è sparita la prenotazione: a dirlo è la riga della casa
  guasti.app = (metodo, u) => (u.startsWith(LINK[CASE.fronte.variabile]) ? json({ error: 'Non trovato.' }, 404) : null);
  await inLinea(m, { ...LINK, CHIAVE_STRIPE: `${VERA}cambiato` }, async (vai) => {
    const r = await vai('/api/stato');
    const x = await r.text();
    assert.equal(r.status, 500);
    assert.match(x, /Alghero Fronte Mare: IL LINK NON VALE PIÙ/);
    assert.ok(!x.includes('DA GUARDARE'), x);
    // con qualcosa in coda all'indirizzo la memoria di Vercel non vale: si torna a quello giusto, senza disturbare l'app
    const chieste = m.chieste.length;
    const altra = await vai('/api/stato?x=1', { redirect: 'manual' });
    assert.deepEqual([altra.status, altra.headers.get('location'), m.chieste.length], [308, '/api/stato', chieste]);
  });
});

test('/api/stato: chi la apre di continuo non toglie il posto agli ospiti', async () => {
  const m = mondo();
  await inLinea(m, { ...LINK, CHIAVE_STRIPE: '' }, async (vai) => {
    let r;
    for (let i = 0; i < 40 && r?.status !== 429; i++) r = await vai('/api/stato', { headers: { 'x-real-ip': '198.51.100.77' } });
    assert.equal(r.status, 429);
    const chieste = m.chieste.length;
    await vai('/api/stato', { headers: { 'x-real-ip': '198.51.100.77' } });
    assert.equal(m.chieste.length, chieste);
    assert.equal((await vai('/api/stato', { headers: { 'x-real-ip': '198.51.100.78' } })).status, 200, 'gli altri sì');
  });
});

/** Il browser c'è solo dove è installato Playwright, che non è fra le dipendenze del sito: altrove questa prova si salta */
const playwright = (() => { try { return createRequire(import.meta.url)('playwright'); } catch { return null; } })();

test('nel browser: dal link della conferma si va a pagare su Stripe, e chi torna legge che la caparra è arrivata', { skip: !playwright && 'manca Playwright' }, async () => {
  const m = mondo();
  const p = m.prenota({ casa: 'sopra' });
  const domande = [];
  const server = http.createServer(async (req, res) => {
    const via = new URL(req.url, 'http://qui').pathname;
    if (via === '/api/caparra') {
      let corpo = '';
      for await (const pezzo of req) corpo += pezzo;
      domande.push(leggiDomanda(JSON.parse(corpo)));
      return res.end(JSON.stringify(await guarda(domande.at(-1), { env: ENV, chiama: m.chiama })));
    }
    const nome = via === PAGINA.it ? `${via}.html` : via;
    try {
      const file = await readFile(new URL(`../..${nome}`, import.meta.url));
      return res.setHeader('content-type', { html: 'text/html', js: 'text/javascript', css: 'text/css' }[nome.split('.').pop()] ?? 'application/octet-stream').end(file);
    } catch { return res.writeHead(404).end(); }
  });
  await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
  const browser = await playwright.chromium.launch();
  try {
    const scheda = await (await browser.newContext({ locale: 'it-IT' })).newPage();
    scheda.setDefaultTimeout(10_000);
    await scheda.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'Stripe finto' }));
    const qui = `http://127.0.0.1:${server.address().port}`;
    const legge = async (stato) => (await scheda.waitForSelector(`[data-quando="${stato}"]:not([hidden]) h1`)).innerText();
    await scheda.goto(`${qui}${PAGINA.it}#sopra-${p.id}`);
    assert.match(await legge('da_pagare'), /La caparra per\s+Sopra il Mare/);
    await scheda.click('[data-paga]');
    await scheda.waitForURL('https://checkout.stripe.com/**');

    const [pagina] = m.sessioni;
    m.paga(pagina);
    const { pathname, search, hash } = new URL(pagina.campi.success_url.replace('{CHECKOUT_SESSION_ID}', pagina.id));
    await scheda.goto(`${qui}${pathname}${search}${hash}`);
    assert.match(await legge('pagata'), /Ci vediamo\s+ad Alghero/);
    assert.deepEqual(m.avvisi.map((x) => [x.casa, x.importo]), [['sopra', 824]]);
    const sua = { casa: 'sopra', id: p.id, lingua: 'it' };
    assert.deepEqual(domande, [{ ...sua, paga: false, s: null }, { ...sua, paga: true, s: null }, { ...sua, paga: false, s: pagina.id }]);
    assert.equal(scheda.url(), `${qui}${PAGINA.it}#sopra-${p.id}`, 'il codice di Stripe non resta nell’indirizzo');
  } finally { await browser.close(); server.close(); }
});
