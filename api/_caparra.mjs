/**
 * La caparra: quanto si paga, su quale pagina, e come si parla con Stripe e con l'app.
 *
 * L'ospite paga su una pagina di Stripe: i dati della carta da qui non passano mai. Per aprirla serve la chiave di Stripe, che sta
 * nella variabile CHIAVE_STRIPE su Vercel e la legge solo questo server. Finché non c'è, il sito non promette niente: le richieste
 * partono senza il link della caparra, e nel messaggio di conferma non compare.
 *
 * Quale prenotazione far pagare, e quanto, lo dice l'app a ogni lettura: se Federico concorda uno sconto, il link già mandato
 * chiede la cifra giusta. Quando la caparra è arrivata il sito lo dice all'app, che la segna e avvisa Federico.
 *
 * Nei registri non finiscono la chiave, i link, i codici delle prenotazioni né i dati di chi paga.
 */
import { createHash } from 'node:crypto';
import { CASE, GIORNO, linkDi } from './_prezzi.mjs';

export const SITO = 'https://www.algherofrontemare.it';
/** Gli stessi numeri, nomi e indirizzi di _sorgenti, che qui non arriva: una prova controlla che siano uguali */
export const REGOLA = { percento: 30, disdetta: 30 };
export const PAGINA = { en: '/en/deposit', it: '/caparra', de: '/de/anzahlung', fr: '/fr/arrhes', es: '/es/senal' };
export const NOMI = { fronte: 'Fronte Mare', sopra: 'Sopra il Mare', sky: 'Sky Suite', sea: 'Sea Suite', attico: 'Attico Vista Mare' };

/** La versione di Stripe con cui è scritto e provato tutto questo: resta valida anche quando ne escono altre */
const VERSIONE = '2025-09-30.clover';
const ATTESA = 12 * 1000;
const UN_ATTIMO = 400;

export const oggiARoma = (adesso = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date(adesso));

/* ---------------------------------------------------------------- la chiave */

/**
 * { esito: 'ok', chiave } se è una chiave dell'account vero, con restrizioni (rk_) o segreta (sk_). Altrimenti 'manca', 'sbagliata',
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
 */
export async function stripe(metodo, percorso, { chiave, chiama = fetch, campi, ripeti }) {
  for (let volta = 1; ; volta++) {
    let codice = 0;
    let perche;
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
      const { type, code, param, message } = dati?.error ?? {};
      perche = [codice, type, code, param, ...new Set(String(message ?? '').match(/\brak_\w+/g))].filter(Boolean).join(' ');
    } catch (e) {
      perche = e?.name === 'TimeoutError' ? 'non ha risposto in tempo' : 'non si raggiunge';
    }
    if (volta === 2 || (codice && codice !== 409 && codice < 500)) return { ok: false, codice, perche };
    await aspetta(UN_ATTIMO);
  }
}

/** 401 e 403: la chiave non vale più, o le manca un permesso. Riprovare non serve, ci vuole una persona */
export const chiaveRifiutata = (r) => r.codice === 401 || r.codice === 403;

export const pagata = (x) => x?.status === 'complete' && x.payment_status === 'paid';

/** Il codice con cui si ritrova su Stripe una prenotazione: `fronte-3f2b…` */
export const RIFERIMENTO = new RegExp(`^(${Object.keys(CASE).join('|')})-([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$`);

/* --------------------------------------------------------------- l'app */

/** Una prenotazione nell'app: senza `corpo` si legge, con `corpo` si segna la caparra. { codice, dati? }, con codice 0 se non si raggiunge */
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
      perche = String(codice);
    } catch (e) {
      // il messaggio dell'errore può contenere il link: se ne tiene solo il tipo
      perche = e?.name === 'TimeoutError' ? 'non ha risposto in tempo' : 'non si raggiunge';
    }
    if (volta === 2 || (codice >= 400 && codice < 500)) return { codice, perche };
    await aspetta(UN_ATTIMO);
  }
}

/**
 * Dice all'app che la caparra è arrivata. Si può ripetere: l'app avvisa Federico una volta sola.
 * 'segnata'; 'riprova' se l'app adesso non risponde: ci ripensa /api/stato; 'persa' se nell'app quella prenotazione non c'è più.
 */
export async function segna(casa, id, sessione, opzioni) {
  const r = await app(casa, id, { ...opzioni, corpo: { importo: sessione.amount_total / 100, il: oggiARoma(sessione.created * 1000) } });
  if (r.dati?.segnata === true) return 'segnata';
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
};

const giorni = (da, a) => Math.round((Date.parse(a) - Date.parse(da)) / GIORNO);

/** Le frasi che l'ospite legge sulla pagina di Stripe, nella sua lingua */
export function parole(casa, { arrivo, partenza, totale, caparra }, lingua, adesso = Date.now()) {
  const p = PAROLE[lingua];
  const data = new Intl.DateTimeFormat(p.luogo, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const euro = (n) => new Intl.NumberFormat(p.luogo, { style: 'currency', currency: 'EUR', useGrouping: 'always', ...(Number.isInteger(n) && { maximumFractionDigits: 0 }) }).format(n);
  const quando = data.formatRange(new Date(arrivo), new Date(partenza));
  const fino = Date.parse(arrivo) - REGOLA.disdetta * GIORNO;
  const saldo = Math.round((totale - caparra) * 100) / 100;
  return {
    cosa: p.cosa(NOMI[casa]),
    quando,
    dettagli: `${quando}, ${p.notti(giorni(arrivo, partenza))}.${saldo > 0 ? ` ${p.saldo(euro(saldo))}` : ''}`,
    regola: fino >= Date.parse(oggiARoma(adesso)) ? p.fino(data.format(new Date(fino))) : p.tardi(REGOLA.disdetta),
  };
}

/** Quello che deve essere uguale perché una pagina di pagamento già aperta vada ancora bene */
const contrassegni = (casa, id, p, lingua) => ({ casa, prenotazione: id, arrivo: p.arrivo, partenza: p.partenza, totale: String(p.totale), lingua });

/**
 * Apre la pagina di Stripe per questa prenotazione, o ritrova quella già aperta: { ok: true, indirizzo } oppure { ok: false, codice, perche }.
 * Ne resta aperta una sola per volta: quelle di prima, con un'altra cifra o in un'altra lingua, si chiudono, così nessuno paga due volte.
 */
export async function apri(casa, id, p, lingua, sessioni, { env = process.env, chiama = fetch, chiave, adesso = Date.now() }) {
  const centesimi = Math.round(p.caparra * 100);
  const segni = contrassegni(casa, id, p, lingua);
  const aperte = sessioni.filter((x) => x.status === 'open');
  const buona = aperte.find((x) => x.url && x.amount_total === centesimi && x.expires_at * 1000 - adesso > 10 * 60 * 1000
    && Object.entries(segni).every(([k, v]) => x.metadata?.[k] === v));
  if (buona) return { ok: true, indirizzo: buona.url };
  // se una non si chiude può essere stata pagata in questo istante: non se ne apre un'altra, chi riprova trova come stanno le cose
  const rimasta = (await Promise.all(aperte.map((x) => stripe('POST', `checkout/sessions/${x.id}/expire`, { chiave, chiama })))).find((x) => !x.ok);
  if (rimasta) return rimasta;

  const testi = parole(casa, p, lingua, adesso);
  const essenziali = {
    mode: 'payment',
    'payment_method_types[0]': 'card', // con la carta arrivano da soli anche Apple Pay e Google Pay
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(centesimi),
    'line_items[0][price_data][product_data][name]': testi.cosa,
    'line_items[0][price_data][product_data][description]': testi.dettagli,
    client_reference_id: `${casa}-${id}`,
    ...Object.fromEntries(Object.entries(segni).map(([k, v]) => [`metadata[${k}]`, v])),
    locale: lingua,
    // da due a tre ore, sempre allo scoccare di un'ora: così due clic ravvicinati chiedono la stessa identica cosa
    expires_at: String((Math.floor(adesso / 3.6e6) + 3) * 3600),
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
  if (r.codice === 400) {
    // Stripe non ha voluto qualcosa, per esempio un'email scritta male: meglio una pagina più semplice che nessuna
    console.error(`[caparra] ${CASE[casa].nome}: Stripe non accetta la pagina completa (${r.perche}), si prova con quella semplice`);
    r = await crea(essenziali);
  }
  if (!r.ok) return r;
  if (!/^https:\/\//.test(r.dati.url ?? '')) return { ok: false, codice: 0, perche: 'non ha dato l\'indirizzo della pagina' };
  return { ok: true, indirizzo: r.dati.url };
}

/* --------------------------------------------------------------- la rete di sicurezza */

/**
 * Per /api/stato, che un controllo automatico apre più volte al giorno: la chiave di Stripe funziona? E l'app sa di tutte le caparre
 * pagate negli ultimi tre giorni? Può non saperlo se chi ha pagato ha chiuso la pagina prima di tornare sul sito, o se in quel momento
 * l'app non rispondeva: qui si ridicono tutte, e quelle che sa già le lascia come sono.
 * { esito, perche? }: 'manca', 'sbagliata' e 'prova' come in chiaveDi; 'rifiutata' o 'permessi' se Stripe non accetta la chiave;
 * 'riprova' se Stripe adesso non risponde; 'indietro' se non risponde l'app; 'persa' se nell'app una prenotazione pagata non c'è; 'ok'.
 */
export async function ripassa({ env = process.env, chiama = fetch, adesso = Date.now() } = {}) {
  const { esito, chiave } = chiaveDi(env);
  if (esito !== 'ok') return { esito };
  const dal = Math.floor((adesso - 3 * GIORNO) / 1000);
  const [lette, scrive] = await Promise.all([
    stripe('GET', `checkout/sessions?limit=100&status=complete&created%5Bgte%5D=${dal}`, { chiave, chiama }),
    // chiudere una pagina che non esiste non fa niente: serve a sapere se la chiave può anche scrivere, e non solo leggere
    stripe('POST', 'checkout/sessions/cs_live_nessuna/expire', { chiave, chiama }),
  ]);
  const no = [lette, scrive].find(chiaveRifiutata);
  if (no) return { esito: no.codice === 401 ? 'rifiutata' : 'permessi', perche: no.perche };
  if (!lette.ok) return { esito: 'riprova', perche: lette.perche };
  const sue = lette.dati.data.filter((x) => pagata(x) && RIFERIMENTO.test(x.client_reference_id ?? ''));
  const segnate = await Promise.all(sue.map((x) => {
    const [, casa, id] = RIFERIMENTO.exec(x.client_reference_id);
    return segna(casa, id, x, { env, chiama });
  }));
  return { esito: segnate.includes('persa') ? 'persa' : segnate.includes('riprova') ? 'indietro' : 'ok' };
}
