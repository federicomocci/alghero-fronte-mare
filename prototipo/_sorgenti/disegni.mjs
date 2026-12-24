/**
 * I disegni del sito. Un'idea sola: l'orizzonte.
 *  - firma():   il nome in testata, in piedi sulla linea che attraversa la pagina e diventa Capo Caccia
 *  - eroe():    il nome sull'orizzonte vero della foto, scuro nel cielo e bianco nell'acqua
 *  - piede():   lo stesso nome che entra nel mare in fondo alla pagina
 *  - mare():    dodici mesi, il mare che sale e scende con la sua temperatura
 *  - mappa():   la costa vera, da confini ISTAT
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { costa } from './costa.mjs';
import { mesi, luoghi, riferimenti } from './dati.mjs';
import { gradi } from './calcoli.mjs';

const QUI = path.dirname(fileURLToPath(import.meta.url));
export const LOGO = JSON.parse(fs.readFileSync(path.join(QUI, 'logo/logo.json'), 'utf8'));
const n2 = (v) => String(Math.round(v * 100) / 100);

export const icone = {
  prec: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>',
  succ: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>',
};

/** Il simbolo: la A di Alghero in piedi nel mare */
export const simbolo = (piccolo) =>
  `<svg class="simbolo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#fff"/><path fill="currentColor" fill-rule="evenodd" d="${LOGO[piccolo ? 'tondoPiccolo' : 'tondo']}"/></svg>`;

/** Il profilo di Capo Caccia, dalla falesia a sinistra fino a dove la costa torna all'orizzonte. Origine sull'orizzonte. */
export function promontorio(sx, sy, coda = 70) {
  const q = [...LOGO.profilo.map(([x, y]) => [x * sx, -y * sy])];
  const [ux, uy] = q[q.length - 1];
  let d = `M0 0`;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[Math.max(i - 1, 0)], b = q[i], c = q[i + 1], e = q[Math.min(i + 2, q.length - 1)];
    d += `C${n2(b[0] + (c[0] - a[0]) / 6)} ${n2(b[1] + (c[1] - a[1]) / 6)} ${n2(c[0] - (e[0] - b[0]) / 6)} ${n2(c[1] - (e[1] - b[1]) / 6)} ${n2(c[0])} ${n2(c[1])}`;
  }
  d += `C${n2(ux + coda * 0.35 * sx)} ${n2(uy)} ${n2(ux + coda * 0.55 * sx)} 0 ${n2(ux + coda * sx)} 0`;
  return { d, w: ux + coda * sx };
}

const nome = (peso, quale, extra = '') => `<path fill="currentColor" fill-rule="evenodd" d="${LOGO[peso][quale].d}"${extra}/>`;

/** Testata: lettere + linea. L'altezza delle lettere è --h; la linea sta a 64/100 di quell'altezza. */
export function firma() {
  const L = LOGO.media.riga;
  const p = promontorio(0.34, 0.52, 80);
  return {
    nome: `<svg class="firma-nome" viewBox="0 0 ${n2(L.w)} 100" aria-hidden="true">${nome('media', 'riga')}</svg>`,
    due: `<svg class="firma-due" viewBox="0 0 ${n2(LOGO.media.sopra.w)} 100" aria-hidden="true">${nome('media', 'sopra')}</svg>`,
    costa: `<svg class="firma-costa" viewBox="0 -18 ${n2(p.w)} 19" width="${n2(p.w)}" height="19" aria-hidden="true"><path d="${p.d}" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/></svg>`,
  };
}

/** Il nome sull'orizzonte della foto. La foto è terrazza-mare-1: orizzonte a y 531, faro a x 855,6. */
const FARO = 855.6;
const OY = 531;
function sulMare(id, peso, { x: cx, y: cy, w, h }, largo, classe) {
  const L = LOGO[peso].eroe;
  const k = largo / L.w;
  const pos = L.pos;
  const vuoto = (pos[12][1] + 44 + pos[13][1]) / 2; // il centro dello spazio fra FRONTE e MARE
  const x0 = FARO - vuoto * k - cx;
  const oy = OY - cy;
  const g = (c, colore) => `<g clip-path="url(#${id}-${c})"><path fill="${colore}" fill-rule="evenodd" transform="translate(${n2(x0)} ${n2(oy - LOGO.H * k)}) scale(${n2(k * 1000) / 1000})" d="${L.d}"/></g>`;
  return `<svg class="eroe-nome ${classe}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><clipPath id="${id}-su"><path d="M-9 -99H${w + 9}V${oy}H-9Z"/></clipPath><clipPath id="${id}-giu"><path d="M-9 ${oy}H${w + 9}V${h + 99}H-9Z"/></clipPath></defs>${g('su', 'var(--ink)')}${g('giu', '#fff')}</svg>`;
}
export const eroe = (l) =>
  sulMare(`e-pc-${l}`, 'media', { x: 0, y: 197, w: 1352, h: 643 }, 905, 'solo-largo') + sulMare(`e-tel-${l}`, 'forte', { x: 112, y: 0, w: 1020, h: 1067 }, 880, 'solo-stretto');

/** Il piede: le lettere stanno sulla linea dell'acqua, a destra la terra */
export function piede(l) {
  const L = LOGO.fine.riga;
  const w = 2560;
  const p = promontorio(1.42, 1.9, 60);
  const x = L.w + 250;
  const g = (c, colore) => `<g clip-path="url(#p-${l}-${c})"><path fill="${colore}" fill-rule="evenodd" d="${L.d}"/></g>`;
  return `<svg class="piede-nome" viewBox="0 0 ${n2(L.w)} 100" aria-hidden="true"><defs><clipPath id="p-${l}-su"><path d="M-9 -9H${w}V64H-9Z"/></clipPath><clipPath id="p-${l}-giu"><path d="M-9 64H${w}V109H-9Z"/></clipPath></defs><path class="piede-costa" fill="var(--ink)" transform="translate(${n2(x)} 64)" d="${p.d}Z"/>${g('su', 'var(--ink)')}${g('giu', '#fff')}</svg>`;
}

/* ------------------------------------------------------------------ il mare, mese per mese */

const livello = (t) => 0.36 + ((t - 13) / 11) * 0.42; // 13°C -> 36% dell'altezza, 24°C -> 78%
export const quota = (t) => Math.round(livello(t) * 1000) / 1000;

export function onda() {
  const q = [mesi[11], ...mesi, mesi[0]].map((m, i) => [-50 + i * 100, 100 - livello(m.mare) * 100]);
  let d = `M${n2(q[0][0])} ${n2(q[0][1])}`;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[Math.max(i - 1, 0)], b = q[i], c = q[i + 1], e = q[Math.min(i + 2, q.length - 1)];
    d += `C${n2(b[0] + (c[0] - a[0]) / 6)} ${n2(b[1] + (c[1] - a[1]) / 6)} ${n2(c[0] - (e[0] - b[0]) / 6)} ${n2(c[1] - (e[1] - b[1]) / 6)} ${n2(c[0])} ${n2(c[1])}`;
  }
  return `<svg class="onda" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}V100H-50Z" fill="var(--ink)"/></svg>`;
}
export const temperatura = (c, l) => `${gradi(c, l)}°${l === 'it' ? '' : 'F'}`;

/* ------------------------------------------------------------------ la mappa */

/* Riquadro in km dalla casa: ovest-est e nord-sud */
const M = { x0: -18.6, x1: 5.4, y0: -20.4, y1: 7.6 };
export const sullaMappa = (x, y) => [((x - M.x0) / (M.x1 - M.x0)) * 100, ((y - M.y0) / (M.y1 - M.y0)) * 100];

/* Dove sta il nome rispetto al punto: lato (s = a sinistra, d = a destra, c = al centro), spostamento in pixel,
   m = sta sul mare (bianco), t = si legge anche al telefono */
const ETICHETTE = {
  'Porto Ferro': ['s', -12, 0, 'm t'], Argentiera: ['d', 12, -2, 't'], Mugoni: ['d', 12, 0, 't'], 'Maria Pia': ['d', 12, -2, ''],
  'Le Bombarde': ['d', -14, 20, 'm'], 'Punta Giglio': ['d', -8, 20, 'm'], 'Nuraghe Palmavera': ['c', 0, -19, ''],
  'Neptune’s Grotto': ['c', -12, 24, 'm t'], 'Grotte di Nettuno': ['c', -12, 24, 'm t'],
  'The old town and the ramparts': ['d', 12, 2, 't'], 'Centro storico e bastioni': ['d', 12, 2, 't'], 'Vasche di Ciù Peppì': ['s', -12, 0, 'm'],
};
const CORTI = { 'The old town and the ramparts': 'Old town', 'Centro storico e bastioni': 'Centro storico', 'Nuraghe Palmavera': 'Palmavera' };

export function mappa(l, qui = 'Via Lido 113') {
  const i = l === 'it' ? 1 : 0;
  const w = M.x1 - M.x0, h = M.y1 - M.y0;
  const s = 100 / w;
  const voci = luoghi.filter((x) => x.x !== undefined).map((x) => ({ n: Array.isArray(x.nome) ? x.nome[i] : x.nome, x: x.x, y: x.y }))
    .filter((x) => ETICHETTE[x.n]);
  const punto = (v, [lato, dx, dy, resto], c = '') => { const [a, b] = sullaMappa(v.x, v.y); return `<li class="${[lato, resto, c].filter(Boolean).join(' ')}" style="left:${n2(a)}%;top:${n2(b)}%;--x:${dx}px;--y:${dy}px"><span>${CORTI[v.n] || v.n}</span></li>`; };
  const air = riferimenti[0];
  return `<figure class="mappa"><svg viewBox="0 0 100 ${n2(h * s)}" aria-hidden="true"><path fill="var(--ink)" d="M0 0H100V${n2(h * s)}H0Z"/><path fill="#fff" fill-rule="evenodd" transform="scale(${n2(s)}) translate(${-M.x0} ${-M.y0})" d="${costa}"/></svg>
<ul>${voci.map((v) => punto(v, ETICHETTE[v.n])).join('')}${punto({ n: air.nome[i], x: air.x, y: air.y }, ['d', 12, 0, 't'], 'vuoto')}<li class="qui d t" style="left:${n2(sullaMappa(0, 0)[0])}%;top:${n2(sullaMappa(0, 0)[1])}%">${simbolo(true)}<span>${qui}</span></li></ul>
<figcaption>${i ? 'La costa di Alghero. La Pelosa è 55 km più a nord.' : 'The coast around Alghero. La Pelosa is 55 km (34 mi) farther north.'}</figcaption></figure>`;
}
