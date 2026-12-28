/**
 * POST /api/caparra: la pagina della caparra chiede a che punto è una prenotazione, oppure di pagarla.
 *
 * Arriva { casa, id, lingua, paga?, s? }: casa e id sono il codice del link che Federico ha mandato, `s` è quello con cui Stripe rimanda
 * indietro chi ha appena pagato. Il codice è lungo e casuale: chi non ha il link non può indovinarlo. Chi ce l'ha vede casa, date e
 * importi, mai il nome. L'email compare solo sulla pagina di Stripe, già scritta.
 *
 * Risponde { esito, casa?, nome?, arrivo?, partenza?, totale?, caparra?, pagata? }. La casa è quella in cui la prenotazione è adesso, anche
 * se il link è nato per un'altra:
 *  - 'da_pagare'  Federico ha confermato: si può pagare;
 *  - 'paga'       si va su Stripe, a `indirizzo`;
 *  - 'pagata'     è arrivata. `carta` se da qui, altrimenti l'ha segnata Federico dopo un bonifico. `ricevuta` se Stripe la manda di
 *                 sicuro, perché aveva già l'email: chi ha scritto su WhatsApp può non averla data, e gliela chiede la pagina di Stripe;
 *  - 'verifica'   chi torna da Stripe ha pagato, ma adesso non si riesce a vederlo: non gli si chiede di pagare di nuovo;
 *  - 'persa'      ha pagato, ma l'app non trova la prenotazione. Che sia annullata non è detto: può essere cambiato il link della casa;
 *  - 'attesa'     Federico non ha ancora confermato, o il prezzo è da concordare;
 *  - 'annullata', 'passata' (il giorno di arrivo, o di partenza se ha pagato), 'niente' (il link non corrisponde a nessuna prenotazione);
 *  - 'spento'     con la carta non si può: manca la chiave di Stripe, o Stripe non la accetta. Lo dice anche /api/stato;
 *  - 'errore'     adesso non si riesce, si può riprovare.
 */
import { CASE, casaChiamata, linkDi, rispondi } from './_prezzi.mjs';
import { corpoDi, eJson, freno, improntaDi, ipDi } from './_comune.mjs';
import { NOMI, PAGINA, RIFERIMENTO, aggiornata, app, apri, chiaveDi, chiaveRifiutata, chiudi, giornoDi, oggiARoma, pagata, segna, stripe } from './_caparra.mjs';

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

/** Le pagine di pagamento aperte finora per questa prenotazione, prima di tutte quella che ha in mano chi torna da Stripe */
async function pagine(rif, s, opzioni) {
  const [elenco, sua] = await Promise.all([
    stripe('GET', 'checkout/sessions?limit=100', opzioni),
    s ? stripe('GET', `checkout/sessions/${s}`, opzioni) : null,
  ]);
  const dati = elenco.ok ? elenco.dati.data.filter((x) => x.client_reference_id === rif) : [];
  if (sua?.ok && sua.dati.client_reference_id === rif && pagata(sua.dati)) return { ok: true, dati: [sua.dati, ...dati.filter((x) => x.id !== sua.dati.id)] };
  if (!elenco.ok) return elenco;
  // un codice inventato si ignora; se invece è Stripe che non risponde, la sua può essere pagata e non essere più nell'elenco
  return sua && !sua.ok && sua.codice !== 400 && sua.codice !== 404 && !dati.some(pagata) ? sua : { ok: true, dati };
}

export async function guarda({ casa, id, lingua, paga, s }, { env = process.env, chiama = fetch, adesso = Date.now(), memoria } = {}) {
  const { chiave } = chiaveDi(env);
  const guai = (r) => console.error(`[caparra] ${CASE[casa].nome}: Stripe, ${r.perche}${chiaveRifiutata(r) ? '. Vedi /api/stato' : ''}`);
  const [letta, trovate] = await Promise.all([app(casa, id, { env, chiama }), chiave ? pagine(`${casa}-${id}`, s, { chiave, chiama }) : null]);
  if (trovate && !trovate.ok) guai(trovate);
  if (!letta.dati && letta.codice !== 404) console.error(`[caparra] ${CASE[casa].nome}: l'app non dice a che punto è (${letta.perche})`);

  const p = letta.dati;
  const incassata = trovate?.ok ? trovate.dati.find(pagata) : null;
  // chi torna da Stripe lo fa sapere all'app anche se la caparra era già segnata, per esempio dopo un bonifico: sono altri soldi
  const il = incassata && giornoDi(incassata, s ? adesso : undefined);
  const detta = incassata && (s || !p?.pagata) ? await segna(casa, id, incassata, { env, chiama, letta, il, memoria, adesso }) : null;

  const fatti = p ? {
    casa: casaChiamata(p.appartamento) ?? '', nome: NOMI[casaChiamata(p.appartamento)] ?? p.appartamento,
    arrivo: p.arrivo, partenza: p.partenza, totale: p.totale, caparra: p.caparra, pagata: p.pagata,
  } : {};
  if (incassata) {
    // se l'app adesso non risponde, quello che serve è scritto anche nel pagamento
    const { casa: nome, arrivo, partenza, totale } = incassata.metadata ?? {};
    Object.assign(fatti, { ...(!p && { nome, arrivo, partenza, totale: Number(totale) }), caparra: incassata.amount_total / 100, pagata: p?.pagata ?? il });
  }

  const oggi = oggiARoma(adesso);
  const come = () => {
    if (p?.stato === 'annullata') return 'annullata';
    if (detta === 'persa') return 'persa';
    if (incassata || p?.pagata) return fatti.partenza < oggi ? 'passata' : 'pagata';
    if (s && !trovate?.ok) return 'verifica';
    if (!p) return letta.codice === 404 ? 'niente' : 'errore';
    if (p.stato !== 'confermata' || !p.caparra) return 'attesa';
    if (p.arrivo < oggi) return 'passata';
    return !chiave || (!trovate.ok && chiaveRifiutata(trovate)) ? 'spento' : 'da_pagare';
  };
  const esito = come();
  if (esito !== 'da_pagare') {
    // una pagina di Stripe rimasta aperta farebbe pagare lo stesso
    if (trovate?.ok && esito !== 'errore') await chiudi(trovate.dati, { chiave, chiama });
    return { esito, ...(esito === 'pagata' && incassata && { carta: true, ...(incassata.customer_email && { ricevuta: true }) }), ...fatti };
  }
  const adessoE = { ...p, nome: fatti.nome };
  if (!paga) {
    // se intanto Federico ha cambiato date o totale, una pagina di Stripe rimasta aperta chiederebbe ancora quelli di prima
    if (trovate.ok) await chiudi(trovate.dati.filter((x) => !aggiornata(x, id, adessoE)), { chiave, chiama });
    return { esito, ...fatti };
  }

  // senza sapere se ha già pagato non si apre un'altra pagina: si riprova
  if (!trovate.ok) return { esito: 'errore' };
  const r = await apri(casa, id, adessoE, lingua, trovate.dati, { env, chiama, chiave, adesso });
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
