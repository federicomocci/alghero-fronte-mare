/**
 * Calcoli puri: date, prezzi, notti libere, tramonto.
 * Girano uguali nel generatore (Node) e nel browser: genera.mjs li copia dentro sito.js.
 * Le date sono numeri interi (giorni dal 1970), così non esistono problemi di fuso o di ora legale.
 *
 * Il calendario di una casa è { primo, notti }: la notte n vale notti[n - primo], cioè
 *   un numero  = libera, prezzo finale in euro
 *   0          = occupata
 *   null       = libera, ma senza un prezzo deciso: «su richiesta»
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

/** Prezzo della notte, 0 se occupata, null se su richiesta, undefined se il calendario non arriva fin lì */
export function notte(cal, n) {
  const i = n - cal.primo;
  return i < 0 || i >= cal.notti.length ? undefined : cal.notti[i];
}
export const dormibile = (cal, n) => { const v = notte(cal, n); return v !== undefined && v !== 0; };

export function libera(cal, da, a) {
  for (let n = da; n < a; n++) if (!dormibile(cal, n)) return false;
  return true;
}

/** Il conto di un soggiorno. Se anche una sola notte non ha un prezzo, il totale è su richiesta (null). */
export function conto(cal, da, a, regole) {
  const righe = [];
  let somma = 0;
  let chiedi = !cal;
  for (let n = da; cal && n < a; n++) {
    const v = notte(cal, n);
    if (!v) { chiedi = true; continue; }
    somma += v;
    const u = righe[righe.length - 1];
    if (u && u.prezzo === v) u.notti++;
    else righe.push({ prezzo: v, notti: 1 });
  }
  const sconto = !chiedi && a - da >= 7 ? Math.round((somma * regole.settimana) / 100) : 0;
  return { notti: a - da, righe, somma, sconto, totale: chiedi ? null : somma - sconto };
}

/** I soggiorni liberi più vicini, stessa durata, entro `raggio` giorni prima e dopo */
export function vicine(cal, da, notti, oggi, raggio = 28) {
  let prima = null;
  let dopo = null;
  for (let k = 1; k <= raggio && (prima === null || dopo === null); k++) {
    if (prima === null && da - k >= oggi && libera(cal, da - k, da - k + notti)) prima = da - k;
    if (dopo === null && libera(cal, da + k, da + k + notti)) dopo = da + k;
  }
  return [prima, dopo].filter((x) => x !== null);
}

/** Il prezzo più basso di ogni mese (1-12), fra le notti che hanno un prezzo */
export function minimiPerMese(cal) {
  const m = {};
  cal.notti.forEach((v, i) => {
    if (!v) return;
    const { m: k } = parti(cal.primo + i);
    if (!m[k] || v < m[k]) m[k] = v;
  });
  return m;
}

/** Tramonto ad Alghero (formula NOAA): { ore, minuti } in ora locale */
export function tramonto(n, lat = 40.57744, lon = 8.31382) {
  const { a, m, g } = parti(n);
  const rad = Math.PI / 180;
  const y = ((2 * Math.PI) / 365) * (n - primoDelMese(a, 1) + 0.25);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(y) - 0.032077 * Math.sin(y) - 0.014615 * Math.cos(2 * y) - 0.040849 * Math.sin(2 * y));
  const dec =
    0.006918 - 0.399912 * Math.cos(y) + 0.070257 * Math.sin(y) - 0.006758 * Math.cos(2 * y) + 0.000907 * Math.sin(2 * y) -
    0.002697 * Math.cos(3 * y) + 0.00148 * Math.sin(3 * y);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
  const minuti = 720 - 4 * (lon - ha) - eq;
  const [ore, min] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false })
    .format(new Date(Date.UTC(a, m - 1, g, 0, Math.round(minuti)))).split(':').map(Number);
  return { ore, min };
}

/* ------------------------------------------------ come si scrivono le cose in ogni lingua */

export const migliaia = (n, l) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, l === 'it' ? '.' : ',');
export const euro = (n, l) => (l === 'it' ? `${migliaia(n, l)}\u00a0€` : `€${migliaia(n, l)}`);
export const gradi = (c, l) => (l === 'it' ? c : Math.round((c * 9) / 5 + 32));
export const ora = ({ ore, min }, l) =>
  l === 'it' ? `${ore}:${String(min).padStart(2, '0')}` : `${ore % 12 || 12}:${String(min).padStart(2, '0')} ${ore < 12 ? 'AM' : 'PM'}`;

/** «June 12 – 19», «June 28 – July 5» / «12 – 19 giugno», «28 giugno – 5 luglio» */
export function periodo(da, a, l, nomi) {
  const x = parti(da);
  const y = parti(a);
  const stesso = x.m === y.m && x.a === y.a;
  if (l === 'it') return stesso ? `${x.g} – ${y.g} ${nomi[y.m - 1]}` : `${x.g} ${nomi[x.m - 1]} – ${y.g} ${nomi[y.m - 1]}`;
  return stesso ? `${nomi[x.m - 1]} ${x.g} – ${y.g}` : `${nomi[x.m - 1]} ${x.g} – ${nomi[y.m - 1]} ${y.g}`;
}
export const giorno = (n, l, nomi) => { const p = parti(n); return l === 'it' ? `${p.g} ${nomi[p.m - 1]}` : `${nomi[p.m - 1]} ${p.g}`; };
