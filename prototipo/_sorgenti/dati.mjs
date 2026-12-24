/**
 * Tutti i dati del sito in un posto solo.
 * Da qui nascono pagine, prezzi, calendario, dati strutturati e llms.txt:
 * si cambia un prezzo qui e cambia ovunque.
 */

export const sito = {
  nome: 'Alghero Fronte Mare',
  url: 'https://www.algherofrontemare.it',
  tel: '+393293370792',
  telScritto: '+39 329 337 0792',
  wa: '393293370792',
  email: 'algherovistamare@gmail.com',
  via: 'Via Lido 113',
  cap: '07041',
  citta: 'Alghero',
  provincia: 'SS',
  lat: 40.57744,
  lon: 8.31382,
  voto: '4,94',
  recensioni: 218,
  minNotti: 3,
  acconto: 30,
  aggiornato: '2026-12-24',
};

/* ------------------------------------------------------------------ case */

export const case_ = {
  fronte: {
    id: 'fronte',
    slug: 'lido-113-fronte-mare',
    calendario: 'lido-113-fronte-mare',
    nome: 'Alghero Fronte Mare',
    breve: 'Fronte Mare',
    piano: 2,
    pianoScritto: '2° piano',
    pianoEsteso: 'secondo piano',
    mq: 65,
    posti: 4,
    camere: 2,
    bagni: 1,
    cin: 'IT090003B4000F3434',
    voto: '4,99',
    recensioni: 108,
    prezzi: { 3: 100, 4: 170, 5: 200, 6: 300, 7: 400, 8: 500, 9: 400, 10: 250, 11: 200 },
    cartella: 'fronte-mare',
    copertina: 'hero-terrazza',
    og: 'fronte-mare',
    titolo: 'Dal divano vedi il mare. Dalla terrazza lo senti.',
    sintesi:
      'Alghero Fronte Mare è un appartamento di 65 m² al secondo piano di Via Lido 113, in prima linea sulla spiaggia del Lido di Alghero. Ha 4 posti letto in 2 camere, 1 bagno, una terrazza di 12 m² sul mare, il posto auto nel palazzo e accetta animali. Si affitta direttamente dal proprietario, Federico, da €100 a notte, con un minimo di 3 notti.',
    carattere:
      'Verde acqua alle pareti, soffitti dritti, un frigorifero rosso che si nota. Dal soggiorno esci in terrazza e il mare è lì.',
    sceglila: 'viaggi con bambini piccoli o vuoi due camere separate.',
    sappi: 'è la più richiesta: per luglio e agosto conviene scrivermi presto.',
    differenze: {
      soffitti: 'Dritti',
      camere: '2 camere separate',
      letti: 'Matrimoniale e letto a castello',
      terrazza: '12 m², con tenda da sole',
      ideale: 'Famiglie, bambini piccoli',
    },
    stanze: [
      {
        nome: 'Terrazza',
        testo:
          'Dodici metri quadrati con tenda da sole, tavolo e sedie. Davanti hai la spiaggia, gli scogli, l’isolotto con il faro rosso e, sul fondo, Capo Caccia.',
        foto: [
          ['hero-terrazza', 'Terrazza di Alghero Fronte Mare con tavolo apparecchiato, spiaggia del Lido e Capo Caccia sull’orizzonte'],
          ['terrazza-mare-2', 'Colazione in terrazza davanti al mare di Alghero, secondo piano di Via Lido 113'],
          ['terrazza-mare-1', 'Il mare e l’isolotto con il faro visti dal soggiorno attraverso la porta finestra'],
          ['vista-alghero', 'Il centro storico di Alghero con il campanile, visto dalla casa'],
        ],
      },
      {
        nome: 'Soggiorno e cucina',
        testo:
          'Un unico ambiente con divano, tavolo rotondo e una grande porta finestra sul mare. Cucina completa: piano cottura, forno, frigorifero grande, macchina del caffè, pentole e stoviglie.',
        foto: [
          ['soggiorno-vista-mare', 'Soggiorno con divano e porta finestra aperta sulla terrazza e sul mare'],
          ['soggiorno-cucina', 'Soggiorno con frigorifero rosso, pavimento in ceramica verde acqua e vista mare'],
          ['cucina', 'Cucina attrezzata con tavolo rotondo e sedie blu'],
          ['dettaglio-specchio', 'Specchio rotondo che riflette la terrazza e il mare'],
        ],
      },
      {
        nome: 'Camera matrimoniale',
        testo: 'Letto matrimoniale, armadio a muro, tende chiare e aria condizionata.',
        foto: [
          ['camera-matrimoniale-1', 'Camera matrimoniale con parete verde acqua e armadio a muro'],
          ['camera-matrimoniale-2', 'Camera matrimoniale, sullo sfondo il corridoio verso il soggiorno'],
        ],
      },
      {
        nome: 'Cameretta',
        testo: 'Un letto a castello, una cassettiera e la porta finestra. Due posti: bambini, ragazzi o amici.',
        foto: [
          ['cameretta-1', 'Cameretta con letto a castello bianco e porta finestra'],
          ['cameretta-2', 'Cameretta con letto a castello, cassettiera arancione e lampada'],
        ],
      },
      {
        nome: 'Bagno',
        testo: 'Piastrelle verde acqua, doccia, finestra. In casa trovi asciugacapelli, asciugamani e lavatrice.',
        foto: [
          ['bagno-1', 'Bagno con piastrelle verde acqua e specchio rotondo'],
          ['bagno-2', 'Bagno con finestra affacciata sul verde'],
        ],
      },
    ],
    letti: [
      ['Double', 1],
      ['Bunk bed', 1],
    ],
  },

  sopra: {
    id: 'sopra',
    slug: 'lido-113-loft',
    calendario: 'lido-113-loft',
    nome: 'Alghero Sopra il Mare',
    breve: 'Sopra il Mare',
    piano: 3,
    pianoScritto: '3° piano',
    pianoEsteso: 'terzo piano',
    mq: 60,
    posti: 4,
    camere: 1,
    bagni: 1,
    cin: 'IT090003B4000U3808',
    voto: null, // il 4,94 su 218 è il totale degli ospiti, non solo di questa casa
    recensioni: null,
    prezzi: { 3: 80, 4: 135, 5: 160, 6: 240, 7: 320, 8: 400, 9: 320, 10: 200, 11: 160 },
    cartella: 'loft',
    copertina: 'terrazza-vista-mare',
    og: 'loft',
    titolo: 'Un piano più su, e il golfo si apre tutto.',
    sintesi:
      'Alghero Sopra il Mare è un appartamento mansardato di 60 m² al terzo piano di Via Lido 113, in prima linea sulla spiaggia del Lido di Alghero. Ha 4 posti letto (una camera matrimoniale e due letti singoli su un soppalco), 1 bagno, una terrazza con vista ampia sul golfo, il posto auto nel palazzo e accetta animali. Si affitta direttamente dal proprietario, Federico, da €80 a notte, con un minimo di 3 notti.',
    carattere:
      'Maioliche blu dappertutto, tetto in pendenza, due letti sul soppalco. Si mangia in terrazza, al bancone, con tutto il golfo davanti.',
    sceglila: 'siete in coppia, con ragazzi grandi, o se la vista viene prima di tutto.',
    sappi: 'al soppalco si sale con una scala ripida e il soffitto segue il tetto.',
    differenze: {
      soffitti: 'Mansardati',
      camere: '1 camera e un soppalco aperto',
      letti: 'Matrimoniale e 2 singoli sul soppalco',
      terrazza: 'Con bancone e tenda da sole',
      ideale: 'Coppie, ragazzi, chi vuole la vista',
    },
    stanze: [
      {
        nome: 'Terrazza',
        testo:
          'Un bancone lungo quanto la terrazza, con gli sgabelli rivolti al mare e la tenda da sole. Dal terzo piano lo sguardo passa sopra gli alberi e arriva fino a Capo Caccia.',
        foto: [
          ['terrazza-vista-mare', 'Bancone in terrazza al terzo piano con vista su tutto il golfo di Alghero e Capo Caccia'],
          ['terrazza-tenda', 'Terrazza di Alghero Sopra il Mare con la tenda da sole aperta'],
        ],
      },
      {
        nome: 'Soggiorno e cucina',
        testo:
          'Un ambiente unico con pavimento blu, divano, tavolo rotondo e la porta finestra sulla terrazza. Cucina completa di forno, piano cottura e macchina del caffè.',
        foto: [
          ['open-space-soppalco', 'Soggiorno con pavimento in maiolica blu, cucina bianca, pannello di piastrelle dipinte e soppalco'],
          ['soggiorno-terrazza', 'Divano e porta finestra sulla terrazza vista mare'],
          ['tavolo-colazione', 'Tavolo rotondo apparecchiato per la colazione, sullo sfondo la terrazza e il mare'],
          ['cucina', 'Cucina attrezzata con forno e piano cottura'],
          ['vista-dal-soppalco', 'Soggiorno e cucina visti dal soppalco'],
        ],
      },
      {
        nome: 'Camera matrimoniale',
        testo: 'Letto matrimoniale blu, armadio a muro, finestra sul tetto: la mattina entra la luce, la sera si oscura.',
        foto: [
          ['camera-matrimoniale', 'Camera matrimoniale mansardata con finestra sul tetto e letto blu'],
          ['camera-matrimoniale-2', 'Camera matrimoniale con armadio a muro e pavimento blu'],
        ],
      },
      {
        nome: 'Soppalco',
        testo: 'Due letti singoli uno di fronte all’altro, aperti sul soggiorno. Si sale con una scala ripida: perfetto per i ragazzi, sconsigliato con i piccolissimi.',
        foto: [
          ['soppalco-letti', 'Due letti singoli sul soppalco con tappeto blu'],
          ['soppalco-scala', 'La scala che sale al soppalco sopra la zona pranzo'],
        ],
      },
      {
        nome: 'Bagno',
        testo: 'Maioliche blu cobalto, doccia, finestra. In casa trovi asciugacapelli, asciugamani e lavatrice.',
        foto: [['bagno-doccia', 'Bagno con maioliche blu cobalto, doccia e finestra']],
      },
    ],
    letti: [
      ['Double', 1],
      ['Single', 2],
    ],
  },
};

export const elencoCase = [case_.fronte, case_.sopra];

/* Case di altri proprietari che Federico consiglia */
export const altre = [
  {
    id: 'sky',
    slug: 'orti-36-sky-suite',
    calendario: 'orti-36-sky-suite',
    nome: 'Orti 36 Sky Suite',
    piano: '4° piano',
    posti: 2,
    bagni: 1,
    via: 'Via degli Orti 36',
    cin: 'IT090003C2000U2517',
    cartella: 'sky-suite',
    testo: 'Moderna e luminosa, con la terrazza sul porto turistico e sul mare. Il Lido è a circa 5 minuti a piedi.',
    per: 'una coppia',
    foto: [
      ['hero-terrazza', 'Terrazza della Sky Suite con vista sul porto turistico di Alghero'],
      ['cucina-vista', 'Cucina della Sky Suite aperta sulla terrazza vista mare'],
      ['bagno-lavabo', 'Bagno blu e bianco della Sky Suite'],
    ],
  },
  {
    id: 'sea',
    slug: 'orti-36-sea-suite',
    calendario: 'orti-36-sea-suite',
    nome: 'Orti 36 Sea Suite',
    piano: '3° piano',
    posti: 2,
    bagni: 1,
    via: 'Via degli Orti 36',
    cin: 'IT090003C2000U1818',
    cartella: 'sea-suite',
    testo: 'Un monolocale ordinato con il letto a scomparsa e un tavolo in terrazza che guarda il mare tra le palme.',
    per: 'una coppia',
    foto: [
      ['terrazza-vista-mare', 'Terrazza della Sea Suite con tavolo in legno e vista mare tra le palme'],
      ['soggiorno-cucina', 'Zona giorno della Sea Suite con cucina e tavolo rotondo'],
      ['letto-a-scomparsa', 'Letto matrimoniale a scomparsa della Sea Suite'],
    ],
  },
  {
    id: 'attico',
    slug: 'attico-vista-mare',
    calendario: 'attico-vista-mare',
    nome: 'Attico Vista Mare',
    piano: '6° piano',
    posti: 6,
    bagni: 2,
    via: 'Via Kennedy 76',
    cin: 'IT090003C2SYQH3ADR',
    cartella: 'attico',
    testo: 'Tre camere, due bagni e una terrazza di 100 m² con lettini, sopra i tetti della città.',
    per: 'famiglie numerose e gruppi fino a 6',
    foto: [
      ['hero-terrazza', 'Terrazza di 100 metri quadrati dell’Attico Vista Mare con lettini'],
      ['soggiorno-libreria', 'Soggiorno dell’Attico con libreria'],
      ['cameretta', 'Camera con due letti singoli dell’Attico'],
    ],
  },
];

/* ------------------------------------------------------------- stagione */

/* Mare: medie mensili (seatemperature.org, weather-atlas.com).
   Aria: massime medie stazione Alghero Fertilia 1981-2010. */
export const mesi = [
  { n: 1, nome: 'gennaio', tre: 'gen', mare: 14, aria: 14 },
  { n: 2, nome: 'febbraio', tre: 'feb', mare: 13, aria: 15 },
  { n: 3, nome: 'marzo', tre: 'mar', mare: 14, aria: 17 },
  { n: 4, nome: 'aprile', tre: 'apr', mare: 15, aria: 20 },
  { n: 5, nome: 'maggio', tre: 'mag', mare: 18, aria: 25 },
  { n: 6, nome: 'giugno', tre: 'giu', mare: 22, aria: 28 },
  { n: 7, nome: 'luglio', tre: 'lug', mare: 23, aria: 32 },
  { n: 8, nome: 'agosto', tre: 'ago', mare: 24, aria: 32 },
  { n: 9, nome: 'settembre', tre: 'set', mare: 23, aria: 28 },
  { n: 10, nome: 'ottobre', tre: 'ott', mare: 21, aria: 24 },
  { n: 11, nome: 'novembre', tre: 'nov', mare: 19, aria: 19 },
  { n: 12, nome: 'dicembre', tre: 'dic', mare: 16, aria: 15 },
];

/* Il consiglio di Federico per ogni mese: compare quando scegli le date */
export const consigliMese = {
  1: 'Alghero è quieta: bastioni vuoti e ristoranti senza coda. Scrivimi, d’inverno il prezzo lo facciamo insieme.',
  2: 'Fuori stagione vera. Per camminare a Punta Giglio è il momento giusto.',
  3: 'Primi pranzi all’aperto. Il mare è ancora freddo, i prezzi sono i più bassi dell’anno.',
  4: 'Il momento migliore per i sentieri: Punta Giglio e Capo Caccia senza il caldo.',
  5: 'Giornate da spiaggia quasi vuote. Il bagno lo fa chi non teme i 18 gradi.',
  6: 'Per me, con settembre, è il mese migliore: mare caldo, meno gente, prezzi più bassi di agosto.',
  7: 'Le Bombarde si riempiono presto: vacci prima delle 9 o nel tardo pomeriggio.',
  8: 'È tutto pieno e tutto vivo. Se vuoi spazio, a Porto Ferro il posto si trova sempre, anche a Ferragosto.',
  9: 'Per me, con giugno, è il mese migliore: il mare è caldo come a luglio e la gente è andata via.',
  10: 'Il mare è ancora a 21 gradi e le spiagge sono tornate degli algheresi.',
  11: 'Cene in centro senza prenotare con giorni di anticipo e passeggiate sul lungomare.',
  12: 'Bastioni, vino e tramonti alle cinque. Scrivimi, d’inverno il prezzo lo facciamo insieme.',
};

/* ------------------------------------------------------------- distanze */

export const distanze = [
  { km: '10 m', cosa: 'Spiaggia del Lido', come: 'attraversi sulle strisce' },
  { km: '50 m', cosa: 'Ristoranti del Lido', come: 'a piedi' },
  { km: '200 m', cosa: 'Supermercato', come: 'a piedi' },
  { km: '300 m', cosa: 'Farmacia', come: 'a piedi' },
  { km: '2 km', cosa: 'Centro storico', come: '25 minuti a piedi sul lungomare' },
  { km: '12 km', cosa: 'Aeroporto di Alghero', come: '15 minuti in auto' },
];

/* --------------------------------------------------------------- servizi */

export const compreso = [
  'Pulizia finale',
  'Lenzuola e asciugamani',
  'Teli mare, ombrellone e sedie da spiaggia',
  'Aria condizionata in tutte le stanze',
  'Wi-Fi veloce',
  'Posto auto nel parcheggio del palazzo',
];

export const dotazioni = [
  ['Per il mare', ['Terrazza vivibile con vista mare', 'Tenda da sole', 'Teli mare', 'Ombrellone e sedie da spiaggia']],
  ['Per cucinare', ['Cucina completa', 'Stoviglie e pentole', 'Caffettiera', 'Tavolo dentro e in terrazza']],
  ['Per stare bene', ['Aria condizionata in tutte le stanze', 'Wi-Fi veloce', 'TV', 'Lavatrice', 'Asciugacapelli', 'Lenzuola e asciugamani']],
  ['Per arrivare', ['Posto auto riservato nel palazzo', 'Accoglienza di persona', 'Animali ammessi']],
];

export const regole = [
  ['Arrivo', 'dalle 15:00. Se arrivi prima lasci i bagagli e vai in spiaggia.'],
  ['Partenza', 'entro le 10:00. Più tardi se la casa è libera: chiedimelo.'],
  ['Soggiorno minimo', '3 notti.'],
  ['Animali', 'benvenuti. Scrivimelo quando prenoti.'],
  ['Fumo', 'solo in terrazza.'],
  ['Silenzio', 'dalle 22:00 alle 8:00.'],
];

/* ------------------------------------------------------------ recensioni */

export const recensioni = [
  {
    nome: 'Matt',
    da: 'Texas, Stati Uniti',
    lingua: 'en',
    originale:
      'This is a wonderful place and Federico may just be the nicest human on planet earth. He welcomed us in, gave us all the recommendations we needed. The location is perfect and the private gated parking is a huge plus!',
    it: 'Un posto meraviglioso, e Federico potrebbe essere la persona più gentile del pianeta. Ci ha accolti e ci ha dato tutti i consigli che ci servivano. La posizione è perfetta e il parcheggio privato è un grande vantaggio!',
  },
  {
    nome: 'Marlén',
    da: 'in quattro, con la famiglia',
    lingua: 'en',
    originale:
      'We, a family of four, had a fantastic time. The apartment was very well equipped with everything you need. Federico was an amazing host, friendly, helpful and easy to communicate with. We highly recommend!',
    it: 'Siamo una famiglia di quattro persone e siamo stati benissimo. L’appartamento aveva davvero tutto quello che serve. Federico è stato un padrone di casa fantastico: gentile, disponibile, facile da contattare. Lo consigliamo!',
  },
  {
    nome: 'Phil',
    da: 'Germania',
    lingua: 'de',
    originale:
      'Wir hatten einen wunderschönen Urlaub! Federico ist ein außergewöhnlicher Mensch, kümmert sich um jedes Anliegen. Die Wohnung ist sauber und hervorragend ausgestattet. Danke Federico!',
    it: 'Una vacanza bellissima! Federico è una persona fuori dal comune, si occupa di ogni richiesta. L’appartamento è pulito e attrezzato benissimo. Grazie Federico!',
  },
];

/* --------------------------------------------------------------- domande */

export const domande = [
  {
    gruppo: 'Prenotare e pagare',
    voci: [
      ['Come si prenota?', 'Scegli le date nel calendario e mandami la richiesta: parte un messaggio WhatsApp già scritto, oppure un’email. Ti confermo disponibilità e prezzo, di solito in pochi minuti. Con l’acconto la casa è tua.'],
      ['Quanto si paga per confermare?', 'Un acconto del 30%, con bonifico o carta. Il resto lo saldi all’arrivo.'],
      ['Che cosa è compreso nel prezzo?', 'Pulizia finale, lenzuola, asciugamani, teli mare, ombrellone e sedie da spiaggia, Wi-Fi, aria condizionata e posto auto nel palazzo.'],
      ['Ci sono costi in più?', 'Solo l’imposta di soggiorno del Comune di Alghero, che si paga per persona e per notte. La trovi indicata nel preventivo.'],
      ['Qual è il soggiorno minimo?', 'Tre notti, in tutte e due le case.'],
      ['È sicuro prenotare direttamente dal proprietario?', 'Sì. Le case sono registrate, ognuna con il suo codice CIN, e ricevi regolare ricevuta. Le trovi anche su Airbnb e Booking, con le recensioni: è la stessa casa, ma qui parli con me.'],
      ['Perché prenotare qui e non su Airbnb o Booking?', 'Perché le piattaforme aggiungono commissioni, in genere tra il 15 e il 20%, e qui no. E perché parli subito con me, non con un’assistenza clienti.'],
      ['Che succede se devo cancellare?', 'Ne parliamo. Sono flessibile e cerchiamo sempre una soluzione, soprattutto se mi avvisi con un po’ di anticipo.'],
      ['Posso prenotare all’ultimo momento?', 'Sì, anche poche ore prima se la casa è libera. A ridosso delle date il prezzo spesso è uguale o più basso.'],
    ],
  },
  {
    gruppo: 'La casa',
    voci: [
      ['In quanti si può dormire?', 'In 4 in ogni casa. Se siete di più, le due case sono nello stesso palazzo: insieme fanno 8 posti letto, comode per due famiglie.'],
      ['Come sono i letti?', 'Fronte Mare ha una camera matrimoniale e una cameretta con letto a castello. Sopra il Mare ha una camera matrimoniale e due letti singoli sul soppalco.'],
      ['Quale delle due va meglio con bambini piccoli?', 'Fronte Mare: ha due camere separate e soffitti dritti. In Sopra il Mare al soppalco si sale con una scala ripida, più adatta ai ragazzi.'],
      ['Posso portare il cane o il gatto?', 'Sì, gli animali sono benvenuti in tutte e due le case. Scrivimelo quando prenoti.'],
      ['C’è l’aria condizionata?', 'Sì, in tutte le stanze.'],
      ['C’è il Wi-Fi?', 'Sì, veloce e compreso nel prezzo.'],
      ['Devo portare lenzuola, asciugamani o teli mare?', 'No, trovi tutto in casa. Anche l’ombrellone e le sedie da spiaggia.'],
      ['La cucina è attrezzata?', 'Sì: fornelli, forno, frigorifero, pentole, stoviglie e caffettiera. C’è anche la lavatrice.'],
      ['Si può fumare?', 'Solo in terrazza, non dentro casa.'],
    ],
  },
  {
    gruppo: 'Posizione e spostamenti',
    voci: [
      ['Quanto dista la spiaggia?', 'Dieci metri. Tra il palazzo e la spiaggia del Lido c’è solo Via Lido: attraversi sulle strisce pedonali e sei sulla sabbia.'],
      ['C’è il parcheggio?', 'Sì, un posto auto riservato a te nel parcheggio privato del palazzo. È gratuito.'],
      ['Serve la macchina?', 'Per la spiaggia, la spesa, i ristoranti del Lido e il centro storico no: si fa tutto a piedi. Per Le Bombarde, Capo Caccia o Stintino l’auto è il modo più comodo.'],
      ['Quanto dista l’aeroporto di Alghero?', '12 km, circa 15 minuti in auto. È l’aeroporto di Alghero-Fertilia (AHO).'],
      ['Quanto dista il centro storico?', '2 km: 25 minuti a piedi, tutti sul lungomare.'],
      ['Dove faccio la spesa?', 'C’è un supermercato a 200 metri e una farmacia a 300.'],
      ['E se arrivo in traghetto?', 'Il porto più vicino è Porto Torres, a 35 km, collegato con Genova, Civitavecchia e Barcellona.'],
    ],
  },
  {
    gruppo: 'Arrivo e partenza',
    voci: [
      ['A che ora posso arrivare?', 'Dalle 15:00. Se arrivi prima puoi lasciare i bagagli e andare in spiaggia.'],
      ['Chi mi dà le chiavi?', 'Io, di persona. Ti mostro la casa e ti lascio i miei consigli su Alghero.'],
      ['A che ora devo lasciare la casa?', 'Entro le 10:00. Se quel giorno non arriva nessuno possiamo spostare l’orario: chiedimelo.'],
      ['Ci sono regole da rispettare?', 'Silenzio dalle 22:00 alle 8:00, niente fumo in casa e raccolta differenziata.'],
    ],
  },
  {
    gruppo: 'Quando venire',
    voci: [
      ['Qual è il mese migliore per una vacanza ad Alghero?', 'Giugno e settembre: il mare è tra i 22 e i 23 gradi, c’è meno gente e i prezzi sono più bassi di agosto. Maggio e ottobre sono ottimi se non ti interessa fare il bagno ogni giorno.'],
      ['Quando si può fare il bagno ad Alghero?', 'Da giugno a ottobre la temperatura media del mare sta tra i 21 e i 24 gradi. A maggio è intorno ai 18.'],
      ['Quanto costa una settimana?', 'Dipende dal mese e dalla casa. Sopra il Mare parte da €1.120 a maggio, €1.680 a giugno e €2.800 ad agosto. Fronte Mare da €1.400 a maggio, €2.100 a giugno e €3.500 ad agosto.'],
    ],
  },
];

/* ---------------------------------------------------------------- guida */

export const categorie = [
  ['spiagge', 'Spiagge'],
  ['mangiare', 'Mangiare'],
  ['bere', 'Aperitivi'],
  ['gelato', 'Gelato'],
  ['nascosti', 'Posti nascosti'],
  ['esperienze', 'Cose da fare'],
];

/* x,y in km dalla casa (est e sud positivi). estate: aperto solo d'estate */
export const luoghi = [
  // spiagge
  { c: 'spiagge', nome: 'Spiaggia del Lido', dove: 'sotto casa', km: '10 m', testo: 'Sabbia fine, fondale basso per decine di metri, bagnini in stagione. Attraversi la strada e ci sei: puoi tornare su per pranzo e scendere di nuovo.', q: 'Spiaggia del Lido Alghero' },
  { c: 'spiagge', nome: 'Maria Pia', dove: 'subito a nord', km: '3 km', x: -1.2, y: -1.49, testo: 'Pineta alle spalle, quindi ombra vera, sabbia bianca e tratti liberi senza stabilimenti. Ottima per un picnic.', q: 'Spiaggia Maria Pia Alghero' },
  { c: 'spiagge', nome: 'Le Bombarde', dove: 'oltre Fertilia', km: '8 km', x: -4.84, y: -0.76, testo: 'Acqua incredibile, fresca anche in pieno agosto. È piccola e si riempie: vacci prima delle 9 o nel tardo pomeriggio. Al chiosco J&B fanno le cozze con le patatine migliori di Alghero.', q: 'Spiaggia Le Bombarde Alghero' },
  { c: 'spiagge', nome: 'Lazzaretto', dove: 'accanto a Le Bombarde', x: -5.46, y: -0.66, testo: 'Vicinissima a Le Bombarde e molto simile: acqua spettacolare, affollata in estate.', q: 'Spiaggia Lazzaretto Alghero' },
  { c: 'spiagge', nome: 'Mugoni', dove: 'baia di Porto Conte', km: '16 km', x: -8.82, y: -4.16, testo: 'Baia grande e riparata, acqua calma: perfetta con i bambini. Se cammini verso nord trovi sempre spazio. Al tramonto è magica.', q: 'Spiaggia Mugoni Alghero' },
  { c: 'spiagge', nome: 'Porto Ferro', dove: 'costa nord', x: -9.2, y: -11.72, preferito: true, testo: 'La mia preferita. Grande, selvaggia, sabbia dorata, spesso ventosa: ci si fa surf. Qui il posto lo trovi sempre, anche il weekend di Ferragosto.', q: 'Porto Ferro Alghero' },
  { c: 'spiagge', nome: 'Argentiera', dove: 'costa nord', x: -14.23, y: -18.42, testo: 'Acqua cristallina e fondali incredibili. C’è un chiosco che fa ottimi primi e secondi, di carne e di pesce.', q: 'Argentiera Sardegna' },
  { c: 'spiagge', nome: 'La Pelosa', dove: 'Stintino', km: '55 km', x: -8.85, y: -43.29, testo: 'Per me la più bella della Sardegna. I posti sono contati: da metà maggio a metà ottobre si entra solo su prenotazione, dal sito ufficiale.', q: 'La Pelosa Stintino', link: ['Prenota l’ingresso', 'https://spiaggialapelosa.it'] },

  // mangiare
  { c: 'mangiare', nome: 'Trattoria Lo Romanì', dove: 'centro storico', preferito: true, testo: 'La mia trattoria preferita. Cucina sarda autentica, porzioni abbondanti, qualità costante. D’estate prenota con qualche giorno di anticipo.', q: 'Trattoria Lo Romani Alghero' },
  { c: 'mangiare', nome: 'Nautilus', dove: 'centro storico', testo: 'Bella vista sul porto turistico. Per una cena romantica o per mangiare guardando il tramonto.', q: 'Nautilus Alghero' },
  { c: 'mangiare', nome: 'Rafel', dove: 'sulla spiaggia', testo: 'Elegante, piatti raffinati, direttamente sul mare. Per un’occasione speciale.', q: 'Rafel Restaurant Alghero' },
  { c: 'mangiare', nome: 'Alguer Mia', dove: 'zona Lido', testo: 'Buona la pizza, buono il resto. La posizione non è il massimo, secondo me, ma il cibo sì.', q: 'Alguer Mia Alghero' },
  { c: 'mangiare', nome: 'Il Lido', dove: 'sulla spiaggia', testo: 'Pizza al metro: mezzo metro per due, un metro per quattro. Si mangia praticamente sulla sabbia.', q: 'Il Lido Alghero' },
  { c: 'mangiare', nome: 'Cajo', dove: 'Alghero', testo: 'Sapori sardi e cucina napoletana insieme. Se vuoi provare qualcosa di diverso.', q: 'Cajo Alghero' },
  { c: 'mangiare', nome: 'MoS', dove: 'Alghero', veg: true, testo: 'Tapas molto buone e tante opzioni vegetariane. L’aperitivo che diventa cena.', q: 'MoS Alghero' },
  { c: 'mangiare', nome: 'Il Piccolo Lido', dove: 'Alghero', veg: true, testo: 'Dalla pizza ai piatti più elaborati, con ottime scelte vegetariane. Mette d’accordo tutti.', q: 'Il Piccolo Lido Alghero' },
  { c: 'mangiare', nome: 'Vegamare', dove: 'sulla spiaggia', veg: true, estate: true, testo: 'Tutto vegetariano, direttamente sulla spiaggia. Se mangi veg, il posto è questo.', q: 'Vegamare Alghero' },

  // bere
  { c: 'bere', nome: 'Il Milese', dove: 'Alghero', testo: 'Un’istituzione, ed economico. Prendi la focaccia «il milese»: la ricetta della salsa è segreta.', q: 'Il Milese Alghero' },
  { c: 'bere', nome: 'Agavy', dove: 'Alghero', testo: 'Ottimi cocktail e atmosfera rilassata. I proprietari sono amici miei: ti senti subito a tuo agio.', q: 'Agavy Alghero' },
  { c: 'bere', nome: 'Prosciutteria Sant Miquel', dove: 'centro storico', testo: 'Enoteca di marito e moglie: salsicce sarde, prosciutto, formaggi locali. L’aperitivo sardo vero.', q: 'Prosciutteria Sant Miquel Alghero' },
  { c: 'bere', nome: 'Riservato', dove: 'vista tramonto', estate: true, testo: 'Posto incredibile per guardare il sole che scende con un bicchiere in mano.', q: 'Riservato Alghero' },
  { c: 'bere', nome: 'Rafel, al tramonto', dove: 'sulla spiaggia', testo: 'Beach bar curato: va bene per colazione e ancora meglio per l’aperitivo.', q: 'Rafel Restaurant Alghero' },
  { c: 'bere', nome: 'Maracaibo', dove: 'lungomare', estate: true, testo: 'Sulla spiaggia, musica tutti i giorni. Vivace, con un tramonto spettacolare.', q: 'Maracaibo Alghero' },

  // gelato
  { c: 'gelato', nome: 'Oops', dove: 'zona Lido', preferito: true, testo: 'Il mio preferito in assoluto, vicino a casa. Prova Golostacchio, Golosa o Pino.', q: 'Oops Gelato Alghero' },
  { c: 'gelato', nome: 'Re Gelato', dove: 'centro storico', testo: 'Ottima qualità, comodo se stai passeggiando tra i vicoli.', q: 'Re Gelato Alghero' },
  { c: 'gelato', nome: 'Ice Cream Fever', dove: 'centro storico', testo: 'Artigianale. Una buona alternativa, sempre in centro.', q: 'Ice Cream Fever Alghero' },

  // nascosti
  { c: 'nascosti', nome: 'Vasche di Ciù Peppì', dove: 'strada per Bosa', x: 1.05, y: 5.18, testo: 'Antiche cave di arenaria a filo d’acqua, dove si tagliava la pietra per costruire la città. Arrivarci è scomodo: scarpe chiuse e un po’ di spirito d’avventura.', q: 'Vasche Ciu Peppi Alghero' },
  { c: 'nascosti', nome: 'Calette del Lazzaretto', dove: 'accanto al Lazzaretto', testo: 'Piccole, intime, bellissime. Prima delle 9 forse ne trovi una libera, dopo no.', q: 'Calette Lazzaretto Alghero' },
  { c: 'nascosti', nome: 'Fine Mugoni', dove: 'baia di Porto Conte', testo: 'L’ultimo tratto di Mugoni, dove la gente non arriva. Acqua cristallina e ombra dei pini.', q: 'Fine Mugoni Alghero' },

  // esperienze
  { c: 'esperienze', nome: 'Grotte di Nettuno', dove: 'Capo Caccia', km: '24 km', x: -13.08, y: 1.47, testo: 'Si arriva in barca o a piedi, scendendo i 654 gradini dell’Escala del Cabirol. Se puoi vai in barca: la costa vista dal mare vale da sola il viaggio.', q: 'Grotte di Nettuno Alghero', link: ['Orari ufficiali', 'https://grottadinettuno.it'] },
  { c: 'esperienze', nome: 'Giro in barca', dove: 'dal porto', preferito: true, testo: 'Probabilmente la cosa più bella che puoi fare qui: grotte, calette, soste per il bagno. Se riesci scegli la giornata intera.', q: 'Escursioni in barca Alghero' },
  { c: 'esperienze', nome: 'Centro storico e bastioni', dove: '25 minuti a piedi', km: '2 km', x: -0.06, y: 2.13, testo: 'Vicoli, torri, la cupola di maioliche di San Michele e la passeggiata sul mare. Vacci al tramonto, con un gelato in mano.', q: 'Centro Storico Alghero' },
  { c: 'esperienze', nome: 'Punta Giglio', dove: 'Parco di Porto Conte', x: -9.19, y: 0.92, testo: 'Sentieri facili e un vecchio bunker della Seconda guerra mondiale diventato rifugio. Panorama sulla costa.', q: 'Punta Giglio Alghero' },
  { c: 'esperienze', nome: 'A cavallo a Porto Ferro', dove: 'costa nord', testo: 'Passeggiate in spiaggia per tutti i livelli. Al tramonto è un’altra cosa.', q: 'Porto Ferro Alghero maneggio' },
  { c: 'esperienze', nome: 'Museo del Corallo', dove: 'Alghero', testo: 'La storia del corallo rosso, che è la storia di questa città.', q: 'Museo Corallo Alghero' },
  { c: 'esperienze', nome: 'Nuraghe Palmavera', dove: 'verso Porto Conte', x: -6.0, y: -1.99, testo: 'Un villaggio nuragico ben conservato, a pochi minuti da Alghero. Piace anche ai bambini.', q: 'Nuraghe Palmavera Alghero' },
  { c: 'esperienze', nome: 'Asinara', dove: 'da Porto Torres o Stintino', km: '50 km', x: -3.7, y: -54.16, testo: 'L’isola parco nazionale, con gli asinelli bianchi. Serve una giornata intera e d’estate va prenotata.', q: 'Parco nazionale Asinara' },
];

/* Punti di riferimento solo sulla mappa */
export const riferimenti = [
  { nome: 'Aeroporto', x: -1.95, y: -6.08 },
  { nome: 'Porto Torres', x: 7.38, y: -29.26 },
  { nome: 'Castelsardo', x: 33.86, y: -37.7 },
  { nome: 'Bosa', x: 15.57, y: 31.27 },
];

/* Linea di costa: confini comunali ISTAT (openpolis/geojson-italy), semplificati. Unità: km dalla casa. */
export { costa } from './costa.mjs';

/* Date di esempio: usate solo quando il calendario vero non è raggiungibile (anteprima del prototipo) */
export const esempi = {
  'lido-113-fronte-mare': [['2027-03-26', '2027-03-30'], ['2027-04-23', '2027-04-27'], ['2027-05-29', '2027-06-05'], ['2027-06-19', '2027-06-26'], ['2027-07-03', '2027-07-17'], ['2027-07-24', '2027-08-21'], ['2027-08-28', '2027-09-04'], ['2027-09-18', '2027-09-25'], ['2027-10-15', '2027-10-18']],
  'lido-113-loft': [['2027-04-02', '2027-04-06'], ['2027-05-14', '2027-05-17'], ['2027-06-05', '2027-06-12'], ['2027-06-26', '2027-07-03'], ['2027-07-10', '2027-07-24'], ['2027-07-31', '2027-08-28'], ['2027-09-11', '2027-09-18'], ['2027-10-08', '2027-10-12']],
  'orti-36-sky-suite': [['2027-06-12', '2027-06-19'], ['2027-07-17', '2027-07-31'], ['2027-08-07', '2027-08-14']],
  'orti-36-sea-suite': [['2027-07-03', '2027-07-10'], ['2027-08-14', '2027-08-28']],
  'attico-vista-mare': [['2027-06-26', '2027-07-10'], ['2027-07-24', '2027-08-07'], ['2027-08-21', '2027-08-28']],
};
