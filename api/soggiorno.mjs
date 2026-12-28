/**
 * GET /api/soggiorno?appartamento=Alghero%20Fronte%20Mare&lingua=it&arrivo=2027-04-05&partenza=2027-04-09
 *
 * Quello che il sito direbbe a chi sceglie quel soggiorno: se le notti sono libere, quanto costa, quanto è la caparra e dove si paga.
 * Lo chiede l'app, quando Federico ci incolla un messaggio di WhatsApp: così prezzi, sconti e caparra si decidono solo qui, e se nel
 * messaggio c'è scritto un altro totale l'app se ne accorge.
 *
 * `appartamento` è il nome che la casa ha nell'app. Senza date risponde subito, solo con la caparra.
 * Dice cose che sul sito vedono già tutti, e chi la chiama non scrive chi è l'ospite.
 */
import { caparraPer, PAGINA } from './_caparra.mjs';
import { casaChiamata, conto, GIORNO, leggi, rispondi } from './_prezzi.mjs';

/** Come /api/prezzi: l'app può metterci una decina di secondi, prima di rispondere rilegge i calendari */
export const config = { maxDuration: 30 };

/** Oltre è un errore di chi chiede: il calendario del sito ha un anno di notti */
const NOTTI_MASSIME = 365;

const giornoVero = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x)) && new Date(Date.parse(x)).toISOString().slice(0, 10) === x;

/** { appartamento, lingua, arrivo?, partenza? } dall'indirizzo, o null se manca qualcosa o le date non stanno in piedi */
export function leggiDomanda(url) {
  const p = new URL(url, 'http://sito').searchParams;
  const [appartamento, lingua, arrivo, partenza] = ['appartamento', 'lingua', 'arrivo', 'partenza'].map((k) => p.get(k) ?? '');
  if (!appartamento || !Object.hasOwn(PAGINA, lingua)) return null;
  if (!arrivo && !partenza) return { appartamento, lingua };
  if (!giornoVero(arrivo) || !giornoVero(partenza)) return null;
  const notti = (Date.parse(partenza) - Date.parse(arrivo)) / GIORNO;
  return notti >= 1 && notti <= NOTTI_MASSIME ? { appartamento, lingua, arrivo, partenza } : null;
}

/**
 * { casa, notti, totale, caparra }, oppure null se quella casa sul sito non c'è, o 'non_letto' se adesso l'app non dà i prezzi.
 * `notti`: 'libere' o 'occupate'; null se le date non sono state chieste, o se stanno fuori dal calendario del sito.
 * `totale`: gli euro che direbbe il sito, pulizia compresa; null se non si sa, o se per una notte il prezzo va chiesto.
 */
export async function soggiorno({ appartamento, lingua, arrivo, partenza }, { env = process.env, ...resto } = {}) {
  const casa = casaChiamata(appartamento);
  if (!casa) return null;
  const { caparra = null } = caparraPer(casa, lingua, env);
  const nonSiSa = { casa, notti: null, totale: null, caparra };
  if (!arrivo) return nonSiSa;

  const { risposta } = await leggi(casa, { env, ...resto });
  if (!risposta) return 'non_letto';
  const fine = Date.parse(risposta.primo) + risposta.notti.length * GIORNO;
  if (arrivo < risposta.primo || Date.parse(partenza) > fine) return nonSiSa;
  const { libere, totale } = conto(risposta, arrivo, partenza);
  return { casa, notti: libere ? 'libere' : 'occupate', totale, caparra };
}

export default async function handler(req, res) {
  const dai = (codice, corpo, altre) => rispondi(req, res, codice, corpo, { 'cache-control': 'no-store', ...altre });
  if (req.method !== 'GET' && req.method !== 'HEAD') return dai(405, { errore: 'Solo lettura.' }, { allow: 'GET, HEAD' });
  const domanda = leggiDomanda(req.url);
  if (!domanda) return dai(400, { errore: 'Servono appartamento, lingua e due date in ordine.' });
  const risposta = await soggiorno(domanda);
  if (risposta === 'non_letto') return dai(503, { errore: 'Adesso i prezzi non si leggono: riprova fra poco.' });
  return risposta ? dai(200, risposta) : dai(404, { errore: 'Questa casa sul sito non c’è.' });
}
