/**
 * Le pagine del sito, in inglese e in italiano.
 * crea(modo, lingua, base) restituisce testata, piede e corpo di ogni pagina.
 *   modo = 'anteprima' (cartella /prototipo), 'pubblica' (indirizzi definitivi), 'artefatto' (un file solo)
 *   base = { data, fonte, casa: { mese: prezzo } }  prezzi di partenza scritti in pagina
 */
import {
  sito, regolePrezzo, case_, casa, compreso, mesi, distanze, distanzeOrti, distanzeAttico, voli, recensioni, domande, categorie, luoghi, treGiorni,
} from './dati.mjs';
import { euro } from './calcoli.mjs';
import { firma, eroe, piede, onda, quota, temperatura, simbolo, mappa, icone } from './disegni.mjs';

export const PAGINE = {
  home: { en: 'index', it: 'index' },
  case: { en: 'homes', it: 'case-vacanze-alghero' },
  ...Object.fromEntries(case_.map((c) => [c.id, { en: c.slug, it: c.slug }])),
  prenota: { en: 'book', it: 'prenota' },
  guida: { en: 'guide', it: 'guida-alghero' },
  chi: { en: 'about', it: 'chi-sono' },
  info: { en: 'info', it: 'info-utili' },
};

/** Percorso di una pagina sul sito definitivo, con la stessa forma di oggi: /, /en/, /guida-alghero, /en/guide */
export const percorso = (k, l) => {
  const f = PAGINE[k][l];
  const base = l === 'en' ? '/en/' : '/';
  return f === 'index' ? base : base + f;
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const fuori = 'target="_blank" rel="noopener"';

export function crea(modo, l, base) {
  const i = l === 'it' ? 1 : 0;
  const _ = (en, it) => (i ? it : en);
  const t = (x) => (Array.isArray(x) ? x[i] : x);
  const altra = i ? 'en' : 'it';
  const art = modo === 'artefatto';
  const BASE = modo === 'anteprima' ? '/prototipo' : '';
  const FOTO = art ? 'foto' : `${BASE}/foto`;

  const vai = (k, dove = '', lingua = l) => (art ? `#${lingua}-${k}${dove ? '-' + dove : ''}` : BASE + percorso(k, lingua) + (dove ? '#' + dove : ''));
  const id = (k, x) => (art ? `${l}-${k}-${x}` : x);
  const M = (n) => mesi[n - 1][l];
  // Prezzi «da» scritti in pagina: li leggono Google e gli assistenti, poi lo script li aggiorna con quelli del momento.
  const prezziDi = (c) => base.casa[c] || {};
  const mesiConPrezzo = (c) => Object.keys(prezziDi(c)).map(Number);
  const minoreMese = (m) => { const v = case_.map((c) => prezziDi(c.id)[m]).filter(Boolean); return v.length ? Math.min(...v) : null; };
  const daPrezzo = (c) => {
    const v = Object.values(prezziDi(c));
    return `<span class="da" data-da="${c}">${v.length ? _(`From <b>${euro(Math.min(...v), l)}</b> a night`, `Da <b>${euro(Math.min(...v), l)}</b> a notte`) : _('Price on request', 'Prezzo su richiesta')}</span>`;
  };

  const foto = (c, n, alt, sizes, extra = '') =>
    `<img src="${FOTO}/${c}/${n}-800.webp" srcset="${FOTO}/${c}/${n}-800.webp 800w, ${FOTO}/${c}/${n}-1600.webp 1600w" sizes="${sizes}" width="1600" height="1067" alt="${esc(alt)}"${extra || ' loading="lazy" decoding="async"'}>`;

  /* ------------------------------------------------------------ parti comuni */

  const F = firma();
  const voci = [['case', _('The homes', 'Le case')], ['guida', 'Alghero'], ['chi', _('Your host', 'Chi ti ospita')], ['info', _('Questions', 'Domande')]];
  const nomeLingua = { en: 'English', it: 'Italiano' };

  const testata = (k) => `<header class="testa${k === 'home' ? ' testa-casa' : ''}" data-testa>
<a class="salta" href="#${art ? l + '-' : ''}contenuto">${_('Skip to content', 'Vai al contenuto')}</a>
<div class="orizzonte" aria-hidden="true"><i class="or-sx"></i><span class="or-dx"><i></i>${F.costa}<i></i></span></div>
<a class="firma" href="${vai('home')}" aria-label="${sito.nome}, ${_('home page', 'pagina iniziale')}">${simbolo()}${F.nome}</a>
<nav class="menu" id="${l}-menu" aria-label="${_('Main', 'Principale')}"><a class="solo-menu" href="${casa[k] ? vai(k, 'date') : vai('prenota')}">${_('Dates and prices', 'Date e prezzi')}</a>${voci.map(([p, v]) => `<a href="${vai(p)}" data-voce="${p}"${p === k ? ' aria-current="page"' : ''}>${v}</a>`).join('')}<a class="lingua" href="${vai(k, '', altra)}" hreflang="${altra}" lang="${altra}" data-lingua>${nomeLingua[altra]}</a></nav>
<button class="apri-menu" type="button" aria-expanded="false" aria-controls="${l}-menu" data-menu data-altro="${_('Close', 'Chiudi')}">Menu</button>
<a class="btn btn-testa" href="${casa[k] ? vai(k, 'date') : vai('prenota')}" data-cta>${_('Dates and prices', 'Date e prezzi')}</a>
</header>`;

  const chiudi = `<section class="chiudi griglia"><h2>${_('When would you like to come?', 'Quando vorresti venire?')}</h2>
<div><p>${_('Choose your dates and see the full price straight away. Or write to Federico: he usually replies within minutes.', 'Scegli le date e vedi subito il prezzo completo. Oppure scrivi a Federico: di solito risponde in pochi minuti.')}</p>
<p class="azioni"><a class="btn" href="${vai('prenota')}">${_('Choose your dates', 'Scegli le date')}</a></p>
<ul class="contatti"><li><a href="mailto:${sito.email}">${sito.email}</a></li><li><a href="https://wa.me/${sito.wa}" ${fuori}>WhatsApp ${sito.telScritto}</a></li></ul></div></section>`;

  const piedePagina = `<footer class="piede" data-piede><div class="piede-riga">${piede(l)}</div>
<div class="piede-mare"><div class="piede-colonne">
<div><h2>${_('The homes', 'Le case')}</h2><ul>${case_.map((c) => `<li><a href="${vai(c.id)}">${c.nome}</a></li>`).join('')}<li><a href="${vai('case')}">${_('Compare them', 'Confrontale')}</a></li></ul></div>
<div><h2>${_('Plan your stay', 'Il soggiorno')}</h2><ul><li><a href="${vai('prenota')}">${_('Dates and prices', 'Date e prezzi')}</a></li><li><a href="${vai('guida')}">${_('Federico’s guide to Alghero', 'La guida di Federico')}</a></li><li><a href="${vai('info')}">${_('Questions and answers', 'Domande e risposte')}</a></li><li><a href="${vai('chi')}">${_('Your host', 'Chi ti ospita')}</a></li></ul></div>
<div><h2>${_('Contact', 'Contatti')}</h2><ul><li><a href="mailto:${sito.email}">${sito.email}</a></li><li><a href="https://wa.me/${sito.wa}" ${fuori}>WhatsApp</a></li><li><a href="tel:${sito.tel}">${sito.telScritto}</a></li></ul></div>
<div><h2>${_('Language', 'Lingua')}</h2><ul><li><a href="${vai('home', '', 'en')}" lang="en" hreflang="en">English</a></li><li><a href="${vai('home', '', 'it')}" lang="it" hreflang="it">Italiano</a></li></ul></div>
</div>
<div class="piede-legale"><p>${_('National registration codes (CIN):', 'Codici identificativi nazionali (CIN):')} ${case_.map((c) => `${c.nome} ${c.cin}`).join(', ')}.</p><p>${sito.nome}, ${sito.via}, ${sito.cap} ${sito.citta} (${sito.provincia}), ${_('Sardinia, Italy', 'Sardegna')}. ${art ? '' : `<a href="/privacy-policy">Privacy</a>, <a href="/cookie-policy">Cookies</a>`}</p></div></div></footer>`;

  const barra = `<aside class="barra" data-barra aria-label="${_('Your booking', 'La tua prenotazione')}" hidden><p data-barra-testo></p><a class="btn" href="${vai('prenota')}" data-barra-via>${_('Choose dates', 'Scegli le date')}</a></aside>`;

  /* ------------------------------------------------------------ calendario e richiesta */

  const passo = (k, dove, nome, valore) => `<div class="passo"><span id="${l}-${dove}-${k}">${nome}</span><span class="passo-tasti" role="group" aria-labelledby="${l}-${dove}-${k}"><button type="button" data-meno="${k}" aria-label="${_('One fewer', 'Uno in meno')}">−</button><output data-n="${k}">${valore}</output><button type="button" data-piu="${k}" aria-label="${_('One more', 'Uno in più')}">+</button></span></div>`;

  const foglio = `<dialog class="foglio" data-foglio aria-labelledby="${l}-foglio-t"><div class="foglio-testa"><h2 id="${l}-foglio-t">${_('Your dates', 'Le tue date')}</h2><p data-guida aria-live="polite"></p><button type="button" class="chiudi-x" data-chiudi>${_('Close', 'Chiudi')}</button></div>
<div class="cal" data-cal></div>
<div class="foglio-piede"><button type="button" class="testuale" data-azzera>${_('Clear dates', 'Cancella le date')}</button><a class="btn" href="${vai('prenota')}" data-vedi>${_('See the free homes', 'Vedi le case libere')}</a></div></dialog>
<dialog class="lente" data-lente aria-label="${_('Photos', 'Foto')}"><div class="lente-nastro" data-nastro tabindex="0"></div><p class="lente-testo" data-lente-testo aria-live="polite"></p><button type="button" class="chiudi-x" data-chiudi>${_('Close', 'Chiudi')}</button><button type="button" class="lente-prec" data-lente-passo="-1" aria-label="${_('Previous photo', 'Foto precedente')}">${icone.prec}</button><button type="button" class="lente-succ" data-lente-passo="1" aria-label="${_('Next photo', 'Foto successiva')}">${icone.succ}</button></dialog>`;

  const prenota = (c) => `<div class="pr${c ? '' : ' pr-tutte'}" data-pr${c ? ` data-casa="${c}"` : ''}>
<div class="pr-sx">${c ? '' : `<div class="pr-ospiti">${passo('ospiti', 'prenota', _('How many of you?', 'Quanti siete?'), 2)}</div>`}<div class="pr-guida"><p data-guida aria-live="polite">${_('Choose the day you arrive.', 'Scegli il giorno di arrivo.')}</p><button type="button" class="testuale" data-azzera hidden>${_('Clear dates', 'Cancella le date')}</button></div>
<div class="cal" data-cal></div>
<p class="pr-nota" data-nota>${_('Price per night, everything included. Minimum stay three nights.', 'Prezzo a notte, tutto compreso. Soggiorno minimo tre notti.')}</p></div>
<div class="pr-dx" data-conto></div>
${c ? '' : `<div class="pr-lista" id="${id('prenota', 'case')}" data-lista></div>`}
<noscript><p>${_('The calendar needs JavaScript. You can write to Federico with your dates:', 'Il calendario ha bisogno di JavaScript. Puoi scrivere a Federico con le tue date:')} <a href="mailto:${sito.email}">${sito.email}</a></p></noscript></div>`;

  const tabellaPrezzi = (c) => !mesiConPrezzo(c.id).length ? '' : `<table class="tabella-mesi"><caption>${_('Lowest price per night, by month', 'Prezzo più basso a notte, mese per mese')}</caption><thead><tr>${mesiConPrezzo(c.id).map((m) => `<th scope="col"><abbr title="${M(m)}">${M(m).slice(0, 3)}</abbr></th>`).join('')}</tr></thead><tbody><tr>${mesiConPrezzo(c.id).map((m) => `<td data-da-mese="${c.id}-${m}">${euro(prezziDi(c.id)[m], l)}</td>`).join('')}</tr></tbody></table>`;

  /* ------------------------------------------------------------ pezzi ricorrenti */

  const maiuscola = (s) => { const x = String(s); return x.charAt(0).toUpperCase() + x.slice(1); };

  const dati = (c) => [
    _(`Sleeps ${c.posti}`, `${c.posti} posti letto`),
    c.camere ? _(`${c.camere} bedroom${c.camere > 1 ? 's' : ''}`, `${c.camere} ${c.camere > 1 ? 'camere' : 'camera'}`) : null,
    _(`${c.bagni} bathroom${c.bagni > 1 ? 's' : ''}`, `${c.bagni} ${c.bagni > 1 ? 'bagni' : 'bagno'}`),
    c.mq ? _(`${c.mq} m² (${Math.round((c.mq * 10.764) / 50) * 50} sq ft)`, `${c.mq} m²`) : null,
    t(c.piani),
  ].filter(Boolean);

  const striscia = (elenco) => `<ul class="striscia" style="--quante:${elenco.length}">${elenco.map((c) => `<li><a href="${vai(c.id)}"><img src="${FOTO}/striscia/${c.cartella}-560.webp" width="560" height="960" alt="${esc(_(`The terrace of ${c.nome}, facing the sea`, `La terrazza di ${c.nome}, davanti al mare`))}" loading="lazy" fetchpriority="low" decoding="async"><span class="st-testo"><b>${c.nome}</b><span>${t(c.piani)}, ${_(`sleeps ${c.posti}`, `${c.posti} posti letto`)}</span>${daPrezzo(c.id)}</span></a></li>`).join('')}</ul>`;

  const voce = (x) => ({ d: t(x.d), r: t(x.r) });
  const vociDi = (g) => g.voci.filter((x) => !x.solo || x.solo === l);
  const domandeBrevi = (ids) => {
    const tutte = domande.flatMap(vociDi);
    return `<dl class="domande">${ids.map((q) => tutte.find((x) => x.id === q)).filter(Boolean).map(voce).map((v) => `<div><dt>${v.d}</dt><dd>${v.r}</dd></div>`).join('')}</dl>`;
  };

  const elencoCompreso = (lido) => {
    const v = lido ? [...compreso.lido, ...compreso.tutte, ...compreso.dotazioni.lido] : compreso.tutte;
    const meta = Math.ceil(v.length / 2);
    return [v.slice(0, meta), v.slice(meta)].map((x) => `<ul class="righe">${x.map((y) => `<li>${t(y)}</li>`).join('')}</ul>`).join('');
  };

  const recensione = (r) => {
    const testo = r.lingua === l ? r.originale : r[l] || r.originale;
    const tradotta = testo !== r.originale;
    return `<figure class="recensione"><blockquote${!tradotta && r.lingua !== l ? ` lang="${r.lingua}"` : ''}><p>${testo}</p></blockquote><figcaption>${r.nome}, ${t(r.da)}${tradotta ? `<small>${_('Translated from German', r.lingua === 'de' ? 'Tradotta dal tedesco' : 'Tradotta dall’inglese')}</small>` : ''}</figcaption></figure>`;
  };

  /* ------------------------------------------------------------ home */

  const paginaHome = () => `
<section class="eroe" aria-label="${sito.nome}"><picture><source media="(max-width:719px)" srcset="${FOTO}/eroe-tel-680.webp 680w, ${FOTO}/eroe-tel-820.webp 820w, ${FOTO}/eroe-tel-1020.webp 1020w" sizes="100vw" width="1020" height="1067"><img src="${FOTO}/eroe-pc-1352.webp" srcset="${FOTO}/eroe-pc-1352.webp 1352w, ${FOTO}/eroe-pc-2000.webp 2028w" sizes="100vw" width="1352" height="643" fetchpriority="high" alt="${esc(_('The sea at Alghero seen through the open terrace door of Fronte Mare, with the red lighthouse on the horizon', 'Il mare di Alghero visto dalla porta finestra di Fronte Mare, con il faro rosso sull’orizzonte'))}"></picture>${eroe(l)}</section>
<div class="fascia" data-fascia><button type="button" data-apri><span>${_('Arrive', 'Arrivo')}</span><b data-testo="da">${_('Add a date', 'Scegli')}</b></button><button type="button" data-apri><span>${_('Leave', 'Partenza')}</span><b data-testo="a">${_('Add a date', 'Scegli')}</b></button>${passo('ospiti', 'fascia', _('Guests', 'Ospiti'), 2)}<a class="btn" href="${vai('prenota')}" data-vai>${_('See what’s free', 'Vedi cosa è libero')}</a></div>
<section class="griglia apertura"><h1>${_('Five homes by the sea in Alghero, Sardinia', 'Cinque case sul mare di Alghero')}</h1>
<p class="guida-testo">${_('Two of them stand ten meters from the sand. The other three look over the rooftops to the same water. Every one has a terrace, a full kitchen and the same host: Federico, who grew up here.', 'Due sono a dieci metri dalla sabbia. Le altre tre guardano lo stesso mare sopra i tetti della città. Tutte hanno una terrazza, una cucina completa e la stessa persona che ti accoglie: Federico, che qui ci è cresciuto.')}</p>
<ul class="fatti"><li><b>${_('10 m', '10 m')}</b><span>${_('33 feet from the front door to the sand, at Via Lido 113', 'dal portone alla sabbia, in Via Lido 113')}</span></li><li><b>${_('4.94', '4,94')}</b><span>${_('out of 5, across 218 guest reviews', 'su 5, in 218 recensioni di ospiti')}</span></li><li><b>${_('One host', 'Una persona')}</b><span>${_('from your first message to your last morning', 'dal primo messaggio all’ultima mattina')}</span></li></ul></section>
<section class="fascia-case" aria-labelledby="${id('home', 'case')}"><div class="griglia testa-sezione"><h2 id="${id('home', 'case')}">${_('Five terraces, one horizon', 'Cinque terrazze, un orizzonte')}</h2><p>${_('The same sea in front of every table. Choose how high you want to sit, and how many of you there are.', 'Davanti a ogni tavolo c’è lo stesso mare. Scegli da che altezza guardarlo, e in quanti siete.')} <a href="${vai('case')}">${_('Compare the homes', 'Confronta le case')}</a></p></div>${striscia(case_)}</section>
<section class="griglia ospite"><figure class="ospite-foto">${foto('fronte-mare', 'dettaglio-specchio', _('A round mirror in Fronte Mare reflecting the terrace and the sea', 'Uno specchio rotondo a Fronte Mare che riflette la terrazza e il mare'), '(min-width:900px) 68vw, 100vw')}</figure>
<div class="ospite-testo"><blockquote><p>${_('“', '«')}${t(recensioni[0].breve)}${_('”', '»')}</p><footer>${_('Matt, from Texas', 'Matt, dal Texas')}</footer></blockquote>
<p>${_('I’m Federico. I grew up in Alghero and I still live here. I answer your messages myself, I’m at the door when you arrive, and if something breaks I come and fix it. After that, the terrace is yours.', 'Sono Federico. Sono cresciuto ad Alghero e ci vivo ancora. Ai messaggi rispondo io, quando arrivi sono alla porta, e se qualcosa si rompe vengo a sistemarla. Dopo, la terrazza è tua.')}</p><p><a href="${vai('chi')}">${_('About your host', 'Chi ti ospita')}</a></p></div></section>
<section class="griglia prezzo"><div><h2>${_('The price you see is the price you pay', 'Il prezzo che vedi è il prezzo che paghi')}</h2><p>${_(`Open the calendar and every night has its price: ${regolePrezzo.sconto}% below the same night on Airbnb. From seven nights it drops by another ${regolePrezzo.settimana}%. No service fee, no cleaning fee at the end.`, `Apri il calendario e ogni notte ha il suo prezzo: il ${regolePrezzo.sconto}% in meno della stessa notte su Airbnb. Da sette notti scende di un altro ${regolePrezzo.settimana}%. Niente costi di servizio, niente pulizie da aggiungere alla fine.`)}</p><p class="azioni"><a class="btn" href="${vai('prenota')}">${_('See dates and prices', 'Vedi date e prezzi')}</a></p></div>
<div><h3>${_('Already in the price', 'Già nel prezzo')}</h3><ul class="righe">${compreso.tutte.map((x) => `<li>${t(x)}</li>`).join('')}${compreso.lido.map((x) => `<li>${t(x)}<small>${_('at Via Lido 113', 'in Via Lido 113')}</small></li>`).join('')}</ul><p class="piccolo">${_('The only thing to add is Alghero’s tourist tax, per person, per night.', 'Da aggiungere c’è solo l’imposta di soggiorno del Comune di Alghero, per persona e per notte.')}</p></div></section>
<section class="mare" aria-labelledby="${id('home', 'mare')}"><div class="griglia testa-sezione"><h2 id="${id('home', 'mare')}">${_('The sea, month by month', 'Il mare, mese per mese')}</h2><p>${_('June and September are the months Federico would pick: warm water, quieter beaches, lower prices than August.', 'Giugno e settembre sono i mesi che sceglierebbe Federico: acqua calda, spiagge più tranquille, prezzi più bassi di agosto.')}</p></div>
<div class="mesi-mare">${onda()}<ol>${mesi.map((m, k) => { const p = minoreMese(m.n); const s = Math.abs(quota(mesi[(k + 1) % 12].mare) - quota(mesi[(k + 11) % 12].mare)); return `<li style="--f:${quota(m.mare)};--s:${Math.round(s * 100) / 100}"><a href="${vai('prenota')}" data-mese="${m.n}"><span class="mm-mare"><span class="solo-voce">${_('Sea', 'Mare')} </span>${temperatura(m.mare, l)}</span><i aria-hidden="true"></i><span class="mm-nome">${M(m.n)}</span><span class="mm-aria">${_('Highs', 'Massime')} ${temperatura(m.aria, l).replace('F', '')}</span><span class="mm-prezzo" data-da-tutte="${m.n}">${p ? `${_('from', 'da')} ${euro(p, l)}` : _('on request', 'su richiesta')}</span></a></li>`; }).join('')}</ol></div>
<p class="mare-nota piccolo">${_('Average sea temperature, average daily high, and the lowest nightly price among the five homes.', 'Temperatura media del mare, massima media dell’aria e prezzo più basso a notte fra le cinque case.')}</p></section>
<section class="griglia arrivare"><div><h2>${_('From New York, one flight and a drive across the island', 'Quindici minuti dall’aeroporto')}</h2><p>${_('The nonstop flights from New York land in Olbia, on the other side of Sardinia: about two hours by car, coast to coast. From Rome, Munich and London you land in Alghero, fifteen minutes from the door.', 'Con i voli diretti da Roma, Monaco e Londra atterri ad Alghero, a quindici minuti dalla porta. Chi arriva da New York vola diretto a Olbia: circa due ore di macchina da una costa all’altra.')}</p></div>
<div><table class="voli"><caption class="solo-voce">${_('Nonstop flights', 'Voli diretti')}</caption><tbody>${voli.righe.map((r) => `<tr><th scope="row">${t(r.da)}<small>${_('to', 'per')} ${r.a}</small></th><td>${r.chi}<small>${t(r.quando)}</small></td></tr>`).join('')}</tbody></table><p class="piccolo">${_('Checked on December 24, 2026. Schedules change: confirm with the airline before you book.', 'Verificati il 24 dicembre 2026. Gli orari cambiano: controlla con la compagnia prima di prenotare.')}</p></div></section>
<section class="citta"><figure class="piena">${foto('alghero', 'lido', _('Lido beach and the bay of Alghero from above', 'La spiaggia del Lido e il golfo di Alghero dall’alto'), '100vw')}</figure><div class="griglia testa-sezione"><h2>${_('Alghero, from someone who lives here', 'Alghero, da chi ci vive')}</h2><p>${_('Thirty-six places where Federico eats, swims and watches the sun go down. No sponsors.', 'Trentasei posti dove Federico mangia, fa il bagno e guarda il sole che scende. Nessuno sponsor.')} <a href="${vai('guida')}">${_('Read the guide', 'Leggi la guida')}</a></p></div>
<div class="griglia tre">${['Porto Ferro', 'Trattoria Lo Romanì', 'A day on a boat'].map((n) => luoghi.find((x) => (Array.isArray(x.nome) ? x.nome[0] : x.nome) === n)).map((x) => `<div><h3>${t(x.nome)}</h3><p>${t(x.testo)}</p></div>`).join('')}</div></section>
<section class="griglia brevi"><h2>${_('Before you book', 'Prima di prenotare')}</h2><div>${domandeBrevi(i ? ['pagare', 'compreso', 'cancellare', 'bambini', 'parcheggio', 'auto'] : ['pagare', 'sicuro', 'cancellare', 'bambini', 'auto', 'visto'])}<p><a href="${vai('info')}">${_('All questions and answers', 'Tutte le domande e risposte')}</a></p></div></section>
${chiudi}`;

  /* ------------------------------------------------------------ una casa */

  const paginaCasa = (c) => {
    const dist = c.lido ? distanze : c.id === 'attico' ? distanzeAttico : distanzeOrti;
    const altreCase = case_.filter((x) => x.id !== c.id);
    const recensioniCasa = c.lido ? recensioni.filter((r) => (c.id === 'fronte' ? ['matt', 'marlen'] : ['matt', 'phil']).includes(r.id)) : [];
    return `
<section class="griglia casa-testa"><div><h1>${c.nome}</h1><p class="sotto">${t(c.sotto)}</p></div><div><ul class="dati">${dati(c).map((x) => `<li>${x}</li>`).join('')}</ul><p>${daPrezzo(c.id)}</p></div></section>
<figure class="piena casa-foto">${foto(c.cartella, c.apertura, t(c.sotto), '100vw', ' fetchpriority="high"')}</figure>
<section class="griglia casa-intro"><p class="grande">${t(c.intro)}</p><dl><div><dt>${_('Choose it if', 'Sceglila se')}</dt><dd>${t(c.scegli)}</dd></div><div><dt>${_('Good to know', 'Da sapere')}</dt><dd>${maiuscola(t(c.sappi))}</dd></div></dl></section>
<section class="stanze" aria-label="${_('Room by room', 'Stanza per stanza')}">${c.spazi.map((s) => `<div class="griglia stanza"><div class="stanza-testo"><h2>${t(s.nome)}</h2><p>${t(s.testo)}</p></div><div class="stanza-foto quante-${s.foto.length}">${s.foto.map(([n, a], k) => `<button type="button" class="apri-foto" data-foto="${FOTO}/${c.cartella}/${n}-1600.webp" data-testo="${esc(t(a))}">${foto(c.cartella, n, t(a), s.foto.length !== 2 && k === 0 ? '(min-width:900px) 65vw, 100vw' : s.foto.length === 2 ? '(min-width:900px) 32vw, 100vw' : '(min-width:900px) 32vw, 50vw')}</button>`).join('')}</div></div>`).join('')}</section>
<section class="date-prezzi" id="${id(c.id, 'date')}"><div class="griglia testa-sezione"><h2>${_('Dates and prices', 'Date e prezzi')}</h2><p>${_('Every night shows its price, everything included. Choose the day you arrive and the day you leave, and the total appears.', 'Ogni notte mostra il suo prezzo, tutto compreso. Scegli il giorno di arrivo e quello di partenza: il totale compare subito.')}</p></div>${prenota(c.id)}${tabellaPrezzi(c)}</section>
<section class="griglia compreso"><h2>${_('Already in the price', 'Già nel prezzo')}</h2><div class="due">${elencoCompreso(c.lido)}<p class="piccolo">${_('The only thing to add is Alghero’s tourist tax, per person, per night. Pets are welcome: just tell Federico.', 'Da aggiungere c’è solo l’imposta di soggiorno del Comune di Alghero. Gli animali sono benvenuti: basta dirlo a Federico.')}</p></div></section>
<section class="griglia dove"><div><h2>${_('Where it is', 'Dov’è')}</h2><p>${c.via}, ${sito.cap} Alghero. <a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${c.via}, Alghero, Italy`)}" ${fuori}>${_('Open in Google Maps', 'Apri in Google Maps')}</a></p><table class="distanze"><caption class="solo-voce">${_('Distances', 'Distanze')}</caption><tbody>${dist.map((d) => `<tr><th scope="row">${t(d.cosa)}</th><td>${t(d.quanto)}</td></tr>`).join('')}</tbody></table></div>${c.lido ? `<figure>${foto('alghero', 'lido', _('Lido beach from above: Via Lido runs right behind the sand', 'La spiaggia del Lido dall’alto: Via Lido corre subito dietro la sabbia'), '(min-width:900px) 55vw, 100vw')}<figcaption>${_('Lido beach. Via Lido is the road that runs right behind the sand.', 'La spiaggia del Lido. Via Lido è la strada subito dietro la sabbia.')}</figcaption></figure>` : mappa(l, 'Alghero')}</section>
${recensioniCasa.length ? `<section class="griglia voci-ospiti"><h2>${c.voto ? _(`${c.voto} out of 5, across ${c.recensioni} reviews of this home`, `${String(c.voto).replace('.', ',')} su 5, in ${c.recensioni} recensioni di questa casa`) : _('What guests say', 'Cosa dicono gli ospiti')}</h2><div>${recensioniCasa.map(recensione).join('')}</div></section>` : ''}
<section class="fascia-case altre"><div class="griglia testa-sezione"><h2>${_('The other four', 'Le altre quattro')}</h2><p><a href="${vai('case')}">${_('Compare all five', 'Confronta tutte e cinque')}</a></p></div>${striscia(altreCase)}</section>
<p class="cin">${_('National registration code (CIN)', 'Codice identificativo nazionale (CIN)')}: ${c.cin}</p>`;
  };

  /* ------------------------------------------------------------ confronto */

  const paginaCase = () => {
    const righe = [
      [_('Sleeps', 'Posti letto'), (c) => c.posti],
      [_('Beds', 'Letti'), (c) => t(c.tabella.letti)],
      [_('Bathrooms', 'Bagni'), (c) => c.bagni],
      [_('Terrace', 'Terrazza'), (c) => t(c.tabella.terrazza)],
      [_('Floor', 'Piano'), (c) => t(c.piani)],
      [_('To the beach', 'Spiaggia'), (c) => (c.lido ? _('10 m (33 ft)', '10 m') : c.id === 'attico' ? _('In town', 'In città') : _('5 minutes on foot', '5 minuti a piedi'))],
      [_('Parking', 'Parcheggio'), (c) => (c.lido ? _('Your own space', 'Posto tuo') : _('Free, on the street', 'Gratis, in strada'))],
      [_('Choose it if', 'Sceglila se'), (c) => t(c.scegli)],
      [_('Good to know', 'Da sapere'), (c) => t(c.sappi)],
    ];
    return `
<section class="griglia apertura"><h1>${_('Which one is yours?', 'Qual è la tua?')}</h1><p class="guida-testo">${_('Five homes, all with a terrace and a view of the sea. They differ in height, size and distance from the sand.', 'Cinque case, tutte con terrazza e vista mare. Cambiano l’altezza, lo spazio e la distanza dalla sabbia.')}</p></section>
<div class="confronto-scorri" tabindex="0" role="region" aria-label="${_('Comparison of the five homes', 'Confronto fra le cinque case')}"><table class="confronto"><thead><tr><td></td>${case_.map((c) => `<th scope="col"><a href="${vai(c.id)}"><img src="${FOTO}/striscia/${c.cartella}-560.webp" width="560" height="960" alt="" loading="lazy" decoding="async"><b>${c.nome}</b></a>${daPrezzo(c.id)}</th>`).join('')}</tr></thead><tbody>${righe.map(([n, f]) => `<tr><th scope="row">${n}</th>${case_.map((c) => `<td>${maiuscola(f(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<section class="griglia testa-sezione due-insieme"><h2>${_('Eight of you? Take both on the beach', 'Siete in otto? Prendete le due sulla spiaggia')}</h2><p>${_('Fronte Mare and Sopra il Mare are in the same building, one above the other. Together they sleep eight: two families, two front doors, one beach.', 'Fronte Mare e Sopra il Mare sono nello stesso palazzo, una sopra l’altra. Insieme fanno otto posti letto: due famiglie, due porte, una spiaggia.')} <a href="${vai('prenota')}${art ? '' : '?ospiti=8'}" data-per="8">${_('Check the dates', 'Controlla le date')}</a></p></section>
${chiudi}`;
  };

  /* ------------------------------------------------------------ prenota */

  const paginaPrenota = () => `
<section class="griglia testa-pagina"><h1>${_('Dates and prices', 'Date e prezzi')}</h1><p class="guida-testo">${_('Each night shows the lowest price among the homes that fit you. Choose your dates to compare the totals.', 'Ogni notte mostra il prezzo più basso fra le case adatte a voi. Scegli le date e confronta i totali.')}</p></section>
<section id="${id('prenota', 'date')}">${prenota(null)}</section>
<section class="griglia tre come"><div><h2>${_('You ask', 'Chiedi')}</h2><p>${_('Choose the dates and the home. The message to Federico writes itself: you only press send.', 'Scegli le date e la casa. Il messaggio per Federico si scrive da solo: tu lo mandi.')}</p></div><div><h2>${_('Federico confirms', 'Federico conferma')}</h2><p>${_('Usually within minutes, by email or WhatsApp. A 30% deposit, by card or bank transfer, holds the home.', 'Di solito in pochi minuti, per email o WhatsApp. Con il 30% di acconto, con carta o bonifico, la casa è tua.')}</p></div><div><h2>${_('You arrive', 'Arrivi')}</h2><p>${_('From 3 PM. Federico meets you, shows you the home and leaves you his notes on Alghero. You pay the balance then.', 'Dalle 15:00. Federico ti aspetta, ti mostra la casa e ti lascia i suoi consigli su Alghero. Il saldo lo paghi lì.')}</p></div></section>`;

  /* ------------------------------------------------------------ guida */

  const paginaGuida = () => `
<section class="griglia apertura"><h1>${_('Alghero, from someone who lives here', 'Alghero, da chi ci vive')}</h1><p class="guida-testo">${_('These are the beaches where I swim, the tables where I eat, the places I take my friends. If one gets worse, it comes off the list.', 'Le spiagge dove faccio il bagno, i tavoli dove mangio, i posti dove porto gli amici. Se uno peggiora, lo tolgo dalla lista.')}</p></section>
<figure class="piena bassa">${foto('fronte-mare', 'vista-alghero', _('The old town of Alghero across the water, with the bell tower of the cathedral', 'La città vecchia di Alghero oltre l’acqua, con il campanile della cattedrale'), '100vw', ' fetchpriority="high"')}</figure>
<section class="griglia tre-giorni"><div><h2>${_('If you have three days', 'Se hai tre giorni')}</h2><ol>${treGiorni.map((g) => `<li><h3>${t(g.t)}</h3><p>${t(g.r)}</p></li>`).join('')}</ol></div>${mappa(l)}</section>
${categorie.map((c) => `<section class="griglia categoria" id="${id('guida', c.id)}"><div class="cat-testo"><h2>${t(c.nome)}</h2><p>${t(c.intro)}</p></div><ul class="posti">${luoghi.filter((x) => x.c === c.id).map((x) => `<li><h3>${t(x.nome)}</h3><p class="posto-dove">${t(x.dove)}</p><p>${t(x.testo)}</p><p class="posto-via"><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(x.q)}" ${fuori}>${_('Map', 'Mappa')}<span class="solo-voce"> ${t(x.nome)}</span></a>${x.link ? `<a href="${x.link[1]}" ${fuori}>${t(x.link[0])}</a>` : ''}</p></li>`).join('')}</ul></section>`).join('')}
${chiudi}`;

  /* ------------------------------------------------------------ domande */

  const paginaInfo = () => `
<section class="griglia apertura"><h1>${_('Questions and answers', 'Domande e risposte')}</h1><p class="guida-testo">${_('If yours isn’t here, write to me. I usually reply within minutes.', 'Se la tua non c’è, scrivimi. Di solito rispondo in pochi minuti.')} <a href="mailto:${sito.email}">${sito.email}</a></p></section>
${domande.map((g) => `<section class="griglia gruppo" id="${id('info', g.id)}"><h2>${t(g.gruppo)}</h2><dl class="domande">${vociDi(g).map(voce).map((v) => `<div><dt>${v.d}</dt><dd>${v.r}</dd></div>`).join('')}</dl></section>`).join('')}
${chiudi}`;

  /* ------------------------------------------------------------ chi ti ospita */

  const paginaChi = () => `
<section class="griglia apertura"><h1>${_('I’m Federico', 'Sono Federico')}</h1><p class="guida-testo">${_('I grew up in Alghero and I still live here. No agency, no call center. When you write, I’m the one who answers.', 'Sono cresciuto ad Alghero e ci vivo ancora. Niente agenzia, niente centralino. Quando scrivi, rispondo io.')}</p></section>
<figure class="piena bassa">${foto('loft', 'terrazza-tenda', _('A table laid on the terrace of Sopra il Mare, with the bay of Alghero behind it', 'La tavola apparecchiata sulla terrazza di Sopra il Mare, con il golfo di Alghero dietro'), '100vw', ' fetchpriority="high"')}</figure>
<section class="griglia tre come"><div><h2>${_('Before you come', 'Prima che arrivi')}</h2><p>${_('You tell me your dates and who’s with you. I tell you which home I’d choose, even if it’s the least expensive one.', 'Mi dici le date e con chi vieni. Ti dico quale casa sceglierei io, anche se è quella che costa meno.')}</p></div><div><h2>${_('The day you arrive', 'Il giorno che arrivi')}</h2><p>${_('I’m at the door. I show you how everything works and mark the good places on your map. There’s no key box with a code.', 'Sono alla porta. Ti mostro come funziona tutto e ti segno i posti buoni sulla mappa. Niente cassetta con il codice.')}</p></div><div><h2>${_('While you’re here', 'Mentre sei qui')}</h2><p>${_('If something breaks, I come and fix it, or I find someone who can. Quickly.', 'Se qualcosa si rompe vengo io, o trovo chi può sistemarla. In fretta.')}</p></div></section>
<section class="griglia testa-sezione"><h2>${_('What I mean by seafront', 'Cosa intendo per fronte mare')}</h2><p>${_('First line of coast, with no building in front. Between Via Lido 113 and the beach there is only the road: you cross it and you’re on the sand. The other three homes see the sea from above, and I tell you so.', 'Prima linea, senza palazzi davanti. Tra Via Lido 113 e la spiaggia c’è solo la strada: la attraversi e sei sulla sabbia. Le altre tre case il mare lo vedono dall’alto, e te lo dico subito.')}</p></section>
<section class="griglia voci-ospiti"><h2>${_('4.94 out of 5, across 218 guest reviews', '4,94 su 5, in 218 recensioni di ospiti')}</h2><div>${recensioni.map(recensione).join('')}</div></section>
${chiudi}`;

  /* ------------------------------------------------------------ titoli */

  /** Il nome del sito si aggiunge solo dove ci sta: nei risultati Google lo mostra già sopra il titolo */
  const conMarchio = (t) => (t.length + sito.nome.length + 3 <= 62 ? `${t} | ${sito.nome}` : t);

  const TITOLI = {
    home: [_('Beachfront homes in Alghero, Sardinia', 'Case vacanza sul mare ad Alghero'), _('Five homes with sea-view terraces in Alghero, Sardinia. Two are 33 feet from the sand. See every night’s price and book directly with Federico, your host.', 'Cinque case con terrazza vista mare ad Alghero, due a 10 metri dalla spiaggia. Vedi il prezzo di ogni notte e prenoti con Federico, senza commissioni.')],
    case: [_('Compare five sea-view homes in Alghero', 'Case vacanze ad Alghero: le cinque a confronto'), _('Five sea-view homes in Alghero side by side: how many they sleep, terrace, distance from the beach, parking and price per night.', 'Le cinque case a confronto: posti letto, terrazza, distanza dalla spiaggia, parcheggio e prezzo a notte.')],
    fronte: [_('Fronte Mare, beachfront apartment in Alghero', 'Fronte Mare, appartamento sulla spiaggia ad Alghero'), _('Two bedrooms, a terrace over the sand and Lido beach 33 feet away. Private parking included. See dates and nightly prices.', 'Due camere, terrazza sulla sabbia e spiaggia del Lido a 10 metri. Posto auto privato compreso. Date libere e prezzo di ogni notte.')],
    sopra: [_('Sopra il Mare, top-floor beachfront home in Alghero', 'Sopra il Mare, mansarda sulla spiaggia ad Alghero'), _('A top-floor home for four over the bay of Alghero, 33 feet from Lido beach, with a long terrace counter facing the sea. See dates and nightly prices.', 'Una mansarda per quattro sul golfo di Alghero, a 10 metri dalla spiaggia del Lido, con il bancone in terrazza davanti al mare. Date e prezzi.')],
    sky: [_('Sky Suite, sea-view apartment for two in Alghero', 'Orti 36 Sky Suite, per due con vista mare ad Alghero'), _('A modern apartment for two, four floors above Alghero’s marina. The beach is a five-minute walk. See dates and nightly prices.', 'Un appartamento moderno per due, quattro piani sopra il porto turistico di Alghero. Spiaggia a cinque minuti a piedi. Date e prezzi.')],
    sea: [_('Sea Suite, sea-view studio for two in Alghero', 'Orti 36 Sea Suite, monolocale vista mare ad Alghero'), _('A light studio for two with a terrace and the sea between the palms. The beach is a five-minute walk. See dates and nightly prices.', 'Un monolocale luminoso per due, con terrazza e mare tra le palme. Spiaggia a cinque minuti a piedi. Date e prezzi.')],
    attico: [_('Attico Vista Mare, penthouse for six in Alghero', 'Attico Vista Mare, per sei persone ad Alghero'), _('Three bedrooms, two bathrooms and a 1,080 sq ft terrace with the sea over the rooftops of Alghero. See dates and nightly prices.', 'Tre camere, due bagni e 100 m² di terrazza con il mare sopra i tetti di Alghero. Date libere e prezzo di ogni notte.')],
    prenota: [_('Dates and prices, five homes in Alghero', 'Date e prezzi delle case ad Alghero'), _('Free nights and full prices for five sea-view homes in Alghero, Sardinia. Choose your dates and book directly with your host.', 'Notti libere e prezzi completi di cinque case vista mare ad Alghero. Scegli le date e prenota direttamente.')],
    guida: [_('Alghero guide by a local: beaches, food, boats', 'Guida di Alghero: spiagge, ristoranti, cosa fare'), _('Thirty-six places in and around Alghero chosen by someone who lives here: beaches, restaurants, aperitivo, gelato and a three-day plan.', 'Trentasei posti ad Alghero e dintorni scelti da chi ci vive: spiagge, ristoranti, aperitivi, gelato e un programma di tre giorni.')],
    chi: [_('Federico, your host in Alghero', 'Federico, chi ti ospita ad Alghero'), _('Federico grew up in Alghero and hosts you himself: he answers your messages, meets you at the door and knows where to eat.', 'Federico è cresciuto ad Alghero e ti ospita di persona: risponde ai messaggi, ti aspetta alla porta e sa dove si mangia bene.')],
    info: [_('Questions: booking, arriving, parking, pets', 'Domande: prenotare, arrivare, parcheggio, animali'), _('Booking and paying, getting to Alghero, parking, pets, check-in and the best months to come, answered by your host.', 'Prenotare e pagare, arrivare ad Alghero, parcheggio, animali, orari e mesi migliori: risponde Federico.')],
  };
  const corpi = { home: paginaHome, case: paginaCase, prenota: paginaPrenota, guida: paginaGuida, chi: paginaChi, info: paginaInfo };
  const pagine = Object.fromEntries(Object.keys(PAGINE).map((k) => [k, {
    titolo: conMarchio(TITOLI[k][0]), descrizione: TITOLI[k][1], og: casa[k] ? casa[k].og : 'alghero', corpo: casa[k] ? paginaCasa(casa[k]) : corpi[k](),
  }]));

  return { pagine, testata, piedePagina, barra, foglio, vai, BASE, FOTO };
}
