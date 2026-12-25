/** Quello che serve alle funzioni che ricevono qualcosa da chi visita il sito: il modulo delle richieste e la pagina della caparra. */
import { createHmac } from 'node:crypto';
import { getCache } from '@vercel/functions';

/** La connessione di chi scrive. Un indirizzo IPv6 cambia di continuo dentro la stessa linea di casa: ne conta la prima metà */
export function linea(ip) {
  if (ip.includes('.')) return ip.slice(ip.lastIndexOf(':') + 1);
  const [x, y] = ip.split('::').map((p) => p.split(':').filter(Boolean));
  return (y ? [...x, ...Array(Math.max(0, 8 - x.length - y.length)).fill('0'), ...y] : x).slice(0, 4).join(':');
}

/** Un codice al posto dell'indirizzo: riconosce la stessa connessione, ma dall'indirizzo non si può ricavare senza il segreto */
export const improntaDi = (ip, segreto) => createHmac('sha256', segreto).update(linea(ip)).digest('hex').slice(0, 32);

export const ipDi = (req) => String(req.headers['x-real-ip'] ?? req.socket?.remoteAddress ?? '');

/** Al massimo `massimo` volte all'ora da una stessa connessione. Se la memoria di Vercel non c'è si lascia passare: il freno vero è nell'app */
export const freno = (nome, massimo) => async (chi) => {
  try {
    const memoria = getCache({ namespace: nome });
    const n = ((await memoria.get(chi)) ?? 0) + 1;
    await memoria.set(chi, n, { ttl: 3600 });
    return n > massimo;
  } catch { return false; }
};

/** Su Vercel il corpo arriva già letto; altrove si legge qui, e un testo troppo lungo si lascia perdere */
export async function corpoDi(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  let s = '';
  for await (const pezzo of req) if ((s += pezzo).length > 10_000) throw new Error('troppo lungo');
  return JSON.parse(s);
}

/** Un altro sito, per mandare JSON da un browser, dovrebbe prima chiedere il permesso a questo: che non lo dà */
export const eJson = (req) => /^application\/json\b/i.test(req.headers['content-type'] ?? '');
