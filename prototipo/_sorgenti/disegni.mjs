/**
 * I disegni del sito, tutti in SVG scritto a mano:
 *  - scena():  la sezione casa / strada / spiaggia / mare
 *  - mappa():  la costa vera, da confini ISTAT, con i posti di Federico
 *  - segno():  la piastrella divisa in due, che è anche il logo
 *
 * La scena guarda verso sud: a sinistra la casa, a destra il mare. La città vecchia
 * e Capo Caccia sono nelle direzioni in cui stanno davvero (4,76 px per grado),
 * così anche il sole può tramontare nel punto giusto per la data di oggi.
 */
import { costa } from './costa.mjs';

const C = {
  cob: '#0B4EA2',
  ink: '#0C2247',
  t1: '#5F8FCB',
  t2: '#A9C6E6',
  t3: '#DCE8F5',
  t4: '#EEF4FB',
  aq: '#A9D3C5',
  aq2: '#D5EAE3',
  aqs: '#1F6E5E',
  cor: '#D9362B',
  sab: '#F2EFEA',
  sab2: '#E3DCD0',
  w: '#FFFFFF',
};

const r1 = (n) => Math.round(n * 10) / 10;

/* ---------------------------------------------------------------- pezzi */

function ombrellone(x, y, s, a, b, sdraio = true) {
  // x,y = punto a terra; s = scala
  const u = (n) => r1(n * s);
  const spicchi = [-20, -12, -4, 4, 12, 20];
  let t = '';
  for (let i = 0; i < 5; i++) {
    const x1 = spicchi[i], x2 = spicchi[i + 1];
    t += `<path d="M0 ${u(-46)}Q${u((x1 + x2) / 2 * 0.62)} ${u(-45)} ${u(x1)} ${u(-31)}Q${u((x1 + x2) / 2)} ${u(-34.5)} ${u(x2)} ${u(-31)}Q${u(x2 * 0.7)} ${u(-43)} 0 ${u(-46)}Z" fill="${i % 2 ? b : a}"/>`;
  }
  const letto = sdraio
    ? `<path d="M${u(6)} ${u(-1)}L${u(8)} ${u(-7)}H${u(25)}L${u(33)} ${u(-13)}M${u(24)} ${u(-7)}V${u(-1)}" fill="none" stroke="${C.cob}" stroke-width="${r1(Math.max(1, 1.8 * s))}" stroke-linecap="round" stroke-linejoin="round"/>`
    : '';
  return `<g transform="translate(${x} ${y})"><path d="M0 0V${u(-46)}" stroke="${C.cob}" stroke-width="${r1(Math.max(1, 1.8 * s))}"/>${t}<path d="M${u(-20)} ${u(-31)}Q${u(-14)} ${u(-46)} 0 ${u(-46)}Q${u(14)} ${u(-46)} ${u(20)} ${u(-31)}" fill="none" stroke="${C.cob}" stroke-width="${r1(Math.max(0.8, 1.2 * s))}"/>${letto}</g>`;
}

function palma(x, y, s) {
  const u = (n) => r1(n * s);
  const foglie = [
    [-30, -78, -44, -58], [-24, -90, -46, -82], [-10, -98, -28, -104], [10, -99, 26, -106], [25, -90, 46, -84], [30, -78, 45, -60], [0, -86, 2, -108],
  ];
  return `<g transform="translate(${x} ${y})" fill="none" stroke-linecap="round"><path d="M${u(2)} 0Q${u(-5)} ${u(-40)} ${u(1)} ${u(-80)}" stroke="${C.cob}" stroke-width="${u(5)}"/>${foglie
    .map((f) => `<path d="M${u(1)} ${u(-80)}Q${u(f[0])} ${u(f[1])} ${u(f[2])} ${u(f[3])}" stroke="${C.aqs}" stroke-width="${u(4.4)}"/>`)
    .join('')}</g>`;
}

function pino(x, y, s) {
  const u = (n) => r1(n * s);
  return `<g transform="translate(${x} ${y})"><path d="M0 0Q${u(3)} ${u(-22)} ${u(-1)} ${u(-40)}M0 ${u(-26)}L${u(-13)} ${u(-42)}M0 ${u(-28)}L${u(13)} ${u(-43)}" stroke="${C.cob}" stroke-width="${u(3)}" fill="none"/><path d="M${u(-34)} ${u(-42)}Q${u(-34)} ${u(-56)} ${u(-20)} ${u(-57)}Q${u(-10)} ${u(-68)} ${u(4)} ${u(-63)}Q${u(18)} ${u(-68)} ${u(24)} ${u(-56)}Q${u(36)} ${u(-54)} ${u(34)} ${u(-42)}Q0 ${u(-36)} ${u(-34)} ${u(-42)}Z" fill="${C.aqs}"/><path d="M${u(-22)} ${u(-48)}Q${u(-12)} ${u(-54)} ${u(-4)} ${u(-49)}M${u(4)} ${u(-53)}Q${u(14)} ${u(-58)} ${u(22)} ${u(-50)}" stroke="${C.aq}" stroke-width="${u(2)}" fill="none" stroke-linecap="round"/></g>`;
}

function onde() {
  // pennellate di mare, più fitte e piccole verso l'orizzonte
  let d1 = '', d2 = '';
  const righe = [
    [309, 9, 30, 4], [318, 12, 42, 5], [330, 16, 56, 6], [345, 20, 72, 8], [362, 26, 92, 9], [381, 32, 112, 11],
  ];
  let seme = 7;
  const rnd = () => ((seme = (seme * 16807) % 2147483647) / 2147483647);
  for (const [y, w, passo] of righe) {
    const inizio = 700 + (y - 300) * 3.6;
    for (let x = inizio + rnd() * passo; x < 1440; x += passo * (0.75 + rnd() * 0.6)) {
      const h = w / 5;
      const p = `M${r1(x)} ${r1(y + rnd() * 5)}q${r1(w / 4)} ${r1(-h)} ${r1(w / 2)} 0t${r1(w / 2)} 0`;
      if (rnd() > 0.45) d1 += p;
      else d2 += p;
    }
  }
  return `<path d="${d1}" fill="none" stroke="${C.w}" stroke-width="1.8" stroke-linecap="round"/><path d="${d2}" fill="none" stroke="${C.cob}" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>`;
}

function persona(x, y, { h = 40, corpo = C.cob, pelle = '#E7B58F', gambe = C.ink, extra = '' } = {}) {
  const s = h / 40;
  const u = (n) => r1(n * s);
  return `<g transform="translate(${x} ${y})"><path d="M${u(-1)} ${u(-17)}L${u(-5)} 0M${u(1)} ${u(-17)}L${u(5)} 0" stroke="${gambe}" stroke-width="${u(3.2)}" stroke-linecap="round"/><path d="M${u(-5)} ${u(-30)}Q0 ${u(-33)} ${u(5)} ${u(-30)}L${u(4)} ${u(-15)}H${u(-4)}Z" fill="${corpo}"/><circle cx="0" cy="${u(-36)}" r="${u(4)}" fill="${pelle}"/>${extra}</g>`;
}

/* ---------------------------------------------------------------- scena */

export function scena({ versoFronte, versoSopra }) {
  /* sfondo ------------------------------------------------------------ */
  const cielo = `<rect width="1440" height="400" fill="url(#cielo)"/>`;
  const nuvole = `<g fill="${C.w}"><path d="M560 74q14-22 40-16q16-24 46-12q26-14 44 8q26-4 32 16q24 2 22 16H548q-6-10 12-12Z"/><path d="M1010 116q10-16 30-12q14-18 38-8q20-8 32 8q20-2 24 12q18 2 16 12H1000q-4-10 10-12Z"/><path d="M1262 60q8-14 26-10q12-16 34-8q18-8 28 8q18-2 22 10q14 2 14 11H1252q-2-9 10-11Z"/></g><g fill="none" stroke="${C.t2}" stroke-width="2" stroke-linecap="round"><path d="M566 88h150M600 96h90M1016 130h120M1050 137h60M1268 73h100M1300 80h48"/></g>`;

  // il sole: la posizione vera la mette lo script, qui c'è quella del giorno di generazione
  const sole = `<g id="sole" transform="translate(1056 252)"><circle r="44" fill="none" stroke="${C.cor}" stroke-opacity=".22" stroke-width="2"/><circle r="35" fill="none" stroke="${C.cor}" stroke-opacity=".4" stroke-width="2"/><circle r="26" fill="${C.cor}"/><text id="sole-testo" y="-56" text-anchor="middle" class="sc-testo" fill="${C.cob}">il sole tramonta qui</text></g>`;

  const caccia = `<g><path d="M1160 300q2-9 7-10q6 0 8 10Z" fill="${C.t1}"/><path d="M1182 300L1184 284L1181 272L1186 262Q1204 254 1222 257Q1244 262 1262 258Q1290 250 1312 252Q1334 236 1356 238Q1378 242 1396 252Q1420 254 1440 250V300Z" fill="${C.t1}"/><path d="M1190 296L1191 268M1197 297L1199 262M1206 298L1208 270M1215 298L1216 276M1230 280q20-10 34-8M1290 270q16-8 30-6M1336 256q14-8 28-4M1380 270q18-6 34-4M1250 290q30-8 60-4M1340 284q30-8 70-4" stroke="${C.t3}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;

  const cittaVecchia = `<g stroke-linejoin="round"><path d="M692 302V285h13v-8h12v6h11v-13l8-6l8 6v11h9v-10h13v7h8v-16h3V246h2V229l4.500-17l4.500 17v17h2v16h3v11h11v-7h11v10h8v-11h40v12h9v-8h14v10h9v-14h6v-6h14v6h5v29Z" fill="${C.t2}"/><path d="M814 265q0-22 20-22t20 22Z" fill="${C.cob}" fill-opacity=".8"/><path d="M819 258l5-6l5 6l5-6l5 6l5-6l5 6M823 250l5.500-5l5.500 5l5.500-5l5.500 5" stroke="${C.aq}" stroke-width="2" fill="none"/><path d="M831 243v-6h6v6ZM834 237v-7" stroke="${C.cob}" stroke-opacity=".8" stroke-width="1.800" fill="${C.t2}"/><path d="M778 246h13M778 238h13" stroke="${C.cob}" stroke-opacity=".55" stroke-width="1.600" fill="none"/><path d="M698 291h3M712 285h3M733 281h3M740 281h3M752 288h3M762 286h3M783 256h3M783 268h3M800 285h3M808 283h3M822 276h3M833 276h3M845 276h3M822 287h3M845 287h3M866 283h3M880 288h3M890 282h3M905 279h3M905 290h3" stroke="${C.cob}" stroke-opacity=".65" stroke-width="3.400"/><path d="M702 302v-24M710 302v-31M718 302v-22M726 302v-27M734 302v-19" stroke="${C.cob}" stroke-opacity=".45" stroke-width="1"/></g>`;

  const mare = `<rect x="690" y="300" width="750" height="112" fill="url(#mare)"/><path d="M690 300H1440" stroke="${C.cob}" stroke-width="1.6"/>`;

  const faro = `<g><path d="M960 303q6-9 18-9q16 0 24 9Z" fill="${C.cob}"/><path d="M977 295l1.500-15h5l1.500 15Z" fill="${C.w}" stroke="${C.cor}" stroke-width="1"/><path d="M978.300 280h5.400v-5h-5.400Z" fill="${C.cor}"/><path d="M977.500 275h7l-3.500-4Z" fill="${C.cor}"/></g>`;

  const scogli = (() => {
    let t = '';
    const fila = (x0, x1, y) => {
      let s = 3;
      for (let x = x0; x < x1; x += 7) {
        s = (s * 7 + 3) % 11;
        t += `<path d="M${x} ${y}l2 ${-3 - (s % 4)}l4 ${-1 - (s % 3)}l4 ${2 + (s % 3)}l1 4Z"/>`;
      }
    };
    fila(1076, 1150, 322);
    fila(1196, 1262, 327);
    return `<g fill="${C.cob}">${t}</g>`;
  })();

  const vele = `<g><path d="M1330 312h22q-3 6-11 6t-11-6Z" fill="${C.cob}"/><path d="M1340 311V283l15 26Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.4" stroke-linejoin="round"/><path d="M1337 311v-22l-9 21Z" fill="${C.cor}"/><path d="M930 318h16q-2 4.500-8 4.500t-8-4.500Z" fill="${C.cob}"/><path d="M936 317l-3-21l14 19Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.200" stroke-linejoin="round"/></g>`;

  /* spiaggia in prospettiva, fino alla città vecchia ------------------ */
  const spiaggia = `<path d="M616 402L668 330Q684 308 700 301L716 301Q752 312 806 330Q888 356 962 384Q1000 398 1020 408V420H616Z" fill="${C.sab}"/><path d="M716 301Q752 312 806 330Q888 356 962 384Q1000 398 1022 408" fill="none" stroke="${C.w}" stroke-width="5"/><path d="M724 301Q762 311 816 329Q898 354 972 382Q1006 395 1030 406" fill="none" stroke="${C.aqs}" stroke-opacity=".45" stroke-width="1.6"/><path d="M700 330h2M716 338h2M742 332h2M760 345h2M702 352h2M730 360h2M780 352h2M810 362h2M690 372h2M752 378h2M838 372h2M806 384h2M870 384h2M900 392h2M842 392h2M776 396h2M716 392h2M930 398h2M664 392h2M676 356h2" stroke="${C.sab2}" stroke-width="2.400" stroke-linecap="round"/>`;

  const vicini = `<path d="M417 400V276H470V268H524V282H566V276H604V289H636V285H662V297H684V303L506 400Z" fill="${C.t3}"/><path d="M524 276V384M566 280V364M604 286V342M636 288V324M662 294V310" stroke="${C.t2}" stroke-width="2"/><path d="M536 298h16M536 316h16M536 334h16M576 294h14M576 310h14M576 326h12M612 300h10M612 313h10M644 299h8" stroke="${C.t2}" stroke-width="7"/>`;

  const lungomare = `${vicini}<path d="M506 400L672 303H684L624 400Z" fill="#7FA6D6"/><path d="M620 400L682 303H690L646 394L640 400Z" fill="${C.w}"/><path d="M562 392L654 320" stroke="${C.w}" stroke-width="2" stroke-dasharray="14 9"/>`;

  const strisce = `<g fill="${C.w}"><path d="M516 399l14-9h11l-12 9ZM538 399l12-9h11l-10 9ZM560 399l10-9h11l-9 9ZM581 399l9-9h11l-8 9ZM602 399l8-9h9l-6 9Z"/></g>`;

  const verde = `${pino(676, 344, 0.42)}${palma(692, 356, 0.42)}${pino(664, 368, 0.62)}${palma(648, 396, 0.86)}<path d="M640 400q2-10 10-9q4-8 12-4q8-3 10 5q8 0 8 8Z" fill="${C.aqs}"/><path d="M648 396q4-4 8-3M662 394q4-4 8-2" stroke="${C.aq}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;

  const ombrelloni = [
    ombrellone(724, 332, 0.3, C.cob, C.w, false), ombrellone(740, 335, 0.3, C.aqs, C.w, false), ombrellone(757, 339, 0.32, C.cob, C.w, false),
    ombrellone(716, 350, 0.42, C.aqs, C.w, false), ombrellone(742, 353, 0.42, C.cob, C.w, false), ombrellone(769, 356, 0.44, C.aqs, C.w, false), ombrellone(797, 359, 0.44, C.cob, C.w, false),
    ombrellone(712, 376, 0.66, C.cob, C.w), ombrellone(757, 379, 0.68, C.aqs, C.w), ombrellone(804, 382, 0.7, C.cor, C.w), ombrellone(851, 385, 0.7, C.cob, C.w),
  ].join('');

  const inSpiaggia = `<g><path d="M884 394l26-1l5 3l-26 1.500Z" fill="${C.cor}" fill-opacity=".85"/><path d="M890 393h17" stroke="#E7B58F" stroke-width="3.400" stroke-linecap="round"/><circle cx="911" cy="392" r="2.800" fill="#E7B58F"/><path d="M934 400l4-9l3 4l3-7l4 6l3-4l5 10Z" fill="${C.sab2}" stroke="${C.t1}" stroke-width="1" stroke-linejoin="round"/><path d="M945 388v-7l6 2.500l-6 2.500" fill="${C.cor}" stroke="${C.cor}" stroke-width="1"/><g transform="translate(966 401)"><path d="M-5 0h9" stroke="#E7B58F" stroke-width="3.400" stroke-linecap="round"/><path d="M-5 -2q0-9 4-10q4 1 4 9Z" fill="${C.aqs}"/><circle cy="-15" cx="-1" r="3.200" fill="#C98F66"/><path d="M2 -9l-9 4" stroke="#C98F66" stroke-width="2" stroke-linecap="round"/></g></g>`;

  /* terra e fondale tagliati: la riga di piastrelle in basso ----------- */
  const taglio = `<path d="M1000 404H1440V480H1000Z" fill="${C.aq}"/><path d="M1012 404H1440" stroke="${C.w}" stroke-width="3"/><path d="M0 396H500V401H626V397H700Q860 399 1010 405Q1140 416 1260 431Q1360 442 1440 446V480H0Z" fill="${C.cob}"/><path d="M640 397H700Q860 399 1010 405Q1140 416 1260 431Q1360 442 1440 446" fill="none" stroke="${C.sab}" stroke-width="7" stroke-linecap="round"/><g fill="${C.cob}"><path d="M1322 424q8-7 17 0q-9 7-17 0Zl-7-4v8ZM1350 432q6-5 13 0q-7 5-13 0Zl-5-3v6ZM1392 418q8-7 17 0q-9 7-17 0Zl-7-4v8Z"/></g>`;

  const bagnanti = `${persona(1066, 409, { h: 38, corpo: C.cor, gambe: '#E7B58F' })}${persona(1094, 412, { h: 24, corpo: C.cob, gambe: '#E7B58F' })}<path d="M1048 404H1112V414H1048Z" fill="${C.aq}" fill-opacity=".72"/><path d="M1052 404q5-3 10 0t10 0t10 0t10 0t10 0t10 0" stroke="${C.w}" stroke-width="2" fill="none"/><g transform="translate(1212 402)"><path d="M-16 0Q0 -7 16 -1" stroke="#E7B58F" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="-19" cy="-2" r="4.200" fill="#E7B58F"/><path d="M-22 -4L-24 -14" stroke="${C.cor}" stroke-width="2.200" stroke-linecap="round"/></g>`;

  const gabbiani = `<path d="M870 172q7-8 13 0q6-8 13 0M912 192q5-6 10 0q5-6 10 0M1210 150q6-7 12 0q6-7 12 0" stroke="${C.cob}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

  /* famiglia che attraversa ------------------------------------------- */
  const famiglia = `<g>${persona(536, 398, { h: 44, corpo: C.cob, extra: `<path d="M4 -29L14 -22" stroke="${C.cob}" stroke-width="3" stroke-linecap="round"/><path d="M11 -8L17 -46" stroke="${C.ink}" stroke-width="2"/><path d="M13.500 -32L17 -54L20.500 -32Z" fill="${C.aqs}"/>` })}${persona(568, 398, { h: 41, corpo: C.w, gambe: '#E7B58F', extra: `<path d="M-5 -30L-9 -18" stroke="#E7B58F" stroke-width="2.600" stroke-linecap="round"/><path d="M-14 -18h10v9h-10Z" fill="${C.aq}" stroke="${C.aqs}" stroke-width="1"/><path d="M-6 -38Q0 -45 6 -38L9 -37H-9Z" fill="${C.sab2}"/>` })}<g transform="translate(594 398)"><path d="M-1 -10L-3 0M1 -10L4 0" stroke="#E7B58F" stroke-width="2.600" stroke-linecap="round"/><path d="M-3.500 -21H3.500L3 -9H-3Z" fill="${C.cob}"/><circle cy="-25" r="3.600" fill="#E7B58F"/><ellipse cy="-13" rx="11" ry="4.500" fill="none" stroke="${C.cor}" stroke-width="5"/><path d="M10 -14Q17 -17 13 -24Q12 -30 17 -30" stroke="${C.cor}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M17 -31l4 2l-3 2Z" fill="${C.ink}"/></g><g transform="translate(616 398)"><path d="M-9 0V-8Q-9 -12 -5 -12H4L7 -16Q9 -18 11 -16L14 -14.500Q15 -12 11 -11.500L9 -11L7 -7V0H4.500V-6H-5.500V0Z" fill="${C.ink}"/><path d="M-9 -9Q-14 -12 -13 -17" stroke="${C.ink}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M8 -12.500L6 -9.500" stroke="${C.cor}" stroke-width="2"/></g></g>`;

  /* la casa ------------------------------------------------------------ */
  const muro = `stroke="${C.cob}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;

  const terra = `<g><path d="M99 320H417V396H99Z" fill="${C.t3}"/><path d="M296 320V396" stroke="${C.cob}" stroke-width="4"/>
  <g transform="translate(196 392)"><path d="M-62 -4V-17Q-60 -24 -48 -25L-34 -27L-22 -42Q-20 -45 -14 -45H18Q24 -45 28 -40L40 -26Q58 -24 60 -14V-4Z" fill="${C.w}" stroke="${C.cob}" stroke-width="2.400"/><path d="M-28 -27L-18 -39H0V-27ZM5 -27V-39H18Q22 -38 32 -27Z" fill="${C.t2}"/><circle cx="-38" cy="-4" r="9" fill="${C.ink}"/><circle cx="-38" cy="-4" r="4" fill="${C.w}"/><circle cx="36" cy="-4" r="9" fill="${C.ink}"/><circle cx="36" cy="-4" r="4" fill="${C.w}"/><path d="M-34 -50H34" stroke="${C.cor}" stroke-width="5" stroke-linecap="round"/><path d="M-14 -45v-4M16 -45v-4" stroke="${C.cob}" stroke-width="2"/></g>
  <g transform="translate(118 334)"><rect width="22" height="22" rx="2" fill="${C.cob}"/><path d="M7.500 17V5h4.500a3.800 3.800 0 0 1 0 7.600H7.500" fill="none" stroke="${C.w}" stroke-width="2.600"/></g>
  <path d="M312 392V340h34v52Z" fill="${C.aqs}"/><path d="M329 341v51M317 348h8v14h-8ZM333 348h8v14h-8Z" stroke="${C.aq}" stroke-width="1.600" fill="none"/><path d="M358 392h10v-9h10v-9h10v-9h10v-9h10v-9h9" fill="none" stroke="${C.cob}" stroke-width="2.400"/><path d="M362 372L410 331" stroke="${C.cob}" stroke-width="1.600"/></g>`;

  const primo = `<g><path d="M99 244H417V320H99Z" fill="${C.t4}"/><g fill="${C.t2}"><path d="M128 262h34v40h-34ZM206 262h34v40h-34ZM284 262h34v40h-34ZM358 262h34v58h-34Z"/></g><path d="M145 262v40M223 262v40M301 262v40M375 262v58M128 270h34M128 278h34M128 286h34M128 294h34M206 270h34M206 278h34M206 286h34M206 294h34M284 270h34M284 278h34M284 286h34M284 294h34M358 270h34M358 278h34M358 286h34M358 294h34M358 302h34M358 310h34" stroke="${C.w}" stroke-width="1.600"/></g>`;

  const omini = {
    legge: `<g transform="translate(451 238)"><path d="M-2 -13H8L9 0" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-6 -28Q-2 -30 2 -28L2 -12H-6Z" fill="${C.cor}"/><circle cx="-2" cy="-34" r="4" fill="#E7B58F"/><path d="M2 -24L10 -20" stroke="#E7B58F" stroke-width="2.600" stroke-linecap="round"/></g>`,
  };

  const secondo = `<a class="piano piano-fronte" href="${versoFronte}" aria-label="Alghero Fronte Mare, secondo piano"><rect class="presa" x="96" y="160" width="400" height="82" fill="transparent"/>
  <path class="parete" d="M99 168H417V244H99Z" fill="${C.aq}"/><path d="M99 236H417V241H99Z" fill="${C.aqs}" fill-opacity=".55"/>
  <path d="M176 168V241M262 168V241" stroke="${C.cob}" stroke-width="4"/>
  <g fill="${C.w}" stroke="${C.cob}" stroke-width="1.800"><path d="M106 190h50v7h-50ZM106 218h50v8h-50Z"/><path d="M108 185h12v5h-12ZM108 212h12v6h-12Z"/></g><path d="M106 186V236M156 186V236M148 197V236M148 204h8M148 211h8M148 226h8M148 232h8" stroke="${C.cob}" stroke-width="1.800" fill="none"/>
  <g><path d="M190 206h4v30h-4Z" fill="${C.cob}"/><path d="M194 220h52v12h-52Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.800"/><path d="M196 214h13v6h-13Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.600"/><path d="M216 220h30v12h-30Z" fill="${C.cor}" fill-opacity=".85"/><path d="M196 232v4M244 232v4" stroke="${C.cob}" stroke-width="2"/><path d="M214 182h26v16h-26Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.600"/><path d="M216 194q6-8 11-3q5-6 11 3" stroke="${C.t1}" stroke-width="1.600" fill="none"/></g>
  <path d="M270 190h17v46h-17Z" fill="${C.cor}"/><path d="M270 205h17M283 194v7M283 210v9" stroke="${C.w}" stroke-width="1.600"/>
  <path d="M291 216h22v20h-22Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.600"/><path d="M291 216h24" stroke="${C.cor}" stroke-width="3"/><path d="M302 217v19" stroke="${C.cob}" stroke-width="1.200"/>
  <path d="M340 168v12" stroke="${C.cob}" stroke-width="1.400"/><path d="M329 190q0-11 11-11t11 11Z" fill="${C.aqs}" fill-opacity=".75"/>
  <path d="M325 217h30" stroke="${C.w}" stroke-width="4" stroke-linecap="round"/><path d="M340 218v14M332 236q8-7 16 0" stroke="${C.w}" stroke-width="2.600" fill="none"/><path d="M318 212q3 12 9 12M320 224l-3 12M326 224l2 12M362 212q-3 12-9 12M360 224l3 12M354 224l-2 12" stroke="${C.cob}" stroke-width="2.600" fill="none" stroke-linecap="round"/>
  <path d="M371 236v-14q0-5 5-5v-6q0-5 5-5h18q5 0 5 5v6q5 0 5 5v14" fill="${C.sab}" stroke="${C.cob}" stroke-width="1.800" stroke-linejoin="round"/><path d="M376 217v8h28v-8" stroke="${C.cob}" stroke-width="1.600" fill="none"/>
  <g transform="translate(388 204)"><path d="M-4 -12q5-6 11-1q-3 5-11 1Z" fill="${C.cor}"/><path d="M6 -13q5-3 1-8q-3-5 1-8q3-1 5 2" stroke="${C.cor}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M1 -10V0M3 -10l1 5l-1 5" stroke="${C.cor}" stroke-width="1.200" fill="none"/></g>
  <path d="M417 240H488" ${muro}/><path d="M424 237V211M436 237V211M448 237V211M460 237V211M472 237V211M485 237V209M420 211H487" stroke="${C.cob}" stroke-width="1.800" fill="none" stroke-linecap="round"/>
  ${omini.legge}<path d="M462 218h20M472 218v19" stroke="${C.w}" stroke-width="3" stroke-linecap="round"/><path d="M462 218h20" stroke="${C.cob}" stroke-width="1"/><path d="M467 214h4v3h-4Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1"/>
  <g class="tenda"><path d="M417 176L482 192L482 199L417 184Z" fill="${C.w}"/><path d="M425 178l8 2v8l-8-2ZM441 182l8 2v8l-8-2ZM457 186l8 2v8l-8-2ZM473 190l9 2v7l-9-1.500Z" fill="${C.aqs}"/><path d="M417 176L482 192" stroke="${C.cob}" stroke-width="2.200"/></g></a>`;

  const terzo = `<a class="piano piano-sopra" href="${versoSopra}" aria-label="Alghero Sopra il Mare, terzo piano"><path class="presa" d="M96 160V100L230 30L420 98H500V160Z" fill="transparent"/>
  <path class="parete" d="M99 164V102L230 38L417 102V164Z" fill="#7FA6D6"/><path d="M99 158H417V163H99Z" fill="${C.cob}" fill-opacity=".85"/><path d="M104 159v4M118 159v4M132 159v4M146 159v4M160 159v4M174 159v4M188 159v4M202 159v4M216 159v4M230 159v4M244 159v4M258 159v4M272 159v4M286 159v4M300 159v4M314 159v4M328 159v4M342 159v4M356 159v4M370 159v4M384 159v4M398 159v4" stroke="${C.t2}" stroke-width="1"/>
  <path d="M172 158V113" stroke="${C.cob}" stroke-width="4"/><path d="M172 113H288" stroke="${C.cob}" stroke-width="5"/>
  <g><path d="M108 128h4v30h-4Z" fill="${C.cob}"/><path d="M112 142h48v11h-48Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.800"/><path d="M114 136h13v6h-13Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.600"/><path d="M132 142h28v11h-28Z" fill="${C.cob}"/><path d="M114 153v5M158 153v5" stroke="${C.cob}" stroke-width="2"/></g>
  <g fill="${C.w}" stroke="${C.cob}" stroke-width="1.700"><path d="M182 100h38v8h-38ZM236 100h38v8h-38Z"/><path d="M184 95h9v5h-9ZM263 95h9v5h-9Z"/></g><path d="M184 108v3M218 108v3M238 108v3M272 108v3" stroke="${C.cob}" stroke-width="2"/><path d="M288 111V91M280 111V91M279 91H288" stroke="${C.cob}" stroke-width="1.600"/>
  <path d="M292 158L284 111M301 158L293 111M299 150H291M298 142H289M296 134H288M295 126H287M294 118H285" stroke="${C.w}" stroke-width="2.600" stroke-linecap="round"/>
  <path d="M206 138h44" stroke="${C.cor}" stroke-width="4" stroke-linecap="round"/><path d="M212 139v19M244 139v19M198 130v28M198 146h9v12M258 130v28M258 146h-9v12" stroke="${C.cor}" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M228 116v7" stroke="${C.cob}" stroke-width="1.400"/><circle cx="228" cy="126" r="4" fill="${C.w}" stroke="${C.cob}" stroke-width="1.400"/>
  <g><path d="M316 106h42v24h-42Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1.600"/><path d="M326.500 106v24M337 106v24M347.500 106v24M316 114h42M316 122h42" stroke="${C.t2}" stroke-width="1"/><path d="M320 126q4-7 8-2q5-8 9-1q5-6 8 0q4-4 8 3M322 112q3-3 6 0M343 111q4-3 7 0" stroke="${C.cob}" stroke-width="1.600" fill="none" stroke-linecap="round"/></g>
  <path d="M312 158v-12q0-5 5-5v-3q0-4 5-4h28q5 0 5 4v3q5 0 5 5v12" fill="${C.sab}" stroke="${C.cob}" stroke-width="1.800" stroke-linejoin="round"/><path d="M317 141v8h38v-8M336 134v15" stroke="${C.cob}" stroke-width="1.600" fill="none"/><path d="M372 148h16M375 149v9M385 149v9" stroke="${C.cor}" stroke-width="3" stroke-linecap="round"/>
  <path d="M417 160H488" ${muro}/><path d="M478 157V134" stroke="${C.cob}" stroke-width="3"/><path d="M462 133H488" stroke="${C.w}" stroke-width="5" stroke-linecap="round"/><path d="M462 136H488" stroke="${C.cob}" stroke-width="1.400"/><path d="M446 143h12M448 143l-2 14M456 143l2 14M448 150h9M446 143v-9" stroke="${C.cob}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M470 131v-7M468.500 124h3v-6h-3Z" stroke="${C.aqs}" stroke-width="2.200"/><path d="M479 130q0-5 3-5t3 5Z" fill="${C.cor}"/><g transform="translate(452 143)"><path d="M1 0H9L11 12" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 -15Q0 -17 4 -15L4 1H-4Z" fill="${C.w}" stroke="${C.cob}" stroke-width="1"/><circle cy="-21" r="4" fill="#C98F66"/><path d="M4 -12L13 -10" stroke="#C98F66" stroke-width="2.600" stroke-linecap="round"/></g>
  <g class="tenda"><path d="M421 98L484 106L484 113L421 106Z" fill="${C.w}"/><path d="M429 99l8 1v8l-8-1ZM445 101l8 1v8l-8-1ZM461 103l8 1v8l-8-1ZM476 105l8 1v7l-8-1Z" fill="${C.cob}"/><path d="M421 98L484 106" stroke="${C.cob}" stroke-width="2.200"/></g></a>`;

  const ossatura = `<g fill="none"><path d="M99 396V102M417 102V108M417 158V176M417 238V262M417 316V396" ${muro}/><path d="M99 164H417M99 244H417M99 320H417" stroke="${C.cob}" stroke-width="6"/><path d="M80 111L230 36L434 107" stroke="${C.cob}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M417 108V158M417 184V238" stroke="${C.w}" stroke-width="3"/></g><path d="M126 88L158 72" stroke="${C.w}" stroke-width="7"/><path d="M126 88L158 72" stroke="${C.t2}" stroke-width="3"/><path d="M268 50V24h16v32" fill="${C.w}" stroke="${C.cob}" stroke-width="3"/><path d="M264 24h24" stroke="${C.cob}" stroke-width="4" stroke-linecap="round"/>`;

  const numero = `<g transform="translate(428 336)"><rect width="42" height="26" rx="3" fill="${C.w}" stroke="${C.cob}" stroke-width="2.400"/><text x="21" y="19.500" text-anchor="middle" class="sc-num" fill="${C.cob}">113</text></g>`;
  const giardino = `<path d="M424 396q-2-14 10-14q4-10 14-6q10-6 16 4q12-2 12 8q8 0 8 8Z" fill="${C.aqs}"/><path d="M434 388q4-5 9-3M450 384q5-4 10-1M466 390q4-3 8-1" stroke="${C.aq}" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M417 366H432" stroke="${C.cob}" stroke-width="2"/>`;
  const sinistra = `${pino(38, 398, 1.25)}${palma(76, 398, 0.62)}`;

  /* quota: i dieci metri ----------------------------------------------- */
  const quota = `<g class="quota"><path d="M420 414V446M640 414V446M424 430H636" stroke="${C.w}" stroke-width="2.600" stroke-linecap="round"/><path d="M434 423L423 430L434 437M626 423L637 430L626 437" fill="none" stroke="${C.w}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><rect x="464" y="410" width="132" height="40" rx="4" fill="${C.cor}"/><text x="530" y="438" text-anchor="middle" class="sc-forte" fill="${C.w}">10 metri</text></g>`;
  const scritte = `<g class="sc-testo" fill="${C.w}"><text x="258" y="438" text-anchor="middle">Via Lido 113</text><text x="800" y="438" text-anchor="middle">sabbia fine</text><text x="1200" y="468" text-anchor="middle">fondale basso per decine di metri</text></g>`;

  /* variazioni di smalto e fughe --------------------------------------- */
  let v1 = '', v2 = '', v3 = '';
  let s = 11;
  for (let ry = 0; ry < 5; ry++)
    for (let cx = 0; cx < 18; cx++) {
      s = (s * 48271) % 2147483647;
      const k = s % 7;
      const q = `M${cx * 80} ${ry * 80}h80v80h-80Z`;
      if (k === 0) v1 += q;
      else if (k === 1) v2 += q;
      else if (k === 2) v3 += q;
    }
  const smalto = `<g pointer-events="none"><path d="${v1}" fill="${C.cob}" fill-opacity=".045"/><path d="${v2}" fill="${C.w}" fill-opacity=".14"/><path d="${v3}" fill="${C.cob}" fill-opacity=".025"/></g>`;
  let gr = '';
  for (let x = 80; x < 1440; x += 80) gr += `M${x} 0V396`;
  for (let y = 80; y < 400; y += 80) gr += `M0 ${y}H1440`;
  const fughe = `<path d="${gr}" stroke="${C.w}" stroke-width="2.200" stroke-opacity=".82" fill="none" pointer-events="none"/>`;

  return `<svg class="scena-svg" viewBox="0 0 1440 480" role="group" aria-labelledby="sc-t sc-d"><title id="sc-t">Quanto è vicina la spiaggia</title><desc id="sc-d">Disegno in sezione del palazzo di Via Lido 113 ad Alghero. Al secondo piano c’è Alghero Fronte Mare, al terzo piano Alghero Sopra il Mare, tutte e due con la terrazza verso il mare. Dieci metri di strada separano il palazzo dalla spiaggia del Lido. In fondo si vedono la città vecchia e Capo Caccia.</desc>
<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DFEBF8"/><stop offset=".78" stop-color="#F6FAFE"/></linearGradient><linearGradient id="mare" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4F83C6"/><stop offset=".35" stop-color="#7FB2D6"/><stop offset="1" stop-color="#A9D3C5"/></linearGradient></defs>
${cielo}${nuvole}${sole}${caccia}${cittaVecchia}${mare}${onde()}${faro}${scogli}${vele}${spiaggia}${lungomare}${strisce}${verde}${ombrelloni}${inSpiaggia}${taglio}${bagnanti}${gabbiani}${sinistra}${terra}${primo}${secondo}${terzo}${ossatura}${giardino}${numero}${famiglia}${smalto}${fughe}${quota}${scritte}</svg>`;
}

/* ----------------------------------------------------------------- mappa */

/* Due inquadrature, in km dalla casa. Il rapporto è sempre 5:4. */
export const viste = {
  vicino: { x: -6.66, y: -3.4, h: 20 },
  lontano: { x: 9.82, y: -12.53, h: 97 },
};

export function posizione(p, vista) {
  const v = viste[vista];
  const w = v.h * 1.25;
  return [r1(((p.x - (v.x - w / 2)) / w) * 1000) / 10, r1(((p.y - (v.y - v.h / 2)) / v.h) * 1000) / 10];
}

export function mappaSvg() {
  // si disegna in un riquadro 1000x800; le due viste sono due trasformazioni CSS
  const m = (v) => {
    const s = 800 / v.h;
    return `translate(${r1(500 - v.x * s)}px,${r1(400 - v.y * s)}px) scale(${Math.round(s * 1000) / 1000})`;
  };
  let gr = '';
  for (let x = 100; x < 1000; x += 100) gr += `M${x} 0V800`;
  for (let y = 100; y < 800; y += 100) gr += `M0 ${y}H1000`;
  return `<svg class="mappa-svg" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="1000" height="800" fill="#A9C6E6"/><g class="mappa-terra" style="--vicino:${m(viste.vicino)};--lontano:${m(viste.lontano)}"><path d="${costa}" fill="none" stroke="#C6DAF0" stroke-width="44" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="${costa}" fill="none" stroke="#DCE8F5" stroke-width="22" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="${costa}" fill="#F7F4EF" stroke="${C.cob}" stroke-width="2.200" vector-effect="non-scaling-stroke" stroke-linejoin="round" fill-rule="evenodd"/></g><path d="${gr}" stroke="#fff" stroke-opacity=".6" stroke-width="2.200" fill="none"/></svg>`;
}

/* ---------------------------------------------------------- piccole cose */

/** La piastrella: triangolo in alto a sinistra = Fronte Mare, in basso a destra = Sopra il Mare */
export function segno(tipo = 'due', classe = 'segno') {
  const su = tipo === 'due' || tipo === 'fronte' ? C.aq : '#fff';
  const giu = tipo === 'due' || tipo === 'sopra' ? C.cob : '#fff';
  return `<svg class="${classe}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M0 0H24L0 24Z" fill="${su}"/><path d="M24 0V24H0Z" fill="${giu}"/><path d="M.75.75h22.500v22.500H.75Z" fill="none" stroke="${C.cob}" stroke-width="1.500"/></svg>`;
}

export const icone = {
  wa: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
  tel: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.500 3.500h3l1.700 4.600-2.200 1.600a12 12 0 0 0 5.300 5.300l1.600-2.200 4.600 1.700v3a2.500 2.500 0 0 1-2.700 2.500A16 16 0 0 1 4 6.200a2.500 2.500 0 0 1 2.500-2.700Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  mail: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 5.500h18v13H3ZM3.500 6l8.500 7 8.500-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  fr: '<svg class="ico fr" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  prec: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 4.500 7.500 12l7.500 7.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  succ: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 4.500 7.500 7.500L9 19.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chiudi: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>',
  cerca: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 21 21" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>',
};

/** Quadro di maioliche per la chiusura: un sole e tre file di onde, solo con piastrelle tagliate in diagonale */
export function quadro() {
  const T = { ad: 'M0 0H40L0 40Z', bs: 'M40 0V40H0Z', as: 'M0 0H40V40Z', bd: 'M0 0L40 40H0Z' }; // angolo pieno: alto-sx, basso-dx, alto-dx, basso-sx
  const N = 8, M = 6;
  const cielo = ['#1A5CB0', '#1657AB', '#1F63B7'];
  let s = '';
  const mezza = (c, r, forma, sopra, sotto) => {
    s += `<g transform="translate(${c * 41.6} ${r * 41.6})"><path d="M0 0H40V40H0Z" fill="${sotto}"/><path d="${T[forma]}" fill="${sopra}"/></g>`;
  };
  for (let r = 0; r < M; r++)
    for (let c = 0; c < N; c++) {
      const cie = cielo[(r * 3 + c * 5) % 3];
      const sole = { '4,0': 'bs', '5,0': 'bd', '4,1': 'as', '5,1': 'ad' }[`${c},${r}`];
      if (sole) mezza(c, r, sole, C.cor, cie);
      else if (r < 2) mezza(c, r, 'ad', cie, cielo[(r + c) % 3]);
      else {
        const [onda, fondo] = [[C.aq, cie], [C.t1, C.aq], [C.w, C.t1], [C.t2, C.w]][r - 2];
        mezza(c, r, (c + r) % 2 ? 'bd' : 'bs', onda, fondo);
      }
    }
  return `<svg class="quadro" viewBox="0 0 ${N * 41.6 - 1.6} ${M * 41.6 - 1.6}" aria-hidden="true" focusable="false">${s}</svg>`;
}
