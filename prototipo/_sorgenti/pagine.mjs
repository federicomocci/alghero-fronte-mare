/**
 * Le pagine. Ogni funzione restituisce HTML completo e leggibile: lo script aggiunge
 * calendario, ricerca e mappa, ma i contenuti ci sono anche senza.
 */
import {
  sito, case_, elencoCase, altre, mesi, distanze, compreso, dotazioni, regole, recensioni, domande, categorie, luoghi, riferimenti,
} from './dati.mjs';
import { scena, mappaSvg, posizione, segno, icone, quadro } from './disegni.mjs';
import { euro, tramonto, primoDelMese } from './calcoli.mjs';
import { datiStrutturati } from './schema.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const nomiMesi = mesi.map((m) => m.nome);
const stagione = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2];
const ANNO = 2027; // anno usato per i tramonti in tabella

export const PAGINE = {
  home: { file: 'index', hash: 'home', voce: 'Home' },
  fronte: { file: case_.fronte.slug, hash: 'fronte-mare', voce: 'Alghero Fronte Mare' },
  sopra: { file: case_.sopra.slug, hash: 'sopra-il-mare', voce: 'Alghero Sopra il Mare' },
  prenota: { file: 'prenota', hash: 'prenota', voce: 'Date e prezzi' },
  guida: { file: 'guida-alghero', hash: 'guida', voce: 'Guida di Alghero' },
  info: { file: 'info-utili', hash: 'domande', voce: 'Domande' },
  case: { file: 'case-vacanze-alghero', hash: 'case-vacanze', voce: 'Le case' },
  chi: { file: 'chi-sono', hash: 'federico', voce: 'Chi sono' },
};

export function crea(modo) {
  const art = modo === 'artefatto';
  const BASE = modo === 'anteprima' ? '/prototipo' : '';
  const IMG = art ? 'img' : '/images';

  /* ------------------------------------------------------------ collegamenti */

  const vai = (p, ancora = '') => {
    if (art) return '#' + (ancora || PAGINE[p].hash);
    const f = PAGINE[p].file;
    return `${BASE}/${f === 'index' ? '' : f}${ancora ? '#' + ancora : ''}`;
  };
  // pagine del sito attuale che il prototipo non rifà
  const attuale = (percorso) => (art ? sito.url + percorso : percorso);
  const wa = (testo) => `https://wa.me/${sito.wa}?text=${encodeURIComponent(testo)}`;
  const mappaLink = (q) => `https://maps.google.com/?q=${encodeURIComponent(q).replace(/%20/g, '+')}`;
  const fuori = 'target="_blank" rel="noopener"';

  /* --------------------------------------------------------------------- foto */

  function foto(cartella, nome, alt, { sizes = '100vw', subito = false } = {}) {
    const b = `${IMG}/${cartella}/${nome}`;
    return `<img src="${b}-800.webp" srcset="${b}-800.webp 800w, ${b}-1200.webp 1200w, ${b}.webp 1600w" sizes="${sizes}" width="1600" height="1067" alt="${esc(alt)}"${subito ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
  }
  const apri = (galleria, cartella, nome, alt, opz) =>
    `<a href="${IMG}/${cartella}/${nome}.webp" data-galleria="${galleria}">${foto(cartella, nome, alt, opz)}</a>`;

  /* ------------------------------------------------------------ pezzi comuni */

  const fascia = (m) => {
    const p = case_.sopra.prezzi[m];
    return !p ? 'p0' : p <= 80 ? 'p1' : p <= 135 ? 'p2' : p <= 160 ? 'p3' : p <= 200 ? 'p4' : p <= 240 ? 'p5' : p <= 320 ? 'p6' : 'p7';
  };

  const distanzeHtml = `<div class="distanze"><div class="riga"><ul>${distanze
    .map((d) => `<li><b>${d.km}</b><strong>${d.cosa}</strong><span>${d.come}</span></li>`)
    .join('')}</ul></div></div>`;

  function prenota({ id, casa = '' }) {
    const f = (v, t) => `<button type="button" data-f="${v}" aria-pressed="${v === casa}">${segno(v || 'due')} ${t}</button>`;
    const n = (v, t) => `<button type="button" data-n="${v}" aria-pressed="${v === 0}">${t}</button>`;
    return `<div class="prenota${casa ? ' una-' + casa : ''}" id="${id}" data-prenota data-casa="${casa}">
<div class="pr-cal">
<div class="pr-comandi">
<fieldset class="gruppo"><legend>Quale casa</legend><div class="scelte" data-filtro>${f('', 'Tutte e due')}${f('fronte', 'Fronte Mare')}${f('sopra', 'Sopra il Mare')}</div></fieldset>
<fieldset class="gruppo"><legend>Quanto resti</legend><div class="scelte" data-durata>${n(3, '3 notti')}${n(7, '1 settimana')}${n(14, '2 settimane')}${n(0, 'Scelgo io')}</div></fieldset>
</div>
<div class="pr-anno" role="group" aria-label="Vai al mese">${stagione
      .map((m) => {
        const p = case_[casa || 'sopra'].prezzi[m];
        return `<button type="button" class="${fascia(m)}" data-m="${m}"><b aria-hidden="true">${mesi[m - 1].tre}</b><span class="solo-voce">${mesi[m - 1].nome}</span><span>${p ? euro(p) : 'chiedi'}</span></button>`;
      })
      .join('')}</div>
<p class="pr-guida" data-guida>Tocca il giorno di arrivo.</p>
<div class="pr-mesi" data-mesi><p class="pr-avviso">Per vedere il calendario serve JavaScript. Se preferisci, <a href="${wa('Ciao Federico! Vorrei sapere se hai posto per queste date: ')}" ${fuori}>scrivimi le date su WhatsApp</a>: ti rispondo io.</p></div>
<ul class="pr-sotto" data-legenda></ul>
<p class="pr-avviso" data-avviso hidden></p>
</div>
<div class="pr-esito" data-esito><h3>La tua vacanza</h3><p>Tocca il giorno di arrivo e quello di partenza: qui compare il totale, casa per casa.</p></div>
<p class="solo-voce" aria-live="polite" data-voce></p>
</div>`;
  }

  const tabellaAnno = (collegata) => {
    const righe = stagione
      .map((m) => {
        const x = mesi[m - 1];
        const t = tramonto(primoDelMese(ANNO, m) + 14).ora;
        const pf = case_.fronte.prezzi[m];
        const ps = case_.sopra.prezzi[m];
        const nome = collegata ? `<a href="${vai('prenota', 'date')}" data-mese="${m}">${x.nome}</a>` : x.nome;
        const prezzi = pf
          ? `<td><b>${euro(pf)}</b></td><td><b>${euro(ps)}</b></td>`
          : `<td class="chiede" colspan="2">su richiesta</td>`;
        return `<tr${m === 6 || m === 9 ? ' class="buono"' : ''}><th scope="row">${nome}</th>${prezzi}<td>${x.mare}°</td><td>${x.aria}°</td><td>${t}</td></tr>`;
      })
      .join('');
    return `<table class="anno-tab"><caption class="piccolo">Prezzo a notte, a partire da. Temperatura media del mare, massima media dell’aria, tramonto a metà mese. In verde i due mesi che consiglio.</caption><thead><tr><th scope="col">Mese</th><th scope="col">Fronte Mare</th><th scope="col">Sopra il Mare</th><th scope="col">Mare</th><th scope="col">Aria</th><th scope="col">Tramonto</th></tr></thead><tbody>${righe}</tbody></table>`;
  };

  const recensione = (r) =>
    `<figure class="voce"><blockquote><p>${r.it}</p></blockquote><figcaption>${r.nome}<span>${r.da}</span></figcaption><details><summary>Leggi l’originale</summary><p lang="${r.lingua}">${r.originale}</p></details></figure>`;

  const cercaHtml = (id) => `<form class="cerca" data-cerca action="${art ? '#domande' : vai('info')}" role="search"><label class="solo-voce" for="${id}">Scrivi la tua domanda</label>${icone.cerca}<input id="${id}" name="q" type="search" autocomplete="off" placeholder="Scrivi la tua domanda" enterkeyhint="search"></form>
<div class="prova" data-prova><span class="piccolo">Per esempio:</span>${['posso portare il cane?', 'dove parcheggio?', 'quanto costa una settimana?', 'arrivo tardi'].map((q) => `<button type="button">${q}</button>`).join('')}</div>
<div class="esiti" data-esiti aria-live="polite" hidden></div>`;

  const domanda = ([d, r]) => `<details class="dom"><summary>${d}</summary><p>${r}</p></details>`;

  const cartaCasa = (c, { livello = 'h3' } = {}) => {
    const f = c.stanze.flatMap((s) => s.foto);
    const scelte = c.id === 'fronte' ? ['hero-terrazza', 'soggiorno-cucina', 'camera-matrimoniale-1', 'cameretta-2'] : ['terrazza-vista-mare', 'open-space-soppalco', 'camera-matrimoniale', 'soppalco-letti'];
    const g = scelte.map((n) => f.find((x) => x[0] === n));
    return `<article class="casa casa-${c.id}">
<div class="casa-foto">${g.map(([n, a], i) => `<a href="${vai(c.id)}"${i ? ' tabindex="-1"' : ''}>${foto(c.cartella, n, a, { sizes: i ? '(min-width:860px) 200px, 33vw' : '(min-width:860px) 600px, 100vw' })}</a>`).join('')}</div>
<${livello}>${segno(c.id)}<a href="${vai(c.id)}">${c.nome}</a></${livello}>
<ul class="casa-dati"><li>${c.pianoScritto}</li><li>${c.mq} m²</li><li>${c.posti} posti letto</li><li>${c.id === 'fronte' ? '2 camere' : '1 camera e soppalco'}</li></ul>
<p>${c.carattere}</p>
<dl class="scelta"><div><dt>Sceglila se</dt><dd>${c.sceglila}</dd></div><div><dt>Da sapere</dt><dd>${c.sappi}</dd></div></dl>
<p class="casa-prezzo">da <b>${euro(c.prezzi[3])}</b> a notte</p>
<div class="azioni"><a class="btn btn-s" href="${vai(c.id)}">Entra in casa</a><a class="btn btn-b" href="${vai(c.id, 'date-' + c.id)}">Giorni liberi</a></div>
</article>`;
  };

  const confronto = `<div class="confronto"><h3>Le differenze, in breve</h3><div class="tab-avvolgi"><table role="table"><caption class="solo-voce">Confronto tra Alghero Fronte Mare e Alghero Sopra il Mare</caption><thead role="rowgroup"><tr role="row"><td role="cell"></td><th role="columnheader" scope="col">Fronte Mare</th><th role="columnheader" scope="col">Sopra il Mare</th></tr></thead><tbody role="rowgroup">
${[
  ['Piano', (c) => c.pianoScritto],
  ['Superficie', (c) => `${c.mq} m²`],
  ['Camere', (c) => c.differenze.camere],
  ['Letti', (c) => c.differenze.letti],
  ['Soffitti', (c) => c.differenze.soffitti],
  ['Terrazza sul mare', (c) => c.differenze.terrazza],
  ['Ideale per', (c) => c.differenze.ideale],
  ['Prezzo a notte', (c) => `da ${euro(c.prezzi[3])} (marzo) a ${euro(c.prezzi[8])} (agosto)`],
]
  .map(([k, f]) => `<tr role="row"><th role="rowheader" scope="row">${k}</th><td role="cell">${f(case_.fronte)}</td><td role="cell">${f(case_.sopra)}</td></tr>`)
  .join('')}
</tbody></table></div>
<p class="nota-otto">${segno()}<span><strong>Siete più di quattro?</strong> Le due case sono nello stesso palazzo: insieme fanno 8 posti letto, comode per due famiglie o per i nonni al piano di sotto.</span></p></div>`;

  const comeFunziona = `<ol class="passi">
<li><h3>Mi scrivi</h3><p>Scegli i giorni e mandami la richiesta. Il messaggio è già scritto.</p></li>
<li><h3>Confermi</h3><p>Ti rispondo io, di solito in pochi minuti. Con il ${sito.acconto}% la casa è tua.</p></li>
<li><h3>Arrivi</h3><p>Ti aspetto a casa, ti do le chiavi di persona e ti mostro tutto.</p></li>
<li><h3>Resti tranquillo</h3><p>Il mio numero è sempre lo stesso. Un ristorante, una spiaggia, un problema: mi scrivi.</p></li>
</ol>`;

  const scheda = `<dl class="scheda">
${[
  ['Che cos’è', 'Due appartamenti in affitto per vacanza, fronte mare, nello stesso palazzo. Proprietario: Federico.'],
  ['Dove', `${sito.via}, ${sito.cap} ${sito.citta} (${sito.provincia}), Sardegna. A 10 metri dalla spiaggia del Lido.`],
  ['Alghero Fronte Mare', '2° piano, 65 m², 4 posti letto, 2 camere, 1 bagno, terrazza di 12 m² sul mare.'],
  ['Alghero Sopra il Mare', '3° piano mansardato, 60 m², 4 posti letto (camera matrimoniale e soppalco), 1 bagno, terrazza sul mare.'],
  ['Prezzi', 'Fronte Mare da €100 a €500 a notte, Sopra il Mare da €80 a €400 a notte, secondo il mese. Soggiorno minimo 3 notti.'],
  ['Compreso', 'Pulizia finale, lenzuola, asciugamani, teli mare, ombrellone, sedie da spiaggia, Wi-Fi, aria condizionata, posto auto nel palazzo.'],
  ['Arrivo e partenza', 'Check-in dalle 15:00, check-out entro le 10:00. Accoglienza di persona.'],
  ['Animali', 'Ammessi in tutte e due le case.'],
  ['Pagamento', 'Acconto del 30% con bonifico o carta, saldo all’arrivo. Imposta di soggiorno a parte.'],
  ['Prenotare', `Direttamente dal proprietario, senza commissioni: WhatsApp e telefono ${sito.telScritto}, ${sito.email}.`],
  ['Aeroporto più vicino', 'Alghero-Fertilia (AHO), 12 km, 15 minuti in auto.'],
  ['CIN', `Fronte Mare ${case_.fronte.cin}, Sopra il Mare ${case_.sopra.cin}`],
]
  .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
  .join('')}</dl>`;

  /* -------------------------------------------------------------------- mappa */

  // da che parte del punto sta il nome: a sinistra, sotto, sotto allineato, a sinistra solo sul telefono
  const LATI = { 'Lazzaretto': 'sin', 'Nuraghe Palmavera': 'sin', 'Centro storico e bastioni': 'sin', 'Vasche di Ciù Peppì': 'sin', 'Aeroporto': 'sin', 'Grotte di Nettuno': 'giu', 'Maria Pia': 'sin-m' };
  const soloLontano = ['Argentiera', 'La Pelosa', 'Asinara'];
  const ancheLontano = ['Porto Ferro', 'Grotte di Nettuno'];
  function spillo(l, i, { classe = '', tag = 'button', nome = l.nome } = {}) {
    const [vx, vy] = posizione(l, 'vicino');
    const [lx, ly] = posizione(l, 'lontano');
    const stile = `style="--vx:${vx};--vy:${vy};--lx:${lx};--ly:${ly}"`;
    const vista = soloLontano.includes(l.nome) ? ' solo-l' : ancheLontano.includes(l.nome) || classe.includes('casa-s') || classe.includes('rif') ? '' : ' solo-v';
    const lato = LATI[l.nome] ? ' ' + LATI[l.nome] : '';
    return tag === 'button'
      ? `<button type="button" class="spillo${vista}${lato} ${classe}" ${stile} data-luogo="${i}" aria-pressed="false"><i></i><span>${nome}</span></button>`
      : `<div class="spillo rif${lato} ${classe}" ${stile} aria-hidden="true"><i></i><span>${nome}</span></div>`;
  }
  const mappaHtml = () => {
    const [vx, vy] = posizione({ x: 0, y: 0 }, 'vicino');
    const [lx, ly] = posizione({ x: 0, y: 0 }, 'lontano');
    return `<div class="luoghi" data-mappa>
<div class="mappa">${mappaSvg()}
<div class="viste" role="group" aria-label="Quanto lontano vuoi andare"><button type="button" data-vista="vicino" aria-pressed="true">Vicino</button><button type="button" data-vista="lontano" aria-pressed="false">In giornata</button></div>
${riferimenti.map((l) => spillo(l, 0, { tag: 'div', classe: l.nome === 'Aeroporto' ? 'solo-v' : 'solo-l' })).join('')}
${luoghi.map((l, i) => (l.x === undefined || l.nome === 'Spiaggia del Lido' ? '' : spillo(l, i, { nome: { 'Centro storico e bastioni': 'Centro storico', 'Le Bombarde': 'Bombarde', 'Vasche di Ciù Peppì': 'Ciù Peppì' }[l.nome] || l.nome }))).join('')}
<button type="button" class="spillo sin casa-s" style="--vx:${vx};--vy:${vy};--lx:${lx};--ly:${ly}" data-luogo="casa" aria-pressed="true" aria-label="Casa, Via Lido 113"><i></i><span>Casa</span></button>
</div>
<div class="nota"><div class="nota-testo" data-nota aria-live="polite"><h3>Casa, Via Lido 113</h3><p class="dove">Lungomare del Lido</p><p>Sotto casa hai già la spiaggia del Lido: sabbia fine e fondale basso. Tocca un punto sulla mappa e ti dico cosa ne penso.</p></div>
<div class="preferiti"><p>I miei preferiti</p>${[['Porto Ferro', 'la spiaggia'], ['Trattoria Lo Romanì', 'la cena'], ['Oops', 'il gelato'], ['Giro in barca', 'la giornata']].map(([n, c]) => `<button type="button" data-luogo="${luoghi.findIndex((l) => l.nome === n)}" aria-pressed="false"><span>${c}</span>${n}</button>`).join('')}</div></div>
</div>`;
  };

  /* --------------------------------------------------------------------- home */

  const home = () => {
    const pezzi = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) pezzi.push(`<i style="--i:${c + r}"></i>`);
    const primeDomande = ['Quanto dista la spiaggia?', 'Che cosa è compreso nel prezzo?', 'C’è il parcheggio?', 'Posso portare il cane o il gatto?', 'È sicuro prenotare direttamente dal proprietario?', 'Qual è il mese migliore per una vacanza ad Alghero?'];
    const tutte = domande.flatMap((g) => g.voci);
    return `
<section class="eroe" aria-label="Benvenuto"><div class="eroe-cont"><div class="eroe-griglia">
<div class="eroe-testo">
<h1><small>Due case vacanza fronte mare ad Alghero</small> Dieci metri e sei sulla sabbia.</h1>
<p>Sono Federico. Affitto due appartamenti miei in Via Lido 113, uno sopra l’altro, tutti e due con la terrazza sul mare. Prenoti direttamente con me, senza commissioni.</p>
<div class="azioni"><a class="btn btn-c" href="${vai('home', 'calendario')}">Vedi date e prezzi</a><a class="btn btn-b" href="${vai('home', 'case')}">Guarda le due case</a></div>
<p class="voto"><a href="${vai('home', 'recensioni')}"><b>${sito.voto}</b> su 5, ${sito.recensioni} recensioni dei miei ospiti</a></p>
</div>
<div class="eroe-foto maiolica">${foto('loft', 'terrazza-vista-mare', 'Il golfo di Alghero visto dalla terrazza di Alghero Sopra il Mare: tavola apparecchiata, spiaggia del Lido e Capo Caccia in fondo', { sizes: '(min-width:900px) 58vw, 100vw', subito: true })}<span class="scheggia scheggia-a"></span><span class="scheggia scheggia-b"></span><span class="posa" aria-hidden="true">${pezzi.join('')}</span></div>
<nav class="anno" aria-label="Prezzi mese per mese">${stagione
      .map((m) => {
        const p = case_.sopra.prezzi[m];
        return `<a class="mese-t ${fascia(m)}" href="${vai('home', 'calendario')}" data-mese="${m}"><b aria-hidden="true">${mesi[m - 1].tre}</b><span class="solo-voce">${mesi[m - 1].nome}</span><span>${p ? `da ${euro(p)}<small> a notte</small>` : '<span class="lungo">su richiesta</span><span class="corto">chiedi</span>'}</span></a>`;
      })
      .join('')}</nav>
</div></div></section>

<section aria-labelledby="t-scena"><div class="riga scena-testa apertura apertura-2" style="margin-bottom:0"><h2 id="t-scena">Tra casa e spiaggia c’è solo la strada.</h2><div><p class="guida-testo">Attraversi Via Lido sulle strisce e hai i piedi nella sabbia. Sali per pranzo, riscendi a metà pomeriggio, e la macchina resta nel parcheggio del palazzo.</p><p class="scena-invito" aria-hidden="true">Scorri il disegno verso il mare ${icone.fr}</p></div></div>
<div class="scena" data-scena tabindex="0" role="region" aria-label="Disegno: la casa, la strada, la spiaggia e il mare"><div class="scena-in">${scena({ versoFronte: vai('fronte'), versoSopra: vai('sopra') })}
<a class="cartello cartello-sopra" href="${vai('sopra')}"><b>Sopra il Mare</b><span>3° piano, da ${euro(case_.sopra.prezzi[3])} a notte</span></a>
<a class="cartello cartello-fronte" href="${vai('fronte')}"><b>Fronte Mare</b><span>2° piano, da ${euro(case_.fronte.prezzi[3])} a notte</span></a>
</div></div>
${distanzeHtml}</section>

<section class="sezione" id="case" aria-labelledby="t-case"><div class="riga">
<div class="apertura apertura-2"><h2 id="t-case">Stesso palazzo, stesso mare, due caratteri diversi.</h2><p class="guida-testo">Quattro posti letto ciascuna, terrazza sul mare, posto auto e animali benvenuti. Cambia il carattere.</p></div>
<div class="coppia">${cartaCasa(case_.fronte)}${cartaCasa(case_.sopra)}</div>
${confronto}
</div></section>

<section class="sezione banda su-blu" id="calendario" aria-labelledby="t-cal"><div class="riga">
<div class="apertura apertura-2"><h2 id="t-cal" style="max-width:15ch">Scegli i giorni. Il prezzo lo vedi subito.</h2><p class="guida-testo">Ogni quadretto è una notte, tagliata in due come le case. Metà verde: Fronte Mare è libera. Metà blu: Sopra il Mare è libera. Bianco: occupato.</p></div>
${prenota({ id: 'pr-home' })}
</div></section>

<section class="sezione" aria-labelledby="t-anno"><div class="riga due-col">
<div><h2 id="t-anno" style="margin-bottom:24px">Un anno ad Alghero, mese per mese.</h2>${tabellaAnno(false).replace(/<th scope="row">([a-z]+)<\/th>/g, (t, n) => `<th scope="row"><a href="${vai('home', 'calendario')}" data-mese="${nomiMesi.indexOf(n) + 1}">${n}</a></th>`)}</div>
<div style="display:grid;gap:36px;align-content:start"><div><h2 style="margin-bottom:24px">Nel prezzo c’è già tutto.</h2><ul class="spunte">${compreso.map((c) => `<li>${c}</li>`).join('')}</ul></div>
<div class="blocco"><h3>Quanto risparmi prenotando qui</h3><p>Una settimana di giugno in Fronte Mare:</p>
<dl class="raffronto"><div><dt>Con me</dt><dd style="--w:81%">€2.100</dd></div><div><dt>Con una commissione del 15–20%</dt><dd>€2.415–2.520</dd></div></dl>
<p class="piccolo">Per confermare versi il ${sito.acconto}%, con bonifico o carta. Il resto lo saldi all’arrivo e ricevi regolare ricevuta. L’imposta di soggiorno del Comune è a parte.</p></div></div>
</div></section>

<section class="sezione voci" id="recensioni" aria-labelledby="t-voci"><div class="riga">
<h2 class="solo-voce" id="t-voci">Che cosa dicono gli ospiti</h2>
<blockquote class="citazione"><p>“Federico potrebbe essere la persona più gentile del pianeta.”</p></blockquote>
<p class="voci-chi">${recensioni[0].nome}, ${recensioni[0].da}</p>
<div class="voci-resto"><div class="totale"><b>${sito.voto}</b><p><strong>su 5, media di ${sito.recensioni} recensioni</strong><br>Fronte Mare da sola: ${case_.fronte.voto}, con ${case_.fronte.recensioni} recensioni.</p></div>${recensione(recensioni[1])}${recensione(recensioni[2])}</div>
</div></section>

<section class="sezione" aria-labelledby="t-come"><div class="riga">
<div class="apertura apertura-2"><h2 id="t-come">Dall’altra parte ci sono io.</h2><p class="guida-testo">Vivo ad Alghero da sette anni e questo è il mio lavoro, l’unico. Niente segreteria e niente messaggi automatici: se mi scrivi, leggo e rispondo io. <a href="${vai('chi')}">Chi sono</a></p></div>
${comeFunziona}
</div></section>

<section class="sezione" style="padding-top:0" id="mappa" aria-labelledby="t-mappa"><div class="riga">
<div class="apertura apertura-2"><h2 id="t-mappa">I posti dove vado io.</h2><p class="guida-testo">Spiagge, trattorie, gelaterie e qualche angolo che non trovi nelle classifiche. <a href="${vai('guida')}">Apri la guida completa</a>: sono ${luoghi.length} posti.</p></div>
${mappaHtml()}
</div></section>

<section class="sezione" style="padding-top:0" aria-labelledby="t-dom"><div class="riga">
<div class="apertura"><h2 id="t-dom">Chiedimi quello che vuoi.</h2><p class="guida-testo">Scrivi la domanda come la diresti a voce. Se la risposta non c’è, la mandi a me.</p></div>
<div data-domande>${cercaHtml('q-home')}
<div data-ferme style="margin-top:30px">${primeDomande.map((q) => domanda(tutte.find((v) => v[0] === q))).join('')}<p style="margin-top:14px"><a class="collegamento" href="${vai('info')}">Tutte le domande ${icone.fr}</a></p></div></div>
</div></section>

<section class="sezione" style="padding-top:0" aria-labelledby="t-scheda"><div class="riga"><h2 id="t-scheda" style="margin-bottom:28px">Tutto in una tabella.</h2>${scheda}</div></section>`;
  };

  /* --------------------------------------------------------------------- casa */

  const paginaCasa = (c) => {
    const altra = c.id === 'fronte' ? case_.sopra : case_.fronte;
    const tutteFoto = c.stanze.flatMap((s) => s.foto);
    const inTesta = c.id === 'fronte' ? ['hero-terrazza', 'soggiorno-vista-mare', 'camera-matrimoniale-1'] : ['terrazza-vista-mare', 'open-space-soppalco', 'camera-matrimoniale'];
    const g = 'g-' + c.id;
    const rec = c.id === 'fronte' ? recensioni[1] : recensioni[2];
    return `
<div class="pag-${c.id}">
<section class="casa-eroe"><div class="riga">
<nav class="briciole" aria-label="Percorso"><ol><li><a href="${vai('home')}">Home</a></li><li><a href="${vai('case')}">Le case</a></li><li><span aria-current="page">${c.nome}</span></li></ol></nav>
<div class="casa-eroe-testa"><h1><small>${segno(c.id)} ${c.nome}, ${c.pianoEsteso}</small> ${c.titolo}</h1>
<div style="display:grid;gap:18px"><p>${c.carattere}</p><div class="azioni"><a class="btn btn-c" href="${vai(c.id, 'date-' + c.id)}">Giorni liberi e prezzi</a><a class="btn btn-b" href="${wa(`Ciao Federico! Vorrei sapere una cosa su ${c.nome}: `)}" ${fuori}>${icone.wa} Chiedimi</a></div></div></div></div>
<div class="mosaico">${inTesta.map((n, i) => { const f = tutteFoto.find((x) => x[0] === n); return `<a class="maiolica" style="--n:${i ? 5 : 8};--m:${i ? 3 : 5}" href="${IMG}/${c.cartella}/${n}.webp" data-apri="${g}" data-foto="${n}">${foto(c.cartella, n, f[1], { sizes: i ? '(min-width:700px) 33vw, 50vw' : '(min-width:700px) 66vw, 100vw', subito: i === 0 })}</a>`; }).join('')}<button type="button" class="btn btn-b btn-p vedi-tutte" data-apri="${g}">Tutte le ${tutteFoto.length} foto</button></div>
</section>
<section class="riga"><ul class="numeri"><li><b>${c.posti}</b> posti letto</li><li><b>${c.camere}</b> ${c.id === 'fronte' ? 'camere' : 'camera, più soppalco'}</li><li><b>${c.bagni}</b> bagno</li><li><b>${c.mq}</b> metri quadrati</li><li><b>10 m</b> dalla spiaggia</li><li><b>${euro(c.prezzi[3])}</b> a notte, a partire da</li></ul>
<p class="guida-testo" style="margin-top:clamp(28px,4vw,44px);max-width:66ch">${c.sintesi}</p></section>

<section class="sezione" aria-labelledby="t-stanze-${c.id}"><div class="riga"><h2 id="t-stanze-${c.id}" style="margin-bottom:20px">Stanza per stanza.</h2>
${c.stanze.map((s) => `<div class="stanza"><div class="stanza-testo"><h3>${s.nome}</h3><p>${s.testo}</p></div><div class="stanza-foto">${s.foto.map(([n, a], i) => apri(g, c.cartella, n, a, { sizes: i === 0 && s.foto.length % 2 ? '(min-width:900px) 800px, 100vw' : '(min-width:900px) 400px, 50vw' })).join('')}</div></div>`).join('')}
</div></section>

<section class="sezione banda su-blu" id="date-${c.id}" aria-labelledby="t-date-${c.id}"><div class="riga">
<div class="apertura apertura-2"><h2 id="t-date-${c.id}">Quando è libera ${c.breve}.</h2><p class="guida-testo">Le piastrelle colorate sono le notti libere. Se le tue date sono occupate ti faccio vedere le più vicine, o la casa ${c.id === 'fronte' ? 'al piano di sopra' : 'al piano di sotto'}.</p></div>
${prenota({ id: 'pr-' + c.id, casa: c.id })}
</div></section>

<section class="sezione"><div class="riga"><h2 style="margin-bottom:32px">Che cosa trovi in casa.</h2><div class="dotazioni">${dotazioni.map(([t, v]) => `<div><h3>${t}</h3><ul>${v.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
<div class="due-col" style="margin-top:clamp(44px,6vw,80px)"><div><h3 style="margin-bottom:14px">Prima di venire</h3><dl class="scheda">${regole.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}<div><dt>CIN</dt><dd>${c.cin}</dd></div></dl></div>
<div class="blocco blocco-acqua"><h3>È la casa giusta?</h3><p><strong>Sceglila se</strong> ${c.sceglila}</p><p><strong>Da sapere:</strong> ${c.sappi}</p><p>Se ti serve altro, <a href="${vai(altra.id)}">${altra.nome}</a> è nello stesso palazzo, ${altra.id === 'sopra' ? 'un piano più su' : 'un piano più giù'}.</p></div></div>
</div></section>

<section class="sezione voci"><div class="riga due-col due-col-l"><figure class="voce"><blockquote><p class="citazione" style="font-size:clamp(1.6rem,1.2rem + 1.7vw,2.6rem);line-height:1.16;max-width:26ch">“${rec.it}”</p></blockquote><figcaption>${rec.nome}<span>${rec.da}</span></figcaption><details><summary>Leggi l’originale</summary><p lang="${rec.lingua}">${rec.originale}</p></details></figure>
<div class="totale"><b>${c.voto || sito.voto}</b><p><strong>su 5</strong><br>${c.voto ? `${c.recensioni} recensioni di questa casa` : `${sito.recensioni} recensioni dei miei ospiti, tra le due case`}</p></div></div></section>
${distanzeHtml}

<section class="sezione"><div class="riga"><div class="coppia">${cartaCasa(altra, { livello: 'h2' })}<div style="display:grid;gap:22px;align-content:start"><h2>Le domande più comuni.</h2><div>${['In quanti si può dormire?', 'C’è il parcheggio?', 'Posso portare il cane o il gatto?', 'Devo portare lenzuola, asciugamani o teli mare?', 'Quanto si paga per confermare?'].map((q) => domanda(domande.flatMap((x) => x.voci).find((v) => v[0] === q))).join('')}</div><p><a class="collegamento" href="${vai('info')}">Tutte le domande ${icone.fr}</a></p></div></div></div></section>
</div>`;
  };

  /* ------------------------------------------------------------------ prenota */

  const paginaPrenota = () => `
<section class="banda su-blu" id="date" style="padding-block:clamp(28px,4vw,56px) var(--aria)"><div class="riga">
<div class="apertura apertura-2"><h1 style="color:#fff;max-width:15ch">Scegli i giorni. Il prezzo lo vedi subito.</h1><p class="guida-testo">Ogni quadretto è una notte, tagliata in due come le case. Metà verde: Fronte Mare è libera. Metà blu: Sopra il Mare è libera. Bianco: occupato.</p></div>
<h2 class="solo-voce">Calendario e totale</h2>${prenota({ id: 'pr-prenota' })}</div></section>
<section class="sezione"><div class="riga"><h2 style="margin-bottom:32px">Che cosa succede dopo.</h2>${comeFunziona}</div></section>
<section class="sezione" style="padding-top:0"><div class="riga due-col"><div><h2 style="margin-bottom:24px">Prezzi e stagioni.</h2>${tabellaAnno(true)}</div><div><h2 style="margin-bottom:24px">Nel prezzo c’è già tutto.</h2><ul class="spunte">${compreso.map((c) => `<li>${c}</li>`).join('')}</ul><div style="margin-top:36px">${domande[0].voci.map(domanda).join('')}</div></div></div></section>`;

  /* -------------------------------------------------------------------- guida */

  const introCat = {
    spiagge: 'Da quella sotto casa a quelle che meritano la macchina.',
    mangiare: 'D’estate prenota: i posti buoni si riempiono.',
    bere: 'Taglieri, cocktail e un paio di tramonti.',
    gelato: 'Uno vicino a casa, due in centro.',
    nascosti: 'Un po’ scomodi. È per questo che sono ancora belli.',
    esperienze: 'Se hai voglia di staccarti dall’asciugamano.',
  };
  const paginaGuida = () => `
<section class="riga pagina-testa"><nav class="briciole" aria-label="Percorso"><ol><li><a href="${vai('home')}">Home</a></li><li><span aria-current="page">Guida di Alghero</span></li></ol></nav>
<div class="apertura apertura-2" style="margin:0"><h1>Alghero, raccontata da chi ci vive.</h1><p class="guida-testo">Vivo qui da sette anni. Questi sono i ${luoghi.length} posti che consiglio ai miei ospiti: le spiagge dove vado, le trattorie dove torno, gli angoli dove non c’è fila.</p></div></section>
<nav class="salti" aria-label="Categorie"><div class="riga"><ul>${categorie.map(([id, t]) => `<li><a href="#g-${id}">${t}</a></li>`).join('')}<li><a href="#g-giorni">Tre giorni</a></li><li><a href="#g-quando">Quando venire</a></li></ul></div></nav>
<section class="sezione-stretta"><div class="riga"><h2 class="solo-voce">La mappa dei posti</h2>${mappaHtml()}</div></section>
<div class="riga">
${categorie
  .map(([id, t]) => {
    const l = luoghi.filter((x) => x.c === id);
    return `<section class="categoria" id="g-${id}"><header><h2>${t}</h2><p>${introCat[id]}</p></header><div class="posti">${l
      .map((x) => `<article class="posto"><h3>${x.nome}${x.preferito ? '<span class="bollo pref">il mio preferito</span>' : ''}${x.veg ? '<span class="bollo">veg</span>' : ''}${x.estate ? '<span class="bollo">solo d’estate</span>' : ''}</h3><p class="dove">${[x.dove, x.km && x.km !== '10 m' ? x.km + ' da casa' : x.km ? '10 m da casa' : ''].filter(Boolean).join(', ')}</p><p>${x.testo}</p><p class="giu"><a href="${mappaLink(x.q)}" ${fuori}>Apri in Maps<span class="solo-voce"> ${x.nome}</span></a>${x.link ? `<a href="${x.link[1]}" ${fuori}>${x.link[0]}</a>` : ''}</p></article>`)
      .join('')}</div></section>`;
  })
  .join('')}
<section class="categoria" id="g-giorni"><header><h2>Se hai tre giorni</h2><p>Come li passerei io.</p></header><div class="posti">
<article class="posto"><h3>Primo giorno: Lido e città vecchia</h3><p>Mattina in spiaggia sotto casa. Nel pomeriggio vai in centro a piedi lungo il mare, sono 25 minuti. Bastioni al tramonto, cena da Lo Romanì, gelato passeggiando tra i vicoli.</p></article>
<article class="posto"><h3>Secondo giorno: Capo Caccia dal mare</h3><p>Giro in barca fino alle Grotte di Nettuno, meglio se di una giornata intera, con le soste per il bagno. La sera qualcosa di leggero: tapas da MoS o un tagliere da Sant Miquel.</p></article>
<article class="posto"><h3>Terzo giorno: le spiagge a nord</h3><p>Alle Bombarde prima delle 9, cozze e patatine da J&amp;B. Nel pomeriggio spostati a Mugoni, cammina verso nord finché trovi spazio e resta per il tramonto.</p></article>
<article class="posto"><h3>E se piove</h3><p>Museo del Corallo, un giro tra le botteghe del centro e pranzo lungo al Nautilus, guardando il porto.</p></article>
</div></section>
<section class="categoria" id="g-quando"><header><h2>Quando venire</h2><p>Per me giugno e settembre: mare caldo, meno gente, prezzi più bassi di agosto.</p></header><div>${tabellaAnno(true)}</div></section>
</div>`;

  /* ------------------------------------------------------------------ domande */

  const paginaInfo = () => `
<section class="riga pagina-testa"><nav class="briciole" aria-label="Percorso"><ol><li><a href="${vai('home')}">Home</a></li><li><span aria-current="page">Domande</span></li></ol></nav>
<h1>Chiedimi quello che vuoi.</h1><p class="guida-testo">Qui ci sono le risposte alle domande che mi fanno più spesso su prenotazione, parcheggio, arrivo, animali. Scrivi la tua come la diresti a voce.</p></section>
<div class="riga" data-domande>${cercaHtml('q-info')}
<div data-ferme>${domande.map((g, i) => `<section class="gruppo-dom" id="d-${i}"><h2>${g.gruppo}</h2>${g.voci.map(domanda).join('')}</section>`).join('')}</div></div>
<section class="sezione" id="arrivare" aria-labelledby="t-arr"><div class="riga due-col"><div><h2 id="t-arr" style="margin-bottom:24px">Come arrivare.</h2><dl class="scheda"><div><dt>Navigatore</dt><dd><a href="${mappaLink('Via Lido 113 Alghero')}" ${fuori}>Via Lido 113, 07041 Alghero (SS)</a></dd></div><div><dt>In aereo</dt><dd>Aeroporto di Alghero-Fertilia (AHO), 12 km, 15 minuti in auto.</dd></div><div><dt>In traghetto</dt><dd>Porto Torres, 35 km. Navi da Genova, Civitavecchia e Barcellona.</dd></div><div><dt>In auto</dt><dd>Il posto è nel parcheggio privato del palazzo, riservato a te.</dd></div></dl></div>
<div><h2 style="margin-bottom:24px">Regole di casa.</h2><dl class="scheda">${regole.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div></section>`;

  /* --------------------------------------------------------------- cinque case */

  const paginaCase = () => `
<section class="riga pagina-testa"><nav class="briciole" aria-label="Percorso"><ol><li><a href="${vai('home')}">Home</a></li><li><span aria-current="page">Le case</span></li></ol></nav>
<h1>Case vacanza ad Alghero: le mie due, e tre che consiglio.</h1><p class="guida-testo">Le prime due sono mie, in Via Lido 113, a 10 metri dalla spiaggia. Le altre tre sono di proprietari che conosco: le ho viste di persona e, se le mie sono piene, ti metto in contatto io.</p></section>
<section class="riga"><div class="coppia">${cartaCasa(case_.fronte, { livello: 'h2' })}${cartaCasa(case_.sopra, { livello: 'h2' })}</div>${confronto}</section>
<section class="sezione" aria-labelledby="t-altre"><div class="riga"><div class="apertura apertura-2"><h2 id="t-altre">Se le mie sono occupate.</h2><p class="guida-testo">Non sono mie, ma ci manderei un amico. Scrivimi le date e chiedo io se sono libere.</p></div>
<div class="altre">${altre
    .map((a) => `<article class="altra"><div class="foto">${foto(a.cartella, a.foto[0][0], a.foto[0][1], { sizes: '(min-width:800px) 400px, 100vw' })}</div><h3>${a.nome}</h3><p class="piccolo">${a.via}, ${a.piano}. ${a.posti} posti letto, ${a.bagni} ${a.bagni > 1 ? 'bagni' : 'bagno'}. CIN ${a.cin}</p><p>${a.testo} Va bene per ${a.per}.</p><p><a class="collegamento" href="${wa(`Ciao Federico! Vorrei sapere se ${a.nome} è libera per queste date: `)}" ${fuori}>Chiedimi se è libera ${icone.fr}</a></p></article>`)
    .join('')}</div></div></section>`;

  /* ----------------------------------------------------------------- federico */

  const paginaChi = () => `
<section class="riga pagina-testa chi-testa"><div><nav class="briciole" aria-label="Percorso"><ol><li><a href="${vai('home')}">Home</a></li><li><span aria-current="page">Chi sono</span></li></ol></nav>
<h1>Ciao, sono Federico.</h1><p class="guida-testo">Sono sardo, di Sassari. Vivo ad Alghero da sette anni e da più di cinque affitto le mie due case sul mare. È il mio lavoro, l’unico.</p>
<div class="azioni"><a class="btn btn-c" href="${wa('Ciao Federico! Ho visto il sito e vorrei chiederti una cosa: ')}" ${fuori}>${icone.wa} Scrivimi</a><a class="btn btn-b" href="tel:${sito.tel}">${sito.telScritto}</a></div></div>
<div class="chi-foto maiolica">${foto('fronte-mare', 'vista-alghero', 'Il centro storico di Alghero con il campanile, visto dalla casa', { sizes: '(min-width:900px) 600px, 100vw', subito: true })}${modo === 'pubblica' ? '' : '<p class="segnaposto">Prototipo: qui va una foto di Federico</p>'}</div></section>
<section class="riga due-col due-col-l"><div class="prosa"><p>Prima ho viaggiato parecchio, poi sono tornato in Sardegna e ho capito che volevo restare qui. Alghero si vive a piedi: centro storico sul mare, spiagge a pochi minuti, tramonti che non ti stanchi mai di guardare. Dopo sette anni continuo a scoprire angoli nuovi.</p>
<h2>Come lavoro</h2><p>Quando prenoti, per me è come invitare un amico. Rispondo sempre io, di solito in pochi minuti. Non ho segreteria e non ho messaggi automatici.</p><p>Ti accolgo di persona quando arrivi. Durante il soggiorno resto a portata di messaggio: un consiglio su dove mangiare, un tavolo da prenotare, qualcosa che non funziona. Se c’è un problema, lo risolvo io.</p>
<h2>Che cosa ti prometto</h2><ul class="spunte"><li>Rispondo in fretta, sempre</li><li>Ti dico tutto prima che prenoti</li><li>La casa è pulita e uguale alle foto</li><li>Per tutto il soggiorno hai un solo numero da chiamare: il mio</li></ul></div>
<div class="blocco blocco-acqua"><div class="totale"><b>${sito.voto}</b><p><strong>su 5, media di ${sito.recensioni} recensioni</strong></p></div>${recensione(recensioni[0])}</div></section>
<section class="sezione"><div class="riga"><div class="apertura apertura-2"><h2>E questi sono i miei posti.</h2><p class="guida-testo">Tocca un punto sulla mappa, oppure <a href="${vai('guida')}">apri la guida completa</a>.</p></div>${mappaHtml()}</div></section>`;

  /* ------------------------------------------------------------------ cornice */

  const voci = [['case', 'Le case'], ['prenota', 'Date e prezzi'], ['guida', 'Guida di Alghero'], ['info', 'Domande'], ['chi', 'Chi sono']];
  const lingueTxt = [['English', 'en'], ['Deutsch', 'de'], ['Français', 'fr'], ['Español', 'es']];

  const testata = (p) => `<a class="salta" href="#contenuto">Vai al contenuto</a>
${modo === 'pubblica' ? '' : `<aside class="prototipo" aria-label="Avviso"><p>Prototipo. ${art ? 'Le date libere sono di esempio, nel sito vero arrivano dal calendario. ' : 'Le date libere arrivano dal calendario vero. '}Il sito attuale non è stato toccato.</p></aside>`}
<header class="testata"><div class="testata-in">
<a class="marchio" href="${vai('home')}" aria-label="Alghero Fronte Mare, pagina iniziale">${segno()}<span>Alghero Fronte Mare</span></a>
<nav aria-label="Principale"><ul>${voci.map(([k, t]) => `<li><a href="${vai(k)}" data-nav="${k}"${p === k ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav>
<details class="lingue"><summary><span class="solo-voce">Lingua: italiano,</span> IT<i aria-hidden="true"></i></summary><div class="tendina"><a href="${vai('home')}" aria-current="true">Italiano</a>${lingueTxt.map(([t, l]) => `<span lang="${l}">${t}<small lang="it">dopo l’approvazione</small></span>`).join('')}</div></details>
<a class="btn btn-v btn-p" href="${wa('Ciao Federico! Ho visto il sito e vorrei chiederti una cosa: ')}" ${fuori}>${icone.wa} Scrivimi</a>
<details class="menu-m"><summary>Menu</summary><div class="tendina">${voci.map(([k, t]) => `<a href="${vai(k)}" data-nav="${k}"${p === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a href="tel:${sito.tel}">Chiama ${sito.telScritto}</a></div></details>
</div></header>`;

  const finale = `<section class="finale su-blu sezione" aria-labelledby="t-fine"><div class="riga finale-in"><div class="finale-testo"><h2 id="t-fine">Dimmi quando vuoi venire.</h2><p class="guida-testo">Bastano le date, anche approssimative. Ti rispondo io, di solito in pochi minuti.</p><div class="azioni"><a class="btn btn-c" href="${wa('Ciao Federico! Vorrei venire ad Alghero in questo periodo: ')}" ${fuori}>${icone.wa} Scrivimi su WhatsApp</a><a class="btn btn-b" href="${vai('prenota')}">Scegli i giorni</a></div><p>Oppure chiama il <a href="tel:${sito.tel}">${sito.telScritto}</a> o scrivi a <a href="mailto:${sito.email}">${sito.email}</a></p></div>${quadro()}</div></section>`;

  const fregio = (() => {
    // striscia di maioliche: quattro orientamenti dello stesso taglio, in sequenza fissa
    const T = { a: 'M0 0H40L0 40Z', b: 'M0 0H40V40Z', c: 'M40 0V40H0Z', d: 'M0 0L40 40H0Z' };
    const col = ['#A9D3C5', '#0B4EA2', '#DCEEE8', '#5F8FCB', '#A9D3C5', '#083A7A'];
    let s = '';
    const seq = 'acbdcadbacdbbdacabdc';
    for (let i = 0; i < 20; i++) {
      const k = seq[i];
      const o = { a: 'c', b: 'd', c: 'a', d: 'b' }[k];
      s += `<g transform="translate(${i * 41.5} 0)"><path d="${T[k]}" fill="${col[i % 6]}"/><path d="${T[o]}" fill="${col[(i * 5 + 1) % 6]}"/></g>`;
    }
    return `<div class="fregio" aria-hidden="true"><svg><defs><pattern id="fregio" width="830" height="41.5" patternUnits="userSpaceOnUse" patternTransform="scale(1.35)">${s}</pattern></defs><rect width="100%" height="100%" fill="url(#fregio)"/></svg></div>`;
  })();

  const piede = `<footer class="piede su-blu"><div class="riga"><div class="piede-in">
<div style="display:grid;gap:18px;justify-items:start"><span class="targa"><b>113</b>Via Lido</span><p>${sito.via}, ${sito.cap} ${sito.citta} (${sito.provincia})<br><a href="tel:${sito.tel}">${sito.telScritto}</a><br><a href="mailto:${sito.email}">${sito.email}</a></p></div>
<div><h2>Le case</h2><ul><li><a href="${vai('fronte')}">Alghero Fronte Mare</a></li><li><a href="${vai('sopra')}">Alghero Sopra il Mare</a></li><li><a href="${vai('case')}">Tutte le case che consiglio</a></li><li><a href="${vai('prenota')}">Date e prezzi</a></li></ul></div>
<div><h2>Alghero</h2><ul><li><a href="${vai('guida', 'g-spiagge')}">Spiagge</a></li><li><a href="${vai('guida', 'g-mangiare')}">Dove mangiare</a></li><li><a href="${vai('guida', 'g-nascosti')}">Posti nascosti</a></li><li><a href="${vai('guida', 'g-quando')}">Quando venire</a></li></ul></div>
<div><h2>Aiuto</h2><ul><li><a href="${vai('info')}">Domande e risposte</a></li><li><a href="${vai('info', 'arrivare')}">Come arrivare</a></li><li><a href="${vai('chi')}">Chi sono</a></li></ul></div>
</div><div class="piede-fine"><span>CIN Fronte Mare ${case_.fronte.cin}</span><span>CIN Sopra il Mare ${case_.sopra.cin}</span><a href="${attuale('/privacy-policy')}">Privacy</a><a href="${attuale('/cookie-policy')}">Cookie</a></div></div></footer>`;

  const barra = `<aside class="barra" data-barra aria-label="Prenota o scrivi"><a class="btn btn-c" href="${vai('prenota')}" data-barra-cta><span>Vedi date e prezzi</span></a><a class="btn btn-v" href="${wa('Ciao Federico! Ho visto il sito e vorrei chiederti una cosa: ')}" ${fuori} aria-label="Scrivimi su WhatsApp">${icone.wa}</a></aside>`;

  /* ------------------------------------------------------------------- elenco */

  const pagine = {
    home: {
      titolo: 'Case vacanza fronte mare ad Alghero, prenoti dal proprietario',
      descrizione: 'Due appartamenti a 10 metri dalla spiaggia del Lido di Alghero, terrazza sul mare, posto auto, animali ammessi. Date libere e prezzi subito, senza commissioni.',
      og: 'alghero', corpo: home(),
    },
    fronte: {
      titolo: 'Alghero Fronte Mare: appartamento 4 posti a 10 metri dalla spiaggia',
      descrizione: 'Secondo piano in Via Lido 113: 65 m², 2 camere, terrazza sul mare, posto auto e animali ammessi. 4,99 su 5 in 108 recensioni. Da €100 a notte, dal proprietario.',
      og: 'fronte-mare', corpo: paginaCasa(case_.fronte),
    },
    sopra: {
      titolo: 'Alghero Sopra il Mare: mansarda con terrazza sul golfo, 4 posti',
      descrizione: 'Terzo piano mansardato in Via Lido 113: 60 m² con soppalco, maioliche blu, terrazza sul golfo di Alghero, posto auto, animali ammessi. Da €80 a notte, dal proprietario.',
      og: 'loft', corpo: paginaCasa(case_.sopra),
    },
    prenota: {
      titolo: 'Date libere e prezzi: case vacanza in Via Lido 113, Alghero',
      descrizione: 'Scegli arrivo e partenza e vedi subito quale casa è libera e quanto costa. Conferma con il 30%, saldo all’arrivo, nessuna commissione.',
      og: 'alghero', corpo: paginaPrenota(),
    },
    guida: {
      titolo: 'Guida di Alghero di chi ci vive: spiagge, ristoranti, posti nascosti',
      descrizione: `I ${luoghi.length} posti che Federico, host ad Alghero da oltre cinque anni, consiglia ai suoi ospiti: spiagge, trattorie, gelaterie, tramonti e quando venire.`,
      og: 'alghero', corpo: paginaGuida(),
    },
    info: {
      titolo: 'Domande e risposte: prenotazione, parcheggio, check-in, animali',
      descrizione: 'Quanto dista la spiaggia, come si prenota, dove si parcheggia, se si può portare il cane, a che ora si arriva. Le risposte di Federico, proprietario delle case.',
      og: 'alghero', corpo: paginaInfo(),
    },
    case: {
      titolo: 'Case vacanza ad Alghero sul mare: le mie due e tre che consiglio',
      descrizione: 'Cinque case vacanza ad Alghero da 2 a 6 posti letto. Due sono di Federico, a 10 metri dalla spiaggia del Lido; tre sono di proprietari che conosce di persona.',
      og: 'alghero', corpo: paginaCase(),
    },
    chi: {
      titolo: 'Chi sono: Federico, le case sul mare di Alghero e chi le affitta',
      descrizione: 'Federico, di Sassari, vive ad Alghero da sette anni e affitta le sue due case sul mare. Risponde e accoglie sempre di persona.',
      og: 'alghero', corpo: paginaChi(),
    },
  };
  for (const [k, p] of Object.entries(pagine)) p.schema = datiStrutturati(k, p, PAGINE);

  return { pagine, testata, finale, piede, barra, fregio, vai, BASE, IMG };
}
