/**
 * Le pagine della guida: l'indice, i sei temi, le gite e «con i bambini».
 * I posti, i testi e le foto d'apertura stanno in dati.mjs; qui ci sono la forma e le cose pratiche.
 * X è quello che pagine.mjs mette a disposizione: _ e t per i testi, vai per i collegamenti, apre per la foto grande, mappa e così via.
 */
import { luoghi, temi, gite, famiglie, treGiorni, piatti, casa } from './dati.mjs';
import { ancora } from './lingue.mjs';
import { daIso, ora, tramonto } from './calcoli.mjs';

const TEMI = [...temi, gite, famiglie];
const postiDi = (x) => x.luoghi || luoghi.filter((p) => p.c === x.id);

export function pagineGuida(X) {
  const { l, art, _, t, vai, id, foto, FOTO, apre, apertura, apribili, presenta, contatto, briciole, daPrezzo, tabellaMesi, dataScritta, fuori, mappa } = X;

  const maps = (q) => `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(q)}`;
  const link = (u, nome) => `<a href="${u}" ${fuori}>${nome}</a>`;
  const nota = (iso) => dataScritta(iso);

  /** I temi in una riga sola, in prima pagina sotto la foto del Lido */
  const riga = () => `<ul class="temi-riga">${TEMI.map((x) => `<li><a href="${vai(x.id)}">${t(x.nome)}</a></li>`).join('')}</ul>`;

  /** Un tema è una fotografia da toccare, con il nome sopra. largo: quanto è larga la foto dal computer; stretto: al telefono */
  const quadro = (x, tag, dentro, largo, stretto) => {
    const a = apertura(x.id);
    const alta = `${FOTO}/grandi/${a.alta}`;
    return `<a class="grande" href="${vai(x.id)}"><picture><source media="(max-width:719px)" srcset="${alta}-560.webp 560w, ${alta}-854.webp 854w" sizes="${stretto}" width="854" height="1067">${foto(a.foto[0], a.foto[1], t(a.foto[2]), largo)}</picture><div class="velo"><${tag}>${t(x.nome)}</${tag}>${dentro}</div></a>`;
  };

  /** In fondo a ogni tema, i quattro che vengono dopo */
  const altriTemi = (k) => {
    const n = TEMI.findIndex((x) => x.id === k);
    const dopo = Array.from({ length: 4 }, (x, i) => TEMI[(n + 1 + i) % TEMI.length]);
    return `<section class="altre"><div class="testo a-fianco"><h2>${_('More of Alghero', 'Ancora Alghero')}</h2><p class="azioni"><a class="btn btn-2" href="${vai('guida')}">${_('Alghero guide', 'Guida di Alghero')}</a></p></div><ul class="grandi quattro">${dopo.map((x) => `<li>${quadro(x, 'h3', '', '(min-width:720px) 54vw, 100vw', '58vw')}</li>`).join('')}</ul></section>`;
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

  /** L'ora del tramonto a metà di ogni mese, calcolata per Alghero */
  const tramonti = () => `<section class="tramonti" id="${id('bere', 'tramonto')}"><div class="testo a-fianco"><h2>${_('What time the sun sets', 'A che ora tramonta il sole')}</h2><p class="guida">${_('Be seated half an hour earlier: the best light comes before the sun touches the sea, and stays a while after.', 'Siediti mezz’ora prima: la luce migliore arriva prima che il sole tocchi l’acqua, e resta ancora un po’ dopo.')}</p></div>${tabellaMesi(_('In Alghero, on the 15th of each month', 'Ad Alghero, il 15 di ogni mese'), Array.from({ length: 12 }, (x, k) => [k + 1, ora(tramonto(daIso(`2027-${String(k + 1).padStart(2, '0')}-15`)), l)]))}</section>`;

  const nettuno = () => pratica(id('esperienze', 'grotte-di-nettuno'), _('Neptune’s Grotto: by boat or on foot', 'Grotte di Nettuno: in barca o a piedi'), `${coppie([
    [_('By boat', 'In barca'), _('From the port of Alghero, about forty minutes each way along the cliffs: count two and a half hours in all. Boats run in season and when the sea allows. The boat ticket and the cave ticket are separate.', 'Dal porto di Alghero, circa quaranta minuti all’andata e quaranta al ritorno lungo la falesia: in tutto due ore e mezza. Le barche partono in stagione e quando il mare lo permette. Il biglietto della barca e quello della grotta sono separati.')],
    [_('On foot', 'A piedi'), _('From Capo Caccia, 654 steps down the cliff, and the same 654 back up. Book your time slot first, on the official site. From June to October you leave the car in the park and a shuttle takes you to the top of the steps: it isn’t included in the ticket.', 'Da Capo Caccia, 654 gradini in discesa lungo la falesia, e gli stessi 654 in salita. Prenota prima l’orario sul sito ufficiale. Da giugno a ottobre lasci la macchina nel parco e una navetta ti porta in cima alla scala: non è compresa nel biglietto.')],
    [_('When it’s closed', 'Quando è chiusa'), _('On December 24 and 25, and whenever the sea is rough. From November to March the last entry is at 3 PM. On a windy day, call the cave before you set out: the number is on the official site.', 'Il 24 e il 25 dicembre, e ogni volta che il mare è mosso. Da novembre a marzo l’ultimo ingresso è alle 15:00. Se c’è vento chiama la grotta prima di partire: il numero è sul sito ufficiale.')],
  ])}<p>${link('https://grottadinettuno.it', _('Official times and booking', 'Orari ufficiali e prenotazione'))}</p>`);

  const cittaVecchia = () => pratica(id('esperienze', 'centro-storico'), _('The old town, slowly', 'Il centro storico, con calma'), `<p>${_('In 1354 the Crown of Aragon took the city, and the Catalans stayed. You can still tell: in the lanes the street names are written twice, in Italian and in Catalan.', 'Nel 1354 la Corona d’Aragona prese la città, e i catalani sono rimasti. Si vede ancora: nei vicoli i nomi delle strade sono scritti due volte, in italiano e in catalano.')}</p><p>${_('Start from the Porta Terra tower and get a little lost. On the way there are the tiled dome of San Michele, the bell tower of the cathedral and the coral shops of Via Carlo Alberto. Come out on the ramparts half an hour before sunset.', 'Parti dalla torre di Porta Terra e perditi un po’. Strada facendo trovi la cupola di maioliche di San Michele, il campanile della cattedrale e i negozi di corallo di via Carlo Alberto. Esci sui bastioni mezz’ora prima del tramonto.')}</p><p><a href="${vai('bere', 'tramonto')}">${_('What time the sun sets, month by month', 'A che ora tramonta il sole, mese per mese')}</a></p>`);

  const giglio = () => pratica(id('esperienze', 'a-piedi'), _('Punta Giglio on foot', 'Punta Giglio a piedi'), `<p>${_('The loop from Maristella is about 7 km (4.5 mi): two hours, with 160 meters (525 feet) of climbing in all. At the end there are the bunkers of a wartime battery and the whole bay of Alghero. There’s a small fee to enter the park. Take water: there’s little shade.', 'Il giro da Maristella è di circa 7 km: due ore, con 160 metri di salita in tutto. In fondo ci sono i bunker di una batteria della guerra e tutto il golfo di Alghero. Per entrare nel parco si paga un piccolo biglietto. Porta l’acqua: di ombra ce n’è poca.')}</p>`);

  const dopo = { spiagge: pelosa, mangiare: ordinare, bere: tramonti, esperienze: () => nettuno() + cittaVecchia() + giglio() };

  /** Le scelte in breve: «se hai un giorno solo…». Per le spiagge c'è accanto la mappa della costa */
  const scelte = (x) => (x.scelte ? `<section class="scelte${x.id === 'spiagge' ? ' con-mappa' : ''}" aria-label="${_('In short', 'In breve')}"><dl class="testo">${x.scelte.map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`).join('')}</dl>${x.id === 'spiagge' ? mappa() : ''}</section>` : '');

  /* ------------------------------------------------------------ una pagina per tema */

  const tema = (x) => `
${inizio(x)}
${scelte(x)}
<section class="elenco"><ul class="posti">${postiDi(x).map(posto(x.id)).join('\n')}</ul></section>
${dopo[x.id] ? dopo[x.id]() : ''}
${contatto()}
${altriTemi(x.id)}`;

  /* ------------------------------------------------------------ l'indice */

  const nomi = (x) => postiDi(x).map((p) => t(p.nome)).join(', ');
  const paginaGuida = () => `
${apre(apertura('guida'), _('Alghero, from someone who lives here', 'Alghero, da\u00a0chi ci\u00a0vive'))}
${presenta(_('The beaches where I swim, the tables where I eat, the places I take my friends. They aren’t the only good ones, but they’re the ones I’m sure about. If you find another that tempts you, write to me and I’ll tell you what I think.', 'Le spiagge dove faccio il bagno, i tavoli dove mangio, i posti dove porto gli amici. Non sono gli unici, ma sono quelli che consiglio con certezza. Se ne trovi un altro che ti ispira, scrivimi: ti dico subito che cosa ne penso.'))}
<section class="temi" id="${id('guida', 'temi')}"><ul class="grandi">${TEMI.map((x) => `<li>${quadro(x, 'h2', `<span class="grande-riga">${t(x.intro)}</span>`, '(min-width:720px) 54vw, 100vw', '100vw')}${x.id === 'famiglie' ? '' : `<p class="testo">${nomi(x)}</p>`}</li>`).join('\n')}</ul></section>
<section class="tre-giorni con-mappa"><div class="testo"><h2>${_('If you have three days', 'Se hai tre giorni')}</h2><ol>${treGiorni.map((g) => `<li><h3>${t(g.t)}</h3><p>${t(g.r)}</p></li>`).join('')}</ol></div>${mappa()}</section>
${contatto()}`;

  /* ------------------------------------------------------------ con i bambini */

  const F = famiglie;
  /** Dove dormono i bambini, casa per casa */
  const LETTI = { fronte: 'cameretta-1', sopra: 'soppalco-letti', attico: 'cameretta' };
  const casaPer = ([c, quando, perche]) => {
    const [n, alt] = casa[c].spazi.flatMap((s) => s.foto).find(([x]) => x === LETTI[c]);
    return `<li><a class="grande" href="${vai(c)}">${foto(casa[c].cartella, n, t(alt), '(min-width:720px) 48vw, 188vw')}<div class="velo"><span class="grande-riga">${t(quando)}</span><h3>${casa[c].nome}</h3>${daPrezzo(c)}</div></a><p class="testo">${t(perche)}</p></li>`;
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

  /* ------------------------------------------------------------ titoli */

  const quanti = (k) => ({ n: luoghi.filter((x) => x.c === k).length });
  const titoli = ({ T, DD }) => ({
    guida: [_('Alghero guide by a local: beaches, food, boats', 'Guida di Alghero: spiagge, ristoranti, cosa fare', null, T), _('{n} places in and around Alghero chosen by someone who lives here: beaches, restaurants, aperitivo, gelato, day trips and a three-day plan.', '{n} posti ad Alghero e dintorni scelti da chi ci vive: spiagge, ristoranti, aperitivi, gelato, gite e un programma di tre giorni.', { n: luoghi.length }, DD)],
    spiagge: [_('The best beaches in Alghero, nearest first', 'Le spiagge più belle di Alghero, dalla più vicina', null, T), _('{n} beaches in and around Alghero in order of distance, with a map, tips from someone who lives here and how to book La Pelosa.', '{n} spiagge di Alghero e dintorni in ordine di distanza, con la mappa, i consigli di chi ci vive e come si prenota La Pelosa.', quanti('spiagge'), DD)],
    mangiare: [_('Where to eat in Alghero: restaurants by a local', 'Dove mangiare ad Alghero: i ristoranti di chi ci vive', null, T), _('{n} restaurants in Alghero where Federico goes back: old town, beach and marina, plus what to order, from Catalan-style lobster to seadas.', '{n} ristoranti di Alghero dove Federico torna sempre: centro storico, spiaggia e porto. E che cosa ordinare, dall’aragosta alla catalana alle seadas.', quanti('mangiare'), DD)],
    bere: [_('Aperitivo in Alghero: bars for the sunset', 'Aperitivo ad Alghero: i posti per il tramonto', null, T), _('Where to have an aperitivo in Alghero, from the seafront at sunset to a wine bar in the old town, and what time the sun sets each month.', 'Dove fare l’aperitivo ad Alghero, dal lungomare al tramonto all’enoteca in centro, e a che ora tramonta il sole mese per mese.', null, DD)],
    gelato: [_('The best gelato in Alghero: three shops', 'Gelaterie ad Alghero: le tre da provare', null, T), _('Three gelato shops in Alghero, one clear favorite, which flavors to ask for and where to walk with the cone.', 'Tre gelaterie ad Alghero, un preferito netto, i gusti da chiedere e dove passeggiare con il cono.', null, DD)],
    esperienze: [_('What to do in Alghero: boats, caves, old town', 'Cosa fare ad Alghero: barca, grotte, centro storico', null, T), _('What to do in Alghero: a day on a boat, Neptune’s Grotto by sea or on foot, the old town, Punta Giglio, a Bronze Age village.', 'Cosa fare ad Alghero: un giorno in barca, le Grotte di Nettuno dal mare o a piedi, il centro storico, Punta Giglio, il nuraghe Palmavera.', null, DD)],
    nascosti: [_('Quiet corners and small coves near Alghero', 'Luoghi segreti e calette vicino ad Alghero', null, T), _('Three quiet places near Alghero: quarry pools at the water’s edge, small coves and the far end of a pine-shaded beach.', 'Tre posti tranquilli vicino ad Alghero: vasche scavate nella roccia a filo d’acqua, calette e la fine di una spiaggia tra i pini.', null, DD)],
    gite: [_('Day trips from Alghero: Bosa, Stintino, Asinara', 'Gite da Alghero: Bosa, Stintino, Asinara', null, T), _('Seven day trips from Alghero with distances and what to see: Bosa, Stintino and La Pelosa, Asinara, Castelsardo, Saccargia, Argentiera.', 'Sette gite da Alghero con le distanze e che cosa vedere: Bosa, Stintino e La Pelosa, Asinara, Castelsardo, Saccargia, Argentiera.', null, DD)],
    famiglie: [_('Alghero with children: homes, beaches, tips', 'Vacanze ad Alghero con i bambini: case e spiagge', null, T), _('Alghero with children: which home to choose, three easy beaches, what you can leave out of the suitcase and what to do away from the sea.', 'Alghero con i bambini: quale casa scegliere, tre spiagge facili, che cosa non mettere in valigia e che cosa fare lontano dal mare.', null, DD)],
  });

  const corpi = { guida: paginaGuida, famiglie: paginaFamiglie, ...Object.fromEntries([...temi, gite].map((x) => [x.id, () => tema(x)])) };
  return { corpi, titoli, riga };
}
