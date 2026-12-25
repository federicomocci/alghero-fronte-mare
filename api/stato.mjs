/**
 * GET /api/stato: i cinque link funzionano, l'app riceve le richieste del modulo, e la caparra si può pagare con la carta?
 * In parole semplici, senza mostrare link né chiavi. Codice 500 se serve una persona.
 */
import { CASE, GIORNO, chiedi, deposito, linkDi, rispondi } from './_prezzi.mjs';
import { ripassa } from './_caparra.mjs';

export const config = { maxDuration: 60 };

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
  const link = Object.keys(CASE).map((c) => linkDi(c)).find(Boolean);
  if (!link) return false; // lo dicono già le righe delle case
  try { return (await fetch(`${link}/richiesta`, { signal: AbortSignal.timeout(20 * 1000) })).status === 404; } catch { return false; }
}

const NUOVA = 'Creane una su Stripe, mettila in CHIAVE_STRIPE, su Vercel, e ripubblica il sito.';
/** Questa pagina la può aprire chiunque: quante caparre sono arrivate non lo dice */
const caparre = {
  ok: () => 'tutto bene.',
  manca: () => 'non attiva. Nel messaggio di conferma il link per pagare non c\'è. Per attivarla metti la chiave di Stripe in CHIAVE_STRIPE, su Vercel, e ripubblica il sito.',
  riprova: ({ perche }) => `Stripe adesso non risponde (${perche}).`,
  indietro: () => 'l\'app adesso non risponde: le caparre appena pagate si segnano al prossimo controllo.',
  persa: () => 'UNA CAPARRA PAGATA NON È NELL\'APP: la prenotazione è stata tolta, o dalle sue note manca la riga della caparra. Guarda i pagamenti su Stripe.',
  prova: () => `LA CHIAVE DI STRIPE È QUELLA DI PROVA: serve quella dell'account vero, che comincia per rk_live_. ${NUOVA}`,
  sbagliata: () => `LA CHIAVE DI STRIPE NON È DEL TIPO GIUSTO: serve una chiave con restrizioni, che comincia per rk_live_. ${NUOVA}`,
  rifiutata: () => `STRIPE NON ACCETTA PIÙ LA CHIAVE: è stata cancellata o cambiata. ${NUOVA}`,
  permessi: ({ perche }) => `ALLA CHIAVE DI STRIPE MANCA UN PERMESSO (${perche}). Su Stripe apri la chiave e dai «Scrittura» a «Checkout Sessions».`,
};
/** Quando la caparra è solo spenta, o il guasto passa da solo, non serve nessuno */
const TRANQUILLE = ['ok', 'manca', 'riprova', 'indietro'];

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return rispondi(req, res, 405, 'Solo lettura.\n', { allow: 'GET, HEAD' });
  const [caparra, spento, ...esiti] = await Promise.all([ripassa(), moduloSpento(), ...Object.entries(CASE).map(async ([id, c]) => {
    const r = await chiedi(id);
    if (r.esito === 'riprova') {
      const prima = await deposito.leggi(id);
      if (!prima || !(Date.now() - Date.parse(prima.letta_il) < GIORNO)) r.esito = 'ferma';
    }
    return { c, r };
  })]);
  const serve = spento || !TRANQUILLE.includes(caparra.esito) || esiti.some(({ r }) => r.esito !== 'ok' && r.esito !== 'riprova');
  const quando = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Rome' }).format(new Date());
  const testo = `Prezzi e notti libere, controllo del ${quando}\n\n${esiti.map(({ c, r }) => `${c.nome}: ${righe[r.esito](r, c)}`).join('\n')}\nModulo delle richieste: ${spento ? 'L\'APP NON LO RICEVE. Nella versione in linea manca la pagina che prende le richieste del sito. Intanto a chi lo usa vengono proposti WhatsApp e l\'email.' : 'tutto bene.'}\nCaparra con la carta: ${caparre[caparra.esito](caparra)}\n`;
  return rispondi(req, res, serve ? 500 : 200, testo, { 'cache-control': serve ? 'no-store' : 'public, max-age=60, s-maxage=60' });
}
