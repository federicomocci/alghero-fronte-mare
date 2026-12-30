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

/** L'ultimo giorno in cui chi disdice riceve tutto indietro, compreso. null se è già passato: la caparra non si rimborsa più */
export const ultimoRimborso = (arrivo, oggi, regole) => (arrivo - regole.disdetta >= oggi ? arrivo - regole.disdetta : null);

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

/** Imposta di soggiorno del Comune: a persona, solo per le prime notti; i bambini non la pagano */
export const imposta = (adulti, notti, r) => adulti * Math.min(notti, r.notti) * r.euro;

/* ------------------------------------------------ come si scrivono le cose in ogni lingua */

const due = (n) => String(n).padStart(2, '0');
const FORMA = {
  en: { mila: ',', euro: (x) => `€${x}`, giorno: (g, m) => `${m} ${g}`, lungo: (s, x) => `${s}, ${x}`, ora: (h, m) => `${h % 12 || 12}:${due(m)} ${h < 12 ? 'AM' : 'PM'}` },
  it: { mila: '.', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g === 1 ? '1º' : g} ${m}`, lungo: (s, x) => `${s} ${x}`, ora: (h, m) => `${h}:${due(m)}` },
  de: { mila: '.', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g}. ${m}`, lungo: (s, x) => `${s}, ${x}`, ora: (h, m) => `${h}:${due(m)}` },
  fr: { mila: '\u202f', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g === 1 ? '1er' : g} ${m}`, lungo: (s, x) => `${s} ${x}`, ora: (h, m) => `${h}\u00a0h\u00a0${due(m)}` },
  es: { mila: '.', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g} de ${m}`, lungo: (s, x) => `${s}, ${x}`, ora: (h, m) => `${h}:${due(m)}` },
  pl: { mila: '\u00a0', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g} ${m}`, lungo: (s, x) => `${s}, ${x}`, ora: (h, m) => `${h}:${due(m)}` },
};

export const migliaia = (n, l) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, FORMA[l].mila);
export const euro = (n, l) => FORMA[l].euro(migliaia(n, l));
export const decimale = (n, l) => (l === 'en' ? String(n) : String(n).replace('.', ','));
/** Gradi Fahrenheit solo nelle pagine inglesi; lo script li rimette in Celsius a chi non viene dagli Stati Uniti */
export const gradi = (c, l) => (l === 'en' ? Math.round((c * 9) / 5 + 32) : c);
export const ora = ({ ore, min }, l) => FORMA[l].ora(ore, min);

/** «June 12», «12 giugno», «12. Juni», «12 juin», «12 de junio» */
export const giorno = (n, l, nomi) => { const p = parti(n); return FORMA[l].giorno(p.g, nomi[p.m - 1]); };
export const giornoLungo = (n, l, giorni, nomi) => FORMA[l].lungo(giorni[parti(n).s], giorno(n, l, nomi));

/** «June 12 – 19», «June 28 – July 5» / «12–19 giugno», «28 giugno – 5 luglio» */
export function periodo(da, a, l, nomi) {
  const x = parti(da);
  const y = parti(a);
  if (x.m !== y.m || x.a !== y.a) return `${giorno(da, l, nomi)} – ${giorno(a, l, nomi)}`;
  return l === 'en' ? `${giorno(da, l, nomi)} – ${y.g}` : `${x.g}${l === 'de' ? '.' : ''}–${giorno(a, l, nomi)}`;
}
