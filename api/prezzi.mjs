/** GET /api/prezzi?casa=fronte|sopra|sky|sea|attico: le notti di una casa, con il prezzo finale del sito */
import { CASE, GIORNO, leggi, rispondi } from './_prezzi.mjs';

/** L'app può metterci una decina di secondi: prima di rispondere rilegge i calendari */
export const config = { maxDuration: 30 };

const SECONDI = GIORNO / 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return rispondi(req, res, 405, { errore: 'Solo lettura.' }, { allow: 'GET, HEAD' });
  const casa = new URL(req.url, 'http://sito').searchParams.get('casa') ?? '';
  if (!Object.hasOwn(CASE, casa)) return rispondi(req, res, 404, { errore: 'Casa sconosciuta.' }, { 'cache-control': 'public, max-age=300' });

  const r = await leggi(casa);

  // Buona: vale 10 minuti, poi si aggiorna da sola mentre chi guarda vede quella di prima.
  // Se qualcosa si guasta la copia resta in giro, ma mai oltre le 24 ore dalla lettura.
  if (r.esito === 'ok') {
    const rete = 600;
    return rispondi(req, res, 200, r.risposta, { 'cache-control': `public, max-age=60, s-maxage=${rete}, stale-while-revalidate=3000, stale-if-error=${SECONDI - rete - Math.ceil(r.eta / 1000)}` });
  }
  if (r.esito === 'ultima') {
    console.warn(`[prezzi] ${CASE[casa].nome}: l'app non risponde (${r.motivo}), uso l'ultima lettura buona`);
    const resta = Math.max(0, SECONDI - Math.ceil(r.eta / 1000));
    return rispondi(req, res, 200, r.risposta, { 'cache-control': `public, max-age=${Math.min(60, resta)}, s-maxage=${Math.min(120, resta)}` });
  }
  if (r.esito === 'riprova') {
    console.warn(`[prezzi] ${CASE[casa].nome}: l'app non risponde (${r.motivo}) e non c'è una lettura delle ultime 24 ore`);
    // 500 e non 503: è l'errore su cui la rete di Vercel promette di dare la copia che ha già
    return rispondi(req, res, 500, { casa, stato: 'riprova' }, { 'cache-control': 'no-store' });
  }
  // link cambiato o spento, link scambiati, risposta nuova, variabile mancante: serve una persona
  console.error(`[prezzi] ${CASE[casa].nome}: ${r.esito}. Vedi /api/stato`);
  return rispondi(req, res, 200, { casa, stato: r.esito }, { 'cache-control': 'public, max-age=60, s-maxage=300' });
}
