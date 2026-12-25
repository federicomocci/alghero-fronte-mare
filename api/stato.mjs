/**
 * GET /api/stato: i cinque link funzionano, l'app riceve le richieste del modulo, e la caparra si può pagare con la carta?
 * In parole semplici, senza mostrare link né chiavi. Codice 500 se serve una persona.
 */
import { CASE, GIORNO, chiedi, deposito, linkDi, rispondi } from './_prezzi.mjs';
import { ripassa } from './_caparra.mjs';
import { freno, improntaDi, ipDi } from './_comune.mjs';

export const config = { maxDuration: 60 };

/** Ogni controllo interroga l'app e Stripe: chi insiste non deve togliere il posto agli ospiti */
const troppeVolte = freno('stato', 30);
/** Il primo che c'è: se manca, lo dicono le righe delle case */
const unLink = () => Object.keys(CASE).map((c) => linkDi(c)).find(Boolean);

const righe = {
  ok: ({ risposta: { notti } }) => `tutto bene. ${notti.length} notti: ${notti.filter((x) => x !== 0).length} libere, ${notti.filter(Boolean).length} con il prezzo.`,
  riprova: ({ motivo }) => `l'app adesso non risponde (${motivo}). Il sito usa l'ultima lettura buona, per 24 ore al massimo.`,
  ferma: ({ motivo }) => `L'APP NON RISPONDE (${motivo}) e non c'è una lettura delle ultime 24 ore: il sito scrive «prezzo su richiesta».`,
  link: (r, c) => `IL LINK NON VALE PIÙ: è stato cambiato o disattivato nell'app. Copia quello nuovo e mettilo in ${c.variabile}, su Vercel.`,
  scambiato: ({ trovato }, c) => `LINK SCAMBIATO: in ${c.variabile} c'è il link di «${trovato}».`,
  versione: () => 'L\'APP RISPONDE IN UN MODO NUOVO: il sito va aggiornato.',
  manca: (r, c) => `MANCA IL LINK: mettilo in ${c.variabile}, su Vercel, e ripubblica il sito.`,
};

/**
 * L'app sa ricevere le richieste del modulo? A chi bussa senza mandare niente risponde 405; un 404 vuol dire che la pagina che le riceve
 * non c'è, per esempio perché è stata messa in linea una versione dell'app che non ce l'ha. Un guasto passeggero qui non conta.
 */
async function moduloSpento() {
  const link = unLink();
  if (!link) return false;
  try { return (await fetch(`${link}/richiesta`, { signal: AbortSignal.timeout(20 * 1000) })).status === 404; } catch { return false; }
}

const NUOVA = 'Creane una su Stripe, mettila in CHIAVE_STRIPE, su Vercel, e ripubblica il sito.';
/** Come si chiamano su Stripe i permessi di una chiave */
const PERMESSI = { checkout_session: 'Checkout Sessions', product: 'Products', price: 'Prices', plan: 'Prices' };
/** Questa pagina la può aprire chiunque: quante caparre sono arrivate non lo dice */
const caparre = {
  ok: () => 'tutto bene.',
  manca: () => 'non attiva. Nel messaggio di conferma il link per pagare non c\'è. Per attivarla metti la chiave di Stripe in CHIAVE_STRIPE, su Vercel, e ripubblica il sito.',
  riprova: ({ perche }) => `Stripe adesso non risponde (${perche}).`,
  indietro: () => 'l\'app adesso non risponde: le caparre appena pagate si segnano al prossimo controllo.',
  assente: () => 'L\'APP NON HA LA PAGINA DELLE CAPARRE: nella versione in linea manca. Chi apre il link non può pagare, e quelle già pagate non si segnano. Quando la pagina torna, il controllo recupera quelle degli ultimi tre giorni.',
  guasta: ({ perche }) => `L'APP NON RISPONDE SULLE CAPARRE (${perche}), e nelle ultime 24 ore non l'ha mai fatto. Chi apre il link non può pagare, e quelle già pagate non si segnano.`,
  semplice: ({ perche }) => `si paga, ma Stripe non accetta la pagina completa (${perche}) e apre quella essenziale, senza la regola per chi disdice.`,
  chiusa: ({ perche }) => `STRIPE NON APRE LA PAGINA DI PAGAMENTO (${perche}). Entra su Stripe e guarda se l'account ha qualcosa da completare.`,
  prova: () => `LA CHIAVE DI STRIPE È QUELLA DI PROVA: serve quella dell'account vero, che comincia per rk_live_. ${NUOVA}`,
  sbagliata: () => `LA CHIAVE DI STRIPE NON È DEL TIPO GIUSTO: serve una chiave con limitazioni, che comincia per rk_live_. ${NUOVA}`,
  rifiutata: () => `STRIPE NON ACCETTA PIÙ LA CHIAVE: è stata cancellata o cambiata. ${NUOVA}`,
  permessi: ({ perche }) => {
    const [, che, come] = /rak_(\w+)_(read|write)/.exec(perche) ?? [null, 'checkout_session', 'write'];
    return `ALLA CHIAVE DI STRIPE MANCA UN PERMESSO (${perche}). Su Stripe apri la chiave e dai «${come === 'read' ? 'Lettura' : 'Scrittura'}» a «${PERMESSI[che] ?? che}».`;
  },
};
/** Un pagamento che deve guardare una persona. Il controllo di GitHub ne fa una segnalazione a parte, riconoscendo il codice */
const caso = ({ che, codice, il }) => {
  const giorno = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(il));
  return `DA GUARDARE (caso ${codice}): ${{
    persa: `la caparra pagata con la carta il ${giorno} nell'app non risulta: o la prenotazione è stata tolta, o dalla sua nota è stata tolta la riga della caparra. Cercala su Stripe e, se serve, rimborsala.`,
    muta: `la caparra pagata con la carta il ${giorno} l'app non riesce a segnarla. Cercala su Stripe e segnala a mano nella scheda della prenotazione, con «Segna come ricevuta».`,
    doppia: `la stessa caparra è stata pagata due volte, il ${giorno} o poco dopo. Cercale su Stripe e rimborsane una.`,
  }[che]}\n`;
};
/** Quando la caparra è solo spenta, o il guasto passa da solo, non serve nessuno */
const TRANQUILLE = ['ok', 'manca', 'riprova', 'indietro', 'semplice'];

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return rispondi(req, res, 405, 'Solo lettura.\n', { allow: 'GET, HEAD' });
  // la risposta buona Vercel la tiene per un minuto, ma per ogni indirizzo: con qualcosa in coda si ricomincerebbe da capo ogni volta
  if (req.url.includes('?')) return rispondi(req, res, 308, '', { location: '/api/stato' });
  const segreto = unLink();
  if (segreto && await troppeVolte(improntaDi(ipDi(req), segreto))) return rispondi(req, res, 429, 'Troppe volte in un\'ora. Riprova più tardi.\n', { 'cache-control': 'no-store' });
  const [caparra, spento, ...esiti] = await Promise.all([ripassa(), moduloSpento(), ...Object.entries(CASE).map(async ([id, c]) => {
    const r = await chiedi(id);
    if (r.esito === 'riprova') {
      const prima = await deposito.leggi(id);
      if (!prima || !(Date.now() - Date.parse(prima.letta_il) < GIORNO)) r.esito = 'ferma';
    }
    return { id, c, r };
  })]);
  // se non va il link di tutta la casa, le sue caparre non si trovano o non si segnano: lo dice già la riga della casa
  const casi = (caparra.casi ?? []).filter((x) => x.che === 'doppia' || ['ok', 'riprova'].includes(esiti.find((e) => e.id === x.casa).r.esito));
  const serve = spento || !TRANQUILLE.includes(caparra.esito) || esiti.some(({ r }) => r.esito !== 'ok' && r.esito !== 'riprova');
  const quando = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Rome' }).format(new Date());
  const testo = `Prezzi e notti libere, controllo del ${quando}\n\n${esiti.map(({ c, r }) => `${c.nome}: ${righe[r.esito](r, c)}`).join('\n')}\nModulo delle richieste: ${spento ? 'L\'APP NON LO RICEVE. Nella versione in linea manca la pagina che prende le richieste del sito. Intanto a chi lo usa vengono proposti WhatsApp e l\'email.' : 'tutto bene.'}\nCaparra con la carta: ${caparre[caparra.esito](caparra)}\n${casi.map(caso).join('')}`;
  return rispondi(req, res, serve ? 500 : 200, testo, { 'cache-control': serve ? 'no-store' : 'public, max-age=60, s-maxage=60' });
}
