/**
 * POST /api/caparra: la pagina della caparra chiede a che punto è una prenotazione, oppure di pagarla.
 *
 * Arriva { casa, id, lingua, paga?, s? }: casa e id sono il codice del link che Federico ha mandato, `s` è quello con cui Stripe rimanda
 * indietro chi ha appena pagato. Il codice è lungo e casuale: chi non ha il link non può indovinarlo. Chi ce l'ha vede casa, date e
 * importi, mai il nome. L'email compare solo sulla pagina di Stripe, già scritta.
 *
 * Risponde { esito, arrivo?, partenza?, totale?, caparra?, pagata? }:
 *  - 'da_pagare'  Federico ha confermato: si può pagare;
 *  - 'paga'       si va su Stripe, a `indirizzo`;
 *  - 'pagata'     è arrivata. `carta` se da qui, altrimenti l'ha segnata Federico dopo un bonifico;
 *  - 'attesa'     Federico non ha ancora confermato, o il prezzo è da concordare;
 *  - 'annullata', 'passata' (il giorno di arrivo), 'niente' (il link non corrisponde a nessuna prenotazione);
 *  - 'spento'     con la carta non si può: manca la chiave di Stripe, o Stripe non la accetta. Lo dice anche /api/stato;
 *  - 'errore'     adesso non si riesce, si può riprovare.
 */
import { CASE, linkDi, rispondi } from './_prezzi.mjs';
import { corpoDi, eJson, freno, improntaDi, ipDi } from './_comune.mjs';
import { PAGINA, RIFERIMENTO, app, apri, chiaveDi, chiaveRifiutata, oggiARoma, pagata, segna, stripe } from './_caparra.mjs';

export const config = { maxDuration: 60 };

/** Chi torna più volte sulla pagina non deve restare fuori; un robot sì */
const troppeVolte = freno('caparra', 60);

export function leggiDomanda(c) {
  if (typeof c !== 'object' || c === null) return null;
  const { casa, id, lingua, paga, s } = c;
  if (typeof casa !== 'string' || typeof id !== 'string' || !RIFERIMENTO.test(`${casa}-${id}`)) return null;
  if (typeof lingua !== 'string' || !Object.hasOwn(PAGINA, lingua)) return null;
  return { casa, id, lingua, paga: paga === true, s: typeof s === 'string' && /^cs_\w{10,200}$/.test(s) ? s : null };
}

/** Le pagine di pagamento aperte finora per questa prenotazione. Chi torna da Stripe ha in mano la sua: basta quella */
async function pagine(rif, s, { chiave, chiama }) {
  if (s) {
    const r = await stripe('GET', `checkout/sessions/${s}`, { chiave, chiama });
    if (r.ok && r.dati.client_reference_id === rif && pagata(r.dati)) return { ok: true, dati: [r.dati] };
  }
  const r = await stripe('GET', 'checkout/sessions?limit=100', { chiave, chiama });
  return r.ok ? { ok: true, dati: r.dati.data.filter((x) => x.client_reference_id === rif) } : r;
}

export async function guarda({ casa, id, lingua, paga, s }, { env = process.env, chiama = fetch, adesso = Date.now() } = {}) {
  const { chiave } = chiaveDi(env);
  const guai = (r) => console.error(`[caparra] ${CASE[casa].nome}: Stripe, ${r.perche}${chiaveRifiutata(r) ? '. Vedi /api/stato' : ''}`);
  const [letta, trovate] = await Promise.all([app(casa, id, { env, chiama }), chiave ? pagine(`${casa}-${id}`, s, { chiave, chiama }) : null]);
  if (trovate && !trovate.ok) guai(trovate);
  if (!letta.dati && letta.codice !== 404) console.error(`[caparra] ${CASE[casa].nome}: l'app non dice a che punto è (${letta.perche})`);

  const p = letta.dati;
  const fatti = p && { arrivo: p.arrivo, partenza: p.partenza, totale: p.totale, caparra: p.caparra, pagata: p.pagata };
  const incassata = trovate?.ok ? trovate.dati.find(pagata) : null;
  if (incassata && !p?.pagata) await segna(casa, id, incassata, { env, chiama });
  if (p?.stato === 'annullata') return { esito: 'annullata', ...fatti };
  if (incassata) {
    // se l'app adesso non risponde, quello che serve è scritto anche nel pagamento
    const m = incassata.metadata ?? {};
    return {
      esito: 'pagata', carta: true, ...(fatti ?? { arrivo: m.arrivo, partenza: m.partenza, totale: Number(m.totale) }),
      caparra: incassata.amount_total / 100, pagata: p?.pagata ?? oggiARoma(incassata.created * 1000),
    };
  }
  if (!p) return { esito: letta.codice === 404 ? 'niente' : 'errore' };
  if (p.pagata) return { esito: 'pagata', ...fatti };
  if (p.stato !== 'confermata' || !p.caparra) return { esito: 'attesa', ...fatti };
  if (p.arrivo < oggiARoma(adesso)) return { esito: 'passata', ...fatti };
  if (!chiave || (!trovate.ok && chiaveRifiutata(trovate))) return { esito: 'spento', ...fatti };
  if (!paga) return { esito: 'da_pagare', ...fatti };

  // senza sapere se ha già pagato non si apre un'altra pagina: si riprova
  if (!trovate.ok) return { esito: 'errore' };
  const r = await apri(casa, id, p, lingua, trovate.dati, { env, chiama, chiave, adesso });
  if (r.ok) return { esito: 'paga', indirizzo: r.indirizzo };
  guai(r);
  return chiaveRifiutata(r) ? { esito: 'spento', ...fatti } : { esito: 'errore' };
}

export default async function handler(req, res) {
  const dai = (codice, corpo, altre) => rispondi(req, res, codice, corpo, { 'cache-control': 'no-store', ...altre });
  if (req.method !== 'POST') return dai(405, { esito: 'errore' }, { allow: 'POST' });
  if (!eJson(req)) return dai(415, { esito: 'errore' });
  let domanda = null;
  try { domanda = leggiDomanda(await corpoDi(req)); } catch { /* non è JSON */ }
  if (!domanda) return dai(400, { esito: 'niente' });
  const segreto = linkDi(domanda.casa);
  if (segreto && await troppeVolte(improntaDi(ipDi(req), segreto))) return dai(429, { esito: 'errore' });
  return dai(200, await guarda(domanda));
}
