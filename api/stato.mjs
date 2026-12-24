/** GET /api/stato: i cinque link funzionano? In parole semplici, senza mostrare i link. Codice 500 se serve una persona. */
import { CASE, GIORNO, chiedi, deposito, rispondi } from './_prezzi.mjs';

export const config = { maxDuration: 30 };

const righe = {
  ok: ({ risposta: { notti } }) => `tutto bene. ${notti.length} notti: ${notti.filter((x) => x !== 0).length} libere, ${notti.filter(Boolean).length} con il prezzo.`,
  riprova: ({ motivo }) => `l'app adesso non risponde (${motivo}). Il sito usa l'ultima lettura buona, per 24 ore al massimo.`,
  ferma: ({ motivo }) => `L'APP NON RISPONDE (${motivo}) e non c'è una lettura delle ultime 24 ore: il sito scrive «prezzo su richiesta».`,
  link: (r, c) => `IL LINK NON VALE PIÙ: è stato cambiato o disattivato nell'app. Copia quello nuovo e mettilo in ${c.variabile}, su Vercel.`,
  scambiato: ({ trovato }, c) => `LINK SCAMBIATO: in ${c.variabile} c'è il link di «${trovato}».`,
  versione: () => 'L\'APP RISPONDE IN UN MODO NUOVO: il sito va aggiornato.',
  manca: (r, c) => `MANCA IL LINK: mettilo in ${c.variabile}, su Vercel, e ripubblica il sito.`,
};

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return rispondi(req, res, 405, 'Solo lettura.\n', { allow: 'GET, HEAD' });
  const esiti = await Promise.all(Object.entries(CASE).map(async ([id, c]) => {
    const r = await chiedi(id);
    if (r.esito === 'riprova') {
      const prima = await deposito.leggi(id);
      if (!prima || !(Date.now() - Date.parse(prima.letta_il) < GIORNO)) r.esito = 'ferma';
    }
    return { c, r };
  }));
  const serve = esiti.some(({ r }) => r.esito !== 'ok' && r.esito !== 'riprova');
  const quando = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Rome' }).format(new Date());
  const testo = `Prezzi e notti libere, controllo del ${quando}\n\n${esiti.map(({ c, r }) => `${c.nome}: ${righe[r.esito](r, c)}`).join('\n')}\n`;
  return rispondi(req, res, serve ? 500 : 200, testo, { 'cache-control': serve ? 'no-store' : 'public, max-age=60, s-maxage=60' });
}
