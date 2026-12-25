/**
 * Prezzi e notti libere delle cinque case.
 *
 * Li tiene l'app di Federico, che per ogni casa dà un link segreto. I link stanno nelle variabili d'ambiente
 * di Vercel e li legge solo questo server: non compaiono nelle pagine, nelle risposte né nei registri.
 *
 * Regole:
 *  - 200: si controlla che la casa sia quella giusta, si toglie il 10% e si tiene da parte la risposta;
 *  - 429, 503 o nessuna risposta: vale l'ultima buona, per 24 ore al massimo;
 *  - 404: il link è stato cambiato o disattivato. La casa passa a «prezzo su richiesta» e /api/stato lo dice;
 *  - nel dubbio una notte non è mai libera.
 */
import { getCache } from '@vercel/functions';

/** Per ogni casa: la variabile con il link, il nome che ha nell'app, per accorgersi di due link scambiati, e i posti letto */
export const CASE = {
  fronte: { nome: 'Alghero Fronte Mare', variabile: 'PREZZI_FRONTE_MARE', posti: 4 },
  sopra: { nome: 'Alghero Sopra il Mare', variabile: 'PREZZI_SOPRA_IL_MARE', posti: 4 },
  sky: { nome: 'Orti 36 SKY Suite', variabile: 'PREZZI_SKY_SUITE', posti: 2 },
  sea: { nome: 'Orti 36 SEA Suite', variabile: 'PREZZI_SEA_SUITE', posti: 2 },
  attico: { nome: 'Attico Vista Mare', variabile: 'PREZZI_ATTICO', posti: 6 },
};

/** L'app tiene il prezzo di Airbnb. Qui si prenota senza commissioni: il 10% in meno. */
export const SCONTO = 0.1;
/** Le altre regole del conto. Sono quelle di regolePrezzo in _sorgenti/dati.mjs, che qui non arriva: una prova controlla che siano uguali */
export const REGOLE = { minNotti: 3, settimana: 10 };

export const GIORNO = 24 * 60 * 60 * 1000;
const FRESCA = 5 * 60 * 1000;
const ATTESA = 25 * 1000;

const semplice = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();
/** La casa che nell'app si chiama così, se è una delle cinque */
export const casaChiamata = (nome) => Object.keys(CASE).find((c) => semplice(CASE[c].nome) === semplice(nome));

const giornoDopo = (data) => {
  const [a, m, g] = data.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, g + 1)).toISOString().slice(0, 10);
};

/** Una voce per notte: il prezzo già scontato, 0 se è occupata, null se il prezzo va chiesto */
function nottiPerIlSito(elenco) {
  if (!Array.isArray(elenco) || !/^\d{4}-\d{2}-\d{2}$/.test(elenco[0]?.data)) throw new Error('notti illeggibili');
  let attesa = elenco[0].data;
  return elenco.map(({ data, stato, prezzo }) => {
    if (data !== attesa) throw new Error('manca una notte');
    attesa = giornoDopo(data);
    if (stato === 'occupata') return 0;
    if (stato !== 'libera') throw new Error('stato sconosciuto');
    if (prezzo === null) return null;
    if (!Number.isFinite(prezzo) || prezzo <= 0) throw new Error('prezzo illeggibile');
    return Math.max(1, Math.round(prezzo * (1 - SCONTO)));
  });
}

/** Il link segreto di una casa, se nella variabile ce n'è uno */
export function linkDi(casa, env = process.env) {
  const link = (env[CASE[casa].variabile] || '').trim();
  return /^https:\/\/\S+\/[0-9a-f]{40}$/.test(link) ? link : null;
}

/** Il conto di un soggiorno, uguale a quello che fa la pagina: le notti sono tutte libere? E il totale, null se una non ha un prezzo */
export function conto({ primo, notti }, arrivo, partenza) {
  const da = (Date.parse(arrivo) - Date.parse(primo)) / GIORNO;
  const n = (Date.parse(partenza) - Date.parse(arrivo)) / GIORNO;
  const sue = da < 0 ? [] : notti.slice(da, da + n);
  const libere = sue.length === n && !sue.includes(0);
  if (!libere || sue.includes(null)) return { libere, totale: null };
  const somma = sue.reduce((x, y) => x + y, 0);
  return { libere, totale: somma - (n >= 7 ? Math.round((somma * REGOLE.settimana) / 100) : 0) };
}

/**
 * Chiede le notti all'app, adesso. Non lancia mai errori: dà
 *  - { esito: 'ok', risposta }
 *  - { esito: 'riprova', motivo }                    guasto passeggero
 *  - { esito: 'link' | 'scambiato' | 'versione' | 'manca', trovato? }   serve una persona
 */
export async function chiedi(casa, { env = process.env, chiama = fetch, adesso = Date.now } = {}) {
  const { nome } = CASE[casa];
  const link = linkDi(casa, env);
  if (!link) return { esito: 'manca' };

  let r, dati;
  try {
    r = await chiama(link, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(ATTESA) });
    if (r.status === 404) return { esito: 'link' };
    if (!r.ok) return { esito: 'riprova', motivo: String(r.status) };
    dati = await r.json();
  } catch (e) {
    // il messaggio dell'errore può contenere il link: se ne tiene solo il tipo
    return { esito: 'riprova', motivo: e?.name === 'TimeoutError' ? 'non ha risposto in tempo' : 'non si raggiunge' };
  }
  if (dati?.versione !== 1 || dati.valuta !== 'EUR') return { esito: 'versione' };
  if (semplice(dati.appartamento) !== semplice(nome)) return { esito: 'scambiato', trovato: String(dati.appartamento ?? '').slice(0, 60) };
  try {
    const notti = nottiPerIlSito(dati.notti);
    return {
      esito: 'ok',
      risposta: { casa, stato: 'ok', valuta: 'EUR', letta_il: new Date(adesso()).toISOString(), aggiornato_il: dati.aggiornato_il ?? null, primo: dati.notti[0].data, notti },
    };
  } catch (e) {
    return { esito: 'riprova', motivo: e.message };
  }
}

/** L'ultima risposta buona, nella memoria che le funzioni di Vercel hanno in comune */
export const deposito = {
  async leggi(casa) { try { return (await getCache({ namespace: 'prezzi' }).get(casa)) ?? null; } catch { return null; } },
  async scrivi(casa, risposta, durata = GIORNO) { try { await getCache({ namespace: 'prezzi' }).set(casa, risposta, { ttl: durata / 1000 }); } catch { /* si va avanti senza */ } },
  async togli(casa) { try { await getCache({ namespace: 'prezzi' }).delete(casa); } catch { /* scade da sola */ } },
};

/** Come chiedi(), ma tiene l'ultima risposta buona: esito 'ultima' vuol dire che l'app ora non risponde */
export async function leggi(casa, { memoria = deposito, adesso = Date.now, ...resto } = {}) {
  const prima = await memoria.leggi(casa);
  const eta = prima ? adesso() - Date.parse(prima.letta_il) : Infinity;
  if (eta < FRESCA) return { esito: 'ok', risposta: prima, eta };
  const r = await chiedi(casa, { adesso, ...resto });
  if (r.esito === 'ok') await memoria.scrivi(casa, r.risposta);
  else if (r.esito !== 'riprova') await memoria.togli(casa); // un link spento non torna in vita con i dati di ieri
  else if (eta < GIORNO) return { esito: 'ultima', risposta: prima, eta, motivo: r.motivo };
  return { ...r, eta: 0 };
}

export function rispondi(req, res, codice, corpo, intestazioni = {}) {
  res.statusCode = codice;
  res.setHeader('content-type', typeof corpo === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8');
  res.setHeader('x-robots-tag', 'noindex');
  for (const [k, v] of Object.entries(intestazioni)) res.setHeader(k, v);
  res.end(req.method === 'HEAD' ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo));
}
