/**
 * I disegni del sito:
 *  - icone:        le frecce, la goccia e il segno di WhatsApp
 *  - onda():       dodici mesi, il mare che sale e scende con la sua temperatura
 *  - mappa():      la costa vera, da confini ISTAT
 *  - mappaCitta(): Alghero da vicino, con le case e le zone, da OpenStreetMap
 */
import { costa } from './costa.mjs';
import { citta } from './citta.mjs';
import { sito, case_, mesi, luoghi, riferimenti, zone } from './dati.mjs';
import { gradi } from './calcoli.mjs';
import { ancora } from './lingue.mjs';

const n2 = (v) => String(Math.round(v * 100) / 100);

export const icone = {
  prec: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>',
  succ: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>',
  goccia: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2S4.8 10.4 4.8 15a7.2 7.2 0 0 0 14.4 0C19.2 10.4 12 2 12 2Z"/></svg>',
  // il segno di WhatsApp, da simple-icons.org (CC0)
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
};

/* ------------------------------------------------------------------ il mare, mese per mese */

const livello = (t) => 0.36 + ((t - 14) / 12) * 0.42; // 14°C -> 36% dell'altezza, 26°C -> 78%
export const quota = (t) => Math.round(livello(t) * 1000) / 1000;

export function onda() {
  const q = [mesi[11], ...mesi, mesi[0]].map((m, i) => [-50 + i * 100, 100 - livello(m.mare) * 100]);
  let d = `M${n2(q[0][0])} ${n2(q[0][1])}`;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[Math.max(i - 1, 0)], b = q[i], c = q[i + 1], e = q[Math.min(i + 2, q.length - 1)];
    d += `C${n2(b[0] + (c[0] - a[0]) / 6)} ${n2(b[1] + (c[1] - a[1]) / 6)} ${n2(c[0] - (e[0] - b[0]) / 6)} ${n2(c[1] - (e[1] - b[1]) / 6)} ${n2(c[0])} ${n2(c[1])}`;
  }
  return `<svg class="onda" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}V100H-50Z"/></svg>`;
}
/** In inglese i gradi sono Fahrenheit; data-c serve allo script per rimetterli in Celsius a chi non viene dagli Stati Uniti */
export const temperatura = (c, l, corta) => (l === 'en' ? `<span data-c="${c}"${corta ? ' data-corta' : ''}>${gradi(c, l)}°${corta ? '' : 'F'}</span>` : `${c}°`);

/* ------------------------------------------------------------------ la mappa */

/* Riquadro in km dalla casa: ovest-est e nord-sud */
const M = { x0: -18.6, x1: 5.4, y0: -20.4, y1: 7.6 };
export const sullaMappa = (x, y) => [((x - M.x0) / (M.x1 - M.x0)) * 100, ((y - M.y0) / (M.y1 - M.y0)) * 100];

/* Dove sta il nome rispetto al punto: lato (s = a sinistra, d = a destra, c = al centro), spostamento in pixel,
   m = sta sul mare (bianco), t = si legge anche al telefono. I posti si riconoscono dal nome inglese. */
const ETICHETTE = {
  'Porto Ferro': ['s', -12, 0, 'm t'], Argentiera: ['d', 12, -2, 't'], Mugoni: ['d', 12, -5, 't'], 'Maria Pia': ['d', 12, -2, ''],
  'Le Bombarde': ['d', -14, 20, 'm'], 'Punta Giglio': ['d', -8, 20, 'm'], 'Nuraghe Palmavera': ['c', 0, -19, ''],
  'Neptune’s Grotto': ['c', 12, 24, 'm t'], 'The old town and the ramparts': ['d', 12, 2, 't'], 'Vasche di Ciù Peppì': ['s', -12, 0, 'm'],
};
const CORTI = { 'The old town and the ramparts': ['Old town', 'Centro storico'], 'Nuraghe Palmavera': 'Palmavera' };

/**
 * X è la lingua della pagina: { t, _, vai }. I nomi portano al posto, nella sua pagina della guida.
 * Il mare è un rettangolo sotto la terra, ma dove la terra arriva al bordo si ferma prima: sennò su certi schermi, lungo il bordo, resta una riga scura sottilissima.
 */
export function mappa({ t, _, vai }, qui = 'Via Lido 113') {
  const w = M.x1 - M.x0, h = M.y1 - M.y0;
  const s = 100 / w;
  const inglese = (x) => (Array.isArray(x.nome) ? x.nome[0] : x.nome);
  const voci = luoghi.filter((x) => x.x !== undefined && ETICHETTE[inglese(x)]);
  const punto = (v, testo, [lato, dx, dy, resto], c = '') => { const [a, b] = sullaMappa(v.x, v.y); return `<li class="${[lato, resto, c].filter(Boolean).join(' ')}" style="left:${n2(a)}%;top:${n2(b)}%;--x:${dx}px;--y:${dy}px">${testo}</li>`; };
  const air = riferimenti[0];
  return `<figure class="mappa"><svg viewBox="0 0 100 ${n2(h * s)}" aria-hidden="true"><path fill="var(--notte)" d="M0 0H24V1.6H98.4V${n2(h * s - 1.6)}H87V${n2(h * s)}H0Z"/><path fill="var(--sabbia)" fill-rule="evenodd" transform="scale(${n2(s)}) translate(${-M.x0} ${-M.y0})" d="${costa}"/></svg>
<ul>${voci.map((v) => { const n = inglese(v); return punto(v, `<a href="${vai(v.c, ancora(n))}">${t(CORTI[n] || v.nome)}</a>`, ETICHETTE[n]); }).join('')}${punto(air, `<span>${t(air.nome)}</span>`, ['d', 12, 0, 't'], 'vuoto')}<li class="qui d t" style="left:${n2(sullaMappa(0, 0)[0])}%;top:${n2(sullaMappa(0, 0)[1])}%"><span>${qui}</span></li></ul>
<figcaption>${_('The coast around Alghero. La Pelosa is 55 km (34 mi) farther north.', 'La costa di Alghero. La Pelosa è 55 km più a nord.')}</figcaption></figure>`;
}

/* ------------------------------------------------------------------ la mappa della città */

/* Riquadro in km da Via Lido 113, lo stesso di citta.mjs */
const C = { x0: -3.4, x1: 2.6, y0: -2.75, y1: 3.75 };
const nelRiquadro = (x, y) => `left:${n2(((x - C.x0) / (C.x1 - C.x0)) * 100)}%;top:${n2(((y - C.y0) / (C.y1 - C.y0)) * 100)}%`;
/** Dove sta una casa, in km da Via Lido 113: un grado di latitudine è lungo 111 km, uno di longitudine si accorcia salendo */
const inKm = (c) => (c.lido ? [0, 0] : [(c.lon - sito.lon) * 111.32 * Math.cos((sito.lat * Math.PI) / 180), (sito.lat - c.lat) * 111.04]);

/**
 * Le case di tutte e tre le vie, oppure solo quella della pagina (qui). I nomi delle zone portano alla pagina «Dove dormire».
 * Anche qui il mare si ferma prima del bordo, dove c'è la terra.
 */
export function mappaCitta({ t, _, vai }, qui = null) {
  const vie = qui ? [[qui]] : [...new Set(case_.map((c) => c.via))].map((v) => case_.filter((c) => c.via === v));
  const punto = (cs) => `<li class="${qui ? 'qui' : 'casa'}" style="${nelRiquadro(...inKm(cs[0]))}"><div>${cs.map((c) => (qui ? `<span>${c.nome}</span>` : `<a href="${vai(c.id)}">${c.nome}</a>`)).join('')}</div></li>`;
  const zona = (z) => `<li class="zona${z.sotto ? ' sotto' : z.freccia ? ' freccia' : ''}" style="${nelRiquadro(z.x, z.y)}"><div><a href="${vai('zone', z.id)}">${z.freccia ? icone.prec : ''}${t(z.corto)}</a>${z.freccia ? `<small>${t(z.freccia)}</small>` : ''}</div></li>`;
  const tratto = (d, colore, largo) => `<path d="${d}" fill="none" stroke="${colore}" stroke-width="${largo}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const osm = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
  return `<figure class="mappa citta"><svg viewBox="${C.x0} ${C.y0} ${n2(C.x1 - C.x0)} ${n2(C.y1 - C.y0)}" aria-hidden="true"><path fill="var(--notte)" d="M${C.x0} ${C.y0 + 0.1}H${C.x1}V${C.y1 - 0.08}H.76V${C.y1}H${C.x0}Z"/><path fill="#4f7f96" d="${citta.riva}"/><path fill="var(--sabbia)" fill-rule="evenodd" d="${citta.terra}"/><path fill="var(--notte)" fill-rule="evenodd" d="${citta.acque}"/><path fill="#fff" d="${citta.spiagge}"/>${tratto(citta.medie, '#e8dfcf', 0.03)}${tratto(citta.vicoli, '#e8dfcf', 0.022)}${tratto(citta.grandi, '#dfd4c0', 0.045)}${tratto(citta.moli, 'var(--sabbia)', 0.03)}</svg>
<ul>${vie.map(punto).join('')}${zone.elenco.map(zona).join('')}<li class="scala" style="${nelRiquadro(-3.2, 3.06)}"><span>${_('1 km (0.6 mi)', '1 km')}</span></li></ul>
<figcaption>${qui ? _('The dot is {casa}. Map data {osm}.', 'Il punto è {casa}. Dati della mappa {osm}.', { casa: qui.nome, osm }) : _('The dots are our homes. Map data {osm}.', 'I punti sono le nostre case. Dati della mappa {osm}.', { osm })}</figcaption></figure>`;
}
