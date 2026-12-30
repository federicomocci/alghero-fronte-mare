/**
 * La caparra: quanto si paga, su quale pagina, e come si parla con Stripe e con l'app.
 *
 * L'ospite paga su una pagina di Stripe: i dati della carta da qui non passano mai. Per aprirla serve la chiave di Stripe, che sta
 * nella variabile CHIAVE_STRIPE su Vercel e la legge solo questo server. Finché non c'è, le richieste partono senza il link della
 * caparra, e nel messaggio di conferma non compare.
 *
 * Quale prenotazione far pagare, e quanto, lo dice l'app a ogni lettura: se Federico concorda uno sconto, il link già mandato
 * chiede la cifra giusta. Quando la caparra è arrivata il sito lo dice all'app, che la segna e avvisa Federico.
 *
 * Nei registri non finiscono la chiave, i link, i codici delle prenotazioni né i dati di chi paga.
 */
import { createHash, randomUUID } from 'node:crypto';
import { CASE, GIORNO, deposito, linkDi } from './_prezzi.mjs';

export const SITO = 'https://www.algherofrontemare.it';
/** Gli stessi numeri, nomi e indirizzi di _sorgenti, che qui non arriva: una prova controlla che siano uguali */
export const REGOLA = { percento: 30, disdetta: 30 };
export const PAGINA = { en: '/en/deposit', it: '/caparra', de: '/de/anzahlung', fr: '/fr/arrhes', es: '/es/senal', pl: '/pl/zadatek' };
export const NOMI = { fronte: 'Fronte Mare', sopra: 'Sopra il Mare', sky: 'Sky Suite', sea: 'Sea Suite', attico: 'Attico Vista Mare' };

/** La versione di Stripe con cui è scritto e provato tutto questo: resta valida anche quando ne escono altre */
const VERSIONE = '2025-09-30.clover';
const ATTESA = 12 * 1000;
const UN_ATTIMO = 400;

export const oggiARoma = (adesso = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date(adesso));

/* ---------------------------------------------------------------- la chiave */

/**
 * { esito: 'ok', chiave } se è una chiave dell'account vero, con limitazioni (rk_) o segreta (sk_). Altrimenti 'manca', 'sbagliata',
 * oppure 'prova': le chiavi di prova valgono solo nelle anteprime, perché in linea farebbero pagare per finta.
 */
export function chiaveDi(env = process.env) {
  const chiave = (env.CHIAVE_STRIPE || '').trim();
  if (!chiave) return { esito: 'manca' };
  const [, tipo] = /^[rs]k_(live|test)_\w{10,}$/.exec(chiave) ?? [];
  if (!tipo) return { esito: 'sbagliata' };
  return tipo === 'live' || env.VERCEL_ENV === 'preview' ? { esito: 'ok', chiave } : { esito: 'prova' };
}

/* --------------------------------------------------------------- gli indirizzi */

/** Nelle anteprime si torna all'anteprima, non al sito in linea */
const base = (env) => (env.VERCEL_ENV === 'preview' && env.VERCEL_BRANCH_URL ? `https://${env.VERCEL_BRANCH_URL}` : SITO);

/** La casa e la prenotazione stanno dopo il #, che il browser tiene per sé: ai server, ai registri e alle statistiche non arrivano */
export const indirizzo = (casa, id, lingua, env = process.env, dati = '') => `${base(env)}${PAGINA[lingua]}${dati}#${casa}-${id}`;

/** Quello che si aggiunge a una richiesta: quanto è la caparra e dove si paga. In fondo l'app attacca il codice della prenotazione */
export const caparraPer = (casa, lingua, env = process.env) =>
  (chiaveDi(env).esito === 'ok' ? { caparra: { percento: REGOLA.percento, pagina: indirizzo(casa, '', lingua, env) } } : {});

/* --------------------------------------------------------------- Stripe */

const aspetta = (ms) => new Promise((r) => { setTimeout(r, ms); });

/**
 * Una domanda a Stripe. Non lancia mai errori: { ok: true, dati } oppure { ok: false, codice, perche }, con codice 0 se non si raggiunge.
 * In `perche` va il tipo di errore e, se alla chiave manca un permesso, il suo nome. Mai la frase intera: può contenere un pezzo della
 * chiave o l'email di chi paga. Un guasto passeggero si riprova una volta: con `ripeti` Stripe non fa due volte la stessa cosa.
 * Con `ripeti`, però, Stripe ridà per un giorno anche l'errore di prima, e lo segna: allora si chiede di nuovo da capo.
 */
export async function stripe(metodo, percorso, { chiave, chiama = fetch, campi, ripeti }) {
  for (let volta = 1; ; volta++) {
    let codice = 0;
    let perche;
    let vecchio = false;
    try {
      const r = await chiama(`https://api.stripe.com/v1/${percorso}`, {
        method: metodo,
        headers: {
          authorization: `Bearer ${chiave}`, 'stripe-version': VERSIONE,
          ...(metodo === 'POST' && { 'content-type': 'application/x-www-form-urlencoded' }),
          ...(ripeti && { 'idempotency-key': ripeti }),
        },
        ...(metodo === 'POST' && { body: new URLSearchParams(campi).toString() }),
        signal: AbortSignal.timeout(ATTESA),
      });
      const dati = await r.json();
      if (r.ok) return { ok: true, dati };
      codice = r.status;
      vecchio = r.headers.get('idempotent-replayed') === 'true';
      const { type, code, param, message } = dati?.error ?? {};
      perche = [codice, type, code, param, ...new Set(String(message ?? '').match(/\brak_\w+/g))].filter(Boolean).join(' ');
    } catch (e) {
      perche = e?.name === 'TimeoutError' ? 'non ha risposto in tempo' : 'non si raggiunge';
    }
    if (volta === 2 || (codice && codice !== 409 && codice < 500 && !vecchio)) return { ok: false, codice, perche };
    if (vecchio) ripeti = randomUUID();
    await aspetta(UN_ATTIMO);
  }
}

/** 401 e 403: la chiave non vale più, o le manca un permesso. Riprovare non serve, ci vuole una persona */
export const chiaveRifiutata = (r) => r.codice === 401 || r.codice === 403;

export const pagata = (x) => x?.status === 'complete' && x.payment_status === 'paid';

/** Il codice con cui si ritrova su Stripe una prenotazione: `fronte-3f2b…` */
export const RIFERIMENTO = new RegExp(`^(${Object.keys(CASE).join('|')})-([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$`);

/* --------------------------------------------------------------- l'app */

/**
 * Una prenotazione nell'app: senza `corpo` si legge, con `corpo` si segna la caparra. { codice, dati? }, con codice 0 se non si raggiunge.
 * «Non c'è» l'app lo dice in JSON. Un 404 scritto in un altro modo vuol dire che nella sua versione manca proprio la pagina che
 * risponde: è un guasto (`assente`), non una prenotazione sparita.
 */
export async function app(casa, id, { env = process.env, chiama = fetch, corpo } = {}) {
  const link = linkDi(casa, env);
  if (!link) return { codice: 0, perche: 'manca il link, vedi /api/stato' };
  for (let volta = 1; ; volta++) {
    let codice = 0;
    let perche;
    try {
      const r = await chiama(`${link}/richiesta/${id}`, {
        headers: { accept: 'application/json', ...(corpo && { 'content-type': 'application/json' }) },
        ...(corpo && { method: 'POST', body: JSON.stringify(corpo) }),
        signal: AbortSignal.timeout(ATTESA),
      });
      codice = r.status;
      const dati = await r.json().catch(() => null);
      if (r.ok && dati) return { codice, dati };
      if (codice === 404 && !dati) return { codice: 0, assente: true, perche: 'manca la pagina delle caparre' };
      perche = String(codice);
    } catch (e) {
      // il messaggio dell'errore può contenere il link: se ne tiene solo il tipo
      perche = e?.name === 'TimeoutError' ? 'non ha risposto in tempo' : 'non si raggiunge';
    }
    if (volta === 2 || (codice >= 400 && codice < 500)) return { codice, perche };
    await aspetta(UN_ATTIMO);
  }
}

/** Per quanto indietro /api/stato guarda i pagamenti: se all'app una caparra non si è detta entro allora, lo ha già segnalato */
const RETE = 3 * GIORNO;

/** Il giorno del pagamento. Stripe qui dice solo quando si è aperta la pagina; chi è appena tornato (`tornato`) però ha pagato adesso */
export const giornoDi = (sessione, tornato = Infinity) => oggiARoma(tornato < sessione.expires_at * 1000 ? tornato : sessione.created * 1000);

/** Un codice per ogni pagamento, che non dice niente a chi non ha Stripe davanti */
const codiceDi = (sessione) => createHash('sha256').update(sessione.id).digest('hex').slice(0, 8);

/**
 * Dice all'app che la caparra è arrivata, una volta sola. Se poi nell'app non risulta più l'ha tolta Federico, per esempio dopo un
 * rimborso: ridirglielo riscriverebbe la riga e lo avviserebbe da capo. `letta` è la prenotazione, se l'app l'ha appena detta.
 * 'segnata'; 'riprova' se l'app adesso non risponde: ci ripensa /api/stato; 'persa' se l'app dice che quella prenotazione non c'è.
 */
export async function segna(casa, id, sessione, { env, chiama, letta, il, memoria = deposito, adesso = Date.now() }) {
  const nota = `detta-${codiceDi(sessione)}`;
  if (adesso - sessione.created * 1000 > RETE || await memoria.leggi(nota)) {
    const adessoDice = letta ?? await app(casa, id, { env, chiama });
    if (adessoDice.dati?.pagata) return 'segnata';
    if (!adessoDice.dati) return adessoDice.codice === 404 ? 'persa' : 'riprova';
    // è tornata «da pagare»: può averla riscritta una scheda aperta da prima. I soldi però ci sono, e allora si ridice
  }
  const r = await app(casa, id, { env, chiama, corpo: { importo: sessione.amount_total / 100, il: il ?? giornoDi(sessione) } });
  if (r.dati?.segnata === true) {
    await memoria.scrivi(nota, { si: true }, RETE + GIORNO);
    return 'segnata';
  }
  const persa = r.codice === 404;
  console.error(`[caparra] ${CASE[casa].nome}: pagata su Stripe, ma ${persa ? 'nell\'app la prenotazione non c\'è' : `l'app non l'ha ancora segnata (${r.perche ?? r.codice})`}`);
  return persa ? 'persa' : 'riprova';
}

/* --------------------------------------------------------------- la pagina di pagamento */

const PAROLE = {
  en: {
    luogo: 'en-US', cosa: (c) => `Deposit for ${c}, Alghero`, notti: (n) => `${n} night${n === 1 ? '' : 's'}`,
    saldo: (x) => `The balance, ${x}, is due when you arrive.`,
    fino: (g) => `Last day to cancel with a full refund: ${g}. After that, the deposit isn’t refunded.`,
    tardi: (n) => `You arrive in less than ${n} days: if you cancel, the deposit isn’t refunded.`,
  },
  it: {
    luogo: 'it-IT', cosa: (c) => `Caparra per ${c}, Alghero`, notti: (n) => `${n} nott${n === 1 ? 'e' : 'i'}`,
    saldo: (x) => `Il saldo, ${x}, si paga all’arrivo.`,
    fino: (g) => `Ultimo giorno per disdire con il rimborso completo: ${g}. Dopo, la caparra non si rimborsa.`,
    tardi: (n) => `All’arrivo mancano meno di ${n} giorni: se disdici, la caparra non si rimborsa.`,
  },
  de: {
    luogo: 'de-DE', cosa: (c) => `Anzahlung für ${c}, Alghero`, notti: (n) => `${n} ${n === 1 ? 'Nacht' : 'Nächte'}`,
    saldo: (x) => `Der Rest, ${x}, wird bei der Anreise bezahlt.`,
    fino: (g) => `Letzter Tag für eine Absage mit voller Erstattung: ${g}. Danach wird die Anzahlung nicht erstattet.`,
    tardi: (n) => `Bis zur Anreise sind es weniger als ${n} Tage: Bei einer Absage wird die Anzahlung nicht erstattet.`,
  },
  fr: {
    luogo: 'fr-FR', cosa: (c) => `Arrhes pour ${c}, Alghero`, notti: (n) => `${n} nuit${n === 1 ? '' : 's'}`,
    saldo: (x) => `Le solde, ${x}, se règle à l’arrivée.`,
    fino: (g) => `Dernier jour pour annuler avec un remboursement intégral\u00a0: ${g}. Ensuite, les arrhes ne sont pas remboursées.`,
    tardi: (n) => `L’arrivée est dans moins de ${n} jours\u00a0: en cas d’annulation, les arrhes ne sont pas remboursées.`,
  },
  es: {
    luogo: 'es-ES', cosa: (c) => `Señal para ${c}, Alghero`, notti: (n) => `${n} noche${n === 1 ? '' : 's'}`,
    saldo: (x) => `El resto, ${x}, se paga a la llegada.`,
    fino: (g) => `Último día para cancelar con reembolso completo: ${g}. Después, la señal no se reembolsa.`,
    tardi: (n) => `Faltan menos de ${n} días para la llegada: si cancelas, la señal no se reembolsa.`,
  },
  pl: {
    luogo: 'pl-PL', cosa: (c) => `Zadatek za ${c}, Alghero`, notti: (n) => `${n} ${n === 1 ? 'noc' : n % 10 > 1 && n % 10 < 5 && !(n % 100 > 11 && n % 100 < 15) ? 'noce' : 'nocy'}`,
    saldo: (x) => `Resztę, ${x}, płaci się po przyjeździe.`,
    fino: (g) => `Ostatni dzień na odwołanie z pełnym zwrotem: ${g}. Później zadatek nie podlega zwrotowi.`,
    tardi: (n) => `Do przyjazdu jest mniej niż ${n} dni: w razie odwołania zadatek nie podlega zwrotowi.`,
  },
};

const giorni = (da, a) => Math.round((Date.parse(a) - Date.parse(da)) / GIORNO);

/** Le frasi che l'ospite legge sulla pagina di Stripe, nella sua lingua */
export function parole({ nome, arrivo, partenza, totale, caparra }, lingua, adesso = Date.now()) {
  const p = PAROLE[lingua];
  const data = new Intl.DateTimeFormat(p.luogo, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const euro = (n) => new Intl.NumberFormat(p.luogo, { style: 'currency', currency: 'EUR', useGrouping: 'always', ...(Number.isInteger(n) && { maximumFractionDigits: 0 }) }).format(n);
  // in italiano, a cavallo di due mesi, verrebbe «26 giugno – 03 luglio»
  const quando = data.formatRange(new Date(arrivo), new Date(partenza)).replace(/\b0(?=\d\b)/g, '');
  const fino = Date.parse(arrivo) - REGOLA.disdetta * GIORNO;
  const saldo = Math.round((totale - caparra) * 100) / 100;
  return {
    cosa: p.cosa(nome),
    quando,
    dettagli: `${quando}, ${p.notti(giorni(arrivo, partenza))}.${saldo > 0 ? ` ${p.saldo(euro(saldo))}` : ''}`,
    regola: fino >= Date.parse(oggiARoma(adesso)) ? p.fino(data.format(new Date(fino))) : p.tardi(REGOLA.disdetta),
  };
}

/** Chiude le pagine di pagamento ancora aperte, fra queste */
export const chiudi = (sessioni, { chiave, chiama = fetch }) => Promise.all(sessioni.filter((x) => x.status === 'open')
  .map((x) => stripe('POST', `checkout/sessions/${x.id}/expire`, { chiave, chiama })));

const centesimiDi = (p) => Math.round(p.caparra * 100);
const contrassegni = (id, p) => ({ casa: p.nome, prenotazione: id, arrivo: p.arrivo, partenza: p.partenza, totale: String(p.totale) });
/** Una pagina di pagamento già aperta dice ancora la casa, le date e la cifra di adesso? */
export const aggiornata = (x, id, p) => x.amount_total === centesimiDi(p) && Object.entries(contrassegni(id, p)).every(([k, v]) => x.metadata?.[k] === v);

/**
 * Apre la pagina di Stripe per questa prenotazione, o ritrova quella già aperta: { ok: true, id, indirizzo } oppure { ok: false, codice, perche }.
 * `semplice` dice che cosa non è piaciuto a Stripe, quando ha accettato solo una pagina con l'essenziale.
 * Ne resta aperta una sola per volta: le altre, con un'altra cifra, lingua o email, si chiudono, così nessuno paga due volte.
 * `casa` e `id` sono quelli del link; `p.nome` è la casa in cui la prenotazione è adesso.
 */
export async function apri(casa, id, p, lingua, sessioni, { env = process.env, chiama = fetch, chiave, adesso = Date.now() }) {
  const aperte = sessioni.filter((x) => x.status === 'open');
  const buona = aperte.find((x) => x.url && aggiornata(x, id, p) && x.metadata.lingua === lingua && (x.customer_email ?? null) === (p.email || null)
    && x.expires_at * 1000 - adesso > 10 * 60 * 1000);
  // se una non si chiude può essere stata pagata in questo istante: non se ne apre un'altra, chi riprova trova come stanno le cose
  const rimasta = (await chiudi(aperte.filter((x) => x !== buona), { chiave, chiama })).find((x) => !x.ok);
  if (rimasta) return rimasta;
  if (buona) return { ok: true, id: buona.id, indirizzo: buona.url };

  const testi = parole(p, lingua, adesso);
  const essenziali = {
    mode: 'payment',
    'payment_method_types[0]': 'card', // con la carta arrivano da soli anche Apple Pay e Google Pay
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(centesimiDi(p)),
    'line_items[0][price_data][product_data][name]': testi.cosa,
    'line_items[0][price_data][product_data][description]': testi.dettagli,
    client_reference_id: `${casa}-${id}`,
    ...Object.fromEntries(Object.entries({ ...contrassegni(id, p), lingua }).map(([k, v]) => [`metadata[${k}]`, v])),
    locale: lingua,
    // da un'ora a un'ora e mezza: Stripe vuole almeno mezz'ora, e se intanto la prenotazione cambia questa pagina non lo sa. Sempre
    // allo scoccare della mezz'ora, così due clic ravvicinati chiedono la stessa identica cosa
    expires_at: String((Math.floor(adesso / 1.8e6) + 3) * 1800),
    success_url: indirizzo(casa, id, lingua, env, '?s={CHECKOUT_SESSION_ID}'),
    cancel_url: indirizzo(casa, id, lingua, env),
  };
  const tutto = {
    ...essenziali,
    ...(p.email && { customer_email: p.email, 'payment_intent_data[receipt_email]': p.email }),
    'payment_intent_data[description]': `${testi.cosa}, ${testi.quando}`,
    'custom_text[submit][message]': testi.regola,
    'adaptive_pricing[enabled]': 'false', // si paga in euro, come è scritto sul sito
    'branding_settings[display_name]': 'Alghero Fronte Mare',
    'branding_settings[background_color]': '#ffffff',
    'branding_settings[button_color]': '#13252f',
    'branding_settings[border_style]': 'rectangular',
    'branding_settings[font_family]': 'lato',
    'branding_settings[icon][type]': 'url',
    'branding_settings[icon][url]': `${SITO}/icone/icona-512.png`,
  };
  /** Due clic insieme danno la stessa pagina; se quella di prima è scaduta o è stata chiusa, ce ne vuole una nuova */
  const crea = (campi) => stripe('POST', 'checkout/sessions', {
    chiave, chiama, campi, ripeti: createHash('sha256').update(`${sessioni.length} ${new URLSearchParams(campi)}`).digest('hex'),
  });

  let r = await crea(tutto);
  let semplice;
  if (r.codice === 400) {
    // Stripe non ha voluto qualcosa, per esempio un'email scritta male: meglio una pagina più semplice che nessuna
    console.error(`[caparra] ${CASE[casa].nome}: Stripe non accetta la pagina completa (${r.perche}), si prova con quella semplice`);
    semplice = r.perche;
    r = await crea(essenziali);
  }
  if (!r.ok) return r;
  if (!/^https:\/\//.test(r.dati.url ?? '')) return { ok: false, codice: 0, perche: 'non ha dato l\'indirizzo della pagina' };
  return { ok: true, id: r.dati.id, indirizzo: r.dati.url, semplice };
}

/* --------------------------------------------------------------- la rete di sicurezza */

/** Una prenotazione che non esiste, per provare senza toccare quelle vere */
const NESSUNA = '00000000-0000-0000-0000-000000000000';

/**
 * Apre una pagina di pagamento vera, come per un ospite, e la chiude subito: nessuno la vede e non si muovono soldi. Solo così si sa,
 * prima che lo scopra chi vuole pagare, se alla chiave basta il permesso che ha e se l'account può incassare. Una volta al giorno.
 */
async function provaAprire({ env, chiama, chiave, adesso, memoria }) {
  const segno = createHash('sha256').update(chiave).digest('hex').slice(0, 16);
  const prima = await memoria.leggi('caparra');
  if (prima?.segno === segno) return { ok: true, semplice: prima.semplice };
  const fra = (n) => oggiARoma(adesso + n * GIORNO);
  const finta = { nome: 'la prova automatica del sito', arrivo: fra(60), partenza: fra(67), totale: 1000, caparra: 300 };
  const r = await apri('fronte', NESSUNA, finta, 'it', [], { env, chiama, chiave, adesso });
  if (!r.ok) return r;
  await chiudi([{ id: r.id, status: 'open' }], { chiave, chiama });
  await memoria.scrivi('caparra', { segno, semplice: r.semplice });
  return r;
}

/**
 * Per /api/stato, che un controllo automatico apre più volte al giorno: la chiave di Stripe funziona? E l'app sa di tutte le caparre
 * pagate negli ultimi tre giorni? Può non saperlo se chi ha pagato ha chiuso la pagina prima di tornare sul sito, o se in quel momento
 * l'app non rispondeva: qui le si dicono quelle che ancora non sa.
 * { esito, perche? }: 'manca', 'sbagliata' e 'prova' come in chiaveDi; 'rifiutata' o 'permessi' se Stripe non accetta la chiave;
 * 'chiusa' se non apre la pagina di pagamento; 'riprova' se adesso non risponde; 'assente' se la versione dell'app in linea non ha la
 * pagina delle caparre; 'indietro' se l'app non risponde, 'guasta' se non risponde da un giorno; 'semplice' se si paga, ma con la pagina
 * essenziale; 'ok'.
 * `casi` sono i pagamenti che deve guardare una persona, ognuno con un codice che non dice niente a chi non ha Stripe davanti: 'persa' se
 * nell'app non risulta più, 'muta' se dopo un giorno l'app non è ancora riuscita a segnarla, 'doppia' se la stessa caparra è stata pagata
 * due volte.
 */
export async function ripassa({ env = process.env, chiama = fetch, adesso = Date.now(), memoria = deposito } = {}) {
  const { esito, chiave } = chiaveDi(env);
  if (esito !== 'ok') return { esito };
  const dal = Math.floor((adesso - RETE) / 1000);
  const [lette, aperta, sonda] = await Promise.all([
    stripe('GET', `checkout/sessions?limit=100&status=complete&created%5Bgte%5D=${dal}`, { chiave, chiama }),
    provaAprire({ env, chiama, chiave, adesso, memoria }),
    app(Object.keys(CASE).find((c) => linkDi(c, env)) ?? 'fronte', NESSUNA, { env, chiama }),
  ]);
  // la pagina delle caparre c'è e risponde, se dice che quella prenotazione non esiste. Lo si ricorda per un giorno
  const risponde = sonda.codice === 404;
  if (risponde) await memoria.scrivi('caparra-app', { si: true });
  const rifiuto = (r) => ({ esito: r.codice === 401 ? 'rifiutata' : 'permessi', perche: r.perche });
  if (chiaveRifiutata(lette)) return rifiuto(lette);
  if (!lette.ok) return { esito: 'riprova', perche: lette.perche };
  const sue = lette.dati.data.filter((x) => pagata(x) && RIFERIMENTO.test(x.client_reference_id ?? ''));
  const segnate = await Promise.all(sue.map((x) => {
    const [, casa, id] = RIFERIMENTO.exec(x.client_reference_id);
    return segna(casa, id, x, { env, chiama, memoria, adesso });
  }));
  const casi = sue.flatMap((x, i) => {
    const che = segnate[i] === 'persa' ? 'persa'
      : segnate[i] === 'riprova' && adesso - x.created * 1000 > GIORNO ? 'muta'
        : sue.findIndex((y) => y.client_reference_id === x.client_reference_id) < i ? 'doppia' : null;
    return che ? [{ che, casa: RIFERIMENTO.exec(x.client_reference_id)[1], codice: codiceDi(x), il: giornoDi(x) }] : [];
  });
  const dice = (x) => ({ ...x, ...(casi.length > 0 && { casi }) });
  if (chiaveRifiutata(aperta)) return dice(rifiuto(aperta));
  if (!aperta.ok) return dice({ esito: aperta.codice >= 400 && aperta.codice < 500 && aperta.codice !== 429 ? 'chiusa' : 'riprova', perche: aperta.perche });
  if (sonda.assente) return dice({ esito: 'assente' });
  if (!risponde && !await memoria.leggi('caparra-app')) return dice({ esito: 'guasta', perche: sonda.perche });
  if (!risponde || segnate.includes('riprova')) return dice({ esito: 'indietro' });
  return dice(aperta.semplice ? { esito: 'semplice', perche: aperta.semplice } : { esito: 'ok' });
}
