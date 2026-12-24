(() => {
'use strict';
const D = {"modo":"anteprima","wa":"393293370792","tel":"+393293370792","telScritto":"+39 329 337 0792","email":"algherovistamare@gmail.com","regole":{"sconto":10,"minNotti":3,"settimana":10,"acconto":30},"case":[{"id":"fronte","nome":"Fronte Mare","posti":4,"piano":{"en":"Two floors up","it":"Secondo piano"},"foto":"fronte-mare/terrazza-mare-2-800.webp"},{"id":"sopra","nome":"Sopra il Mare","posti":4,"piano":{"en":"Three floors up","it":"Terzo piano"},"foto":"loft/terrazza-vista-mare-800.webp"},{"id":"sky","nome":"Sky Suite","posti":2,"piano":{"en":"Four floors up","it":"Quarto piano"},"foto":"sky-suite/hero-terrazza-800.webp"},{"id":"sea","nome":"Sea Suite","posti":2,"piano":{"en":"Three floors up","it":"Terzo piano"},"foto":"sea-suite/terrazza-vista-mare-800.webp"},{"id":"attico","nome":"Attico Vista Mare","posti":6,"piano":{"en":"Six floors up","it":"Sesto piano"},"foto":"attico/terrazza-lettini-800.webp"}],"mesi":{"en":["January","February","March","April","May","June","July","August","September","October","November","December"],"it":["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"]},"stagione":[[14,14],[13,15],[14,17],[15,20],[18,25],[22,28],[23,32],[24,32],[23,28],[21,24],[19,19],[16,15]],"consigli":{"en":["Alghero at its quietest: empty ramparts, a table wherever you like.","True low season. The best light for walking at Punta Giglio.","First lunches outdoors. The sea is still cold, the prices are the lowest of the year.","The month for the trails: Punta Giglio and Capo Caccia without the heat.","Beach days with almost no one around. Swimming is for the brave.","With September, my favorite: warm water, fewer people, lower prices than August.","Go to Le Bombarde before nine, or late in the afternoon.","Everything is full and everything is alive. For space, drive up to Porto Ferro.","With June, my favorite: the sea is as warm as in July and the crowds have gone.","The sea is still swimmable, and the beaches belong to the locals again.","Dinner in the old town without booking days ahead, long walks along the sea.","Ramparts, wine and sunsets at five."],"it":["Alghero è quieta: bastioni vuoti e un tavolo dove vuoi.","Fuori stagione vera. Per camminare a Punta Giglio è il momento giusto.","Primi pranzi all’aperto. Il mare è ancora freddo, i prezzi sono i più bassi dell’anno.","Il mese dei sentieri: Punta Giglio e Capo Caccia senza il caldo.","Giornate da spiaggia quasi vuote. Il bagno è per chi non teme il fresco.","Con settembre, il mio mese preferito: mare caldo, meno gente, prezzi più bassi di agosto.","Alle Bombarde vacci prima delle nove, o nel tardo pomeriggio.","È tutto pieno e tutto vivo. Se vuoi spazio, vai a Porto Ferro.","Con giugno, il mio mese preferito: il mare è caldo come a luglio e la gente è andata via.","Si fa ancora il bagno, e le spiagge sono tornate degli algheresi.","Cene in centro senza prenotare giorni prima e lunghe passeggiate sul mare.","Bastioni, vino e tramonti alle cinque."]},"link":{"en":{"prenota":"/prototipo/en/book","fronte":"/prototipo/en/lido-113-fronte-mare","sopra":"/prototipo/en/lido-113-loft","sky":"/prototipo/en/orti-36-sky-suite","sea":"/prototipo/en/orti-36-sea-suite","attico":"/prototipo/en/attico-vista-mare"},"it":{"prenota":"/prototipo/prenota","fronte":"/prototipo/lido-113-fronte-mare","sopra":"/prototipo/lido-113-loft","sky":"/prototipo/orti-36-sky-suite","sea":"/prototipo/orti-36-sea-suite","attico":"/prototipo/attico-vista-mare"}},"foto":"/prototipo/foto","icone":{"prec":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15 4 7 12l8 8\"/><\/svg>","succ":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m9 4 8 8-8 8\"/><\/svg>"},"api":"/api/prezzi","apiCambio":"/api/cambio"};

const GG = 86400000;

const daIso = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / GG;
const aIso = (n) => new Date(n * GG).toISOString().slice(0, 10);

/** a = anno, m = mese 1-12, g = giorno, s = giorno della settimana da lunedì (0) */
function parti(n) {
  const d = new Date(n * GG);
  return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, g: d.getUTCDate(), s: (d.getUTCDay() + 6) % 7 };
}

const primoDelMese = (a, m) => Date.UTC(a, m - 1, 1) / GG;
const giorniDelMese = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();

/** Oggi ad Alghero, qualunque sia il fuso di chi guarda */
function oggiAdAlghero(adesso = new Date()) {
  return daIso(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(adesso)
  );
}

/** Prezzo della notte, 0 se occupata, null se su richiesta, undefined se il calendario non arriva fin lì */
function notte(cal, n) {
  const i = n - cal.primo;
  return i < 0 || i >= cal.notti.length ? undefined : cal.notti[i];
}
const dormibile = (cal, n) => { const v = notte(cal, n); return v !== undefined && v !== 0; };

function libera(cal, da, a) {
  for (let n = da; n < a; n++) if (!dormibile(cal, n)) return false;
  return true;
}

/** Il conto di un soggiorno. Se anche una sola notte non ha un prezzo, il totale è su richiesta (null). */
function conto(cal, da, a, regole) {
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
function vicine(cal, da, notti, oggi, raggio = 28) {
  let prima = null;
  let dopo = null;
  for (let k = 1; k <= raggio && (prima === null || dopo === null); k++) {
    if (prima === null && da - k >= oggi && libera(cal, da - k, da - k + notti)) prima = da - k;
    if (dopo === null && libera(cal, da + k, da + k + notti)) dopo = da + k;
  }
  return [prima, dopo].filter((x) => x !== null);
}

/** Il prezzo più basso di ogni mese (1-12), fra le notti che hanno un prezzo */
function minimiPerMese(cal) {
  const m = {};
  cal.notti.forEach((v, i) => {
    if (!v) return;
    const { m: k } = parti(cal.primo + i);
    if (!m[k] || v < m[k]) m[k] = v;
  });
  return m;
}

/** Tramonto ad Alghero (formula NOAA): { ore, minuti } in ora locale */
function tramonto(n, lat = 40.57744, lon = 8.31382) {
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

const migliaia = (n, l) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, l === 'it' ? '.' : ',');
const euro = (n, l) => (l === 'it' ? `${migliaia(n, l)}\u00a0€` : `€${migliaia(n, l)}`);
const gradi = (c, l) => (l === 'it' ? c : Math.round((c * 9) / 5 + 32));
const ora = ({ ore, min }, l) =>
  l === 'it' ? `${ore}:${String(min).padStart(2, '0')}` : `${ore % 12 || 12}:${String(min).padStart(2, '0')} ${ore < 12 ? 'AM' : 'PM'}`;

/** «June 12 – 19», «June 28 – July 5» / «12 – 19 giugno», «28 giugno – 5 luglio» */
function periodo(da, a, l, nomi) {
  const x = parti(da);
  const y = parti(a);
  const stesso = x.m === y.m && x.a === y.a;
  if (l === 'it') return stesso ? `${x.g} – ${y.g} ${nomi[y.m - 1]}` : `${x.g} ${nomi[x.m - 1]} – ${y.g} ${nomi[y.m - 1]}`;
  return stesso ? `${nomi[x.m - 1]} ${x.g} – ${y.g}` : `${nomi[x.m - 1]} ${x.g} – ${nomi[y.m - 1]} ${y.g}`;
}
const giorno = (n, l, nomi) => { const p = parti(n); return l === 'it' ? `${p.g} ${nomi[p.m - 1]}` : `${nomi[p.m - 1]} ${p.g}`; };


const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const oggi = oggiAdAlghero();
const art = D.modo === 'artefatto';
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const CASE = D.case;
const casaDi = Object.fromEntries(CASE.map((c) => [c.id, c]));
const MIN = D.regole.minNotti;
const linguaDi = (el) => el.closest('[data-l]').dataset.l;
// Chi viene dagli Stati Uniti conta la settimana da domenica, chi viene dall'Europa da lunedì.
const daDomenica = /^en(-(US|CA))?$/i.test(navigator.language || '');

/* ------------------------------------------------------------------- parole */

const T = {
  en: {
    giorni: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    numeri: ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'],
    notti: (n) => `${n} night${n === 1 ? '' : 's'}`,
    adulti: (n) => `${n} adult${n === 1 ? '' : 's'}`,
    bambini: (n) => `${n} child${n === 1 ? '' : 'ren'}`,
    e: ' and ',
    da: (p) => `From <b>${p}</b> a night`,
    daCorto: (p) => `from ${p}`,
    richiesta: 'Price on request',
    passato: 'past', occupata: 'not free', chiedi: 'price on request', corta: 'fewer than three nights free', aNotte: (p) => `${p} a night`,
    tuoArrivo: 'your arrival', tuaPartenza: 'your departure', dentro: 'part of your stay',
    aggiungi: 'Add a date',
    guida0: 'Choose the day you arrive.',
    guida1: (g) => `Arriving ${g}. Now choose the day you leave.`,
    minimo: 'The minimum stay is three nights, so the day you leave moved.',
    mesePrec: 'Previous month', meseSucc: 'Next month',
    tutte: 'Show all the homes',
    nota: (c, p, scelta) => (scelta ? `Price per night of ${scelta}, everything included.` : c ? 'Price per night, everything included.' : p > 6 ? 'Price per night for Fronte Mare and Sopra il Mare together, everything included.' : `Lowest price per night among the homes that sleep ${p}, everything included.`) + ` Minimum stay three nights. From seven nights, ${D.regole.settimana}% less.`,
    errore: 'The live prices aren’t loading right now. Choose your dates anyway: Federico confirms price and availability himself, usually within minutes.',
    spenta: 'For this home, prices are on request at the moment. Choose your dates and Federico will answer.',
    esempio: 'Prototype: the prices and free nights here are made up, to show how the page works.',
    istantanea: (q) => `Prototype: real prices and free nights, read ${q}. On the website they update by themselves.`,
    soggiorno: 'Your stay',
    vuoto: 'Choose the day you arrive and the day you leave. The full total appears here.',
    scegliCasa: 'Now choose a home.',
    inPiu: (n) => `${n} nights`,
    settimana: `${D.regole.settimana}% less from seven nights`,
    totale: 'Total', tuttoCompreso: 'Everything included', dubbio: 'Federico will tell you the price for these nights.',
    circa: (x) => `About ${x}. You pay in euros.`, valuta: 'Show the total in another currency too',
    valute: { '': 'Euros only', USD: 'US dollars', GBP: 'British pounds', CHF: 'Swiss francs', DKK: 'Danish kroner', SEK: 'Swedish kronor', NOK: 'Norwegian kroner' },
    acconto: `To hold it, ${D.regole.acconto}%`, saldo: 'When you arrive',
    giorniQuelli: (m, a, t) => `<b>In those days</b> the sea is ${m}°F, highs reach ${a}°F and the sun sets at ${t}.`,
    quantiAdulti: 'Adults', quantiBambini: 'Children', animali: 'We’re bringing a pet', nome: 'Your name',
    meno: 'One fewer', piu: 'One more',
    email: 'Send the request by email', wa: 'Send it on WhatsApp', emailPrima: true,
    niente: 'Nothing to pay now. Federico answers himself, usually within minutes.',
    leggi: 'Read or copy the message', copia: 'Copy the message', copiato: 'Copied', noCopia: 'Select the text above to copy it',
    oppure: 'Or write to',
    occupataTitolo: (c, p) => `${c} isn’t free for all of ${p}`, vicine: 'The nearest free dates:', altrove: 'Free on your dates:', nienteLibero: 'Federico may still find you something. Write to him with your dates.',
    troppi: (c, x, n) => `${c} sleeps ${x}. For ${n} of you, look at:`,
    lista0: 'The five homes', listaPer: (n) => `Homes for ${n}`, listaDue: (p) => `Both beach homes are free, ${p}`, lista: (n, p) => (n === 'No' ? `Nothing is free for all of ${p}` : `${n} ${n === 'One' ? 'home is' : 'homes are'} free, ${p}`),
    dorme: (n) => `Sleeps ${n}`, media: (p) => `about ${p} a night`, scegli: 'Choose', scelta: 'Chosen', vedi: 'See the home', nonLibera: 'Not free on all these nights', prossime: 'Not free on all these nights. Nearest dates:', virgolette: (x) => `“${x}” Federico`,
    insieme: 'Fronte Mare and Sopra il Mare, together', insiemeSotto: 'Same building, sleeps 8',
    piccole: (n) => `Sky Suite and Sea Suite sleep two, so ${n > 4 ? 'they' : 'they'} aren’t in this list.`,
    barra0: (p) => (p ? `From <b>${p}</b> a night` : 'Dates and prices'), barraVia0: 'Choose dates', barraVia1: 'See the homes', barraVia2: 'Request',
    vaiCasa: 'See the total', cancella: 'Clear dates', oggetto: (c, p) => `${c}, ${p}`,
    fotoDi: (a, b) => `${a} of ${b}`,
  },
  it: {
    giorni: ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'],
    numeri: ['Nessuna', 'Una', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei'],
    notti: (n) => `${n} nott${n === 1 ? 'e' : 'i'}`,
    adulti: (n) => `${n} adult${n === 1 ? 'o' : 'i'}`,
    bambini: (n) => `${n} bambin${n === 1 ? 'o' : 'i'}`,
    e: ' e ',
    da: (p) => `Da <b>${p}</b> a notte`,
    daCorto: (p) => `da ${p}`,
    richiesta: 'Prezzo su richiesta',
    passato: 'passato', occupata: 'non libera', chiedi: 'prezzo su richiesta', corta: 'meno di tre notti libere', aNotte: (p) => `${p} a notte`,
    tuoArrivo: 'il tuo arrivo', tuaPartenza: 'la tua partenza', dentro: 'nel tuo soggiorno',
    aggiungi: 'Scegli',
    guida0: 'Scegli il giorno di arrivo.',
    guida1: (g) => `Arrivi ${g}. Ora scegli il giorno di partenza.`,
    minimo: 'Il soggiorno minimo è di tre notti: la partenza si è spostata.',
    mesePrec: 'Mese precedente', meseSucc: 'Mese successivo',
    tutte: 'Mostra tutte le case',
    nota: (c, p, scelta) => (scelta ? `Prezzo a notte di ${scelta}, tutto compreso.` : c ? 'Prezzo a notte, tutto compreso.' : p > 6 ? 'Prezzo a notte di Fronte Mare e Sopra il Mare insieme, tutto compreso.' : `Prezzo a notte più basso fra le case con almeno ${p} post${p === 1 ? 'o' : 'i'} letto, tutto compreso.`) + ` Soggiorno minimo tre notti. Da sette notti, il ${D.regole.settimana}% in meno.`,
    errore: 'In questo momento i prezzi non si caricano. Scegli lo stesso le date: prezzo e disponibilità te li conferma Federico, di solito in pochi minuti.',
    spenta: 'Per questa casa il prezzo al momento è su richiesta. Scegli le date e ti risponde Federico.',
    esempio: 'Prototipo: i prezzi e le notti libere qui sono inventati, per mostrare come funziona la pagina.',
    istantanea: (q) => `Prototipo: prezzi e notti libere veri, letti ${q}. Sul sito si aggiornano da soli.`,
    soggiorno: 'Il tuo soggiorno',
    vuoto: 'Scegli il giorno di arrivo e quello di partenza. Il totale completo compare qui.',
    scegliCasa: 'Ora scegli la casa.',
    inPiu: (n) => `${n} notti`,
    settimana: `${D.regole.settimana}% in meno da sette notti`,
    totale: 'Totale', tuttoCompreso: 'Tutto compreso', dubbio: 'Il prezzo di queste notti te lo dice Federico.',
    circa: (x) => `Circa ${x}. Paghi in euro.`, valuta: 'Mostra il totale anche in un’altra valuta',
    valute: { '': 'Solo euro', USD: 'Dollari USA', GBP: 'Sterline', CHF: 'Franchi svizzeri', DKK: 'Corone danesi', SEK: 'Corone svedesi', NOK: 'Corone norvegesi' },
    acconto: `Per confermare, il ${D.regole.acconto}%`, saldo: 'Quando arrivi',
    giorniQuelli: (m, a, t) => `<b>In quei giorni</b> il mare è a ${m}°, le massime arrivano a ${a}° e il sole tramonta alle ${t}.`,
    quantiAdulti: 'Adulti', quantiBambini: 'Bambini', animali: 'Portiamo un animale', nome: 'Il tuo nome',
    meno: 'Uno in meno', piu: 'Uno in più',
    email: 'Mandala per email', wa: 'Manda la richiesta su WhatsApp', emailPrima: false,
    niente: 'Adesso non paghi niente. Ti risponde Federico, di solito in pochi minuti.',
    leggi: 'Leggi o copia il messaggio', copia: 'Copia il messaggio', copiato: 'Copiato', noCopia: 'Seleziona il testo qui sopra per copiarlo',
    oppure: 'Oppure scrivi a',
    occupataTitolo: (c, p) => `${c} non è libera per tutto il periodo ${p}`, vicine: 'Le date libere più vicine:', altrove: 'Libere nelle tue date:', nienteLibero: 'Federico può comunque trovarti qualcosa. Scrivigli con le tue date.',
    troppi: (c, x, n) => `${c} ha ${x} posti letto. In ${n} potete guardare:`,
    lista0: 'Le cinque case', listaPer: (n) => `Case per ${n}`, listaDue: (p) => `Le due case sulla spiaggia sono libere, ${p}`, lista: (n, p) => (n === 'Nessuna' ? `Niente di libero per tutto il periodo ${p}` : `${n} ${n === 'Una' ? 'casa libera' : 'case libere'}, ${p}`),
    dorme: (n) => `${n} posti letto`, media: (p) => `circa ${p} a notte`, scegli: 'Scegli', scelta: 'Scelta', vedi: 'Vedi la casa', nonLibera: 'Non è libera tutte queste notti', prossime: 'Non è libera tutte queste notti. Date vicine:', virgolette: (x) => `«${x}» Federico`,
    insieme: 'Fronte Mare e Sopra il Mare insieme', insiemeSotto: 'Stesso palazzo, 8 posti letto',
    piccole: () => 'Sky Suite e Sea Suite hanno due posti letto, quindi non sono in questo elenco.',
    barra0: (p) => (p ? `Da <b>${p}</b> a notte` : 'Date e prezzi'), barraVia0: 'Scegli le date', barraVia1: 'Vedi le case', barraVia2: 'Richiedi',
    vaiCasa: 'Vedi il totale', cancella: 'Cancella le date', oggetto: (c, p) => `${c}, ${p}`,
    fotoDi: (a, b) => `${a} di ${b}`,
  },
};
const quando = (l) => periodo(S.da, S.a, l, D.mesi[l]);
const giornoLungo = (n, l) => (l === 'it' ? `${T.it.giorni[parti(n).s]} ` : `${T.en.giorni[parti(n).s]}, `) + giorno(n, l, D.mesi[l]);

/* ------------------------------------------------------------------ memoria */

const VALUTE = { US: 'USD', GB: 'GBP', CH: 'CHF', LI: 'CHF', DK: 'DKK', SE: 'SEK', NO: 'NOK' };
const LINGUE = { da: 'DKK', sv: 'SEK', nb: 'NOK', nn: 'NOK', no: 'NOK' };
const valutaDiCasa = () => { const [l, p] = (navigator.language || '').split('-'); return VALUTE[(p || '').toUpperCase()] || LINGUE[l] || ''; };

const S = { da: null, a: null, casa: null, adulti: 2, bambini: 0, animali: false, nome: '', valuta: valutaDiCasa() };
const persone = () => S.adulti + S.bambini;
const CHIAVE = 'afm-soggiorno';
const fermo = () => ({ ...S, da: S.da === null ? null : aIso(S.da), a: S.a === null ? null : aIso(S.a) });
const numero = (v, min, max, se) => (Number.isInteger(+v) && +v >= min && +v <= max ? +v : se);

function riprendi(v) {
  if (!v || typeof v !== 'object') return;
  const data = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(x || '') ? daIso(x) : null);
  const da = data(v.da), a = data(v.a);
  if (da !== null && da >= oggi) { S.da = da; S.a = a !== null && a - da >= MIN ? a : null; }
  S.adulti = numero(v.adulti, 1, 8, S.adulti);
  S.bambini = numero(v.bambini, 0, 8 - S.adulti, S.bambini);
  if (v.casa === 'due' || casaDi[v.casa]) S.casa = v.casa;
  if (typeof v.animali === 'boolean') S.animali = v.animali;
  if (typeof v.nome === 'string') S.nome = v.nome.slice(0, 60);
  if (v.valuta === '' || Object.values(VALUTE).includes(v.valuta)) S.valuta = v.valuta;
}
function salva() {
  try { localStorage.setItem(CHIAVE, JSON.stringify(fermo())); } catch { /* memoria non disponibile: si va avanti lo stesso */ }
  if (art || !$('[data-pr]')) return;
  // le date finiscono nell'indirizzo, così si può mandare il link a chi viene con te
  const q = new URLSearchParams();
  if (S.da !== null && S.a !== null) { q.set('arrivo', aIso(S.da)); q.set('partenza', aIso(S.a)); q.set('ospiti', persone()); if (S.casa) q.set('casa', S.casa); }
  history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : '') + location.hash);
}
try { riprendi(JSON.parse(localStorage.getItem(CHIAVE) || 'null')); } catch { /* idem */ }
if (!art) {
  const q = new URLSearchParams(location.search);
  if (q.get('arrivo') || q.get('ospiti')) riprendi({ da: q.get('arrivo'), a: q.get('partenza'), adulti: q.get('ospiti') && +q.get('ospiti') !== persone() ? q.get('ospiti') : S.adulti, bambini: q.get('ospiti') && +q.get('ospiti') !== persone() ? 0 : S.bambini, casa: q.get('casa') });
}

/* ------------------------------------------------ prezzi e notti, dal server */

const cal = {}; // casa -> { primo, notti }
const stato = {}; // casa -> attesa | ok | errore | altro (link cambiato, da sistemare)
let letti = 0;

async function carica(c) {
  if (art) { cal[c] = { primo: daIso(D.dati.case[c].primo), notti: D.dati.case[c].notti }; stato[c] = 'ok'; return; }
  if (!stato[c]) stato[c] = 'attesa';
  try {
    const r = await fetch(`${D.api}?casa=${c}`, { signal: AbortSignal.timeout(28000) });
    const j = await r.json();
    if (!r.ok) throw new Error(r.status);
    if (j.stato !== 'ok') { stato[c] = 'spenta'; delete cal[c]; return; }
    // una risposta più vecchia di un giorno non vale più
    if (Date.now() - Date.parse(j.letta_il) > 24 * 36e5) throw new Error('vecchia');
    cal[c] = { primo: daIso(j.primo), notti: j.notti };
    stato[c] = 'ok';
  } catch {
    if (!cal[c] || Date.now() - letti > 24 * 36e5) { delete cal[c]; stato[c] = 'errore'; }
  }
}
function caricaTutte() {
  return Promise.all(CASE.map((c) => carica(c.id).then(ridisegna))).then(() => { if (CASE.some((c) => stato[c.id] === 'ok')) letti = Date.now(); aggiornaPrezzi(); });
}

/** I prezzi «da» scritti nelle pagine, rimessi a posto con quelli appena letti */
function aggiornaPrezzi() {
  const minimi = {};
  for (const c of CASE) {
    const spenta = stato[c.id] === 'spenta'; // il link non vale più: anche i «da» scritti nella pagina diventano da chiedere
    $$(`[data-da-mese^="${c.id}-"]`).forEach((x) => { x.closest('table').hidden = spenta; });
    if (spenta) $$(`[data-da="${c.id}"]`).forEach((x) => { x.textContent = T[linguaDi(x)].richiesta; });
    if (!cal[c.id]) continue;
    const m = (minimi[c.id] = minimiPerMese(cal[c.id]));
    const v = Object.values(m);
    if (!v.length) continue;
    $$(`[data-da="${c.id}"]`).forEach((x) => { const l = linguaDi(x); x.innerHTML = T[l].da(euro(Math.min(...v), l)); });
    $$(`[data-da-mese^="${c.id}-"]`).forEach((x) => { const p = m[x.dataset.daMese.split('-')[1]]; if (p) x.textContent = euro(p, linguaDi(x)); });
  }
  $$('[data-da-tutte]').forEach((x) => {
    const v = CASE.map((c) => minimi[c.id] && minimi[c.id][x.dataset.daTutte]).filter(Boolean);
    if (v.length) { const l = linguaDi(x); x.textContent = T[l].daCorto(euro(Math.min(...v), l)); }
  });
}

/* ------------------------------------------------------------- che cosa si può prenotare */

const DUE = { id: 'due', case: ['fronte', 'sopra'] };
const una = (c) => ({ id: c, case: [c] });
const opzioniPer = (p) => [...CASE.filter((c) => c.posti >= p).map((c) => una(c.id)), ...(p > 4 ? [DUE] : [])];
const opzione = (id) => (id === 'due' ? DUE : id ? una(id) : null);
const nomeDi = (o, l) => o.case.map((c) => casaDi[c].nome).join(T[l].e);

/** Prezzo di una notte: numero, 0 = occupata, null = su richiesta o ancora in arrivo, undefined = oltre il calendario */
function valore(o, n) {
  let somma = 0;
  let chiedi = false;
  for (const c of o.case) {
    const v = cal[c] ? notte(cal[c], n) : n < oggi + 365 ? null : undefined;
    if (v === 0 || v === undefined) return v;
    if (v === null) chiedi = true; else somma += v;
  }
  return chiedi ? null : somma;
}
function aperta(o, da, a) {
  for (let n = da; n < a; n++) { const v = valore(o, n); if (v === 0 || v === undefined) return false; }
  return true;
}
function contoDi(o) {
  const k = o.case.map((c) => conto(cal[c], S.da, S.a, D.regole));
  if (k.length === 1) return k[0];
  const chiedi = k.some((x) => x.totale === null);
  const t = (f) => k.reduce((s, x) => s + x[f], 0);
  return { notti: S.a - S.da, righe: [], case: k, somma: t('somma'), sconto: chiedi ? 0 : t('sconto'), totale: chiedi ? null : t('totale') };
}
function vicineDi(o) {
  const n = S.a - S.da;
  const r = [];
  for (let k = 1; k <= 45 && r.length < 1; k++) if (S.da - k >= oggi && aperta(o, S.da - k, S.da - k + n)) r.push(S.da - k);
  for (let k = 1, d = r.length; k <= 45 && r.length < d + 1; k++) if (aperta(o, S.da + k, S.da + k + n)) r.push(S.da + k);
  return r;
}

/* ------------------------------------------------------------- calendari e conto */

const istanze = [];
let conta = 0;

function attiva(el) {
  const l = linguaDi(el);
  const t = T[l];
  const foglio = el.matches('dialog');
  const casa = el.dataset.casa || null;
  const n0 = `s${++conta}`;
  const nodi = { cal: $('[data-cal]', el), guida: $('[data-guida]', el), azzera: $('[data-azzera]', el), nota: $('[data-nota]', el), conto: $('[data-conto]', el), lista: $('[data-lista]', el) };
  const hMese = foglio || casa ? 'h3' : 'h2'; // nella pagina delle prenotazioni i mesi vengono subito dopo il titolo
  const I = { el, l, casa, nodi, foglio, mese: null, fuoco: null, avviso: '', toccato: false };
  const opzioni = () => (casa ? [una(casa)] : opzioniPer(persone()));
  I.opzioni = opzioni;
  /** Dove si confrontano le case, il calendario mostra il prezzo più basso; scelta una casa mostra la sua, e torna con il conto accanto */
  const scelta = () => (casa || foglio ? null : opzioni().find((o) => o.id === S.casa) || null);
  const nelCalendario = () => { const o = scelta(); return o ? [o] : opzioni(); };

  const quanti = () => (nodi.cal.clientWidth >= 560 ? 2 : 1);
  const primoMese = () => { const o = parti(oggi); return o.a * 12 + o.m - 1; };
  const ultimoMese = () => { const u = parti(oggi + 364); return u.a * 12 + u.m - 1; };
  const indice = (n) => { const p = parti(n); return p.a * 12 + p.m - 1; };

  /** Si parte dalle date scelte, altrimenti dal primo mese in cui c'è una notte con un prezzo */
  function iniziale() {
    if (S.da !== null) return indice(S.da);
    const os = nelCalendario();
    for (let n = oggi; n < oggi + 365; n++) if (os.some((o) => valore(o, n) > 0)) return indice(n);
    return primoMese();
  }
  const sposta = (k) => { I.toccato = true; I.mese = Math.min(Math.max(I.mese + k, primoMese()), Math.max(ultimoMese() - quanti() + 1, primoMese())); };
  const visibile = (n) => { const d = indice(n) - I.mese; return d >= 0 && d < quanti(); };
  I.vaiMese = (m) => {
    const o = parti(oggi);
    I.mese = (m < o.m ? o.a + 1 : o.a) * 12 + m - 1;
    I.toccato = true;
    I.fuoco = null;
    I.disegna();
  };
  I.vaiDate = () => { if (S.da !== null && (I.mese === null || !visibile(S.da))) I.mese = indice(S.da); };

  /* un mese ------------------------------------------------------------------ */

  function meseHtml(x, i, quante, os) {
    const a = Math.floor(x / 12);
    const m = (x % 12) + 1;
    const primo = primoDelMese(a, m);
    const giorni = giorniDelMese(a, m);
    const colonna = (s) => (daDomenica && l === 'en' ? (s + 1) % 7 : s);
    const vuoti = colonna(parti(primo).s);
    const aspetta = S.da !== null && S.a === null;
    let celle = '<td></td>'.repeat(vuoti);
    let conPrezzo = false;
    for (let g = 1; g <= giorni; g++) {
      const n = primo + g - 1;
      const v = os.map((o) => valore(o, n));
      const numeri = v.filter((y) => y > 0);
      const min = numeri.length ? Math.min(...numeri) : v.includes(null) ? null : v.includes(0) ? 0 : undefined;
      const passato = n < oggi || min === undefined;
      const arrivo = !passato && os.some((o) => aperta(o, n, n + MIN));
      const partenza = aspetta && n > S.da && os.some((o) => aperta(o, S.da, Math.max(n, S.da + MIN)));
      const capo = n === S.da || n === S.a;
      const dentro = S.da !== null && S.a !== null && n > S.da && n < S.a;
      const pieno = min === 0 && !partenza && !capo;
      const corta = !passato && !pieno && !arrivo && !partenza && !capo && !dentro;
      if (min) conPrezzo = true;
      const cls = ['g', passato && 'passato', !passato && pieno && 'pieno', corta && 'no-qui', capo && 'capo', dentro && 'dentro'].filter(Boolean).join(' ');
      const dice = passato ? t.passato : pieno ? t.occupata : corta ? t.corta : min ? t.aNotte(euro(min, l)) : min === null ? t.chiedi : '';
      const suo = n === S.da ? t.tuoArrivo : n === S.a ? t.tuaPartenza : dentro ? t.dentro : '';
      const chiuso = passato || (!arrivo && !partenza);
      celle += `<td><button type="button" class="${cls}" data-g="${n}" tabindex="${n === I.fuoco ? 0 : -1}"${passato ? ' disabled' : chiuso ? ' aria-disabled="true"' : ''}${capo || dentro ? ' aria-pressed="true"' : ''} aria-label="${[giornoLungo(n, l), dice, suo].filter(Boolean).join(', ')}"><b>${g}</b><span aria-hidden="true">${!passato && min && !corta ? euro(min, l) : ''}</span></button></td>`;
      if ((vuoti + g) % 7 === 0 && g < giorni) celle += '</tr><tr>';
    }
    const id = `${n0}-m${i}`;
    const nomi = daDomenica && l === 'en' ? [6, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
    const carico = os.some((o) => o.case.some((c) => stato[c] === 'attesa'));
    return `<div class="mese"><div class="mese-testa">${i === 0 ? `<button type="button" class="freccia" data-passo="-1" data-k="prec" aria-label="${t.mesePrec}"${x <= primoMese() ? ' disabled' : ''}>${D.icone.prec}</button>` : ''}<${hMese} id="${id}">${D.mesi[l][m - 1].replace(/^./, (y) => y.toUpperCase())} ${a}${!conPrezzo && !carico ? `<small>${t.richiesta}</small>` : ''}</${hMese}>${i === quante - 1 ? `<button type="button" class="freccia" data-passo="1" data-k="succ" aria-label="${t.meseSucc}"${x >= ultimoMese() ? ' disabled' : ''}>${D.icone.succ}</button>` : ''}</div><table aria-labelledby="${id}"><thead><tr>${nomi.map((s) => `<th scope="col" abbr="${t.giorni[s]}">${t.giorni[s].slice(0, 2)}</th>`).join('')}</tr></thead><tbody><tr>${celle}</tr></tbody></table></div>`;
  }

  /** Cambia il contenuto senza far perdere il punto a chi usa la tastiera */
  function metti(dove, html) {
    const f = document.activeElement;
    const k = f && dove.contains(f) ? (f.dataset.g ? `[data-g="${f.dataset.g}"]` : f.dataset.k ? `[data-k="${f.dataset.k}"]` : null) : null;
    const cursore = f && f.selectionStart;
    dove.innerHTML = html;
    if (!k) return;
    const x = $(k, dove);
    if (!x) return;
    x.focus({ preventScroll: true });
    if (cursore != null && x.type === 'text') x.setSelectionRange(cursore, cursore);
  }

  function disegnaMesi() {
    const os = nelCalendario();
    const q = quanti();
    if (I.mese === null || !I.toccato) { const x = iniziale(); if (I.mese === null || S.da === null) I.mese = x; }
    I.mese = Math.min(Math.max(I.mese, primoMese()), Math.max(ultimoMese() - q + 1, primoMese()));
    if (I.fuoco === null || !visibile(I.fuoco)) {
      const p = primoDelMese(Math.floor(I.mese / 12), (I.mese % 12) + 1);
      I.fuoco = S.da !== null && visibile(S.da) ? S.da : Math.max(p, oggi);
    }
    nodi.cal.toggleAttribute('data-uno', q === 1);
    metti(nodi.cal, Array.from({ length: q }, (_, i) => meseHtml(I.mese + i, i, q, os)).join(''));
  }

  function disegnaGuida() {
    const suo = scelta();
    const s = S.da === null ? t.guida0 : (suo ? `${nomeDi(suo, l)}. ` : '') + (S.a === null ? t.guida1(giornoLungo(S.da, l)) : `${quando(l)}, ${t.notti(S.a - S.da)}.${I.avviso ? ' ' + I.avviso : ''}`);
    if (nodi.guida.textContent !== s) nodi.guida.textContent = s;
    if (nodi.azzera && !foglio) nodi.azzera.hidden = S.da === null;
    if (nodi.nota) {
      const suoi = nelCalendario().flatMap((o) => o.case).map((c) => stato[c]);
      const o = scelta();
      const guaio = suoi.every((x) => x === 'errore' || x === 'spenta') ? (suoi.includes('errore') ? t.errore : t.spenta) : '';
      const prova = art ? (D.dati.vero ? t.istantanea(D.dati.letti[l]) : t.esempio) : '';
      metti(nodi.nota, `${guaio ? `<span class="avviso">${guaio}</span>` : t.nota(casa, persone(), o && nomeDi(o, l))}${o ? ` <button type="button" class="testuale" data-tutte data-k="tutte">${t.tutte}</button>` : ''}${prova && !guaio ? ` <span class="prova">${prova}</span>` : ''}`);
    }
  }

  /* il conto ------------------------------------------------------------------ */

  const passo = (k, nome, min, max) => `<div class="passo"><span id="${n0}-${k}">${nome}</span><span class="passo-tasti" role="group" aria-labelledby="${n0}-${k}"><button type="button" data-meno="${k}" data-k="meno-${k}" aria-label="${t.meno}"${S[k] <= min ? ' disabled' : ''}>−</button><output>${S[k]}</output><button type="button" data-piu="${k}" data-k="piu-${k}" aria-label="${t.piu}"${persone() >= max ? ' disabled' : ''}>+</button></span></div>`;
  const nelleGiornate = () => {
    const m = parti(Math.floor((S.da + S.a) / 2)).m;
    const [mare, aria] = D.stagione[m - 1];
    return `<div class="conto-giorni"><p>${t.giorniQuelli(gradi(mare, l), gradi(aria, l), ora(tramonto(S.da), l))}</p><p>${t.virgolette(D.consigli[l][m - 1])}</p></div>`;
  };
  const altreLibere = (tranne) => opzioniPer(persone()).filter((o) => o.id !== tranne && aperta(o, S.da, S.a))
    .map((o) => { const k = contoDi(o); return `<li><a href="${o.id === 'due' ? D.link[l].prenota : D.link[l][o.id]}">${nomeDi(o, l)}</a> <span>${k.totale === null ? t.richiesta : euro(k.totale, l)}</span></li>`; }).join('');

  function cambioHtml(tot) {
    if (!cambi) return '';
    const v = S.valuta && cambi.tassi[S.valuta];
    const x = v ? new Intl.NumberFormat(l === 'it' ? 'it-IT' : 'en-US', { style: 'currency', currency: S.valuta, maximumFractionDigits: 0 }).format(tot * v) : '';
    return `<div class="conto-cambio"><span>${x ? t.circa(x) : ''}</span><select data-valuta data-k="valuta" id="${n0}-valuta" aria-label="${t.valuta}">${Object.entries(t.valute).filter(([k]) => !k || cambi.tassi[k]).map(([k, nome]) => `<option value="${k}"${k === S.valuta ? ' selected' : ''}>${nome}</option>`).join('')}</select></div>`;
  }

  function contoHtml(o) {
    const k = contoDi(o);
    let voci = '';
    if (k.case && k.totale !== null) voci = o.case.map((c, i) => `<div><dt>${casaDi[c].nome}, ${t.notti(k.notti)}</dt><dd>${euro(k.case[i].somma, l)}</dd></div>`).join('');
    else if (k.totale !== null) {
      const p = k.righe.map((r) => r.prezzo);
      voci = k.righe.length > 4
        ? `<div><dt>${t.notti(k.notti)}, ${euro(Math.min(...p), l)} – ${euro(Math.max(...p), l)}</dt><dd>${euro(k.somma, l)}</dd></div>`
        : k.righe.map((r) => `<div><dt>${t.notti(r.notti)} × ${euro(r.prezzo, l)}</dt><dd>${euro(r.prezzo * r.notti, l)}</dd></div>`).join('');
    }
    if (k.sconto) voci += `<div><dt>${t.settimana}</dt><dd>−${euro(k.sconto, l)}</dd></div>`;
    const acc = k.totale === null ? 0 : Math.round((k.totale * D.regole.acconto) / 100);
    const resto = k.totale === null
      ? `<p class="conto-dubbio">${t.richiesta}. ${t.dubbio}</p>`
      : `<dl class="conto-voci">${voci}<div class="tot"><dt>${t.totale}</dt><dd>${euro(k.totale, l)}</dd></div></dl>${cambioHtml(k.totale)}<dl class="conto-voci conto-rate"><div><dt>${t.acconto}</dt><dd>${euro(acc, l)}</dd></div><div><dt>${t.saldo}</dt><dd>${euro(k.totale - acc, l)}</dd></div></dl>`;
    const posti = o.case.reduce((s, c) => s + casaDi[c].posti, 0);
    const invio = [
      `<a class="btn${t.emailPrima ? '' : ' btn-2'}" data-mail data-k="mail" href="${mailto(o)}">${t.email}</a>`,
      `<a class="btn${t.emailPrima ? ' btn-2' : ''}" data-wa data-k="wa" href="${whatsapp(o)}" target="_blank" rel="noopener">${t.wa}</a>`,
    ];
    return `<div class="conto"><h3>${nomeDi(o, l)}</h3><p class="conto-quando">${quando(l)}, ${t.notti(S.a - S.da)}</p>${resto}
<div class="conto-ospiti">${passo('adulti', t.quantiAdulti, 1, posti)}${passo('bambini', t.quantiBambini, 0, posti)}<label class="spunta"><input type="checkbox" id="${n0}-animali" data-animali data-k="animali"${S.animali ? ' checked' : ''}> ${t.animali}</label></div>
<label class="campo">${t.nome}<input type="text" id="${n0}-nome" data-nome data-k="nome" autocomplete="name" value="${esc(S.nome)}"></label>
<div class="conto-invio">${(t.emailPrima ? invio : invio.reverse()).join('')}</div><p class="piccolo">${t.niente}</p>
<details class="conto-testo"${I.aperto ? ' open' : ''}><summary>${t.leggi}</summary><p data-testo-msg>${esc(messaggio(o, l))}</p><button type="button" class="testuale" data-copia data-k="copia">${t.copia}</button><p class="conto-recapiti">${t.oppure} <a href="mailto:${D.email}">${D.email}</a>, <a href="tel:${D.tel}">${D.telScritto}</a></p></details>
${nelleGiornate()}</div>`;
  }

  function messaggio(o) {
    const x = parti(S.da), y = parti(S.a);
    const k = contoDi(o);
    const n = S.nome.trim();
    const g = (z, anno) => giorno(z, l, D.mesi[l]) + (anno ? `${l === 'it' ? ' ' : ', '}${parti(z).a}` : '');
    if (l === 'it') {
      const dal = (z) => (/^(8|11) /.test(z) ? `dall’${z}` : `dal ${z}`), al = (z) => (/^(8|11) /.test(z) ? `all’${z}` : `al ${z}`);
      const da = x.m === y.m && x.a === y.a ? String(x.g) + ' ' : g(S.da, x.a !== y.a) + ' ';
      return `Ciao Federico! Vorrei prenotare ${nomeDi(o, l)} ${dal(da)}${al(g(S.a, true))} (${t.notti(S.a - S.da)}). ${S.adulti === 1 && !S.bambini ? 'Vengo da solo' : `Siamo ${t.adulti(S.adulti)}${S.bambini ? ` e ${t.bambini(S.bambini)}` : ''}`}${S.animali ? ', con un animale' : ''}. ${k.totale === null ? 'Mi dici il prezzo?' : `Il sito mostra un totale di ${euro(k.totale, l)}.`} È ancora ${o.case.length > 1 ? 'tutto libero' : 'libera'}?\n\nGrazie${n ? `,\n${n}` : '!'}`;
    }
    return `Hi Federico,\n\nI’d like to book ${nomeDi(o, l)} from ${g(S.da, x.a !== y.a)} to ${g(S.a, true)} (${t.notti(S.a - S.da)}), for ${t.adulti(S.adulti)}${S.bambini ? ` and ${t.bambini(S.bambini)}` : ''}${S.animali ? ', with a pet' : ''}. ${k.totale === null ? 'Could you tell me the price?' : `The website shows a total of ${euro(k.totale, l)}.`} ${o.case.length > 1 ? 'Are they both still free?' : 'Is it still free?'}\n\nThank you${n ? `,\n${n}` : '!'}`;
  }
  const mailto = (o) => `mailto:${D.email}?subject=${encodeURIComponent(t.oggetto(nomeDi(o, l), quando(l)))}&body=${encodeURIComponent(messaggio(o))}`;
  const whatsapp = (o) => `https://wa.me/${D.wa}?text=${encodeURIComponent(messaggio(o))}`;

  I.scelta = () => { const o = casa ? una(casa) : opzione(S.casa); return o && S.da !== null && S.a !== null && aperta(o, S.da, S.a) ? o : null; };
  I.messaggio = () => messaggio(I.scelta());

  function disegnaConto() {
    if (S.da === null || S.a === null) { metti(nodi.conto, `<div class="conto"><h3>${t.soggiorno}</h3><p>${t.vuoto}</p></div>`); return; }
    if (!casa) {
      const os = opzioni();
      if (S.casa && (!os.some((o) => o.id === S.casa) || !aperta(opzione(S.casa), S.da, S.a))) S.casa = null;
      if (!S.casa) { metti(nodi.conto, `<div class="conto"><h3>${quando(l)}</h3><p>${t.notti(S.a - S.da)}. ${os.some((o) => aperta(o, S.da, S.a)) ? t.scegliCasa : ''}</p>${nelleGiornate()}</div>`); return; }
    }
    const o = I.scelta();
    if (!o) {
      const v = vicineDi(una(casa));
      const altre = altreLibere(casa);
      metti(nodi.conto, `<div class="conto"><h3>${t.occupataTitolo(casaDi[casa].nome, quando(l))}</h3>${v.length ? `<p>${t.vicine}</p><p class="vicine">${v.map((n) => `<button type="button" class="testuale" data-sposta="${n}" data-k="v${n}">${periodo(n, n + S.a - S.da, l, D.mesi[l])}</button>`).join('')}</p>` : ''}${altre ? `<p>${t.altrove}</p><ul class="altrove">${altre}</ul>` : ''}${v.length || altre ? '' : `<p>${t.nienteLibero}</p>`}</div>`);
      return;
    }
    const posti = o.case.reduce((s, c) => s + casaDi[c].posti, 0);
    if (persone() > posti) {
      const voci = altreLibere(casa);
      metti(nodi.conto, `<div class="conto"><h3>${t.troppi(nomeDi(o, l), posti, persone())}</h3>${voci ? `<ul class="altrove">${voci}</ul>` : `<p>${t.nienteLibero}</p>`}<div class="conto-ospiti">${passo('adulti', t.quantiAdulti, 1, 8)}${passo('bambini', t.quantiBambini, 0, 8)}</div></div>`);
      return;
    }
    metti(nodi.conto, contoHtml(o));
  }

  /* l'elenco delle case --------------------------------------------------------- */

  function disegnaLista() {
    const os = opzioni();
    const scelte = S.da !== null && S.a !== null;
    const righe = os.map((o) => {
      const c = casaDi[o.case[0]];
      const ok = !scelte || aperta(o, S.da, S.a);
      const k = scelte && ok ? contoDi(o) : null;
      const nome = o.id === 'due' ? t.insieme : c.nome;
      const sotto = o.id === 'due' ? t.insiemeSotto : `${t.dorme(c.posti)}, ${c.piano[l].toLowerCase()}`;
      const presa = scelte && ok && S.casa === o.id;
      let prezzo = '';
      if (scelte && ok) prezzo = `<strong>${k.totale === null ? t.richiesta : euro(k.totale, l)}</strong>${k.totale === null ? '' : `<small>${t.media(euro(Math.round(k.totale / k.notti), l))}</small>`}<button type="button" class="btn${presa ? '' : ' btn-2'}" data-scegli="${o.id}" data-k="sc-${o.id}" aria-pressed="${presa}">${presa ? t.scelta : t.scegli}<span class="solo-voce"> ${esc(nome)}</span></button>`;
      else if (!scelte && o.id !== 'due') { const v = cal[c.id] ? Object.values(minimiPerMese(cal[c.id])) : []; prezzo = `<span class="da">${v.length ? t.da(euro(Math.min(...v), l)) : t.richiesta}</span>`; }
      const v = scelte && !ok ? vicineDi(o) : [];
      const link = o.id === 'due' ? '' : `<a href="${D.link[l][o.id]}">${t.vedi}<span class="solo-voce"> ${c.nome}</span></a>`;
      return { ok, tot: k && k.totale !== null ? k.totale : Infinity, html: `<li><div class="scelta${ok ? '' : ' via'}${presa ? ' presa' : ''}"><img src="${D.foto}/${c.foto}" width="800" height="534" alt="" loading="lazy" decoding="async"><div><b>${nome}</b><span class="sc-dati">${ok ? sotto : v.length ? t.prossime : t.nonLibera}</span><span class="sc-via">${v.map((n) => `<button type="button" class="testuale" data-sposta="${n}" data-scegli="${o.id}" data-k="v${o.id}${n}">${periodo(n, n + S.a - S.da, l, D.mesi[l])}</button>`).join('') || link}</span></div><div class="sc-prezzo">${prezzo}</div></div></li>` };
    });
    const libere = righe.filter((r) => r.ok);
    const ordine = scelte ? [...libere, ...righe.filter((r) => !r.ok)] : righe;
    const singole = os.filter((o) => o.id !== 'due' && aperta(o, S.da ?? oggi, S.a ?? oggi)).length;
    metti(nodi.lista, `<h2>${!scelte ? (os.length < CASE.length ? t.listaPer(persone()) : t.lista0) : !singole && libere.length ? t.listaDue(quando(l)) : t.lista(t.numeri[singole], quando(l))}</h2><ul>${ordine.map((r) => r.html).join('')}</ul>${persone() > 2 ? `<p class="piccolo">${t.piccole(persone())}</p>` : ''}`);
  }

  I.visibile = () => (foglio ? el.open : el.offsetParent !== null);
  I.disegna = () => {
    if (!I.visibile()) return;
    disegnaMesi();
    disegnaGuida();
    if (nodi.lista) disegnaLista();
    if (nodi.conto) disegnaConto();
  };

  /* eventi -------------------------------------------------------------------- */

  I.scegli = (n) => {
    const os = nelCalendario();
    const partenza = S.da !== null && S.a === null && n > S.da && os.some((o) => aperta(o, S.da, Math.max(n, S.da + MIN)));
    if (!partenza && !os.some((o) => aperta(o, n, n + MIN))) return;
    I.avviso = '';
    I.fuoco = n;
    I.toccato = true;
    if (partenza) { S.a = Math.max(n, S.da + MIN); if (S.a !== n) I.avviso = t.minimo; } else { S.da = n; S.a = null; }
    cambiato();
  };

  nodi.cal.addEventListener('click', (e) => {
    const g = e.target.closest('[data-g]');
    if (g) { I.scegli(+g.dataset.g); return; }
    const f = e.target.closest('[data-passo]');
    if (f) { sposta(+f.dataset.passo); I.fuoco = null; disegnaMesi(); }
  });

  nodi.cal.addEventListener('keydown', (e) => {
    const g = e.target.closest('[data-g]');
    if (!g) return;
    const n = +g.dataset.g;
    const p = parti(n);
    const col = daDomenica && l === 'en' ? (p.s + 1) % 7 : p.s;
    let meta = { ArrowLeft: n - 1, ArrowRight: n + 1, ArrowUp: n - 7, ArrowDown: n + 7, Home: n - col, End: n + 6 - col }[e.key];
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      const x = indice(n) + (e.key === 'PageDown' ? 1 : -1);
      const a = Math.floor(x / 12), m = (x % 12) + 1;
      meta = primoDelMese(a, m) + Math.min(p.g, giorniDelMese(a, m)) - 1;
    }
    if (meta === undefined) return;
    e.preventDefault();
    meta = Math.min(Math.max(meta, oggi), oggi + 364);
    I.fuoco = meta;
    I.toccato = true;
    if (!visibile(meta)) I.mese = meta > n ? indice(meta) - quanti() + 1 : indice(meta);
    disegnaMesi();
    const b = $(`[data-g="${meta}"]`, nodi.cal);
    if (b) b.focus();
  });

  // mentre si sceglie la partenza, le notti si colorano sotto il puntatore
  nodi.cal.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch' || S.da === null || S.a !== null) return;
    const g = e.target.closest('[data-g]');
    const n = g && !g.hasAttribute('aria-disabled') ? +g.dataset.g : null;
    $$('[data-g]', nodi.cal).forEach((b) => { const d = +b.dataset.g; b.classList.toggle('dentro', n !== null && d > S.da && d < n); });
  });

  let largo = 0;
  new ResizeObserver(() => { const q = nodi.cal.clientWidth ? quanti() : 0; if (q && q !== largo) { largo = q; I.disegna(); } }).observe(nodi.cal);
  istanze.push(I);
  return I;
}

const istanzaDi = (x) => istanze.find((i) => i.el.contains(x));
function ridisegna() { istanze.forEach((i) => i.disegna()); fascia(); barra(); }
function cambiato() { salva(); ridisegna(); }

/* ---------------------------------------------------- fascia della prima pagina */

function fascia() {
  $$('[data-fascia]').forEach((f) => {
    const l = linguaDi(f);
    for (const k of ['da', 'a']) $(`[data-testo="${k}"]`, f).textContent = S[k] === null ? T[l].aggiungi : giorno(S[k], l, D.mesi[l]);
  });
  // con le date già scelte si va dritti all'elenco delle case libere
  const q = S.da !== null && S.a !== null ? `?arrivo=${aIso(S.da)}&partenza=${aIso(S.a)}&ospiti=${persone()}` : '';
  $$('[data-vedi], [data-vai]').forEach((x) => { const p = D.link[linguaDi(x)].prenota; x.href = !q ? p : art ? `${p}-case` : `${p}${q}#case`; });
  $$('[data-n="ospiti"]').forEach((x) => { x.textContent = persone(); });
  $$('[data-meno="ospiti"]').forEach((b) => { b.disabled = persone() <= 1; });
  $$('[data-piu="ospiti"]').forEach((b) => { b.disabled = persone() >= 8; });
}

/* --------------------------------------------------------- barra in basso (telefono) */

function barra() {
  $$('[data-barra]').forEach((b) => {
    if (!b.parentElement.offsetParent && !b.parentElement.offsetHeight) return;
    const l = linguaDi(b);
    const t = T[l];
    const qui = istanze.find((i) => !i.foglio && i.l === l && i.visibile());
    const o = qui && qui.scelta();
    const via = $('[data-barra-via]', b);
    const c = qui && qui.casa;
    let testo;
    if (S.da !== null && S.a !== null) { const k = o && contoDi(o); testo = `<b>${quando(l)}</b>${k && k.totale !== null ? `<br>${euro(k.totale, l)}` : ''}`; } else {
      const v = CASE.filter((x) => !c || x.id === c).flatMap((x) => (cal[x.id] ? Object.values(minimiPerMese(cal[x.id])) : []));
      testo = t.barra0(v.length ? euro(Math.min(...v), l) : '');
    }
    $('[data-barra-testo]', b).innerHTML = testo;
    via.textContent = S.da === null || S.a === null ? t.barraVia0 : o ? t.barraVia2 : c ? t.vaiCasa : t.barraVia1;
    via.onclick = qui ? (e) => {
      e.preventDefault();
      const meta = S.da === null || S.a === null ? $('.pr-guida', qui.el) : o || c ? qui.nodi.conto : qui.nodi.lista;
      meta.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'start' });
    } : null;
  });
}
// la barra non serve quando sullo schermo c'è già il modo di prenotare
const visti = new Set();
const oss = 'IntersectionObserver' in window && new IntersectionObserver((voci) => {
  voci.forEach((v) => (v.isIntersecting ? visti.add(v.target) : visti.delete(v.target)));
  $$('[data-barra]').forEach((b) => { b.hidden = visti.size > 0; });
}, { threshold: 0.02 });
if (oss) $$('.eroe, .fascia, .casa-testa, .testa-pagina, .cal, .pr-lista, .pr-dx, .chiudi, .piede').forEach((x) => { if (!x.closest('dialog')) oss.observe(x); });

/* ------------------------------------------------------------------- testata */

function testate() {
  $$('[data-testa]').forEach((t) => {
    const e = $$('.eroe', t.parentElement).find((x) => x.offsetParent !== null);
    t.classList.toggle('scorsa', !e || e.getBoundingClientRect().bottom < t.offsetHeight + e.offsetHeight * 0.3);
  });
}
addEventListener('scroll', testate, { passive: true });
function menu(t, aperto) {
  const b = $('[data-menu]', t);
  if (t.classList.toggle('menu-aperto', aperto) !== (b.getAttribute('aria-expanded') === 'true')) [b.textContent, b.dataset.altro] = [b.dataset.altro, b.textContent];
  b.setAttribute('aria-expanded', aperto);
  document.documentElement.classList.toggle('fermo', aperto);
}

/* --------------------------------------------------------------------- foto */

function apriFoto(b) {
  const l = linguaDi(b);
  const lente = $$('[data-lente]').find((x) => linguaDi(x) === l);
  const tutte = $$('.apri-foto', b.closest('.stanze'));
  const nastro = $('[data-nastro]', lente);
  let i = tutte.indexOf(b);
  nastro.innerHTML = tutte.map((x) => `<figure><img src="${x.dataset.foto}" alt="${esc(x.dataset.testo)}" width="1600" height="1067" loading="lazy"></figure>`).join('');
  const scrivi = () => { $('[data-lente-testo]', lente).textContent = `${tutte[i].dataset.testo}. ${T[l].fotoDi(i + 1, tutte.length)}`; };
  const vai = (k, liscio) => { i = (k + tutte.length) % tutte.length; nastro.scrollTo({ left: i * nastro.clientWidth, behavior: liscio && !calmo() ? 'smooth' : 'auto' }); scrivi(); };
  lente.vai = (k) => vai(i + k, true);
  lente.showModal();
  vai(i, false);
  let t;
  nastro.onscroll = () => { clearTimeout(t); t = setTimeout(() => { const k = Math.round(nastro.scrollLeft / nastro.clientWidth); if (k !== i && tutte[k]) { i = k; scrivi(); } }, 90); };
  lente.onclose = () => { nastro.innerHTML = ''; tutte[i].focus({ preventScroll: true }); };
}
document.addEventListener('keydown', (e) => {
  const l = $('[data-lente][open]');
  if (l && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); l.vai(e.key === 'ArrowRight' ? 1 : -1); }
  if (e.key === 'Escape') $$('.menu-aperto').forEach((t) => { menu(t, false); $('[data-menu]', t).focus(); });
});

/* ------------------------------------------------------- un solo ascolto per tutto */

const RICORDA = 'afm-mese';
document.addEventListener('click', (e) => {
  const x = e.target.closest('button, a');
  if (e.target.matches('dialog.foglio')) { e.target.close(); return; }
  if (!x) return;
  const d = x.dataset;
  if (d.menu !== undefined) { const t = x.closest('[data-testa]'); menu(t, !t.classList.contains('menu-aperto')); return; }
  if (x.closest('.menu')) menu(x.closest('[data-testa]'), false);
  if (d.apri !== undefined) {
    const f = $$('[data-foglio]').find((y) => linguaDi(y) === linguaDi(x));
    f.showModal();
    const I = istanzaDi(f);
    I.toccato = false;
    I.avviso = '';
    I.disegna();
    return;
  }
  if (d.chiudi !== undefined) { x.closest('dialog').close(); return; }
  if (d.vedi !== undefined) { x.closest('dialog').close(); return; }
  if (x.matches('.apri-foto')) { apriFoto(x); return; }
  if (d.lentePasso) { x.closest('dialog').vai(+d.lentePasso); return; }
  if (d.per) { S.adulti = +d.per; S.bambini = 0; cambiato(); return; } // «siete in otto?»: il calendario si apre già per otto
  if (d.mese) {
    if (art) meseVoluto = +d.mese;
    else try { sessionStorage.setItem(RICORDA, d.mese); } catch { /* niente */ }
    return;
  }
  if (d.piu || d.meno) {
    const k = d.piu || d.meno;
    const q = d.piu ? 1 : -1;
    if (k === 'ospiti') { if (q < 0 && S.adulti === 1) S.bambini--; else S.adulti += q; } else S[k] += q;
    S.adulti = Math.max(1, S.adulti);
    S.bambini = Math.max(0, S.bambini);
    cambiato();
    return;
  }
  const I = istanzaDi(x);
  if (!I) return;
  if (d.azzera !== undefined || d.tutte !== undefined) { if (d.azzera !== undefined) S.da = S.a = null; if (!I.casa) S.casa = null; I.avviso = ''; cambiato(); const f = $('[tabindex="0"]', I.nodi.cal); if (f) f.focus({ preventScroll: true }); return; }
  if (d.sposta) { const n = S.a - S.da; S.da = +d.sposta; S.a = S.da + n; I.avviso = ''; I.vaiDate(); }
  if (d.scegli) {
    S.casa = d.scegli;
    cambiato();
    if (matchMedia('(max-width: 1079px)').matches) I.nodi.conto.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  if (d.sposta) { cambiato(); return; }
  if (d.copia !== undefined) {
    const fatto = (s) => { x.textContent = s; setTimeout(() => { x.textContent = T[I.l].copia; }, 2600); };
    (navigator.clipboard ? navigator.clipboard.writeText(I.messaggio()) : Promise.reject()).then(() => fatto(T[I.l].copiato), () => fatto(T[I.l].noCopia));
  }
});
document.addEventListener('toggle', (e) => { if (e.target.matches('.conto-testo')) istanzaDi(e.target).aperto = e.target.open; }, true);
document.addEventListener('change', (e) => {
  const x = e.target;
  if (x.matches('[data-animali]')) S.animali = x.checked;
  else if (x.matches('[data-valuta]')) S.valuta = x.value;
  else return;
  cambiato();
});
document.addEventListener('input', (e) => {
  if (!e.target.matches('[data-nome]')) return;
  S.nome = e.target.value.slice(0, 60);
  salva();
  const I = istanzaDi(e.target);
  const m = I.messaggio();
  $('[data-testo-msg]', I.el).textContent = m;
  $('[data-wa]', I.el).href = `https://wa.me/${D.wa}?text=${encodeURIComponent(m)}`;
  const mail = $('[data-mail]', I.el);
  mail.href = mail.href.replace(/&body=.*/, `&body=${encodeURIComponent(m)}`);
});

/* ----------------------------------------------------------------- si comincia */

let cambi = D.cambi || null;
let meseVoluto = null;
$$('[data-foglio], [data-pr]').forEach(attiva);

if (art) {
  // tutte le pagine stanno in un file solo: si mostra quella scritta nell'indirizzo (#en-guida)
  const pagine = $$('[data-pagina]');
  const rotta = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const punto = h && document.getElementById(h);
    if (punto && punto.matches('main')) { punto.focus(); return; }
    const pag = (punto && punto.closest('[data-pagina]')) || pagine[0];
    const l = linguaDi(pag);
    const k = pag.dataset.pagina;
    $$('dialog[open]').forEach((d) => d.close());
    $$('[data-l]').forEach((x) => { x.hidden = x.dataset.l !== l; });
    pagine.forEach((p) => { p.hidden = p !== pag; });
    document.documentElement.lang = l;
    document.title = pag.dataset.titolo;
    const t = $(`[data-l="${l}"] [data-testa]`);
    t.classList.toggle('testa-casa', k === 'home');
    menu(t, false);
    $$('[data-voce]', t).forEach((a) => { if (a.dataset.voce === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('[data-lingua]', t).href = `#${l === 'en' ? 'it' : 'en'}-${k}`;
    $('[data-cta]', t).href = casaDi[k] ? `#${l}-${k}-date` : `#${l}-prenota`;
    visti.clear();
    ridisegna();
    if (meseVoluto && k === 'prenota' && S.da === null) istanze.filter((i) => i.visibile() && !i.casa).forEach((i) => i.vaiMese(meseVoluto));
    meseVoluto = null;
    if (punto && punto !== pag) punto.scrollIntoView({ behavior: 'instant' });
    else scrollTo({ top: 0, behavior: 'instant' });
    testate();
  };
  caricaTutte();
  addEventListener('hashchange', rotta);
  rotta();
  // quando la pagina si aggiorna da sola, quello che si era scelto resta
  const caldo = window.claude && window.claude.hot;
  if (caldo && caldo.snapshot) caldo.snapshot(fermo);
  if (caldo && caldo.ready) caldo.ready((v) => { riprendi(v); ridisegna(); });
} else {
  ridisegna();
  testate();
  if (location.hash === '#case') { const e = document.getElementById('case'); if (e) e.scrollIntoView({ behavior: 'instant' }); }
  const subito = $('[data-pr]');
  const parte = () => { caricaTutte(); if (!cambi) fetch(D.apiCambio).then((r) => (r.ok ? r.json() : null)).then((c) => { cambi = c && c.tassi ? c : null; ridisegna(); }).catch(() => {}); };
  if (subito) parte();
  else if ('requestIdleCallback' in window) requestIdleCallback(parte, { timeout: 2500 });
  else setTimeout(parte, 600);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && letti && Date.now() - letti > 6e5) caricaTutte(); });
  try {
    const m = +sessionStorage.getItem(RICORDA);
    if (m && S.da === null) istanze.filter((i) => !i.foglio && !i.casa).forEach((i) => i.vaiMese(m));
    sessionStorage.removeItem(RICORDA);
  } catch { /* niente */ }
}

})();
