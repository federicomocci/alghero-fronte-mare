/**
 * Le pagine della guida: l'indice, gli otto temi, le gite, «con i bambini», «dove dormire» e «quando venire».
 * I posti, i testi e le foto d'apertura stanno in dati.mjs; qui ci sono la forma e le cose pratiche.
 * X è quello che pagine.mjs mette a disposizione: _ e t per i testi, vai per i collegamenti, apre per la foto grande, mappa e così via.
 */
import { luoghi, quantiPosti, guida, conPosti, famiglie, zone, quando, mesi, consigliMese, treGiorni, piatti, case_, casa } from './dati.mjs';
import { MESI, ancora } from './lingue.mjs';
import { temperatura } from './disegni.mjs';
import { daIso, euro, ora, tramonto } from './calcoli.mjs';

const TEMI = guida;
const postiDi = (x) => x.luoghi || luoghi.filter((p) => p.c === x.id);

export function pagineGuida(X) {
  const { l, art, _, t, M, vai, id, foto, inPiedi, lunga, apre, apertura, apribili, presenta, contatto, briciole, daPrezzo, minoreMese, tabellaMesi, mesiMare, grandi, maiuscola, dataScritta, fuori, mappa, mappaCitta } = X;

  const maps = (q) => `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(q)}`;
  const link = (u, nome) => `<a href="${u}" ${fuori}>${nome}</a>`;
  const nota = (iso) => dataScritta(iso);

  /** I temi in una riga sola, in prima pagina sotto la foto del Lido */
  const riga = () => `<ul class="temi-riga">${TEMI.map((x) => `<li><a href="${vai(x.id)}">${t(x.nome)}</a></li>`).join('')}</ul>`;

  /** Nelle schede piccole due nomi tedeschi al telefono non stanno in una riga: qui si dice dove vanno a capo */
  const SILLABE = { Sonnenuntergang: 'Sonnen&shy;untergang', Unternehmungen: 'Unter&shy;nehmungen' };
  /** Un tema è una fotografia da toccare, con il nome sopra. largo: quanto è larga la foto dal computer; stretto: al telefono */
  const quadro = (x, tag, dentro, largo, stretto) => {
    const a = apertura(x.id);
    return `<a class="grande" href="${vai(x.id)}"><picture>${a.scheda ? '' : inPiedi(a.alta, stretto)}${foto(a.foto[0], a.scheda || a.foto[1], t(a.foto[2]), a.scheda ? `(min-width:720px) 80vw, ${2 * parseInt(stretto)}vw` : largo)}</picture><div class="velo"><${tag}${tag === 'h3' ? '' : lunga(t(x.nome))}>${tag === 'h3' ? SILLABE[t(x.nome)] || t(x.nome) : t(x.nome)}</${tag}>${dentro}</div></a>`;
  };

  /** In fondo a ogni tema, i quattro che vengono dopo */
  const altriTemi = (k) => {
    const n = TEMI.findIndex((x) => x.id === k);
    const dopo = Array.from({ length: 4 }, (x, i) => TEMI[(n + 1 + i) % TEMI.length]);
    return `<section class="altre"><div class="testo a-fianco"><h2>${_('More of Alghero', 'Ancora Alghero')}</h2><p class="azioni"><a class="btn btn-2" href="${vai('guida')}">${_('Alghero guide', 'Guida di Alghero')}</a></p></div><ul class="grandi quattro voci">${dopo.map((x) => `<li>${quadro(x, 'h3', '', '(min-width:720px) 54vw, 100vw', '58vw')}</li>`).join('')}</ul></section>`;
  };

  /** Come si apre ogni tema: la foto con il titolo, poi due righe grandi */
  const inizio = (x) => `${apre(apertura(x.id), t(x.titolo), { sopra: briciole('guida', _('Alghero guide', 'Guida di Alghero')) })}
${presenta(t(x.apre))}`;

  const posto = (k) => (x) => {
    const nome = t(x.nome);
    return `<li class="testo a-fianco" id="${id(k, ancora(x.nome))}"><div><h2>${nome}</h2><p class="posto-dove">${t(x.dove)}</p></div><div><p>${t(x.testo)}</p><p class="posto-via"><a href="${maps(x.q)}" ${fuori}>${_('Map', 'Mappa')}<span class="solo-voce"> ${nome}</span></a>${x.link ? link(x.link[1], t(x.link[0])) : ''}</p></div></li>`;
  };

  const coppie = (v) => `<dl class="coppie">${v.map(([d, r]) => `<div><dt>${t(d)}</dt><dd>${t(r)}</dd></div>`).join('')}</dl>`;
  const pratica = (dove, titolo, corpo) => `<section class="testo a-fianco pratica" id="${dove}"><h2>${titolo}</h2><div>${corpo}</div></section>`;

  /* ------------------------------------------------------------ le cose pratiche */

  const pelosa = () => pratica(id('spiagge', 'come-si-entra'), _('How to get into La Pelosa', 'Come si entra alla Pelosa'), `${coppie([
    [_('When you need a booking', 'Quando serve la prenotazione'), _('In 2026, from mid-May to mid-October, to go in between 8 AM and 6 PM. The rest of the year you simply walk in.', 'Nel 2026 da metà maggio a metà ottobre, per chi entra fra le 8:00 e le 18:00. Nel resto dell’anno si entra e basta.')],
    [_('How many places there are', 'Quanti posti ci sono'), _('1,500 a day. 500 can be booked at any time, the other 1,000 open forty-eight hours before. If it’s full, try again two days ahead.', '1.500 al giorno. 500 si prenotano quando vuoi, gli altri 1.000 si aprono quarantotto ore prima. Se è pieno, riprova due giorni prima.')],
    [_('What it costs', 'Quanto costa'), _('€3.50 per person in 2026. Children under 12 don’t pay.', '3,50 € a persona nel 2026. Sotto i 12 anni non si paga.')],
  ])}<p>${link('https://spiaggialapelosa.it', _('The official booking site', 'Il sito ufficiale per prenotare'))}. ${_('The 2027 rules aren’t out yet (checked on {data}).', 'Le regole del 2027 non sono ancora uscite (controllato il {data}).', { data: nota('2026-12-24') })}</p>`);

  const ordinare = () => pratica(id('mangiare', 'cosa-ordinare'), _('What to order', 'Cosa ordinare'), coppie(piatti));

  /** L'ora del tramonto a metà di un mese, calcolata per Alghero */
  const tramontoDi = (n) => ora(tramonto(daIso(`2027-${String(n).padStart(2, '0')}-15`)), l);
  /** La tabella sta in due pagine: con gli aperitivi e con i tramonti */
  const tramonti = (k) => () => `<section class="tramonti" id="${id(k, 'tramonto')}"><div class="testo a-fianco"><h2>${_('What time the sun sets', 'A che ora tramonta il sole')}</h2><p class="guida">${_('Be seated half an hour earlier: the best light comes before the sun touches the sea, and stays a while after.', 'Siediti mezz’ora prima: la luce migliore arriva prima che il sole tocchi l’acqua, e resta ancora un po’ dopo.')}</p></div>${tabellaMesi(_('In Alghero, on the 15th of each month', 'Ad Alghero, il 15 di ogni mese'), Array.from({ length: 12 }, (x, k) => [k + 1, tramontoDi(k + 1)]))}</section>`;

  const nettuno = () => pratica(id('esperienze', 'grotte-di-nettuno'), _('Neptune’s Grotto: by boat or on foot', 'Grotte di Nettuno: in barca o a piedi'), `${coppie([
    [_('By boat', 'In barca'), _('From the port of Alghero, about forty minutes each way along the cliffs: count two and a half hours in all. Boats run in season and when the sea allows. The boat ticket and the cave ticket are separate.', 'Dal porto di Alghero, circa quaranta minuti all’andata e quaranta al ritorno lungo la falesia: in tutto due ore e mezza. Le barche partono in stagione e quando il mare lo permette. Il biglietto della barca e quello della grotta sono separati.')],
    [_('On foot', 'A piedi'), _('From Capo Caccia, 654 steps down the cliff, and the same 654 back up. Book your time slot first, on the official site. From June to October you leave the car in the park and a shuttle takes you to the top of the steps: it isn’t included in the ticket.', 'Da Capo Caccia, 654 gradini in discesa lungo la falesia, e gli stessi 654 in salita. Prenota prima l’orario sul sito ufficiale. Da giugno a ottobre lasci la macchina nel parco e una navetta ti porta in cima alla scala: non è compresa nel biglietto.')],
    [_('When it’s closed', 'Quando è chiusa'), _('On December 24 and 25, and whenever the sea is rough. From November to March the last entry is at 3 PM. On a windy day, call the cave before you set out: the number is on the official site.', 'Il 24 e il 25 dicembre, e ogni volta che il mare è mosso. Da novembre a marzo l’ultimo ingresso è alle 15:00. Se c’è vento chiama la grotta prima di partire: il numero è sul sito ufficiale.')],
  ])}<p>${link('https://grottadinettuno.it', _('Official times and booking', 'Orari ufficiali e prenotazione'))}</p>`);

  const cittaVecchia = () => pratica(id('esperienze', 'centro-storico'), _('The old town, slowly', 'Il centro storico, con calma'), `<p>${_('In 1354 the Crown of Aragon took the city, and the Catalans stayed. You can still tell: in the lanes the street names are written twice, in Italian and in Catalan.', 'Nel 1354 la Corona d’Aragona prese la città, e i catalani sono rimasti. Si vede ancora: nei vicoli i nomi delle strade sono scritti due volte, in italiano e in catalano.')}</p><p>${_('Start from the Porta Terra tower and get a little lost. On the way there are the tiled dome of San Michele, the bell tower of the cathedral and the coral shops of Via Carlo Alberto. Come out on the ramparts half an hour before sunset.', 'Parti dalla torre di Porta Terra e perditi un po’. Strada facendo trovi la cupola di maioliche di San Michele, il campanile della cattedrale e i negozi di corallo di via Carlo Alberto. Esci sui bastioni mezz’ora prima del tramonto.')}</p><p><a href="${vai('tramonti', 'tramonto')}">${_('What time the sun sets, month by month', 'A che ora tramonta il sole, mese per mese')}</a></p>`);

  const giglio = () => pratica(id('esperienze', 'a-piedi'), _('Punta Giglio on foot', 'Punta Giglio a piedi'), `<p>${_('The loop from Maristella is about 7 km (4.5 mi): two hours, with 160 meters (525 feet) of climbing in all. At the end there are the bunkers of a wartime battery and the whole bay of Alghero. There’s a small fee to enter the park. Take water: there’s little shade.', 'Il giro da Maristella è di circa 7 km: due ore, con 160 metri di salita in tutto. In fondo ci sono i bunker di una batteria della guerra e tutto il golfo di Alghero. Per entrare nel parco si paga un piccolo biglietto. Porta l’acqua: di ombra ce n’è poca.')}</p>`);

  const dopo = { spiagge: pelosa, mangiare: ordinare, bere: tramonti('bere'), tramonti: tramonti('tramonti'), esperienze: () => nettuno() + cittaVecchia() + giglio() };

  /** Le scelte in breve: «se hai un giorno solo…». Accanto alle spiagge c'è la mappa della costa, accanto alle zone quella della città */
  const MAPPE = { spiagge: mappa, zone: mappaCitta };
  const scelte = (x) => (x.scelte ? `<section class="scelte${MAPPE[x.id] ? ' con-mappa' : ''}" aria-label="${_('In short', 'In breve')}"><dl class="testo">${x.scelte.map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`).join('')}</dl>${MAPPE[x.id] ? MAPPE[x.id]() : ''}</section>` : '');

  /* ------------------------------------------------------------ una pagina per tema */

  const tema = (x) => `
${inizio(x)}
${scelte(x)}
<section class="elenco"><ul class="posti">${postiDi(x).map(posto(x.id)).join('\n')}</ul></section>
${dopo[x.id] ? dopo[x.id]() : ''}
${contatto()}
${altriTemi(x.id)}`;

  /* ------------------------------------------------------------ l'indice */

  /** Sotto ogni fotografia, i nomi che si trovano dentro */
  const nomi = (x) => (x === zone ? zone.elenco : conPosti.includes(x) ? postiDi(x) : []).map((p) => t(p.corto || p.nome)).join(', ');
  const paginaGuida = () => `
${apre(apertura('guida'), _('Alghero, from someone who lives here', 'Alghero, da\u00a0chi ci\u00a0vive'))}
${presenta(_('The beaches where I swim, the tables where I eat, the places I take my friends. They aren’t the only good ones, but they’re the ones I’m sure about. If you find another that tempts you, write to me and I’ll tell you what I think.', 'Le spiagge dove faccio il bagno, i tavoli dove mangio, i posti dove porto gli amici. Non sono gli unici, ma sono quelli che consiglio con certezza. Se ne trovi un altro che ti ispira, scrivimi: ti dico subito che cosa ne penso.'))}
<section class="temi" id="${id('guida', 'temi')}"><ul class="grandi">${TEMI.map((x) => `<li>${quadro(x, 'h2', `<span class="grande-riga">${t(x.intro)}</span>`, '(min-width:720px) 54vw, 100vw', '100vw')}${nomi(x) ? `<p class="testo">${nomi(x)}</p>` : ''}</li>`).join('\n')}</ul></section>
<section class="tre-giorni con-mappa"><div class="testo"><h2>${_('If you have three days', 'Se hai tre giorni')}</h2><ol>${treGiorni.map((g) => `<li><h3>${t(g.t)}</h3><p>${t(g.r)}</p></li>`).join('')}</ol></div>${mappa()}</section>
${contatto()}`;

  /* ------------------------------------------------------------ con i bambini */

  const F = famiglie;
  /** Dove dormono i bambini, casa per casa */
  const LETTI = { fronte: 'cameretta-1', sopra: 'soppalco-letti', attico: 'cameretta' };
  const casaPer = ([c, quando, perche]) => {
    const [n, alt] = casa[c].spazi.flatMap((s) => s.foto).find(([x]) => x === LETTI[c]);
    return `<li><a class="grande" href="${vai(c)}">${foto(casa[c].cartella, n, t(alt), '(min-width:720px) 48vw, 100vw')}<div class="velo"><span class="grande-riga">${t(quando)}</span><h3>${casa[c].nome}</h3>${daPrezzo(c)}</div></a><p class="testo">${t(perche)}</p></li>`;
  };
  const tre = (titolo, via, voci) => `<section class="terzetto"><div class="testo a-fianco"><h2>${titolo}</h2><p class="azioni">${via}</p></div><div class="testo tre">${voci.map(([n, x]) => `<div><h3>${n}</h3><p>${t(x)}</p></div>`).join('')}</div></section>`;

  const paginaFamiglie = () => `
${inizio(F)}
<section class="quale-casa"><div class="testo a-fianco"><h2>${_('Which home to choose', 'Quale casa scegliere')}</h2><p class="guida">${t(F.insieme)} <a href="${vai('prenota')}${art ? '' : '?ospiti=8'}" data-per="8">${_('Check the dates', 'Controlla le date')}</a></p></div>
<ul class="grandi in-tre">${F.case.map(casaPer).join('\n')}</ul></section>
<section class="testo a-fianco pratica"><h2>${_('What you can leave at home', 'Che cosa puoi lasciare a casa')}</h2><div><ul class="righe">${F.valigia.map((x) => `<li><span>${t(x)}</span></li>`).join('')}</ul></div></section>
${tre(_('Three beaches to start with', 'Tre spiagge per cominciare'), `<a class="btn btn-2" href="${vai('spiagge')}">${_('All the beaches, nearest first', 'Tutte le spiagge, dalla più vicina')}</a>`, F.spiagge.map(([n, x]) => [`<a href="${vai('spiagge', ancora(n))}">${n}</a>`, x]))}
${tre(_('When they’ve had enough of the beach', 'Quando di spiaggia ne hanno abbastanza'), `<a class="btn btn-2" href="${vai('gite')}">${_('Day trips from Alghero', 'Gite di un giorno da Alghero')}</a>`, F.fuori.map(([n, x]) => [t(n), x]))}
<section class="testo a-fianco brevi"><h2>${_('What parents ask me', 'Che cosa mi chiedono i genitori')}</h2><div>${apribili(F.domande)}<p class="azioni"><a href="${vai('info')}">${_('All questions and answers', 'Tutte le domande e risposte')}</a></p></div></section>
${contatto()}
${altriTemi('famiglie')}`;

  /* ------------------------------------------------------------ dove dormire */

  const aggiornata = (x) => `<p class="testo aggiornata">${_('Updated on {data}.', 'Aggiornata il {data}.', { data: dataScritta(x.aggiornata) })}</p>`;
  const nomiCase = Object.fromEntries(case_.map((c) => [c.id, `<a href="${vai(c.id)}">${c.nome}</a>`]));
  const GEMELLE = { fronte: 'insieme-fronte', sopra: 'insieme-sopra' };

  /** Al telefono le righe si impilano e ogni misura porta il suo nome: i ruoli scritti a mano la fanno restare una tabella anche per chi la ascolta */
  const tabellaZone = () => {
    const colonne = [[_('To the beach', 'Spiaggia'), 'spiaggia'], [_('Old town', 'Centro storico'), 'centro'], [_('Car', 'Macchina'), 'auto']];
    return `<table class="tabella-zone" role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">${_('Area', 'Zona')}</th>${colonne.map(([n]) => `<th scope="col" role="columnheader">${n}</th>`).join('')}</tr></thead>
<tbody role="rowgroup">${zone.elenco.map((z) => `<tr role="row"><th scope="row" role="rowheader"><a href="${vai('zone', z.id)}">${t(z.nome)}</a></th>${colonne.map(([n, k]) => `<td role="cell"><span class="eti" aria-hidden="true">${n}</span> ${t(z[k])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  };

  /** Una zona: com'è, per chi, che cosa sapere, e le case che ci abbiamo */
  const unaZona = (z) => {
    const sue = (z.case || []).map((c) => casa[c]);
    return `<section class="zona-una" id="${id('zone', z.id)}"><div class="testo a-fianco"><h2>${t(z.nome)}</h2><div><p>${t(z.testo)}</p>${z.vicine ? `<p>${t(z.vicine, nomiCase)}</p>` : ''}${coppie([[_('It’s for you if…', 'Fa per te se…'), z.scegli], [_('Good to know', 'Da sapere'), maiuscola(t(z.sappi))]])}</div></div>
${sue.length ? grandi(sue, { intere: sue.length === 1 ? [sue[0].id] : [], classe: sue.length > 1 ? ' quattro' : '', gemelle: z.id === 'lido' ? GEMELLE : {} }) : ''}</section>`;
  };

  const paginaZone = () => `
${inizio(zone)}
${scelte(zone)}
<section class="testo zone-confronto" id="${id('zone', 'confronto')}"><h2>${_('The six areas compared', 'Le sei zone a confronto')}</h2>${tabellaZone()}<p class="piccolo">${_('Walking times are measured on the streets, at a normal pace.', 'I tempi a piedi sono misurati sulle strade, a passo normale.')}</p></section>
${zone.elenco.map(unaZona).join('\n')}
${aggiornata(zone)}
${contatto()}
${altriTemi('zone')}`;

  /* ------------------------------------------------------------ quando venire */

  const nomeAncora = (n) => ancora(MESI.en[n - 1]);
  /** Un testo con un collegamento fra {a} e {b} */
  const conVia = (testo, via) => t(testo, { a: via ? `<a href="${vai(...via)}">` : '', b: via ? '</a>' : '' });

  /** Un mese: i numeri in fila, il consiglio di Federico e il fatto che lo completa */
  const unMese = (m) => {
    const p = minoreMese(m.n), x = quando.mesi[m.n - 1];
    const numeri = [
      [_('Sea', 'Mare'), temperatura(m.mare, l)], [_('Highs', 'Massime'), temperatura(m.aria, l)], [_('Rain', 'Pioggia'), _('{n} days', '{n} giorni', { n: m.pioggia })],
      [_('Sunset', 'Tramonto', null, 'Label above a time, as in 19:38, in a narrow column: 14 characters at most'), tramontoDi(m.n)],
      [_('Price', 'Prezzo'), `<span data-da-tutte="${m.n}">${p ? _('from {prezzo}', 'da {prezzo}', { prezzo: euro(p, l) }) : _('on request', 'su richiesta')}</span>`],
    ];
    return `<article class="mese" id="${id('quando', nomeAncora(m.n))}"><h3>${maiuscola(M(m.n))}</h3><dl>${numeri.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="mese-consiglio">${t(consigliMese[m.n - 1])}</p><p>${conVia(x.testo, x.via)}</p></article>`;
  };
  const alcuni = (da, a) => `<div class="testo mesi-uno">${mesi.slice(da, a).map(unMese).join('\n')}</div>`;

  const paginaQuando = () => `
${inizio(quando)}
${scelte(quando)}
<section class="mare anno" aria-labelledby="${id('quando', 'anno')}"><div class="testo"><h2 id="${id('quando', 'anno')}">${_('The year at a glance', 'L’anno in un colpo d’occhio')}</h2><p class="guida">${_('The big number is the sea. Under each month there are the highs, the days of rain and the lowest price per night. Tap a month to read about it.', 'Il numero grande è il mare. Sotto ogni mese trovi le massime, i giorni di pioggia e il prezzo più basso a notte. Tocca un mese per leggere com’è.')}</p></div>
${mesiMare((m) => vai('quando', nomeAncora(m.n)), { goccia: true })}
<p class="mare-nota"><span>${conVia(quando.voli, ['info', 'voli'])}</span></p></section>
<section class="dodici"><h2 class="testo">${_('Alghero, month by month', 'Alghero, mese per mese')}</h2>
${alcuni(0, quando.foto.dopo)}
<figure class="zona-foto">${foto('alghero', quando.foto.nome, _('The water off the Lido in Alghero, seen from above', 'L’acqua davanti al Lido di Alghero, vista dall’alto'), '(min-width:720px) 100vw, 100vw')}</figure>
${alcuni(quando.foto.dopo, 12)}</section>
${pratica(id('quando', 'numeri'), _('Where the numbers come from', 'Da dove vengono i numeri'), coppie(quando.numeri))}
${aggiornata(quando)}
${contatto()}
${altriTemi('quando')}`;

  /* ------------------------------------------------------------ titoli */

  const quanti = (k) => ({ n: luoghi.filter((x) => x.c === k).length });
  const titoli = ({ T, DD }) => ({
    guida: [_('Alghero guide by a local: beaches, food, boats', 'Guida di Alghero: spiagge, ristoranti, cosa fare', null, T), _('{n} places in and around Alghero chosen by someone who lives here: beaches, restaurants, aperitivo, sunsets, gelato, day trips and a three-day plan.', '{n} posti ad Alghero e dintorni scelti da chi ci vive: spiagge, ristoranti, aperitivi, tramonti, gelato, gite e un programma di tre giorni.', { n: quantiPosti }, DD)],
    spiagge: [_('The best beaches in Alghero, nearest first', 'Le spiagge più belle di Alghero, dalla più vicina', null, T), _('{n} beaches in and around Alghero in order of distance, with a map, tips from someone who lives here and how to book La Pelosa.', '{n} spiagge di Alghero e dintorni in ordine di distanza, con la mappa, i consigli di chi ci vive e come si prenota La Pelosa.', quanti('spiagge'), DD)],
    mangiare: [_('Where to eat in Alghero: restaurants by a local', 'Dove mangiare ad Alghero: i ristoranti di chi ci vive', null, T), _('{n} restaurants in and around Alghero that Federico likes: old town, beach and countryside, plus what to order, from Catalan-style lobster to seadas.', '{n} ristoranti di Alghero che piacciono a Federico: centro storico, spiaggia e campagna. E che cosa ordinare, dall’aragosta alla catalana alle seadas.', quanti('mangiare'), DD)],
    colazione: [_('Breakfast in Alghero: four places to try', 'Dove fare colazione ad Alghero: quattro posti', null, T), _('Where to have breakfast in Alghero: coffee on the beach, a croissant on the seafront, a pastry shop near the Lido, and a slow brunch near the old town.', 'Dove fare colazione ad Alghero: il caffè in spiaggia, il cornetto sul lungomare, una pasticceria in zona Lido e un brunch lento e buono vicino al centro.', null, DD)],
    bere: [_('Aperitivo in Alghero: bars for the sunset', 'Aperitivo ad Alghero: i posti per il tramonto', null, T), _('Where to have an aperitivo in Alghero, from the seafront at sunset to a wine bar in the old town, and what time the sun sets each month.', 'Dove fare l’aperitivo ad Alghero, dal lungomare al tramonto all’enoteca in centro, e a che ora tramonta il sole mese per mese.', null, DD)],
    tramonti: [_('Sunset in Alghero: where to watch it, and when', 'Tramonto ad Alghero: dove vederlo e a che ora', null, T), _('Where to watch the sunset in Alghero: the Foradada cliffs, a sail on the bay, the Porticciolo tower, La Speranza beach. And what time the sun sets.', 'Dove vedere il tramonto ad Alghero: la falesia della Foradada, la barca a vela, la torre del Porticciolo, la Speranza. E a che ora scende il sole.', null, DD)],
    gelato: [_('The best gelato in Alghero: three shops', 'Gelaterie ad Alghero: le tre da provare', null, T), _('Three gelato shops in Alghero, one clear favorite, which flavors to ask for and where to walk with the cone.', 'Tre gelaterie ad Alghero, un preferito netto, i gusti da chiedere e dove passeggiare con il cono.', null, DD)],
    esperienze: [_('What to do in Alghero: boats, caves, old town', 'Cosa fare ad Alghero: barca, grotte, centro storico', null, T), _('What to do in Alghero: a day on a boat, Neptune’s Grotto by sea or on foot, the old town, the museums, Punta Giglio, a Bronze Age village.', 'Cosa fare ad Alghero: un giorno in barca, le Grotte di Nettuno dal mare o a piedi, il centro storico, i musei, Punta Giglio, il nuraghe Palmavera.', null, DD)],
    nascosti: [_('Quiet corners and small coves near Alghero', 'Luoghi segreti e calette vicino ad Alghero', null, T), _('Five quiet places near Alghero: a cave above the sea, quarry pools at the water’s edge, small coves and the far end of a pine-shaded beach.', 'Cinque posti tranquilli vicino ad Alghero: una grotta a picco sul mare, vasche scavate a filo d’acqua, calette e la fine di una spiaggia tra i pini.', null, DD)],
    gite: [_('Day trips from Alghero: Bosa, Stintino, Asinara', 'Gite da Alghero: Bosa, Stintino, Asinara', null, T), _('Seven day trips from Alghero with distances and what to see: Bosa, Stintino and La Pelosa, Asinara, Castelsardo, Saccargia, Argentiera.', 'Sette gite da Alghero con le distanze e che cosa vedere: Bosa, Stintino e La Pelosa, Asinara, Castelsardo, Saccargia, Argentiera.', null, DD)],
    famiglie: [_('Alghero with children: homes, beaches, tips', 'Vacanze ad Alghero con i bambini: case e spiagge', null, T), _('Alghero with children: which home to choose, three easy beaches, what you can leave out of the suitcase and what to do away from the sea.', 'Alghero con i bambini: quale casa scegliere, tre spiagge facili, che cosa non mettere in valigia e che cosa fare lontano dal mare.', null, DD)],
    zone: [_('Where to stay in Alghero: the areas compared', 'Dove dormire ad Alghero: quale zona scegliere', null, T), _('Lido, marina, old town, southern seafront, Fertilia or Porto Conte: what each area of Alghero is like, how far the beach is and whether you need a car.', 'Lido, porto, centro storico, lungomare, Fertilia o Porto Conte: com’è ogni zona di Alghero, quanto dista la spiaggia e se serve la macchina.', null, DD)],
    quando: [_('Best time to visit Alghero, month by month', 'Quando andare ad Alghero, mese per mese', null, T), _('Sea temperature, highs, days of rain, sunset and prices in Alghero for every month of the year, and when to come to swim or to walk.', 'Temperatura del mare, massime, giorni di pioggia, tramonto e prezzi ad Alghero mese per mese, e quando venire per fare il bagno o per camminare.', null, DD)],
  });

  const corpi = { guida: paginaGuida, famiglie: paginaFamiglie, zone: paginaZone, quando: paginaQuando, ...Object.fromEntries(conPosti.map((x) => [x.id, () => tema(x)])) };
  return { corpi, titoli, riga };
}
