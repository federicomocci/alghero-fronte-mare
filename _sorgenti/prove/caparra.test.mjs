/**
 * Prove della caparra con la carta, con uno Stripe e un'app finti: quanto si chiede e con quali parole, che cosa legge chi paga in ogni
 * situazione, che l'app lo venga a sapere sempre e una volta sola, e che chiave, link e codici non escano da dove devono stare.
 *
 *   npm install && node --test "_sorgenti/prove/*.test.mjs"
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import http from 'node:http';
import { CASE } from '../../api/_prezzi.mjs';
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
const json = (corpo, status = 200) => new Response(JSON.stringify(corpo), { status });

/** Uno Stripe e un'app finti. `guasti.stripe` e `guasti.app` sono funzioni che, per una certa richiesta, danno una risposta sbagliata */
function mondo(guasti = {}) {
  const [prenotazioni, sessioni, avvisi, chieste, gia] = [new Map(), [], [], [], new Map()];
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
    if (o.method === 'GET' && !id) return json({ data: [...sessioni].reverse().filter((x) => !q.get('status') || x.status === q.get('status')).filter((x) => x.created >= Number(q.get('created[gte]') ?? 0)) });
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
      id: `cs_live_${createHash('md5').update(String(sessioni.length)).digest('hex')}`, status: 'open', payment_status: 'unpaid', amount_total: Number(campi['line_items[0][price_data][unit_amount]']),
      client_reference_id: campi.client_reference_id, metadata: Object.fromEntries(Object.entries(campi).filter(([k]) => k.startsWith('metadata[')).map(([k, v]) => [k.slice(9, -1), v])),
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
    if (!p || finto(p.casa) !== link) return json({ error: 'Prenotazione non trovata.' }, 404);
    if (o.method === 'POST') {
      const c = JSON.parse(o.body);
      if (!p.pagata) { Object.assign(p, { pagata: c.il, caparra: c.importo }); avvisi.push({ casa: p.casa, ...c }); }
      return json({ segnata: true });
    }
    const { arrivo, partenza, totale, caparra, pagata, email } = p;
    return json({ stato: p.stato, arrivo, partenza, totale, caparra, pagata, email });
  };
  const chiama = async (u, o = {}) => {
    u = String(u);
    chieste.push([o.method ?? 'GET', u, o]);
    return u.startsWith('https://api.stripe.com/v1/') ? diStripe(u, o) : dellApp(u, o);
  };
  /** Come va avanti chi arriva sulla pagina, o preme «Paga» */
  const va = (p, altro = {}, opzioni = {}) => guarda({ casa: p.casa, id: p.id, lingua: 'it', paga: false, s: null, ...altro }, { env: ENV, chiama, ...opzioni });
  const paga = (x) => Object.assign(x, { status: 'complete', payment_status: 'paid', url: null });
  return { prenota, sessioni, avvisi, chieste, chiama, va, paga, prenotazioni };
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
    success_url: `${torna}?s={CHECKOUT_SESSION_ID}#attico-${p.id}`, cancel_url: `${torna}#attico-${p.id}`, expires_at: String(Date.parse('2027-03-10T17:00:00Z') / 1000),
  });
  assert.equal(c['line_items[0][price_data][product_data][name]'], 'Deposit for Attico Vista Mare, Alghero');
  assert.match(c['line_items[0][price_data][product_data][description]'], /^August 1\s–\s8, 2027, 7 nights\. The balance, €2,171\.50, is due when you arrive\.$/);
  assert.match(c['custom_text[submit][message]'], /full refund: July 2, 2027\./);
  assert.ok(c['custom_text[submit][message]'].length < 1200);
});

test('le parole su Stripe: quelle giuste per una caparra, con l’ultimo giorno per disdire', () => {
  const parola = { en: 'deposit', it: 'caparra', de: 'Anzahlung', fr: 'arrhes', es: 'señal' };
  const adesso = Date.parse('2027-03-10T14:40:00Z');
  const di = (l, arrivo, altro = {}) => parole('sea', { arrivo, partenza: aIso(daIso(arrivo) + 3), totale: 600, caparra: 180, ...altro }, l, adesso);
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
    assert.doesNotMatch(JSON.stringify(x), /accont|acompte|anticipo/i, l);
  }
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
  assert.deepEqual(primo, { esito: 'pagata', carta: true, arrivo: p.arrivo, partenza: p.partenza, totale: 990, caparra: 297, pagata: oggiARoma() });
  assert.deepEqual(m.avvisi, [{ casa: 'sky', importo: 297, il: oggiARoma() }]);
  for (const altro of [{}, { s: x.id }, { paga: true }]) assert.equal((await m.va(p, altro)).esito, 'pagata');
  assert.deepEqual([m.avvisi.length, m.sessioni.length], [1, 1]);

  // il codice di pagamento di un'altra prenotazione non conta
  const altra = m.prenota({ casa: 'sea', totale: 600 });
  assert.equal((await m.va(altra, { s: x.id })).esito, 'da_pagare');
  assert.equal(m.avvisi.length, 1);
});

test('se dopo il pagamento l’app è ferma, chi ha pagato lo legge lo stesso e l’app lo sa al controllo dopo', async () => {
  const guasti = {};
  const m = mondo(guasti);
  const p = m.prenota();
  await m.va(p, { paga: true });
  m.paga(m.sessioni[0]);
  // una vendita che con le case non c'entra, sullo stesso account
  m.sessioni.push({ ...m.sessioni[0], id: 'cs_live_altro', client_reference_id: 'maglietta-12' }, { ...m.sessioni[0], id: 'cs_live_niente', client_reference_id: null });
  guasti.app = () => json({}, 503);
  const [r, righe] = await registri(() => m.va(p, { s: m.sessioni[0].id }));
  assert.deepEqual(r, { esito: 'pagata', carta: true, arrivo: p.arrivo, partenza: p.partenza, totale: 2746, caparra: 824, pagata: oggiARoma() });
  assert.match(righe.join('\n'), /pagata su Stripe, ma l'app non l'ha ancora segnata/);
  assert.equal((await registri(() => ripassa({ env: ENV, chiama: m.chiama })))[0].esito, 'indietro');
  assert.equal(m.avvisi.length, 0);

  guasti.app = null;
  assert.deepEqual([await ripassa({ env: ENV, chiama: m.chiama }), await ripassa({ env: ENV, chiama: m.chiama })], [{ esito: 'ok' }, { esito: 'ok' }]);
  assert.deepEqual(m.avvisi, [{ casa: 'fronte', importo: 824, il: oggiARoma() }]);

  // nell'app non c'è più: ci vuole una persona
  m.prenotazioni.delete(p.id);
  assert.equal((await registri(() => ripassa({ env: ENV, chiama: m.chiama })))[0].esito, 'persa');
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
  assert.equal(await esito({ ...p, casa: 'sea' }), 'niente', 'il codice vale solo per la sua casa');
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
  for (const [chiave, stripe, codice, testo] of [
    [VERA, null, 200, /Caparra con la carta: tutto bene\.\n$/],
    ['', null, 200, /Caparra con la carta: non attiva\./],
    [VERA, no(500), 200, /Stripe adesso non risponde \(500/],
    ['sbagliata', null, 500, /NON È DEL TIPO GIUSTO/],
    [DI_PROVA, null, 500, /È QUELLA DI PROVA/],
    [VERA, no(401, `Invalid API Key provided: ${VERA}`), 500, /NON ACCETTA PIÙ LA CHIAVE/],
    [VERA, scrive, 500, /MANCA UN PERMESSO \(403 invalid_request_error rak_checkout_session_write\)/],
  ]) {
    const m = mondo({ stripe });
    const [, righe] = await inLinea(m, { ...LINK, CHIAVE_STRIPE: chiave }, async (vai) => {
      const r = await vai('/api/stato');
      const x = await r.text();
      assert.match(x, testo);
      assert.equal(r.status, codice, x);
      assert.ok(!x.includes(VERA) && !x.includes('app.invalid'));
    });
    assert.ok(!righe.join().includes(VERA));
  }
});
