/**
 * Le misure di ogni foto. foto.py scrive la stessa foto in più larghezze (foto/loft/cucina-800.webp, -1600, -2400…):
 * qui si legge quali ci sono davvero, e le pagine le propongono tutte. Il browser sceglie da solo la più piccola che
 * basta al suo schermo: un telefono non scarica mai la foto di un computer.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CARTELLA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'foto');
const larghezze = new Map();
for (const f of fs.readdirSync(CARTELLA, { recursive: true })) {
  const [, nome, larga] = String(f).split(path.sep).join('/').match(/^(.+)-(\d+)\.webp$/) || [];
  if (nome) larghezze.set(nome, [...(larghezze.get(nome) || []), Number(larga)].sort((a, b) => a - b));
}

/** Le larghezze di una foto, dalla più piccola. nome è il file senza misura: loft/cucina, grandi/loft, eroe-pc */
export const misure = (nome) => { if (!larghezze.has(nome)) throw new Error(`Manca la foto foto/${nome}: la prepara foto.py`); return larghezze.get(nome); };
/** L'elenco per srcset. dove: la cartella delle foto come la vede la pagina. solo: quali larghezze proporre; senza, tutte */
export const serie = (dove, nome, solo) => {
  const tutte = misure(nome);
  const scelte = solo ? tutte.filter((w) => solo.includes(w)) : tutte;
  return (scelte.length ? scelte : tutte.slice(-1)).map((w) => `${dove}/${nome}-${w}.webp ${w}w`).join(', ');
};
