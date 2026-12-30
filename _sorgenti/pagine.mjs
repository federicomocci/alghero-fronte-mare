/**
 * Le pagine del sito, nelle lingue di lingue.mjs.
 * crea(modo, lingua, base) restituisce testata, piede e corpo di ogni pagina.
 *   modo = 'sito' (gli indirizzi veri) oppure 'artefatto' (tutto in un file solo, da guardare con un link)
 *   base = { data, fonte, casa: { mese: prezzo } }  prezzi di partenza scritti in pagina
 *
 * Ogni testo passa da _('inglese', 'italiano') o da t(coppia): così il generatore sa che cosa manca da tradurre.
 * Le pagine della guida stanno in pagine-guida.mjs, il testo sulla privacy in privacy.mjs.
 */
import { sito, regolePrezzo, case_, casa, compreso, parcheggi, mesi, distanze, distanzeOrti, distanzeAttico, arrivare, voli, recensioni, domande, luoghi, quantiPosti, temi, gite, famiglie, zone, quando, guida, aperture,  } from './dati.mjs';
import { LINGUE, NOMI, MESI, MESI_DA_SOLI, PAGINE, VIRGOLETTE, ancora, percorso, voce } from './lingue.mjs';
import { decimale, euro, giorno, daIso, parti } from './calcoli.mjs';
import { onda, quota, temperatura, mappa, mappaCitta, icone } from './disegni.mjs';
import { misure, serie } from './misure.mjs';
import { pagineGuida } from './pagine-guida.mjs';
import { privacy } from './privacy.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const fuori = 'target="_blank" rel="noopener"';
const inglese = (x) => (Array.isArray(x) ? x[0] : x);

export function crea(modo, l, base) {
  const { _, t } = voce(l, { sconto: regolePrezzo.sconto, settimana: regolePrezzo.settimana, acconto: regolePrezzo.acconto, disdetta: regolePrezzo.disdetta, anno: regolePrezzo.imposta.anno });
  const art = modo === 'artefatto';
  const FOTO = art ? 'foto' : '/foto';
  // il file unico si guarda con un link privato, che accetta 256 file per volta: tiene solo le misure più nitide
  const srcset = (nome) => serie(FOTO, nome, art ? [1320, 1600, 1920, 2400] : undefined);

  const vai = (k, dove = '', lingua = l) => (art ? `#${lingua}-${k}${dove ? '-' + dove : ''}` : percorso(k, lingua) + (dove ? '#' + dove : ''));
  const id = (k, x) => (art ? `${l}-${k}-${x}` : x);
  const M = (n) => MESI_DA_SOLI[l][n - 1];
  const duePunti = l === 'fr' ? '\u00a0:' : ':'; // in francese prima dei due punti c'è uno spazio
  /** «December 24, 2026» / «24 dicembre 2026» */
  const dataScritta = (iso) => { const n = daIso(iso); const g = giorno(n, l, MESI[l]); return `${g}${l === 'en' ? ', ' : l === 'es' ? ' de ' : ' '}${parti(n).a}`; };

  // Prezzi «da» scritti in pagina: li leggono Google e gli assistenti, poi lo script li aggiorna con quelli del momento.
  const prezziDi = (c) => base.casa[c] || {};
  const mesiConPrezzo = (c) => Object.keys(prezziDi(c)).map(Number);
  const minoreMese = (m) => { const v = case_.map((c) => prezziDi(c.id)[m]).filter(Boolean); return v.length ? Math.min(...v) : null; };
  const suRichiesta = _('Price on request', 'Prezzo su richiesta'); // qui fuori, così la traduzione c'è anche quando nessuna casa ne ha bisogno
  const daPrezzo = (c) => {
    const v = Object.values(prezziDi(c));
    return `<span class="da" data-da="${c}">${v.length ? _('From <b>{prezzo}</b> a night', 'Da <b>{prezzo}</b> a notte', { prezzo: euro(Math.min(...v), l) }) : suRichiesta}</span>`;
  };

  /** sizes, al telefono, non supera 100vw nemmeno se la foto è più larga dello schermo: 1200 pixel bastano, e pesano la metà di 1600 */
  const foto = (c, n, alt, sizes, extra = '') =>
    `<img src="${FOTO}/${c}/${n}-${misure(`${c}/${n}`).findLast((w) => w <= (art ? 1600 : 800))}.webp" srcset="${srcset(`${c}/${n}`)}" sizes="${sizes}" width="1600" height="1067" alt="${esc(alt)}"${extra || ' loading="lazy" decoding="async"'}>`;
  /** La stessa foto in piedi, 4 a 5, per gli schermi alti e stretti */
  const inPiedi = (nome, sizes, media = '(max-width:719px)') => `<source media="${media}" srcset="${srcset(`grandi/${nome}`)}" sizes="${sizes}" width="854" height="1067">`;

  /* ------------------------------------------------------------ parti comuni */

  /** Il messaggio con cui si apre WhatsApp: chi legge aggiunge la domanda, lo script aggiunge le date già scelte */
  const saluto = (casa_) => `${casa_ ? _('Hi Federico! I’m on your website, looking at {casa}.', 'Ciao Federico! Ti scrivo dal sito, sto guardando {casa}.', { casa: casa_ }) : _('Hi Federico! I’m writing from your website.', 'Ciao Federico! Ti scrivo dal sito.')} `;
  const wa = (testo, classe = '', casa_ = '') => `<a${classe ? ` class="${classe}"` : ''} href="https://wa.me/${sito.wa}?text=${encodeURIComponent(saluto(casa_))}" ${fuori} data-saluto>${testo}</a>`;
  const waBreve = (classe, casa_, dati = '') => wa(`${icone.whatsapp}<span>WhatsApp</span>`, classe, casa_).replace(' data-saluto', ` data-saluto${dati} aria-label="${_('WhatsApp: write to Federico', 'WhatsApp: scrivi a Federico')}"`);
  /** Il pulsante che resta sempre a portata di mano: da qui lo script prende il messaggio già cominciato, per tutti gli altri */
  const waSempre = (k, classe) => waBreve(classe, casa[k] ? casa[k].nome : '', ` data-wa-veloce data-ciao="${esc(saluto())}" data-ciao-casa="${esc(saluto('{casa}'))}"`);

  const corto = 'Main menu, one line: keep it as short as you can, 14 characters at most';
  const voci = [['case', _('The homes', 'Le case', null, corto)], ['guida', 'Alghero'], ['chi', _('Your host', 'Chi ti ospita', null, corto)], ['info', _('Questions', 'Domande', null, corto)]];
  const GUIDA = guida.map((x) => x.id);
  const altreLingue = (k) => LINGUE.map((x) => `<li><a href="${vai(k, '', x)}" lang="${x}" hreflang="${x}" data-lingua="${x}"${x === l ? ' aria-current="true"' : ''}>${NOMI[x]}</a></li>`).join('');

  /** Sta sopra la foto d'apertura, trasparente; scendendo diventa piena (lo decide lo script). La lingua si vede sempre, anche al telefono:
      con la sigla e non con la bandiera, che è di un Paese. A menu aperto lascia il posto a «Chiudi», e le lingue sono lì sotto */
  const testata = (k) => {
    const date = casa[k] ? vai(k, 'date') : vai('prenota');
    const qui = (p) => (p === k ? ' aria-current="page"' : (p === 'case' && casa[k]) || (p === 'guida' && GUIDA.includes(k)) ? ' aria-current="true"' : '');
    return `<header class="testa" data-testa>
<a class="salta" href="#${art ? l + '-' : ''}contenuto">${_('Skip to content', 'Vai al contenuto')}</a>
<a class="firma" href="${vai('home')}" aria-label="${sito.nome}, ${_('home page', 'pagina iniziale')}">${sito.nome}</a>
<button class="apri-menu" type="button" aria-expanded="false" aria-controls="${l}-menu" data-menu data-altro="${_('Close', 'Chiudi')}">${_('Menu', 'Menu')}</button>
<nav class="menu" id="${l}-menu" aria-label="${_('Main', 'Principale')}"><a class="solo-menu" href="${date}" data-cta>${_('Dates and prices', 'Date e prezzi')}</a>${voci.map(([p, v]) => `<a href="${vai(p)}" data-voce="${p}"${qui(p)}>${v}</a>`).join('')}${wa('WhatsApp', 'solo-menu')}<ul class="lingue-menu solo-menu" aria-label="${_('Language', 'Lingua')}">${altreLingue(k)}</ul></nav>
<details class="lingue" data-lingue><summary>${l.toUpperCase()}<span class="solo-voce"> ${_('Language', 'Lingua')}${duePunti} ${NOMI[l]}</span></summary><ul>${altreLingue(k)}</ul></details>
${waBreve('testa-wa')}
<a class="btn btn-2 btn-testa" href="${date}" data-cta>${_('Dates and prices', 'Date e prezzi')}</a>
</header>
<aside class="proposta" data-proposta hidden></aside>`;
  };

  /** Il collegamento alla pagina che sta sopra a questa */
  const briciole = (k, nome) => `<nav class="briciole" aria-label="${_('You are here', 'Sei qui')}"><a href="${vai(k)}">${nome}</a></nav>`;

  const colonna = (titolo, righe) => `<div><h2>${titolo}</h2><ul>${righe.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
  const link = (k, nome) => `<a href="${vai(k)}">${nome}</a>`;
  const piedePagina = () => `<footer class="piede" data-piede><a class="piede-nome" href="${vai('home')}">${sito.nome}</a>
<div class="piede-colonne">
${colonna(_('The homes', 'Le case'), [...case_.map((c) => link(c.id, c.nome)), link('case', _('Compare them', 'Confrontale'))])}
${colonna(_('Your stay', 'Il soggiorno'), [link('prenota', _('Dates and prices', 'Date e prezzi')), link('info', _('Questions and answers', 'Domande e risposte')), link('chi', _('Your host', 'Chi ti ospita')), link('zone', t(zone.nome)), link('quando', t(quando.nome)), link('famiglie', t(famiglie.nome))])}
${colonna(_('Alghero guide', 'Guida di Alghero'), [...temi.map((x) => link(x.id, t(x.nome))), link('gite', t(gite.nome))])}
${colonna(_('Contact', 'Contatti'), [wa('WhatsApp'), `<a href="tel:${sito.tel}">${sito.telScritto}</a>`, `<a href="mailto:${sito.email}">${sito.email}</a>`])}
</div>
<ul class="piede-lingue" aria-label="${_('Language', 'Lingua')}">${altreLingue('home')}</ul>
<div class="piede-legale"><p>${_('National registration codes (CIN):', 'Codici identificativi nazionali (CIN):')} ${case_.map((c) => `${c.nome} ${c.cin}`).join(', ')}.</p><p>${sito.nome}, ${sito.titolare}, ${sito.via}, ${sito.cap} ${sito.citta} (${sito.provincia}), ${_('Sardinia, Italy', 'Sardegna')}. ${_('VAT number', 'Partita IVA')} ${sito.piva}.</p><p><a href="${vai('privacy')}">${t(privacy.titolo)}</a>${art ? '' : ` <button type="button" data-consenso>${t(privacy.sezioni.find((x) => x.scelta).scelta)}</button>`}</p></div></footer>`;

  /** In basso, al telefono: il prezzo o le date, WhatsApp e un pulsante. WhatsApp sta qui dentro, così non copre i testi */
  const barra = (k) => `<aside class="barra" data-barra aria-label="${_('Your booking', 'La tua prenotazione')}" hidden><p data-barra-testo></p>${waSempre(k, 'wa tondo')}<a class="btn" href="${vai('prenota')}" data-barra-via>${_('Choose dates', 'Scegli le date')}</a></aside>`;

  /** La domanda sulle statistiche: due pulsanti uguali, e niente parte finché non si dice di sì. Al telefono prende il posto della barra in
      basso, e allora WhatsApp sta qui sopra */
  const consenso = art ? '' : `<section class="consenso" data-domanda aria-label="${_('Statistics', 'Statistiche')}" hidden>${waBreve('tondo')}<p>${_('May I count visits with Google Analytics cookies? They tell me which pages are useful. The website works just the same without them.', 'Posso contare le visite con i cookie di Google Analytics? Mi dicono quali pagine servono davvero. Il sito funziona uguale anche senza.')} <a href="${vai('privacy', 'statistiche')}">${t(privacy.titolo)}</a></p><div><button type="button" class="btn btn-2" data-risposta="rejected">${_('No, thanks', 'No, grazie')}</button><button type="button" class="btn btn-2" data-risposta="accepted">${_('Yes, that’s fine', 'Sì, va bene')}</button></div></section>`;

  /* ------------------------------------------------------------ calendario e richiesta */

  const passo = (k, dove, nome, valore) => `<div class="passo"><span id="${l}-${dove}-${k}">${nome}</span><span class="passo-tasti" role="group" aria-labelledby="${l}-${dove}-${k}"><button type="button" data-meno="${k}" aria-label="${_('One fewer', 'Uno in meno')}">−</button><output data-n="${k}">${valore}</output><button type="button" data-piu="${k}" aria-label="${_('One more', 'Uno in più')}">+</button></span></div>`;

  const foglio = `<dialog class="foglio" data-foglio aria-labelledby="${l}-foglio-t"><div class="foglio-testa"><h2 id="${l}-foglio-t">${_('Your dates', 'Le tue date')}</h2><p data-guida aria-live="polite"></p><button type="button" class="chiudi-x" data-chiudi>${_('Close', 'Chiudi')}</button></div>
<div class="cal" data-cal></div>
<p class="pr-avviso" data-avviso aria-live="polite"></p>
<div class="foglio-piede"><button type="button" class="testuale" data-azzera>${_('Clear dates', 'Cancella le date')}</button><a class="btn" href="${vai('prenota')}" data-vedi>${_('See the free homes', 'Vedi le case libere')}</a></div></dialog>
<dialog class="lente" data-lente aria-label="${_('Photos', 'Foto')}"><div class="lente-nastro" data-nastro tabindex="0"></div><p class="lente-testo" data-lente-testo aria-live="polite"></p><button type="button" class="chiudi-x" data-chiudi>${_('Close', 'Chiudi')}</button><button type="button" class="lente-prec" data-lente-passo="-1" aria-label="${_('Previous photo', 'Foto precedente')}">${icone.prec}</button><button type="button" class="lente-succ" data-lente-passo="1" aria-label="${_('Next photo', 'Foto successiva')}">${icone.succ}</button></dialog>`;

  const prenota = (c) => `<div class="pr${c ? '' : ' pr-tutte'}" data-pr${c ? ` data-casa="${c}"` : ''}>
<div class="pr-sx">${c ? '' : `<div class="pr-ospiti">${passo('ospiti', 'prenota', _('How many of you?', 'Quanti siete?'), 2)}</div>`}<div class="pr-guida"><p data-guida aria-live="polite">${_('Choose the day you arrive.', 'Scegli il giorno di arrivo.')}</p><button type="button" class="testuale" data-azzera hidden>${_('Clear dates', 'Cancella le date')}</button></div>
<div class="cal" data-cal></div>
<p class="pr-avviso" data-avviso aria-live="polite"></p>
<p class="pr-nota" data-nota>${_('Price per night, everything included. Minimum stay three nights; for fewer, write to Federico.', 'Prezzo a notte, tutto compreso. Soggiorno minimo tre notti: per meno notti scrivi a Federico.')}</p></div>
<div class="pr-dx" data-conto></div>
${c ? '' : `<div class="pr-lista" id="${id('prenota', 'case')}" data-lista></div>`}
<noscript><p>${_('The calendar needs JavaScript. You can write to Federico with your dates:', 'Il calendario ha bisogno di JavaScript. Puoi scrivere a Federico con le tue date:')} ${wa('WhatsApp', '', c ? casa[c].nome : '')}, <a href="mailto:${sito.email}">${sito.email}</a></p></noscript></div>`;

  /** Un valore per mese, senza righe: il prezzo più basso di una casa, o l'ora del tramonto */
  const tabellaMesi = (titolo, voci) => `<table class="mesi-in-fila"><caption>${titolo}</caption><tbody>${voci.map(([m, v, dati = '']) => `<tr><th scope="row">${maiuscola(M(m))}</th><td${dati}>${v}</td></tr>`).join('')}</tbody></table>`;

  /* ------------------------------------------------------------ pezzi ricorrenti */

  /** Ogni frase comincia a capo */
  const aCapo = (s) => s.split(/(?<=\.) (?=\p{Lu})/u).map((x) => `<span>${x}</span>`).join(' ');
  const maiuscola = (s) => { const x = String(s); return x.charAt(0).toUpperCase() + x.slice(1); };

  const dati = (c) => [
    t(c.tipo),
    _('Sleeps {n}', '{n} posti letto', { n: c.posti }),
    !c.camere ? null : c.camere > 1 ? _('{n} bedrooms', '{n} camere', { n: c.camere }) : _('1 bedroom', '1 camera'),
    c.bagni > 1 ? _('{n} bathrooms', '{n} bagni', { n: c.bagni }) : _('1 bathroom', '1 bagno'),
    c.mq ? _('{mq} m² ({ft} sq ft)', '{mq} m²', { mq: c.mq, ft: Math.round((c.mq * 10.764) / 50) * 50 }) : null,
    t(c.piani),
  ].filter(Boolean);

  const vociDi = (g) => g.voci.filter((x) => !x.solo || x.solo.includes(l));

  const elencoCompreso = (c) => {
    const auto = compreso.auto[c.parcheggio];
    const v = [...(auto ? [auto] : []), ...compreso.tutte, ...(compreso.dotazioni[c.id] ?? []), ...(c.lido ? compreso.dotazioni.lido : [])];
    const meta = Math.ceil(v.length / 2);
    return [v.slice(0, meta), v.slice(meta)].map((x) => `<ul class="righe">${x.map((y) => `<li><span>${t(y)}</span></li>`).join('')}</ul>`).join('');
  };

  const recensione = (r) => {
    const sua = r.lingua === l; // nella lingua in cui è stata scritta
    return `<figure class="recensione"><blockquote><p>${sua && r.originale ? r.originale : t(r.testo)}</p></blockquote><figcaption>${r.nome}, ${t(r.da)}${sua ? '' : `<small>${r.lingua === 'de' ? _('Translated from German', 'Tradotta dal tedesco') : _('Translated from English', 'Tradotta dall’inglese')}</small>`}</figcaption></figure>`;
  };

  const tabellaVoli = () => `<table class="voli"><caption class="solo-voce">${_('Nonstop flights', 'Voli diretti')}</caption><tbody>${voli.per[l].map((k) => voli.righe[k]).map((r) => `<tr><th scope="row">${t(r.da)}<small>${_('to {citta}', 'per {citta}', { citta: r.a })}</small></th><td>${r.chi}<small>${t(r.quando)}</small></td></tr>`).join('')}</tbody></table><p class="piccolo">${_('Checked on {data}. Schedules change: confirm with the airline before you book.', 'Verificati il {data}. Gli orari cambiano: controlla con la compagnia prima di prenotare.', { data: dataScritta(voli.verificatoPer[l] ?? voli.verificato) })}</p>`;

  /** Di tutto il profilo, o di una casa sola */
  const votoSuAirbnb = (x) => _('{voto} out of 5, across {n} reviews on Airbnb', '{voto} su 5, in {n} recensioni su Airbnb', { voto: decimale(x.voto, l), n: x.recensioni });

  /** Una foto grande per casa, con il nome, una riga e il prezzo sopra. Si tocca tutta. intere: quali occupano tutta la riga.
      gemelle: le case che si guardano insieme, { casa: ritaglio }. Stanno affiancate anche sul computer, con l'orizzonte alla stessa altezza */
  const grandi = (elenco, { intere = [], gemelle = {}, classe = '', da = '' } = {}) => `<ul class="grandi${classe}">${elenco.map((c, n) => {
    const riga = c.gemella && [da, elenco[n - 1]?.id].includes(c.gemella.di) ? c.gemella.riga : c.sotto;
    const alt = _('The terrace of {casa}, facing the sea', 'La terrazza di {casa}, davanti al mare', { casa: c.nome }), g = gemelle[c.id], intera = intere.includes(c.id);
    const img = g ? `<img src="${FOTO}/grandi/${g}-${art ? 1320 : 854}.webp" srcset="${srcset(`grandi/${g}`)}" sizes="(min-width:720px) 50vw, 100vw" width="854" height="1067" alt="${esc(alt)}" loading="lazy" decoding="async">`
      : `<picture>${inPiedi(c.cartella, classe ? '52vw' : '100vw')}${foto(c.cartella, c.apertura, alt, intera ? '100vw' : '(min-width:720px) 52vw, 100vw')}</picture>`;
    return `<li${g ? ' class="gemella"' : intera ? ' class="intera"' : ''}><a class="grande" href="${vai(c.id)}">${img}<div class="velo"><h3>${c.nome}</h3><span class="grande-riga">${t(riga)}</span>${daPrezzo(c.id)}</div></a></li>`;
  }).join('')}</ul>`;

  /** «Quanti siete?»: otto numeri da toccare. Nella home portano al confronto (via); nel confronto tolgono dall'elenco le case troppo piccole */
  const numeri = (k, via) => `<ul class="numeri" aria-labelledby="${id(k, 'quanti')}">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => { const nome = n === 1 ? _('1 guest', '1 ospite') : _('{n} guests', '{n} ospiti', { n }); return `<li>${via ? `<a href="${via}" data-per="${n}" aria-label="${nome}">${n}</a>` : `<button type="button" data-per="${n}" aria-pressed="false" aria-label="${nome}">${n}</button>`}</li>`; }).join('')}</ul>`;

  /** Dodici mesi sopra l'acqua, che sale quando il mare è caldo. verso: dove porta ogni mese; dati: attributi in più; goccia: anche i giorni di pioggia */
  const mesiMare = (verso, { dati: altri = () => '', goccia = false } = {}) => `<div class="mesi-mare${goccia ? ' con-pioggia' : ''}">${onda()}<ol>${mesi.map((m, k) => {
    const p = minoreMese(m.n), s = Math.abs(quota(mesi[(k + 1) % 12].mare) - quota(mesi[(k + 11) % 12].mare));
    return `<li style="--f:${quota(m.mare)};--s:${Math.round(s * 100) / 100}"><a href="${verso(m)}"${altri(m)}><span class="mm-mare"><span class="mm-eti">${_('Sea', 'Mare')} </span>${temperatura(m.mare, l)}</span><span class="mm-nome">${maiuscola(M(m.n))}</span><span class="mm-aria">${_('Highs', 'Massime')} ${temperatura(m.aria, l, true)}</span>${goccia ? `<span class="mm-pioggia">${icone.goccia}<span>${_('{n} days', '{n} giorni', { n: m.pioggia })}</span> <span class="solo-voce">${_('of rain', 'di pioggia')}</span></span>` : ''}<span class="mm-prezzo" data-da-tutte="${m.n}">${p ? _('from {prezzo}', 'da {prezzo}', { prezzo: euro(p, l) }) : _('on request', 'su richiesta')}</span></a></li>`;
  }).join('')}</ol></div>`;

  const fotoLido = (alt) => `<picture>${inPiedi('lido', '100vw')}${foto('alghero', 'lido', alt, '100vw')}</picture>`;

  /** L'ultima cosa della pagina: un pulsante solo che conta, e tutti i modi per scrivere */
  const contatti = `<ul class="contatti"><li><a href="tel:${sito.tel}">${sito.telScritto}</a></li><li><a href="mailto:${sito.email}">${sito.email}</a></li></ul>`;
  const contatto = (c) => (c
    ? `<section class="testo chiudi"><h2>${_('A question? Write to Federico.', 'Una domanda? Scrivi a Federico.')}</h2><p class="guida">${_('On WhatsApp the answer usually comes within minutes. Phone and email work too.', 'Su WhatsApp di solito risponde in pochi minuti. Se preferisci, ci sono anche il telefono e l’email.')}</p><p class="azioni">${wa(`${icone.whatsapp}${_('Write on WhatsApp', 'Scrivi su WhatsApp')}`, 'btn', c.nome)}</p>${contatti}</section>`
    : `<section class="testo chiudi"><h2>${_('When would you like to come?', 'Quando vorresti venire?')}</h2><p class="guida">${_('Choose your dates and see the full price straight away. Or write to Federico on WhatsApp: he usually replies within minutes.', 'Scegli le date e vedi subito il prezzo completo. Oppure scrivi a Federico su WhatsApp: di solito risponde in pochi minuti.')}</p><p class="azioni"><a class="btn" href="${vai('prenota')}">${_('Choose your dates', 'Scegli le date')}</a>${wa(`${icone.whatsapp}${_('Write on WhatsApp', 'Scrivi su WhatsApp')}`, 'btn btn-2')}</p>${contatti}</section>`);

  /** Le domande si aprono con un tocco: così la pagina si scorre in fretta */
  /** Le parole con cui si apre una pagina: la prima frase in grande, le altre da leggere con calma */
  const presenta = (testo) => { const [, prima, resto] = testo.match(/^(.+?[.!?])\s+(\p{Lu}.*)$/su) || [, testo, '']; return `<section class="testo casa-intro"><p>${prima}</p>${resto ? `<p class="guida">${resto}</p>` : ''}</section>`; };
  const apribili = (v) => `<div class="apribili">${v.map((x) => `<details><summary><span>${t(x.d)}</span></summary><p>${t(x.r)}</p></details>`).join('')}</div>`;

  /**
   * Ogni pagina si apre così: una foto da bordo a bordo, e il titolo sopra. x viene da «aperture» (dati.mjs) o dai dati di una casa.
   * sopra: il collegamento alla pagina che sta sopra a questa. sotto: una riga in più. classe: per farla più bassa.
   */
  /** Una parola lunghissima, come «Sonnenuntergang», al telefono non sta in una riga: quel titolo si scrive un po' più piccolo */
  const lunga = (titolo) => (/\p{L}{14}/u.test(titolo) ? ' class="lunga"' : '');
  const apre = (x, titolo, { sopra = '', sotto = '', classe = '' } = {}) => {
    // nel file unico le pagine stanno tutte insieme: si scaricano solo le foto di quella che si guarda
    const img = `<picture>${inPiedi(x.alta, '100vw', '(orientation:portrait)')}${foto(x.foto[0], x.foto[1], t(x.foto[2]), '100vw', (art ? ' loading="lazy"' : ' fetchpriority="high"') + (x.dove ? ` style="object-position:${x.dove}"` : ''))}</picture>`;
    return `<section class="eroe ${x.chiara ? 'eroe-chiara' : 'eroe-velo'}${classe}">${img}
<div class="${x.chiara ? 'eroe-testo' : 'velo'}">${sopra}<h1${lunga(titolo)}>${titolo}</h1>${sotto}</div></section>`;
  };
  const apertura = (k) => ({ alta: k, ...aperture[k] });

  const X = {
    l, art, _, t, M, vai, id, foto, inPiedi, lunga, apre, apertura, apribili, presenta, contatto, briciole, daPrezzo, minoreMese, tabellaMesi, mesiMare, grandi, maiuscola, dataScritta, fuori,
    mappa: (qui) => mappa({ t, _, vai }, qui), mappaCitta: (qui) => mappaCitta({ t, _, vai }, qui),
  };
  const G = pagineGuida(X);

  /* ------------------------------------------------------------ home */

  const nomi = Object.fromEntries(case_.map((c) => [c.id, `<a href="${vai(c.id)}">${c.nome}</a>`]));

  const primaDiPrenotare = (l === 'en' ? ['pagare', 'sicuro', 'cancellare', 'chiavi', 'bambini', 'auto', 'visto'] : ['pagare', 'compreso', 'cancellare', 'chiavi', 'bambini', 'parcheggio', 'auto'])
    .map((q) => domande.flatMap(vociDi).find((x) => x.id === q)).filter(Boolean);

  const paginaHome = () => `
<section class="eroe eroe-mare" aria-label="${sito.nome}"><picture><source media="(orientation:portrait)" srcset="${srcset('eroe-tel')}" sizes="100vw" width="540" height="877"><img src="${FOTO}/eroe-pc-${misure('eroe-pc')[0]}.webp" srcset="${srcset('eroe-pc')}" sizes="100vw" width="1338" height="889" fetchpriority="high" alt="${esc(_('The terrace of Alghero Fronte Mare, with wine and fruit on the table. Beyond the railing, the turquoise sea and Capo Caccia on the horizon', 'La terrazza di Alghero Fronte Mare, con il vino in fresco e la frutta sul tavolo. Oltre la ringhiera, il mare turchese e Capo Caccia all’orizzonte'))}"></picture>
<div class="eroe-testo"><h1>${_('Wake up to the sea.', 'Svegliati davanti al mare.', null, 'The big title over the photo of the sea, in place of everything else: short, warm, natural')} <span class="eroe-sotto">${_('Five homes by the sea in Alghero, Sardinia', 'Cinque case sul mare di Alghero')}</span></h1>
<p class="azioni"><button type="button" class="btn" data-apri>${_('When are you coming?', 'Quando vieni?', null, 'Main button of the home page: opens the calendar')}</button>${waBreve('tondo')}</p></div></section>
<section class="testo frase"><p class="frase-grande">${aCapo(_('Ten meters from the sand. Coffee on the terrace. And for everything else there’s {federico}, who lives here in Alghero.', 'A dieci metri dalla sabbia. Il caffè in terrazza. E per tutto il resto c’è {federico}, che vive qui ad Alghero.', { federico: `<a href="${vai('chi')}">Federico</a>` }, 'The big sentence under the opening photo. No gendered words for Federico. It must be clear that Federico lives in the town, not in the homes'))}</p>
<p class="guida">${_('The ten meters (33 feet) are for {fronte} and {sopra}, at Via Lido 113. {sky}, {sea} and {attico} look over the rooftops to the same water. All five have a terrace and a full kitchen.', 'I dieci metri valgono per {fronte} e {sopra}, in Via Lido 113. {sky}, {sea} e {attico} guardano lo stesso mare sopra i tetti della città. Tutte e cinque hanno una terrazza e una cucina completa.', nomi)}</p></section>
<section class="case-grandi" aria-labelledby="${id('home', 'case')}"><div class="testo"><h2 id="${id('home', 'case')}">${_('Five terraces, one horizon', 'Cinque terrazze, un orizzonte')}</h2><p class="guida">${_('The first two are in the same building, at Via Lido 113, and share the same view: Fronte Mare is two floors up, Sopra il Mare three.', 'Le prime due sono nello stesso palazzo, in Via Lido 113, e hanno la stessa vista: Fronte Mare al secondo piano, Sopra il Mare al terzo.')}</p><p><a href="${vai('case')}">${_('Compare the homes', 'Confronta le case')}</a></p></div>
${grandi(case_, { intere: ['attico'], gemelle: { fronte: 'insieme-fronte', sopra: 'insieme-sopra' } })}</section>
<section class="scegli" aria-labelledby="${id('home', 'quale')}"><div class="testo a-fianco"><div><h2 id="${id('home', 'quale')}">${_('Which one is yours?', 'Qual è la tua?')}</h2><p class="guida">${_('The same sea in front of every table. Choose how high you want to sit, and how many of you there are.', 'Davanti a ogni tavolo c’è lo stesso mare. Scegli da che altezza guardarlo, e in quanti siete.')}</p></div>
<div class="quanti"><h3 id="${id('home', 'quanti')}">${_('How many of you?', 'Quanti siete?')}</h3>${numeri('home', vai('case'))}<p class="azioni"><a class="btn" href="${vai('case')}">${_('Compare the homes', 'Confronta le case')}</a></p></div></div></section>
<section class="lido"><div class="lido-foto">${fotoLido(_('Lido beach and the bay of Alghero from above', 'La spiaggia del Lido e il golfo di Alghero dall’alto'))}<div class="velo"><h2>${_('Alghero, from someone who lives here', 'Alghero, da\u00a0chi ci\u00a0vive')}</h2><p class="guida">${_('Federico’s {n} places to eat, swim and watch the sun go down. No tourist traps.', 'I {n} posti dove Federico mangia, fa il bagno e guarda il sole che scende. Niente trappole turistiche.', { n: quantiPosti })} <a href="${vai('guida')}">${_('Read the guide', 'Leggi la guida')}</a></p></div></div>
<div class="testo tre">${['Porto Ferro', 'Trattoria Lo Romanì', 'A day on a boat'].map((n) => luoghi.find((x) => inglese(x.nome) === n)).map((x) => `<div><h3>${t(x.nome)}</h3><p>${t(x.testo)}</p></div>`).join('')}</div>
${G.riga()}</section>
<section class="testo voci"><h2 class="voto">${votoSuAirbnb(sito)}</h2><p class="superhost">${_('Federico is a Superhost and has been hosting for {anni} years.', 'Federico è Superhost e ospita da {anni} anni.', { anni: sito.anniHost })}</p><blockquote class="voce-grande"><p>${VIRGOLETTE[l][0]}${t(recensioni[0].breve)}${VIRGOLETTE[l][1]}</p><footer>${_('Matt, from Texas', 'Matt, dal Texas')}</footer></blockquote>
<div class="recensioni">${recensioni.slice(1).map(recensione).join('')}</div></section>
<section class="federico"><figure>${foto('fronte-mare', 'dettaglio-specchio', _('A round mirror in Fronte Mare reflecting the terrace and the sea', 'Uno specchio rotondo a Fronte Mare che riflette la terrazza e il mare'), '(min-width:900px) 70vw, 100vw')}</figure>
<div class="federico-testo"><h2>${_('One host', 'Una persona')}, ${_('from your first message to your last morning', 'dal primo messaggio all’ultima mattina')}</h2>
<p>${_('I’m Federico. I’m Sardinian, and I’ve lived in Alghero for eight years. I answer your messages myself. The day you arrive, you choose: I meet you at the door, or you let yourself in with a code. If something breaks, I come and fix it. The rest of the time, the terrace is yours.', 'Sono Federico. Sono sardo e vivo ad Alghero da otto anni. Ai messaggi rispondo io. Il giorno che arrivi scegli tu: ti aspetto alla porta, oppure entri per conto tuo con un codice. Se qualcosa si rompe vengo a sistemarla. Per il resto, la terrazza è tua.')}</p><p><a href="${vai('chi')}">${_('About your host', 'Chi ti ospita')}</a></p></div></section>
<section class="acqua prezzo"><div class="testo a-fianco"><div><h2>${_('The price you see is the price you pay', 'Il prezzo che vedi è il prezzo che paghi')}</h2><p class="guida">${_('Open the calendar and every night has its price: {sconto}% below the same night on Airbnb. From seven nights it drops by another {settimana}%. No service fee, no cleaning fee at the end.', 'Apri il calendario e ogni notte ha il suo prezzo: il {sconto}% in meno della stessa notte su Airbnb. Da sette notti scende di un altro {settimana}%. Niente costi di servizio, niente pulizie da aggiungere alla fine.')}</p><p class="azioni solo-largo"><a class="btn" href="${vai('prenota')}">${_('See dates and prices', 'Vedi date e prezzi')}</a></p></div>
<div><h3>${_('Already in the price', 'Già nel prezzo')}</h3><ul class="righe">${compreso.tutte.map((x) => `<li><span>${t(x)}</span></li>`).join('')}<li><span>${t(compreso.auto.posto)}</span><small>${_('at Via Lido 113', 'in Via Lido 113')}</small></li><li><span>${t(compreso.auto.garage)}</span><small>Sky Suite</small></li></ul><p class="piccolo">${_('The only thing to add is Alghero’s tourist tax: in {anno}, €2 per person per night for the first seven nights. Children under 12 don’t pay.', 'Da aggiungere c’è solo l’imposta di soggiorno di Alghero: nel {anno}, 2 € a persona a notte per le prime sette notti. Sotto i 12 anni non si paga.')}</p></div></div></section>
<section class="mare" aria-labelledby="${id('home', 'mare')}"><div class="testo"><h2 id="${id('home', 'mare')}">${_('The sea, month by month', 'Il mare, mese per mese')}</h2><p class="guida">${_('June and September are the months Federico would pick: warm water, quieter beaches, lower prices than August.', 'Giugno e settembre sono i mesi che sceglierebbe Federico: acqua calda, spiagge più tranquille, prezzi più bassi di agosto.')}</p><p class="mare-via"><a href="${vai('quando')}">${_('When to come, month by month', 'Quando venire, mese per mese')}</a></p></div>
${mesiMare(() => vai('prenota'), { dati: (m) => ` data-mese="${m.n}"` })}
<p class="mare-nota"><span>${_('Averages of five recent years: the sea measured by satellite off Alghero, the daily highs at the airport. Near the shore, on summer afternoons, the water is often warmer. The price is the lowest among the five homes.', 'Medie di cinque anni recenti: il mare misurato dal satellite davanti ad Alghero, le massime dell’aria all’aeroporto. Vicino a riva, nei pomeriggi d’estate, l’acqua è spesso più calda. Il prezzo è il più basso fra le cinque case.')}</span></p></section>
<section class="testo a-fianco arrivare"><div><h2>${arrivare[l][0]}</h2><p class="guida">${arrivare[l][1]}</p></div><div>${tabellaVoli()}</div></section>
<section class="testo a-fianco brevi"><h2>${_('Before you book', 'Prima di prenotare')}</h2><div>${apribili(primaDiPrenotare)}<p class="azioni"><a href="${vai('info')}">${_('All questions and answers', 'Tutte le domande e risposte')}</a></p></div></section>
${contatto()}
<figure class="sfuma">${foto('fronte-mare', 'vista-alghero', _('The old town of Alghero across the water, with the bell tower of the cathedral', 'La città vecchia di Alghero oltre l’acqua, con il campanile della cattedrale'), '(min-width:720px) 100vw, 100vw')}</figure>`;

  /* ------------------------------------------------------------ una casa */

  const paginaCasa = (c) => {
    const dist = c.lido ? distanze : c.id === 'attico' ? distanzeAttico : distanzeOrti;
    const altreCase = case_.filter((x) => x.id !== c.id);
    const recensioniCasa = c.lido ? recensioni.filter((r) => (c.id === 'fronte' ? ['matt', 'marlen'] : ['matt', 'phil']).includes(r.id)) : [];
    /** Quanto spazio prende una foto della stanza: dipende da quante ce ne sono e dal suo posto */
    const larga = (n, k) => (n === 1 ? '100vw' : n === 2 ? '(min-width:720px) 64vw, 100vw' : n === 4 ? (k % 3 ? '(min-width:720px) 62vw, 75vw' : '(min-width:720px) 62vw, 100vw') : k === 0 ? '(min-width:720px) 84vw, 100vw' : '(min-width:720px) 45vw, 75vw');
    const mesiSuoi = mesiConPrezzo(c.id);
    return `
${apre({ foto: [c.cartella, c.apertura, c.sotto], alta: c.cartella }, c.nome, { sopra: briciole('case', _('The homes', 'Le case')), sotto: `<p class="eroe-riga">${t(c.sotto)}</p>`, classe: ' eroe-casa' })}
<section class="testo casa-testa"><div><ul class="dati">${dati(c).map((x) => `<li>${x}</li>`).join('')}</ul><p class="voto-casa">${votoSuAirbnb(c)}</p>${daPrezzo(c.id)}</div><p class="azioni"><a class="btn" href="${vai(c.id, 'date')}">${_('Choose your dates', 'Scegli le date')}</a>${waBreve('tondo', c.nome)}</p></section>
<section class="testo casa-intro"><p>${t(c.intro)}</p><p class="guida">${t(c.sintesi)}</p></section>
<section class="stanze" aria-label="${_('Room by room', 'Stanza per stanza')}">${c.spazi.map((s) => `<div class="stanza"><div class="stanza-foto quante-${s.foto.length}">${s.foto.map(([n, a], k) => `<button type="button" class="apri-foto" data-foto="${FOTO}/${c.cartella}/${n}-1600.webp" data-testo="${esc(t(a))}">${foto(c.cartella, n, t(a), larga(s.foto.length, k))}</button>`).join('')}</div><div class="testo a-fianco stanza-testo"><h2>${t(s.nome)}</h2><p>${t(s.testo)}</p></div></div>`).join('')}</section>
<section class="testo a-fianco per-te"><div><h2>${_('It’s for you if…', 'Fa per te se…', null, 'Heading. The text under it goes on with the sentence')}</h2><p class="guida">${t(c.scegli)}</p></div><div><h2>${_('Good to know', 'Da sapere')}</h2><p class="guida">${maiuscola(t(c.sappi))}</p></div></section>
<section class="acqua date-prezzi" id="${id(c.id, 'date')}"><div class="testo a-fianco"><h2>${_('Dates and prices', 'Date e prezzi')}</h2><p class="guida">${_('Every night shows its price, everything included. Choose the day you arrive and the day you leave, and the total appears.', 'Ogni notte mostra il suo prezzo, tutto compreso. Scegli il giorno di arrivo e quello di partenza: il totale compare subito.')}</p></div>${prenota(c.id)}
${mesiSuoi.length ? tabellaMesi(_('Lowest price per night, by month', 'Prezzo più basso a notte, mese per mese'), mesiSuoi.map((m) => [m, euro(prezziDi(c.id)[m], l), ` data-da-mese="${c.id}-${m}"`])) : ''}
<section class="testo a-fianco compreso"><h2>${_('Already in the price', 'Già nel prezzo')}</h2><div class="compreso-liste">${elencoCompreso(c)}<p class="piccolo">${_('The only thing to add is Alghero’s tourist tax: in {anno}, €2 per person per night for the first seven nights.', 'Da aggiungere c’è solo l’imposta di soggiorno di Alghero: nel {anno}, 2 € a persona a notte per le prime sette notti.')} ${c.animali === 'piccoli' ? _('Small pets are welcome: just tell Federico.', 'Gli animali di piccola taglia sono benvenuti: basta dirlo a Federico.') : _('Pets are welcome: just tell Federico.', 'Gli animali sono benvenuti: basta dirlo a Federico.')}</p></div></section></section>
<section class="dove${c.lido ? '' : ' dove-mappa'}">${c.lido ? `<figure class="dove-foto">${foto('alghero', 'lido', _('Lido beach from above: Via Lido runs right behind the sand', 'La spiaggia del Lido dall’alto: Via Lido corre subito dietro la sabbia'), '(min-width:720px) 100vw, 100vw')}<figcaption>${_('Lido beach. Via Lido is the road that runs right behind the sand.', 'La spiaggia del Lido. Via Lido è la strada subito dietro la sabbia.')}</figcaption></figure>` : X.mappaCitta(c)}
<div class="testo a-fianco dove-testo"><div><h2>${_('Where it is', 'Dov’è')}</h2><p>${c.via}, ${sito.cap} Alghero. <a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${c.via}, Alghero, Italy`)}" ${fuori}>${_('Open in Google Maps', 'Apri in Google Maps')}</a></p><p><a href="${vai('zone', zone.elenco.find((z) => z.case?.includes(c.id)).id)}">${_('What this area is like', 'Com’è questa zona')}</a></p><p class="cin">${_('National registration code (CIN)', 'Codice identificativo nazionale (CIN)')}${duePunti} ${c.cin}</p></div><table class="distanze"><caption class="solo-voce">${_('Distances', 'Distanze')}</caption><tbody>${dist.map((d) => `<tr><th scope="row">${t(d.cosa)}</th><td>${t(d.quanto)}</td></tr>`).join('')}</tbody></table></div></section>
${recensioniCasa.length ? `<section class="testo voci voci-casa"><h2>${_('{voto} out of 5, across {n} reviews of this home', '{voto} su 5, in {n} recensioni di questa casa', { voto: decimale(c.voto, l), n: c.recensioni })}</h2><div class="recensioni">${recensioniCasa.map(recensione).join('')}</div></section>` : ''}
${contatto(c)}
<section class="altre"><div class="testo a-fianco"><h2>${_('The other four', 'Le altre quattro')}</h2><p class="azioni"><a class="btn btn-2" href="${vai('case')}">${_('Compare all five', 'Confronta tutte e cinque')}</a></p></div>${grandi(altreCase, { classe: ' quattro', da: c.id })}</section>`;
  };

  /* ------------------------------------------------------------ confronto */

  const paginaCase = () => {
    const righe = [
      [_('Type', 'Tipo', null, 'Table row label: studio, apartment, penthouse'), (c) => t(c.tipo)],
      [_('Sleeps', 'Posti letto', null, 'Table row label: how many people the home sleeps'), (c) => c.posti],
      [_('Beds', 'Letti'), (c) => t(c.tabella.letti)],
      [_('Bathrooms', 'Bagni'), (c) => c.bagni],
      [_('Terrace', 'Terrazza'), (c) => t(c.tabella.terrazza)],
      [_('Floor', 'Piano', null, 'Table row label: which floor the home is on'), (c) => t(c.piani)],
      [_('To the beach', 'Spiaggia', null, 'Table row label: distance to the beach'), (c) => (c.lido ? _('10 m (33 ft)', '10 m') : c.id === 'attico' ? _('20 minutes on foot', '20 minuti a piedi') : _('5 minutes on foot', '5 minuti a piedi'))],
      [_('Parking', 'Parcheggio'), (c) => t(parcheggi[c.parcheggio])],
      [_('On Airbnb', 'Su Airbnb', null, 'Table row label: the rating and the number of reviews on Airbnb'), (c) => _('{voto} out of 5, {n} reviews', '{voto} su 5, {n} recensioni', { voto: decimale(c.voto, l), n: c.recensioni })],
      [_('Choose it if', 'Sceglila se'), (c) => t(c.scegli)],
      [_('Good to know', 'Da sapere'), (c) => t(c.sappi)],
    ];
    return `
<section class="testo apertura"><h1>${_('Which one is yours?', 'Qual è la tua?')}</h1><div class="a-fianco"><p class="guida">${_('Five vacation rentals in Alghero, Sardinia, all with a terrace and a view of the sea. They differ in height, size and distance from the sand.', 'Cinque case vacanza ad Alghero, in Sardegna, tutte con terrazza e vista mare. Cambiano l’altezza, lo spazio e la distanza dalla sabbia.')} <a href="${vai('zone')}">${_('Which area to choose', 'Quale zona scegliere')}</a></p>
<div class="quanti"><h2 id="${id('case', 'quanti')}">${_('How many of you?', 'Quanti siete?')}</h2>${numeri('case')}<p class="quanti-esito"><span data-esito aria-live="polite">${_('Tap a number: only the homes with room for everyone stay on the list.', 'Tocca un numero: nell’elenco restano solo le case con posto per tutti.')}</span> <button type="button" class="testuale" data-rivedi hidden>${_('Show all five', 'Mostrale tutte e cinque')}</button></p></div></div></section>
<section class="confronto" aria-label="${_('Comparison of the five homes', 'Confronto fra le cinque case')}"><ul data-confronto>${case_.map((c, n) => `<li data-di="${c.id}"><a class="grande" href="${vai(c.id)}"><picture>${inPiedi(c.cartella, '(min-width:1100px) 50vw, (min-width:720px) 46vw, 100vw', '(max-width:1099px)')}<img src="${FOTO}/striscia/${c.cartella}-560.webp" srcset="${srcset(`striscia/${c.cartella}`)}" sizes="20vw" width="560" height="960" alt="${esc(_('The terrace of {casa}, facing the sea', 'La terrazza di {casa}, davanti al mare', { casa: c.nome }))}"${n ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}></picture><div class="velo"><h2>${c.nome}</h2>${daPrezzo(c.id)}</div></a>
<dl>${righe.map(([nome, f]) => `<div><dt>${nome}</dt><dd>${maiuscola(f(c))}</dd></div>`).join('')}</dl></li>`).join('')}</ul></section>
<section class="lido due-insieme"><div class="lido-foto">${fotoLido(_('Lido beach and the bay of Alghero from above', 'La spiaggia del Lido e il golfo di Alghero dall’alto'))}<div class="velo"><h2>${_('Eight of you? Take both on the beach', 'Siete in otto? Prendete le due sulla spiaggia')}</h2><p class="guida">${_('Fronte Mare and Sopra il Mare are in the same building, one above the other. Together they sleep eight: two families, two front doors, one beach.', 'Fronte Mare e Sopra il Mare sono nello stesso palazzo, una sopra l’altra. Insieme fanno otto posti letto: due famiglie, due porte, una spiaggia.')}</p><p class="azioni"><a class="btn btn-2" href="${vai('prenota')}${art ? '' : '?ospiti=8'}" data-per="8">${_('Check the dates', 'Controlla le date')}</a></p></div></div></section>
${contatto()}`;
  };

  /* ------------------------------------------------------------ prenota */

  const paginaPrenota = () => `
${apre(apertura('prenota'), _('Dates and prices', 'Date e prezzi'), { classe: ' bassa' })}
<section class="acqua date-prezzi" id="${id('prenota', 'date')}"><div class="testo"><p class="guida">${_('Each night shows the lowest price among the homes that fit you. Choose your dates to compare the totals.', 'Ogni notte mostra il prezzo più basso fra le case adatte a voi. Scegli le date e confronta i totali.')}</p></div>${prenota(null)}</section>
<section class="testo tre come"><div><h2>${_('You ask', 'Chiedi')}</h2><p>${_('Choose the dates and the home, then send Federico the request: on WhatsApp the message is already written, or you can leave your email.', 'Scegli le date e la casa, poi manda la richiesta a Federico: su WhatsApp il messaggio è già scritto, oppure lasci la tua email.')}</p></div><div><h2>${_('Federico confirms', 'Federico conferma')}</h2><p>${_('On WhatsApp usually within minutes, by email it takes a little longer. A {acconto}% deposit, by card or bank transfer, holds the home. Cancel up to {disdetta} days before you arrive and you get it all back.', 'Su WhatsApp di solito in pochi minuti, per email ci vuole un po’ di più. Con il {acconto}% di caparra, con carta o bonifico, la casa è tua. Se disdici almeno {disdetta} giorni prima dell’arrivo, Federico ti rimborsa tutto.')}</p></div><div><h2>${_('You arrive', 'Arrivi')}</h2><p>${_('From 3 PM, the way you prefer: Federico meets you and shows you the home, or you let yourself in with a code. The balance is due when you arrive.', 'Dalle 15:00, come preferisci: Federico ti aspetta e ti mostra la casa, oppure entri per conto tuo con un codice. Il saldo si paga all’arrivo.')}</p></div></section>`;

  /* ------------------------------------------------------------ domande */

  const paginaInfo = () => `
${apre(apertura('info'), _('Questions and answers', 'Domande e risposte'))}
${presenta(`${_('If yours isn’t here, write to me on WhatsApp. I usually reply within minutes:', 'Se la tua non c’è, scrivimi su WhatsApp. Di solito rispondo in pochi minuti:')} ${wa(`<span class="unito">${sito.telScritto}</span>`)}`)}
${domande.map((g) => `<section class="testo a-fianco gruppo" id="${id('info', g.id)}"><h2>${t(g.gruppo)}</h2><div>${apribili(vociDi(g))}${g.altro ? `<p class="azioni"><a href="${vai(g.altro[0])}">${t(g.altro[1])}</a></p>` : ''}</div></section>`).join('\n')}
<section class="testo a-fianco gruppo" id="${id('info', 'voli')}"><h2>${_('Nonstop flights', 'Voli diretti')}</h2><div>${tabellaVoli()}</div></section>
${contatto()}`;

  /* ------------------------------------------------------------ chi ti ospita */

  const paginaChi = () => `
${apre(apertura('chi'), _('I’m Federico', 'Sono Federico'))}
${presenta(_('I’m Sardinian, from Sassari, and I’ve lived in Alghero for eight years. Before that I traveled a lot. Then I came back and understood that this was where I wanted to stay. Hosting is my job, the only one I have. When you write, I’m the one who answers.', 'Sono sardo, di Sassari, e vivo ad Alghero da otto anni. Prima ho viaggiato parecchio, poi sono tornato in Sardegna e ho capito che volevo restare qui. Ospitare è il mio lavoro, l’unico che ho. Quando scrivi, rispondo io.'))}
<section class="testo tre come"><div><h2>${_('Before you come', 'Prima che arrivi')}</h2><p>${_('You tell me your dates and who’s with you. I tell you which home I’d choose, even if it’s the least expensive one.', 'Mi dici le date e con chi vieni. Ti dico quale casa sceglierei io, anche se è quella che costa meno.')}</p></div><div><h2>${_('The day you arrive', 'Il giorno che arrivi')}</h2><p>${_('You choose. I can meet you at the door, show you how everything works and mark the good places on your map. Or you let yourself in with a code, and I’m a message away.', 'Scegli tu. Posso aspettarti alla porta, mostrarti come funziona tutto e segnarti i posti buoni sulla mappa. Oppure entri per conto tuo con un codice, e io sono a un messaggio di distanza.')}</p></div><div><h2>${_('While you’re here', 'Mentre sei qui')}</h2><p>${_('If you need a table at a restaurant or a day on a boat, I’m happy to book it for you. If something breaks, I come and fix it, or I find someone who can.', 'Se ti serve un tavolo al ristorante o una giornata in barca, te li prenoto volentieri io. Se qualcosa si rompe vengo a sistemarla, o trovo chi può farlo.')}</p></div></section>
<section class="lido fronte-mare"><div class="lido-foto">${fotoLido(_('Lido beach from above: Via Lido runs right behind the sand', 'La spiaggia del Lido dall’alto: Via Lido corre subito dietro la sabbia'))}<div class="velo"><h2>${_('What I mean by seafront', 'Cosa intendo per fronte mare')}</h2><p class="guida">${_('First line of coast, with no building in front. Between Via Lido 113 and the beach there is only the road: you cross it and you’re on the sand. The other three homes see the sea from above, and I tell you so.', 'Prima linea, senza palazzi davanti. Tra Via Lido 113 e la spiaggia c’è solo la strada: la attraversi e sei sulla sabbia. Le altre tre case il mare lo vedono dall’alto, e te lo dico subito.')}</p></div></div></section>
<section class="testo voci"><h2 class="voto">${votoSuAirbnb(sito)}</h2><p class="superhost">${_('I’m a Superhost and have been hosting for {anni} years.', 'Sono Superhost e ospito da {anni} anni.', { anni: sito.anniHost })}</p><div class="recensioni">${recensioni.map(recensione).join('')}</div></section>
${contatto()}`;

  /* ------------------------------------------------------------ la caparra */

  /**
   * Si apre dal link che Federico manda quando conferma. Le situazioni possibili sono scritte qui tutte insieme: lo script chiede al
   * server a che punto è quella prenotazione, mostra i pezzi giusti (data-quando) e ci mette casa, date e importi (data-v).
   */
  const paginaCaparra = () => {
    const v = (k) => `<span data-v="${k}"></span>`;
    const se = (stati, dentro) => `<div data-quando="${stati}" hidden>${dentro}</div>`;
    const dice = (stati, titolo, testo) => se(stati, `<h1>${titolo}</h1><p class="guida">${testo}</p>`);
    const riga = (nome, k, stati = '', classe = '') => `<div${classe ? ` class="${classe}"` : ''}${stati ? ` data-quando="${stati}"` : ''}><dt>${nome}</dt><dd data-v="${k}"></dd></div>`;
    const viaWa = (testo, classe, quale) => wa(testo, classe).replace(' data-saluto', ` data-scrivi="${quale}"`);
    const conImporti = 'da_pagare spento pagata';
    const daPagare = _('The deposit for {casa}', 'La caparra per {casa}', { casa: v('casa') });
    const messaggi = {
      caparra: _('Hi Federico! I’m writing about the deposit for {casa}, {quando}.', 'Ciao Federico! Ti scrivo per la caparra di {casa}, {quando}.', { casa: '{casa}', quando: '{quando}' }),
      bonifico: _('Hi Federico! I’d rather pay the deposit for {casa} ({quando}) by bank transfer. Could you send me the details?', 'Ciao Federico! Preferisco pagare la caparra di {casa} ({quando}) con un bonifico. Mi mandi i dati?', { casa: '{casa}', quando: '{quando}' }),
      link: _('Hi Federico! The link for the deposit isn’t working for me.', 'Ciao Federico! Il link della caparra non mi funziona.'),
    };
    return `
<section class="caparra" data-caparra${Object.entries(messaggi).map(([k, x]) => ` data-msg-${k}="${esc(x)} "`).join('')}>
<div class="caparra-testo"><p class="solo-voce" role="status" data-novita></p>
<div data-quando="carico"><h1>${_('Your deposit', 'La tua caparra')}</h1><p class="guida">${_('One moment…', 'Un momento…')}</p><noscript><p>${_('To pay here you need JavaScript. You can write to Federico:', 'Per pagare da qui serve JavaScript. Puoi scrivere a Federico:')} ${wa('WhatsApp')}, <a href="mailto:${sito.email}">${sito.email}</a></p></noscript></div>
${dice('da_pagare', daPagare, _('Federico has confirmed your dates. Pay the deposit and the home is yours; the balance is due when you arrive.', 'Federico ha confermato le tue date. Con la caparra la casa è tua, e il saldo lo paghi quando arrivi.'))}
${dice('spento', daPagare, _('Federico has confirmed your dates. Right now the deposit can’t be paid by card: write to Federico, who will send you the bank details.', 'Federico ha confermato le tue date. In questo momento la caparra non si può pagare con la carta: scrivi a Federico, che ti manda i dati per il bonifico.'))}
${dice('pagata', _('See you in Alghero', 'Ci vediamo ad Alghero'), _('The deposit has arrived and {casa} is waiting for you. The balance is due when you arrive.', 'La caparra è arrivata e {casa} ti aspetta. Il saldo lo paghi quando arrivi.', { casa: v('casa') }))}
${dice('verifica', _('Checking your payment', 'Controlliamo il pagamento'), _('If you’ve just paid, please don’t pay again: we can’t see the payment yet, but it isn’t lost. Try again in a minute, or write to Federico.', 'Se hai appena pagato non rifarlo: il pagamento da qui ancora non si vede, ma non è perso. Riprova fra un minuto, oppure scrivi a Federico.'))}
${dice('persa', _('Your deposit has arrived', 'La caparra è arrivata'), _('The payment for {casa} went through, but we can’t see your booking from here. Write to Federico to check it together.', 'Il pagamento per {casa} è andato a buon fine, ma da qui la prenotazione non si vede. Scrivi a Federico per controllare insieme.', { casa: v('casa') }))}
${dice('attesa', _('Not confirmed yet', 'Manca ancora la conferma'), _('Federico hasn’t confirmed these dates for {casa} yet. After the confirmation you can pay the deposit right here: the link stays the same.', 'Federico non ha ancora confermato queste date per {casa}. Dopo la conferma la caparra si paga da qui: il link resta lo stesso.', { casa: v('casa') }))}
${dice('annullata', _('This booking has been canceled', 'Questa prenotazione è annullata'), _('For {casa}, on these dates, there’s nothing to pay. If you’ve already paid the deposit, or you’d like other dates, write to Federico.', 'Per {casa}, in queste date, non c’è niente da pagare. Se hai già versato la caparra, o vuoi altre date, scrivi a Federico.', { casa: v('casa') }))}
${dice('passata', _('The day of arrival has passed', 'Il giorno di arrivo è passato'), _('There’s nothing more to pay from here for {casa}. If you need anything, write to Federico.', 'Per {casa} da qui non c’è più niente da pagare. Se ti serve qualcosa, scrivi a Federico.', { casa: v('casa') }))}
${dice('niente', _('This link doesn’t work', 'Il link non funziona'), _('This page opens from the link Federico sends you with the confirmation. Open it again from that message. If it still doesn’t work, write to Federico.', 'Questa pagina si apre dal link che Federico ti manda con la conferma. Riaprila da quel messaggio. Se non funziona, scrivi a Federico.'))}
${dice('errore', _('This page isn’t loading', 'La pagina non si carica'), _('The problem is on our side, not in your link. Try again in a minute, or write to Federico.', 'Il problema è nostro, non del tuo link. Riprova fra un minuto, oppure scrivi a Federico.'))}
<div class="conto" data-quando="${conImporti} persa attesa annullata passata" hidden><dl class="conto-voci">${riga(_('Arrive', 'Arrivo'), 'arrivo')}${riga(_('Leave', 'Partenza'), 'partenza')}${riga(_('Total, {notti}', 'Totale, {notti}', { notti: v('notti') }), 'totale', conImporti)}${riga(_('Deposit, {percento}%', 'Caparra, {percento}%', { percento: v('percento') }), 'caparra', 'da_pagare spento', 'tot')}${riga(`${_('Deposit paid', 'Caparra pagata')} <small data-v="pagata"></small>`, 'caparra', 'pagata persa', 'tot')}${riga(_('When you arrive', 'Quando arrivi'), 'saldo', conImporti)}</dl></div>
${se('da_pagare', `<button type="button" class="btn" data-paga><span>${_('Pay {importo} by card', 'Paga {importo} con la carta', { importo: v('caparra') })}</span><span hidden>${_('Opening the payment page…', 'Si apre la pagina per pagare…')}</span></button>
<p class="avviso" role="alert" data-nonva hidden>${_('The payment page didn’t open. Try again in a moment, or write to Federico.', 'La pagina per pagare non si è aperta. Riprova fra un momento, oppure scrivi a Federico.')}</p>
<p class="piccolo">${_('You pay on Stripe’s secure page, by card, Apple Pay or Google Pay. Your card number never passes through this website.', 'Paghi sulla pagina sicura di Stripe, con carta, Apple Pay o Google Pay. Il numero della carta da questo sito non passa.')}</p>
<p class="piccolo" data-v="regola"></p>
<p class="piccolo">${_('Would you rather pay by bank transfer?', 'Preferisci il bonifico?')} ${viaWa(_('Ask Federico for the details', 'Chiedi i dati a Federico'), '', 'bonifico')}</p>`)}
<p class="piccolo" data-quando="${conImporti}" hidden>${_('Alghero’s tourist tax isn’t in the balance: in {anno}, €2 per person per night for the first seven nights. Children under 12 don’t pay.', 'Nel saldo non c’è l’imposta di soggiorno di Alghero: nel {anno}, 2 € a persona a notte per le prime sette notti. Sotto i 12 anni non si paga.')}</p>
${se('pagata', `<p class="piccolo" data-quando="ricevuta">${_('Stripe sends the receipt for the payment to your email.', 'La ricevuta del pagamento te la manda Stripe per email.')}</p>
<h2>${_('While you wait', 'Intanto')}</h2><ul class="temi-riga"><li><a href="${vai('guida')}">${_('Alghero guide', 'Guida di Alghero')}</a></li><li><a href="${vai('info', 'voli')}">${_('Nonstop flights', 'Voli diretti')}</a></li><li><a href="${vai('info')}">${_('Questions and answers', 'Domande e risposte')}</a></li></ul>`)}
${se('spento', `<p class="azioni">${viaWa(`${icone.whatsapp}${_('Ask for the bank details', 'Chiedi i dati per il bonifico')}`, 'btn', 'bonifico')}</p>`)}
${se('errore verifica', `<p class="azioni"><button type="button" class="btn" data-riprova>${_('Try again', 'Riprova')}</button>${viaWa(`${icone.whatsapp}${_('Write on WhatsApp', 'Scrivi su WhatsApp')}`, 'btn btn-2', 'caparra')}</p>`)}
${se('pagata persa attesa annullata passata niente', `<p class="azioni">${viaWa(`${icone.whatsapp}${_('Write on WhatsApp', 'Scrivi su WhatsApp')}`, 'btn btn-2', 'caparra')}</p>`)}
<p class="piccolo caparra-contatti" data-quando="niente errore verifica persa spento" hidden><a href="mailto:${sito.email}">${sito.email}</a>, <a href="tel:${sito.tel}">${sito.telScritto}</a></p></div>
<figure class="caparra-foto" data-qui-foto></figure>
${case_.map((c) => `<template data-foto-di="${c.id}">${foto(c.cartella, c.apertura, t(c.sotto), '(min-width:900px) 80vw, 100vw')}</template>`).join('\n')}
</section>`;
  };

  /* ------------------------------------------------------------ privacy e cookie */

  const paginaPrivacy = () => {
    const riempi = { email: `<a href="mailto:${sito.email}">${sito.email}</a>`, ...Object.fromEntries(Object.entries(privacy.collegamenti).map(([k, [u, n]]) => [k, `<a href="${u}" ${fuori}>${t(n)}</a>`])) };
    // al telefono le righe si impilano: i ruoli scritti a mano la fanno restare una tabella anche per chi la ascolta
    const tabella = (x) => `<table class="tabella-cookie" role="table"><thead role="rowgroup"><tr role="row">${x.testa.map((y) => `<th scope="col" role="columnheader">${t(y)}</th>`).join('')}</tr></thead><tbody role="rowgroup">${x.righe.map(([n, a, b]) => `<tr role="row"><th scope="row" role="rowheader"><code>${n}</code></th><td role="cell">${t(a)}</td><td role="cell">${t(b)}</td></tr>`).join('')}</tbody></table>`;
    return `
<section class="testo apertura"><h1>${t(privacy.titolo)}</h1><p class="guida">${t(privacy.apre)}</p></section>
${privacy.sezioni.map((s) => `<section class="testo a-fianco gruppo legale" id="${id('privacy', s.id)}"><h2>${t(s.titolo)}</h2><div>${s.tabella ? tabella(s.tabella) : ''}${s.testo.map((x) => `<p>${t(x, riempi)}</p>`).join('')}${s.scelta && !art ? `<p><button type="button" class="testuale" data-consenso>${t(s.scelta)}</button></p>` : ''}</div></section>`).join('')}
<p class="testo aggiornata">${_('Updated on {data}.', 'Aggiornata il {data}.', { data: dataScritta(privacy.aggiornata) })}</p>`;
  };

  /* ------------------------------------------------------------ titoli */

  /** Il nome del sito si aggiunge solo dove ci sta: nei risultati Google lo mostra già sopra il titolo */
  const conMarchio = (x) => (x.length + sito.nome.length + 3 <= 62 ? `${x} | ${sito.nome}` : x);
  const T = 'Page title in Google results: 60 characters at most';
  const DD = 'Page description in Google results: 155 characters at most';

  const TITOLI = {
    home: [_('Beachfront and sea-view homes in Alghero, Sardinia', 'Case vacanza sul mare ad Alghero', null, T), _('Five homes with sea-view terraces in Alghero, Sardinia. Two are 33 feet from the sand. See every night’s price and book directly with Federico, your host.', 'Cinque case con terrazza vista mare ad Alghero, due a 10 metri dalla spiaggia. Vedi il prezzo di ogni notte e prenoti con Federico, senza commissioni.', null, DD)],
    case: [_('Vacation rentals in Alghero, five homes compared', 'Case vacanze ad Alghero: le cinque a confronto', null, T), _('Five sea-view homes in Alghero side by side: how many they sleep, terrace, distance from the beach, parking and price per night.', 'Le cinque case a confronto: posti letto, terrazza, distanza dalla spiaggia, parcheggio e prezzo a notte.', null, DD)],
    fronte: [_('Fronte Mare, beachfront apartment in Alghero', 'Fronte Mare, appartamento sulla spiaggia ad Alghero', null, T), _('Two bedrooms, a terrace over the sand and Lido beach 33 feet away. Private parking included. See dates and nightly prices.', 'Due camere, terrazza sulla sabbia e spiaggia del Lido a 10 metri. Posto auto privato compreso. Date libere e prezzo di ogni notte.', null, DD)],
    sopra: [_('Sopra il Mare, top-floor beachfront home in Alghero', 'Sopra il Mare, mansarda sulla spiaggia ad Alghero', null, T), _('A top-floor home for four over the bay of Alghero, 33 feet from Lido beach, with a long terrace counter facing the sea. See dates and nightly prices.', 'Una mansarda per quattro sul golfo di Alghero, a 10 metri dalla spiaggia del Lido, con il bancone in terrazza davanti al mare. Date e prezzi.', null, DD)],
    sky: [_('Sky Suite, sea-view apartment for two in Alghero', 'Orti 36 Sky Suite, per due con vista mare ad Alghero', null, T), _('A modern apartment for two with a garage, four floors above Alghero’s marina. The beach is a five-minute walk. See dates and nightly prices.', 'Un appartamento moderno per due con garage, quattro piani sopra il porto turistico di Alghero. Spiaggia a cinque minuti a piedi. Date e prezzi.', null, DD)],
    sea: [_('Sea Suite, sea-view studio for two in Alghero', 'Orti 36 Sea Suite, monolocale vista mare ad Alghero', null, T), _('A light studio for two with a terrace and the sea between the palms. The beach is a five-minute walk. See dates and nightly prices.', 'Un monolocale luminoso per due, con terrazza e mare tra le palme. Spiaggia a cinque minuti a piedi. Date e prezzi.', null, DD)],
    attico: [_('Attico Vista Mare, penthouse for six in Alghero', 'Attico Vista Mare, per sei persone ad Alghero', null, T), _('Three bedrooms, two bathrooms and a 1,080 sq ft terrace with the sea over the rooftops of Alghero. See dates and nightly prices.', 'Tre camere, due bagni e 100 m² di terrazza con il mare sopra i tetti di Alghero. Date libere e prezzo di ogni notte.', null, DD)],
    prenota: [_('Dates and prices, five homes in Alghero', 'Date e prezzi delle case ad Alghero', null, T), _('Free nights and full prices for five sea-view homes in Alghero, Sardinia. Choose your dates and book directly with your host.', 'Notti libere e prezzi completi di cinque case vista mare ad Alghero. Scegli le date e prenota direttamente.', null, DD)],
    chi: [_('Federico, your host in Alghero', 'Federico, chi ti ospita ad Alghero', null, T), _('Federico lives in Alghero and hosts you himself: he answers your messages, welcomes you in person or with a code, and knows where to eat.', 'Federico vive ad Alghero: risponde ai messaggi, ti accoglie di persona o con un codice, come preferisci, e sa dove si mangia bene.', null, DD)],
    info: [_('Questions: booking, arriving, parking, pets', 'Domande: prenotare, arrivare, parcheggio, animali', null, T), _('Booking and paying, getting to Alghero, parking, pets, check-in and the best months to come, answered by your host.', 'Prenotare e pagare, arrivare ad Alghero, parcheggio, animali, orari e mesi migliori: risponde Federico.', null, DD)],
    privacy: [_('Privacy and cookies', 'Privacy e cookie'), _('What this website knows about you, what it doesn’t, and how to change your mind about statistics.', 'Che cosa sa di te questo sito, che cosa non sa e come cambiare idea sulle statistiche.', null, DD)],
    ...G.titoli({ T, DD }),
  };
  const corpi = { home: paginaHome, case: paginaCase, prenota: paginaPrenota, chi: paginaChi, info: paginaInfo, privacy: paginaPrivacy, ...G.corpi };
  const pagine = Object.fromEntries(Object.keys(PAGINE).map((k) => [k, {
    titolo: conMarchio(TITOLI[k][0]), descrizione: TITOLI[k][1], og: casa[k] ? casa[k].og : 'alghero', corpo: casa[k] ? paginaCasa(casa[k]) : corpi[k](),
  }]));

  /** Pagine che si aprono solo da un link mandato a una persona. Nel file unico non ci sono: lì non c'è un server a cui chiedere */
  const nascoste = art ? {} : {
    caparra: { titolo: conMarchio(_('Your deposit', 'La tua caparra')), descrizione: _('The deposit for your stay in Alghero: dates, amounts and secure payment. The balance is due when you arrive.', 'La caparra del tuo soggiorno ad Alghero: date, importi e pagamento sicuro. Il saldo si paga all’arrivo.'), og: 'alghero', corpo: paginaCaparra() },
  };

  return { pagine, nascoste, testata, piedePagina, barra, wa, consenso, foglio, vai, FOTO };
}
