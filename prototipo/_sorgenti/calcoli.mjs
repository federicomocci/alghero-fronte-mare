/**
 * Calcoli puri: date, prezzi, disponibilità, tramonto.
 * Girano uguali nel generatore (Node) e nel browser: genera.mjs li copia dentro sito.js.
 * Le date sono numeri interi (giorni dal 1970), così non esistono problemi di fuso o ora legale.
 */

export const GG = 86400000;

export const daIso = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / GG;
export const aIso = (n) => new Date(n * GG).toISOString().slice(0, 10);

/** a = anno, m = mese 1-12, g = giorno, s = giorno della settimana da lunedì (0) */
export function parti(n) {
  const d = new Date(n * GG);
  return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, g: d.getUTCDate(), s: (d.getUTCDay() + 6) % 7 };
}

export const primoDelMese = (a, m) => Date.UTC(a, m - 1, 1) / GG;
export const giorniDelMese = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();

/** Oggi ad Alghero, qualunque sia il fuso di chi guarda */
export function oggiAdAlghero(adesso = new Date()) {
  return daIso(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(adesso)
  );
}

/** Da [[arrivo, partenza], …] all'insieme delle notti occupate. Il giorno di partenza resta libero. */
export function nottiOccupate(prenotazioni) {
  const s = new Set();
  for (const [da, a] of prenotazioni) for (let n = daIso(da); n < daIso(a); n++) s.add(n);
  return s;
}

export function libera(occupate, da, a) {
  for (let n = da; n < a; n++) if (occupate.has(n)) return false;
  return true;
}

/** Totale notte per notte. Se una notte non ha prezzo (dicembre-febbraio) il totale è su richiesta. */
export function conto(prezzi, da, a) {
  const righe = [];
  let totale = 0;
  let suRichiesta = false;
  for (let n = da; n < a; n++) {
    const { m } = parti(n);
    const p = prezzi[m];
    if (!p) suRichiesta = true;
    totale += p || 0;
    const ultima = righe[righe.length - 1];
    if (ultima && ultima.prezzo === (p || 0)) ultima.notti++;
    else righe.push({ notti: 1, prezzo: p || 0, m });
  }
  return { totale: suRichiesta ? null : totale, righe, suRichiesta };
}

/** Le finestre libere più vicine, stessa durata, entro `raggio` giorni prima e dopo */
export function vicine(occupate, da, notti, oggi, raggio = 21) {
  let prima = null;
  let dopo = null;
  for (let k = 1; k <= raggio && !(prima !== null && dopo !== null); k++) {
    if (prima === null && da - k >= oggi && libera(occupate, da - k, da - k + notti)) prima = da - k;
    if (dopo === null && libera(occupate, da + k, da + k + notti)) dopo = da + k;
  }
  return [prima, dopo].filter((x) => x !== null).sort((x, y) => Math.abs(x - da) - Math.abs(y - da));
}

/** Prima finestra libera che comincia in un certo giorno della settimana, da `da` in poi */
export function primaLibera(occupate, da, notti, settimana, limite = 60) {
  for (let n = da; n < da + limite; n++) if (parti(n).s === settimana && libera(occupate, n, n + notti)) return n;
  return null;
}

/** Tramonto ad Alghero (formula NOAA): ora locale 'HH:MM' e azimut in gradi */
export function tramonto(n, lat = 40.57744, lon = 8.31382) {
  const { a, m, g } = parti(n);
  const rad = Math.PI / 180;
  const y = ((2 * Math.PI) / 365) * (n - primoDelMese(a, 1) + 0.25);
  const eq =
    229.18 * (0.000075 + 0.001868 * Math.cos(y) - 0.032077 * Math.sin(y) - 0.014615 * Math.cos(2 * y) - 0.040849 * Math.sin(2 * y));
  const dec =
    0.006918 - 0.399912 * Math.cos(y) + 0.070257 * Math.sin(y) - 0.006758 * Math.cos(2 * y) + 0.000907 * Math.sin(2 * y) -
    0.002697 * Math.cos(3 * y) + 0.00148 * Math.sin(3 * y);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
  const minuti = 720 - 4 * (lon - ha) - eq;
  const ora = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' }).format(
    new Date(Date.UTC(a, m - 1, g, 0, Math.round(minuti)))
  );
  const azimut = 360 - Math.acos(Math.sin(dec) / Math.cos(lat * rad)) / rad;
  return { ora, azimut };
}

export const euro = (n) => '€' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** «12 → 19 giugno», «28 giugno → 5 luglio» */
export function periodo(da, a, nomi) {
  const x = parti(da);
  const y = parti(a);
  return x.m === y.m && x.a === y.a ? `${x.g} → ${y.g} ${nomi[y.m - 1]}` : `${x.g} ${nomi[x.m - 1]} → ${y.g} ${nomi[y.m - 1]}`;
}

/** Ricerca nelle domande: parole senza accenti, tagliate alla radice, con qualche sinonimo */
export const piatto = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, ' ').replace(/wi-fi/g, 'wifi').replace(/[^a-z0-9 ]+/g, ' ');

const SINONIMI = {
  cane: 'animali', cani: 'animali', gatto: 'animali', gatti: 'animali', cucciolo: 'animali',
  macchina: 'auto parcheggio', auto: 'macchina parcheggio', garage: 'parcheggio', posteggio: 'parcheggio',
  internet: 'wifi', connessione: 'wifi', caparra: 'acconto', anticipo: 'acconto', bonifico: 'acconto', carta: 'acconto', pagamento: 'pagare paga', pago: 'paga',
  prezzo: 'costa costi prezzo', prezzi: 'costa costi prezzo', costo: 'costa costi', quanto: '', disdire: 'cancellare', disdetta: 'cancellare', annullare: 'cancellare', rimborso: 'cancellare',
  mare: 'spiaggia mare bagno', aereo: 'aeroporto', volo: 'aeroporto', nave: 'traghetto porto', chiave: 'chiavi', orario: 'ora arrivare', orari: 'ora arrivare', checkin: 'arrivare', checkout: 'lasciare',
  bimbi: 'bambini', bimbo: 'bambini', bambino: 'bambini', neonato: 'bambini piccoli', figli: 'bambini', sigaretta: 'fumare', fumo: 'fumare', clima: 'aria condizionata', caldo: 'aria condizionata',
  supermercato: 'spesa supermercato', spesa: 'supermercato', centro: 'centro storico', persone: 'dormire', posti: 'dormire', letto: 'letti', lenzuola: 'lenzuola', piscina: 'spiaggia', tassa: 'imposta costi', tasse: 'imposta costi', gruppo: 'dormire', siamo: 'dormire', amici: 'dormire', famiglie: 'dormire', weekend: 'soggiorno minimo notti', notti: 'soggiorno minimo',
};
const VUOTE = new Set('il lo la i gli le un uno una di a da in con su per tra fra e o ma che chi cui non si se ci mi ti vi ne del della dei degli delle al alla ai alle dal dalla nel nella sul sulla sono è sei siete ho ha hai avete posso potete puoi c quanto quale quali come dove quando dista vostra casa'.split(' ').map(piatto));

export function cerca(testo, voci, quante = 5) {
  const grezze = piatto(testo).split(/\s+/).filter((p) => p.length > 1);
  let parole = [];
  for (const p of grezze) {
    if (!VUOTE.has(p)) parole.push([p, 1]);
    if (SINONIMI[p]) for (const q of SINONIMI[p].split(' ')) if (q !== p) parole.push([q, 0.8]);
  }
  if (!parole.length) parole = grezze.filter((p) => p.length > 3).map((p) => [p, 0.5]);
  // parole corte: solo la parola intera (cane/cani); parole lunghe: basta la radice
  const prova = (p) =>
    p.length > 5 ? new RegExp(' ' + p.slice(0, -2)) : new RegExp(' ' + (p.length > 3 ? p.slice(0, -1) : p) + '[a-z]?(?= |$)');
  const esiti = [];
  for (const v of voci) {
    const dq = ' ' + piatto(v.d);
    const dr = ' ' + piatto(v.r);
    let punti = 0;
    for (const [p, peso] of parole) {
      const r = prova(p);
      if (r.test(dq)) punti += 3 * peso;
      if (r.test(dr)) punti += peso;
    }
    if (punti > 0) esiti.push([punti, v]);
  }
  esiti.sort((x, y) => y[0] - x[0]);
  const massimo = esiti.length ? esiti[0][0] : 0;
  return esiti.filter(([p]) => p >= massimo * 0.45).slice(0, quante).map(([, v]) => v);
}
