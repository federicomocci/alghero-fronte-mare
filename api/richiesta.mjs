/**
 * POST /api/richiesta: la richiesta scritta nel modulo della pagina passa da qui all'app, che avvisa Federico sul telefono.
 *
 * Il link segreto dell'app resta su questo server. Prima di passare la richiesta si rileggono prezzi e notti libere: a Federico
 * arriva il totale vero di adesso, non quello scritto da un browser, e se è cambiato qualcosa lo vede prima chi chiede.
 *
 * Risponde { esito }:
 *  - 'ricevuta'   è salvata nell'app;
 *  - 'cambiata'   le notti sono state prese o il prezzo è un altro: in `prezzi` ci sono quelli di adesso;
 *  - 'fallita'    non è partita. La pagina propone WhatsApp e l'email, con il messaggio già scritto: una richiesta non si perde.
 *
 * Nei registri non finiscono né il link né i dati di chi scrive.
 */
import { createHmac } from 'node:crypto';
import { getCache } from '@vercel/functions';
import { CASE, GIORNO, REGOLE, chiedi, conto, deposito, linkDi, rispondi } from './_prezzi.mjs';

/** Due letture dei calendari e fino a due salvataggi: con l'app lenta ci vuole più di un minuto */
export const config = { maxDuration: 120 };

const ATTESA = 28 * 1000;
/** Le due case sulla spiaggia si chiedono anche insieme: all'app arrivano due richieste, una per casa */
const INSIEME = { due: ['fronte', 'sopra'] };
/** I limiti dell'app. Il messaggio ne ha uno più basso, perché davanti può andarci una riga nostra */
const LIMITI = { notti: 90, nome: 100, email: 255, telefono: 20, testo: 800 };

const oggi = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());
const data = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString().startsWith(x);
const intero = (x, min) => Number.isInteger(x) && x >= min && x <= 8;

/** I campi del modulo, controllati. null se qualcosa non va: la pagina li ha già controllati, quindi non è una svista di chi scrive */
export function leggiModulo(c) {
  if (typeof c !== 'object' || c === null) return null;
  if (!Object.hasOwn(CASE, c.casa) && !Object.hasOwn(INSIEME, c.casa)) return null;
  if (!data(c.arrivo) || !data(c.partenza) || c.arrivo <= oggi()) return null;
  const notti = (Date.parse(c.partenza) - Date.parse(c.arrivo)) / GIORNO;
  if (notti < REGOLE.minNotti || notti > LIMITI.notti) return null;
  if (!intero(c.adulti, 1) || !intero(c.bambini, 0) || typeof c.animali !== 'boolean') return null;
  if (!['it', 'en', 'de', 'fr', 'es'].includes(c.lingua) || !(c.totale === null || Number.isInteger(c.totale))) return null;

  const [nome, email, numero, testo] = [c.nome, c.email, c.telefono ?? '', c.testo ?? ''].map((x) => (typeof x === 'string' ? x.trim() : null));
  if (nome === null || nome.length < 2 || nome.length > LIMITI.nome) return null;
  if (email === null || email.length > LIMITI.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (numero === null || testo === null || testo.length > LIMITI.testo) return null;
  // «+49 (0) 151 1234 5678» è troppo lungo per l'app: bastano le cifre. Un numero che non lo è si lascia fuori, è facoltativo
  const cifre = numero.replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
  const telefono = cifre.length >= 6 && cifre.length <= LIMITI.telefono ? cifre : '';
  return { casa: c.casa, arrivo: c.arrivo, partenza: c.partenza, adulti: c.adulti, bambini: c.bambini, animali: c.animali, lingua: c.lingua, totale: c.totale, nome, email, telefono, testo };
}

/** Chi dorme dove, se le case sono due: si riempie la prima, con almeno un adulto in ognuna. null se non ci si sta */
export function dividi(adulti, bambini, [prima, seconda]) {
  const a = Math.min(adulti - 1, prima.posti);
  const b = Math.min(bambini, prima.posti - a);
  return a > 0 && adulti - a + bambini - b <= seconda.posti ? [[a, b], [adulti - a, bambini - b]] : null;
}

/** La connessione di chi scrive. Un indirizzo IPv6 cambia di continuo dentro la stessa linea di casa: ne conta la prima metà */
export function linea(ip) {
  if (ip.includes('.')) return ip.slice(ip.lastIndexOf(':') + 1);
  const [x, y] = ip.split('::').map((p) => p.split(':').filter(Boolean));
  return (y ? [...x, ...Array(Math.max(0, 8 - x.length - y.length)).fill('0'), ...y] : x).slice(0, 4).join(':');
}

/** Dieci invii all'ora da una stessa connessione bastano a chiunque: oltre, non si disturba l'app nemmeno per i prezzi */
const freno = {
  async troppi(chi) {
    try {
      const memoria = getCache({ namespace: 'richieste' });
      const n = ((await memoria.get(chi)) ?? 0) + 1;
      await memoria.set(chi, n, { ttl: 3600 });
      return n > 10;
    } catch { return false; } // il freno vero è nell'app: questo può mancare
  },
};

/** Passa all'app una richiesta per una casa. Dà 'ricevuta', 'cambiata' o 'fallita' */
async function manda(casa, corpo, { env, chiama }) {
  let perche;
  try {
    const r = await chiama(`${linkDi(casa, env)}/richiesta`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(ATTESA) });
    const j = await r.json().catch(() => null);
    if (r.ok && j?.ricevuta === true) return 'ricevuta';
    // le frasi dell'app sono fisse: non ripetono quello che ha scritto chi chiede
    perche = `${r.status} ${typeof j?.error === 'string' ? j.error.slice(0, 120) : ''}`.trim();
    if (r.status === 409) { console.warn(`[richiesta] ${CASE[casa].nome}: ${perche}`); return 'cambiata'; }
  } catch (e) {
    // il messaggio dell'errore può contenere il link: se ne tiene solo il tipo
    perche = e?.name === 'TimeoutError' ? 'non ha risposto in tempo' : 'non si raggiunge';
  }
  console.error(`[richiesta] ${CASE[casa].nome}: non è partita (${perche})`);
  return 'fallita';
}

export async function passa(r, { env = process.env, chiama = fetch, memoria = deposito, troppi = freno.troppi, ip = '' } = {}) {
  const ids = INSIEME[r.casa] ?? [r.casa];
  // una chiave sola per tutte le case, così l'app riconosce la stessa persona anche se ne chiede cinque
  const chiave = linkDi('fronte', env) ?? linkDi(ids[0], env);
  if (!chiave) { console.error('[richiesta] mancano i link delle case. Vedi /api/stato'); return { esito: 'fallita' }; }
  const impronta = createHmac('sha256', chiave).update(linea(ip)).digest('hex').slice(0, 32);
  if (await troppi(impronta)) { console.warn('[richiesta] troppi invii dalla stessa connessione'); return { esito: 'fallita' }; }

  const leggi = async () => {
    const letture = await Promise.all(ids.map((c) => chiedi(c, { env, chiama })));
    const storta = letture.findIndex((x) => x.esito !== 'ok');
    if (storta >= 0) { console.error(`[richiesta] ${CASE[ids[storta]].nome}: prezzi non letti (${letture[storta].motivo ?? letture[storta].esito})`); return null; }
    await Promise.all(ids.map((c, i) => memoria.scrivi(c, letture[i].risposta)));
    return letture.map((x) => x.risposta);
  };

  const prezzi = await leggi();
  if (!prezzi) return { esito: 'fallita' };
  const conti = prezzi.map((p) => conto(p, r.arrivo, r.partenza));
  const totale = conti.some((x) => x.totale === null) ? null : conti.reduce((s, x) => s + x.totale, 0);
  if (conti.every((x) => x.libere) && totale !== r.totale) return { esito: 'cambiata', prezzi };

  const gruppi = ids.length === 1 ? [[r.adulti, r.bambini]] : dividi(r.adulti, r.bambini, ids.map((c) => CASE[c]));
  if (!gruppi) return { esito: 'fallita' };
  const insieme = ids.length === 1 ? '' : `Chiede insieme ${ids.map((c) => CASE[c].nome).join(' e ')}. In tutto: adulti ${r.adulti}, bambini ${r.bambini}.`;

  // Prima le case che risultano occupate: può averle occupate questa stessa richiesta, mandata un attimo fa, se la risposta si è
  // persa. Lo sa l'app: se è così la dà per ricevuta senza salvarla di nuovo, altrimenti le notti sono di qualcun altro.
  let arrivate = 0;
  for (const i of [...ids.keys()].sort((x, y) => conti[x].libere - conti[y].libere)) {
    const casa = ids[i];
    const esito = await manda(casa, {
      data_checkin: r.arrivo, data_checkout: r.partenza, num_adulti: gruppi[i][0], num_bambini: gruppi[i][1],
      ospite_nome: r.nome, ospite_email: r.email, ospite_telefono: r.telefono, note: [insieme, r.testo].filter(Boolean).join('\n\n'),
      totale: conti[i].totale, lingua: r.lingua, animale: r.animali, impronta,
    }, { env, chiama });
    if (esito === 'ricevuta') { arrivate++; await memoria.scrivi(casa, occupa(prezzi[i], r)); continue; }
    if (!conti[i].libere) return { esito: 'cambiata', prezzi };
    // una casa è già arrivata a Federico, con scritto che le chiede insieme: per l'altra chi scrive passa da WhatsApp
    if (arrivate || esito === 'fallita') return { esito: 'fallita' };
    const adesso = await leggi();
    return adesso ? { esito, prezzi: adesso } : { esito: 'fallita' };
  }
  return { esito: 'ricevuta' };
}

/** Le notti appena chieste nell'app sono già occupate: lo sono anche qui, senza aspettare la prossima lettura */
function occupa(p, { arrivo, partenza }) {
  const da = (Date.parse(arrivo) - Date.parse(p.primo)) / GIORNO;
  const a = (Date.parse(partenza) - Date.parse(p.primo)) / GIORNO;
  return { ...p, notti: p.notti.map((v, i) => (i >= da && i < a ? 0 : v)) };
}

/** Su Vercel il corpo arriva già letto; altrove si legge qui, e un testo troppo lungo si lascia perdere */
async function corpoDi(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  let s = '';
  for await (const pezzo of req) if ((s += pezzo).length > 10_000) throw new Error('troppo lungo');
  return JSON.parse(s);
}

const CODICI = { ricevuta: 200, cambiata: 409, fallita: 502 };

export default async function handler(req, res) {
  const dai = (codice, corpo, altre) => rispondi(req, res, codice, corpo, { 'cache-control': 'no-store', ...altre });
  if (req.method !== 'POST') return dai(405, { errore: 'Solo invio.' }, { allow: 'POST' });
  // un altro sito, per mandare JSON da un browser, dovrebbe prima chiedere il permesso a questo: che non lo dà
  if (!/^application\/json\b/i.test(req.headers['content-type'] ?? '')) return dai(415, { esito: 'fallita' });
  let modulo = null;
  try { modulo = leggiModulo(await corpoDi(req)); } catch { /* non è JSON */ }
  if (!modulo) return dai(400, { esito: 'fallita' });
  const r = await passa(modulo, { ip: String(req.headers['x-real-ip'] ?? req.socket?.remoteAddress ?? '') });
  return dai(CODICI[r.esito], r);
}
