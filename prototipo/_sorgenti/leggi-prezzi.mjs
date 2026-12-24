/**
 * Legge adesso i prezzi veri e aggiorna prezzi-base.json: il più basso di ogni mese, quello che resta scritto
 * nelle pagine per Google, per gli assistenti AI e per chi non ha JavaScript, e il più alto dell'anno, che serve
 * alla fascia di prezzo dei dati strutturati. Poi si rigenerano le pagine.
 * Il prezzo di ogni notte non passa da qui: lo chiede la pagina, in diretta.
 *
 *   npm install
 *   node --env-file=prezzi.env prototipo/_sorgenti/leggi-prezzi.mjs [--copia <file.json>]
 *
 * prezzi.env contiene le cinque variabili che stanno su Vercel. È segreto: git lo ignora, e lì deve restare.
 * --copia salva anche la lettura completa, da dare a genera.mjs con --lettura.
 */
import fs from 'node:fs';
import { CASE, chiedi } from '../../api/_prezzi.mjs';
import { aIso, daIso, minimiPerMese, oggiAdAlghero } from './calcoli.mjs';

const BASE = new URL('prezzi-base.json', import.meta.url);
const base = JSON.parse(fs.readFileSync(BASE, 'utf8'));
const copia = { letta_il: new Date().toISOString(), case: {} };

const letture = await Promise.all(Object.entries(CASE).map(async ([id, c]) => [id, c, await chiedi(id)]));
for (const [id, c, r] of letture) {
  if (r.esito !== 'ok') {
    console.log(`${c.nome}: ${r.esito}${r.motivo ? ` (${r.motivo})` : ''}${r.trovato ? `, risponde «${r.trovato}»` : ''}. Restano i prezzi di prima.`);
    process.exitCode = 1;
    continue;
  }
  const { primo, notti } = r.risposta;
  copia.case[id] = { primo, notti };
  base.casa[id] = minimiPerMese({ primo: daIso(primo), notti });
  base.massimo = { ...base.massimo, [id]: Math.max(0, ...notti.filter(Boolean)) };
  console.log(`${c.nome}: ${notti.length} notti, ${notti.filter((x) => x !== 0).length} libere, ${notti.filter(Boolean).length} con il prezzo`);
}

if (Object.keys(copia.case).length) {
  base.data = aIso(oggiAdAlghero());
  base.fonte = 'app';
  fs.writeFileSync(BASE, `${JSON.stringify(base, null, 2)}\n`);
  const i = process.argv.indexOf('--copia');
  if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(copia));
}
