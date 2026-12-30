/** GET /api/cambio: quanto vale un euro nelle valute degli ospiti, secondo la Banca centrale europea (esce ogni giorno lavorativo) */
import { rispondi } from './_prezzi.mjs';

const FONTE = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';
const VALUTE = ['USD', 'GBP', 'CHF', 'DKK', 'SEK', 'NOK', 'PLN'];

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return rispondi(req, res, 405, { errore: 'Solo lettura.' }, { allow: 'GET, HEAD' });
  try {
    const r = await fetch(FONTE, { signal: AbortSignal.timeout(10_000) });
    if (!r.ok) throw new Error(String(r.status));
    const xml = await r.text();
    const data = xml.match(/time=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1] ?? null;
    const tassi = {};
    for (const v of VALUTE) {
      const t = Number(xml.match(new RegExp(`currency=['"]${v}['"]\\s+rate=['"]([\\d.]+)['"]`))?.[1]);
      if (t > 0) tassi[v] = t;
    }
    if (!data || !tassi.USD) throw new Error('risposta illeggibile');
    return rispondi(req, res, 200, { data, tassi }, { 'cache-control': 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400, stale-if-error=259200' });
  } catch (e) {
    console.warn(`[cambio] la BCE non risponde: ${e.message}`);
    return rispondi(req, res, 503, { errore: 'Cambio non disponibile.' }, { 'cache-control': 'no-store' });
  }
}
