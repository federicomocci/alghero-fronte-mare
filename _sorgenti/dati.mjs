/**
 * Tutti i dati e i testi delle case, dei posti e delle domande, in un posto solo.
 * Da qui nascono pagine, calendario, dati per Google e testi per gli assistenti AI.
 * Ogni testo è una coppia [inglese, italiano], a volte con una nota per chi traduce.
 * Tedesco, francese e spagnolo stanno in lingue/*.json (vedi lingue.mjs).
 *
 * I prezzi NON stanno qui: arrivano dall'app attraverso /api/prezzi (vedi LEGGIMI.md).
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
  // dal profilo Airbnb di Federico, letti il 26 dicembre 2026
  voto: 4.95,
  recensioni: 268,
  anniHost: 8,
  titolare: 'Federico Mocci',
  piva: '02821390909',
  ga: 'G-SWY4HV4168', // Google Analytics: parte solo se chi visita dice di sì
};

/* Le regole di prezzo che la pagina racconta. Lo sconto su Airbnb lo toglie il server: se cambia qui, va cambiato anche SCONTO in api/_prezzi.mjs (le prove controllano). */
export const regolePrezzo = {
  sconto: 10, // % in meno della stessa notte su Airbnb
  minNotti: 3,
  settimana: 10, // sconto in % sul totale da 7 notti in su, come quello che Airbnb applica da solo
  acconto: 30, // % per confermare. In italiano è una «caparra», in francese «arrhes»: chi la riceve può tenerla se l’altro disdice
  disdetta: 30, // giorni prima dell'arrivo: chi disdice entro allora (quel giorno compreso) riceve tutto indietro, dopo perde la caparra
  // Imposta di soggiorno di Alghero per le case vacanza: 2 € a persona a notte per le prime 7 notti, gratis sotto i 12 anni.
  // Tariffa 2027: gli stessi importi del 2026 (delibera di Giunta 456 del 14 dicembre 2026, letta sulla stampa locale). Quando esce quella nuova, cambia qui anno e importo.
  imposta: { euro: 2, notti: 7, anno: 2027 },
};

/* ------------------------------------------------------------------ case */

export const case_ = [
  {
    id: 'fronte',
    slug: 'lido-113-fronte-mare',
    cartella: 'fronte-mare',
    nome: 'Fronte Mare',
    tipo: ['Apartment', 'Appartamento'],
    lido: true, parcheggio: 'posto',
    posti: 4, camere: 2, bagni: 1, piano: 2, mq: 65, terrazza: 12,
    via: 'Via Lido 113',
    cin: 'IT090003B4000F3434',
    annuncio: '19275604', // su Airbnb: va solo nei dati per Google, mai come link nelle pagine
    voto: 4.99, recensioni: 140, // il voto e le recensioni di ogni casa vengono dal suo annuncio: letti il 26 dicembre 2026
    letti: [['Double', 1], ['Bunk bed', 1]],
    apertura: 'hero-terrazza',
    og: 'fronte-mare',
    sotto: ['Two floors up, straight over the sand.', 'Due piani sopra la sabbia.'],
    // le due case di Via Lido si presentano una con l'altra: questa riga prende il posto di «sotto» sulla foto che viene dopo la gemella, o nella sua pagina
    gemella: { di: 'sopra', riga: ['Same building, same view, one floor lower.', 'Stesso palazzo e stessa vista, un piano più giù.'] },
    piani: ['Two floors up with an elevator', 'Secondo piano con ascensore'],
    sintesi: [
      'Fronte Mare is a two-bedroom beachfront apartment for four in Alghero, Sardinia, at Via Lido 113, ten meters (33 feet) from the sand. It has a 12 m² (130 sq ft) terrace facing the sea, one bathroom, 65 m² (700 sq ft) of space and a private parking space in the building. Minimum stay three nights; shorter stays on request.',
      'Fronte Mare è un appartamento vista mare con due camere, per quattro persone, ad Alghero, in Sardegna. È in Via Lido 113, a dieci metri dalla spiaggia: ha una terrazza di 12 m² sul mare, un bagno, 65 m² di spazio e il posto auto privato nel palazzo. Soggiorno minimo tre notti, meno su richiesta.',
    ],
    intro: [
      'You see the water from the sofa. Slide the door open and you hear it too. A terrace with a table for four, a red lighthouse on its islet, and Capo Caccia closing the horizon.',
      'Il mare lo vedi dal divano. Apri la porta finestra e lo senti. Una terrazza con il tavolo per quattro, un faro rosso sul suo isolotto e Capo Caccia che chiude l’orizzonte.',
    ],
    scegli: ['you’re traveling with small children, or you’d like two real bedrooms.', 'viaggi con bambini piccoli, o vuoi due camere vere.'],
    sappi: ['it’s the most requested of the five. For July and August, write early. In summer the seafront is lively: you hear the street from the terrace, while indoors, with the double glazing closed, it’s quiet.', 'è la più richiesta delle cinque. Per luglio e agosto conviene scrivere presto. D’estate il lungomare è vivo: in terrazza la strada si sente, in casa, con i doppi vetri chiusi, si sta tranquilli.'],
    tabella: {
      terrazza: ['12 m² (130 sq ft), over the beach', '12 m², sopra la spiaggia'],
      letti: ['One double, one bunk bed', 'Un matrimoniale, un letto a castello'],
    },
    spazi: [
      {
        nome: ['The terrace', 'La terrazza'],
        testo: [
          'An awning, a table and four chairs. In front of you the beach, the breakwaters, the islet with its red lighthouse and, at the far end, Capo Caccia.',
          'Tenda da sole, tavolo e quattro sedie. Davanti hai la spiaggia, gli scogli, l’isolotto con il faro rosso e, in fondo, Capo Caccia.',
        ],
        foto: [
          ['terrazza-mare-2', ['Coffee on the Fronte Mare terrace, with Lido beach and Capo Caccia on the horizon', 'Il caffè sulla terrazza di Fronte Mare, con la spiaggia del Lido e Capo Caccia all’orizzonte']],
          ['terrazza-mare-1', ['The sea and the lighthouse islet seen from the living room', 'Il mare e l’isolotto con il faro visti dal soggiorno']],
        ],
      },
      {
        nome: ['Living room and kitchen', 'Soggiorno e cucina'],
        testo: [
          'One open room: sofa, round table, and a glass door onto the terrace. The kitchen has a cooktop, an oven, a full-size refrigerator, a coffee machine and everything to cook with.',
          'Un ambiente unico: divano, tavolo rotondo e una porta finestra sulla terrazza. In cucina trovi piano cottura, forno, frigorifero grande, macchina del caffè e tutto per cucinare.',
        ],
        foto: [
          ['soggiorno-vista-mare', ['Living room with a sofa and a glass door open to the terrace and the sea', 'Soggiorno con divano e porta finestra sulla terrazza e sul mare']],
          ['dettaglio-specchio', ['Round mirror reflecting the terrace and the sea', 'Specchio rotondo che riflette la terrazza e il mare']],
          ['cucina', ['Kitchen with a round table and a full-size refrigerator', 'Cucina con tavolo rotondo e frigorifero grande']],
        ],
      },
      {
        nome: ['Main bedroom', 'Camera matrimoniale'],
        testo: ['A double bed, a built-in wardrobe, sheer curtains and air conditioning. It faces the courtyard, so it’s the quietest room.', 'Letto matrimoniale, armadio a muro, tende chiare e aria condizionata. Dà sul cortile: è la stanza più silenziosa.'],
        foto: [
          ['camera-matrimoniale-1', ['Main bedroom with sea-green walls and a double bed', 'Camera matrimoniale con pareti verde acqua']],
          ['camera-matrimoniale-2', ['Main bedroom, looking toward the living room and the sea', 'Camera matrimoniale, sul fondo il soggiorno e il mare']],
        ],
      },
      {
        nome: ['Second bedroom', 'Seconda camera'],
        testo: ['A bunk bed, a chest of drawers and its own glass door. It’s a small room: perfect for children and teenagers, a little tight for two adults.', 'Un letto a castello, una cassettiera e la sua porta finestra. È piccola: perfetta per bambini e ragazzi, un po’ stretta per due adulti.'],
        foto: [['cameretta-1', ['Second bedroom with a white bunk bed and a glass door', 'Seconda camera con letto a castello bianco e porta finestra']]],
      },
      {
        nome: ['Bathroom', 'Bagno'],
        testo: ['Sea-green tiles, a shower and a window.', 'Piastrelle verde acqua, doccia e finestra.'],
        foto: [['bagno-2', ['Bathroom with sea-green tiles, a round mirror and a window', 'Bagno con piastrelle verde acqua, specchio rotondo e finestra']]],
      },
    ],
  },

  {
    id: 'sopra',
    slug: 'lido-113-loft',
    cartella: 'loft',
    nome: 'Sopra il Mare',
    tipo: ['Top-floor apartment', 'Mansarda'],
    lido: true, parcheggio: 'posto',
    posti: 4, camere: 1, bagni: 1, piano: 3, mq: 60,
    via: 'Via Lido 113',
    cin: 'IT090003B4000U3808',
    annuncio: '1688219882687922404',
    voto: 5, recensioni: 18,
    letti: [['Double', 1], ['Single', 2]],
    apertura: 'terrazza-vista-mare',
    og: 'loft',
    sotto: ['One floor higher, and the whole bay opens.', 'Un piano più su, e il golfo si apre tutto.'],
    gemella: { di: 'fronte', riga: ['Same building, same view, one floor higher.', 'Stesso palazzo e stessa vista, un piano più su.'] },
    piani: ['Three floors up with an elevator', 'Terzo piano con ascensore'],
    sintesi: [
      'Sopra il Mare is a top-floor beachfront apartment for four in Alghero, Sardinia, at Via Lido 113, ten meters (33 feet) from the sand. It has one bedroom, two single beds on an open loft, one bathroom, 60 m² (650 sq ft) of space, a terrace over the bay and a private parking space in the building. Minimum stay three nights; shorter stays on request.',
      'Sopra il Mare è un appartamento mansardato vista mare per quattro persone, ad Alghero, in Sardegna. È all’ultimo piano di Via Lido 113, a dieci metri dalla spiaggia: ha una camera matrimoniale, due letti singoli su un soppalco aperto, un bagno, 60 m² di spazio, una terrazza sul golfo e il posto auto privato nel palazzo. Soggiorno minimo tre notti, meno su richiesta.',
    ],
    intro: [
      'Blue tiles underfoot, a roof that slopes, two beds up on an open loft. Meals happen on the terrace, at a long counter that faces the water.',
      'Pavimenti blu, il tetto che scende, due letti sul soppalco. Si mangia in terrazza, a un lungo bancone rivolto verso l’acqua.',
    ],
    scegli: ['there are two of you, your children are older, or the view comes before everything else.', 'siete in due, avete ragazzi grandi, o la vista viene prima di tutto.'],
    sappi: ['the loft is reached by a steep ladder, so it suits children from about six. The ceilings follow the roof and are low in places. In summer you hear the street from the terrace.', 'al soppalco si sale con una scala ripida: va bene per bambini dai sei anni circa. I soffitti seguono il tetto e in alcuni punti sono bassi. D’estate in terrazza la strada si sente.'],
    tabella: {
      terrazza: ['A long counter over the bay', 'Un lungo bancone sul golfo'],
      letti: ['One double, two singles on the loft', 'Un matrimoniale, due singoli sul soppalco'],
    },
    spazi: [
      {
        nome: ['The terrace', 'La terrazza'],
        testo: [
          'A counter as long as the terrace, with the stools turned to the sea. From this height you look over the trees, all the way to Capo Caccia.',
          'Un bancone lungo quanto la terrazza, con gli sgabelli rivolti al mare. Da quassù lo sguardo passa sopra gli alberi e arriva fino a Capo Caccia.',
        ],
        foto: [
          ['bancone-mare', ['The counter on the Sopra il Mare terrace set for lunch, with the beach, the islet and Capo Caccia beyond', 'Il bancone della terrazza di Sopra il Mare apparecchiato, con la spiaggia, l’isolotto e Capo Caccia sullo sfondo']],
          ['tavolo-colazione', ['Breakfast table with the terrace and the sea beyond', 'Tavolo della colazione, sul fondo la terrazza e il mare']],
        ],
      },
      {
        nome: ['Living room and kitchen', 'Soggiorno e cucina'],
        testo: [
          'One room with a blue tiled floor, a sofa, a round table and a glass door onto the terrace. The kitchen is complete, with an oven, a cooktop and a coffee machine.',
          'Un ambiente unico con il pavimento blu, il divano, un tavolo rotondo e la porta finestra sulla terrazza. Cucina completa, con forno, piano cottura e macchina del caffè.',
        ],
        foto: [
          ['open-space-soppalco', ['Living room with a blue tiled floor, white kitchen and open loft', 'Soggiorno con pavimento blu, cucina bianca e soppalco']],
          ['soggiorno-terrazza', ['Sofa beside the glass door to the sea-view terrace', 'Divano accanto alla porta finestra sulla terrazza']],
          ['cucina', ['White kitchen with an oven and a cooktop', 'Cucina bianca con forno e piano cottura']],
        ],
      },
      {
        nome: ['Bedroom', 'Camera matrimoniale'],
        testo: ['A double bed, a built-in wardrobe and a window in the roof: light in the morning, dark at night.', 'Letto matrimoniale, armadio a muro e una finestra sul tetto: luce la mattina, buio la notte.'],
        foto: [
          ['camera-matrimoniale', ['Bedroom under the roof with a skylight and a blue bed', 'Camera mansardata con finestra sul tetto e letto blu']],
          ['camera-matrimoniale-2', ['Bedroom with a built-in wardrobe and a blue floor', 'Camera con armadio a muro e pavimento blu']],
        ],
      },
      {
        nome: ['The loft', 'Il soppalco'],
        testo: ['Two single beds facing each other, open to the living room below.', 'Due letti singoli uno di fronte all’altro, aperti sul soggiorno.'],
        foto: [
          ['soppalco-letti', ['Two single beds on the open loft', 'Due letti singoli sul soppalco']],
          ['soppalco-scala', ['The ladder up to the loft, with its railings, above the round table', 'La scala che sale al soppalco, con le ringhiere, sopra il tavolo rotondo']],
        ],
      },
      {
        nome: ['Bathroom', 'Bagno'],
        testo: ['Cobalt tiles, a shower and a window.', 'Maioliche blu cobalto, doccia e finestra.'],
        foto: [['bagno-doccia', ['Bathroom with cobalt blue tiles, a shower and a window', 'Bagno con maioliche blu cobalto, doccia e finestra']]],
      },
    ],
  },

  {
    id: 'sky',
    slug: 'orti-36-sky-suite',
    cartella: 'sky-suite',
    nome: 'Sky Suite',
    tipo: ['Studio', 'Monolocale'],
    parcheggio: 'garage',
    posti: 2, camere: 0, bagni: 1, piano: 4,
    via: 'Via degli Orti 36',
    lat: 40.56481, lon: 8.31856, // il punto del numero civico, con cinque decimali: lo chiede Google per le case vacanza
    cin: 'IT090003C2000U2517',
    annuncio: '1647303606461635930',
    voto: 5, recensioni: 17,
    letti: [['Double', 1]],
    apertura: 'hero-terrazza',
    og: 'sky-suite',
    sotto: ['Four floors up, above the marina.', 'Quattro piani sopra il porto turistico.'],
    piani: ['Four floors up with an elevator', 'Quarto piano con ascensore'],
    sintesi: [
      'Sky Suite is a modern sea-view studio for two in Alghero, Sardinia, at Via degli Orti 36. Lido beach is a five-minute walk away, the old town about ten. It has a double bed that folds into the wall, one bathroom, a full kitchen, air conditioning, a terrace over the marina and the bay, and a garage. Minimum stay three nights; shorter stays on request.',
      'Sky Suite è un monolocale moderno vista mare per due, ad Alghero, in Sardegna. È in Via degli Orti 36: la spiaggia del Lido è a cinque minuti a piedi, il centro storico a una decina. Ha un letto matrimoniale a scomparsa, un bagno, la cucina completa, l’aria condizionata, una terrazza sul porto turistico e sul golfo e il garage. Soggiorno minimo tre notti, meno su richiesta.',
    ],
    intro: [
      'The kitchen opens straight onto the terrace. From the table you follow the masts in the marina, then the bay, then the cliffs on the other side.',
      'La cucina si apre direttamente sulla terrazza. Dal tavolo segui gli alberi delle barche nel porto, poi il golfo, poi le falesie dall’altra parte.',
    ],
    scegli: ['there are two of you, and you’d like to leave the car in the garage and walk to the beach and the old town.', 'siete in due e volete lasciare la macchina in garage e andare a piedi in spiaggia e in centro.'],
    sappi: ['bed and living room share the same space. The garage and its ramp are narrow: fine for a small car. With a larger one you park on the street for free, and there’s almost always a spot.', 'letto e soggiorno sono nello stesso ambiente. Il garage è stretto, rampa compresa: va bene per un’auto piccola. Con una più grande si parcheggia gratis in strada, e il posto si trova quasi sempre.'],
    tabella: {
      terrazza: ['Over the marina and the bay', 'Sul porto turistico e sul golfo'],
      letti: ['One double, folds into the wall', 'Un matrimoniale a scomparsa'],
    },
    spazi: [
      {
        nome: ['The terrace', 'La terrazza'],
        testo: ['A table in the open air, with the marina on one side and the bay in front.', 'Un tavolo all’aperto, con il porto turistico da un lato e il golfo davanti.'],
        foto: [
          ['tavolo-dettaglio', ['Table set by the terrace of the Sky Suite, with the marina behind', 'Tavolo apparecchiato accanto alla terrazza della Sky Suite, dietro il porto turistico']],
          ['interno-esterno', ['The kitchen and the terrace of the Sky Suite side by side', 'La cucina e la terrazza della Sky Suite, una accanto all’altra']],
        ],
      },
      {
        nome: ['Living room and kitchen', 'Soggiorno e cucina'],
        testo: ['White walls, a deep blue kitchen and a wall of glass. Everything to cook with is already there.', 'Pareti bianche, una cucina blu scuro e una vetrata intera. Quello che serve per cucinare c’è già.'],
        foto: [
          ['cucina-vista', ['Sky Suite kitchen open to the sea-view terrace', 'Cucina della Sky Suite aperta sulla terrazza vista mare']],
          ['cucina-dettaglio', ['Glass table and terrace door in the Sky Suite', 'Tavolo in vetro e porta sulla terrazza nella Sky Suite']],
          ['soggiorno', ['The main room of the Sky Suite, with the kitchen, a glass table and the terrace door', 'La stanza principale della Sky Suite, con la cucina, il tavolo in vetro e la porta sulla terrazza']],
        ],
      },
      {
        nome: ['The bed', 'Il letto'],
        testo: ['A double that folds down from the wall. Close it in the morning and the room is a living room again.', 'Un matrimoniale che scende dalla parete. La mattina lo chiudi e la stanza torna un soggiorno.'],
        foto: [
          ['letto-aperto', ['Double bed folded down from the wall in the Sky Suite, beside the striped sofa', 'Letto matrimoniale a scomparsa aperto nella Sky Suite, accanto al divano a righe']],
          ['letto-chiuso', ['The same corner with the bed folded into the wall', 'Lo stesso angolo con il letto chiuso nella parete']],
        ],
      },
      {
        nome: ['Bathroom', 'Bagno'],
        testo: ['Blue and white, with a shower.', 'Blu e bianco, con la doccia.'],
        foto: [
          ['bagno-lavabo', ['Blue and white bathroom in the Sky Suite', 'Bagno blu e bianco della Sky Suite']],
          ['bagno-doccia', ['Shower in the Sky Suite bathroom', 'Doccia nel bagno della Sky Suite']],
        ],
      },
    ],
  },

  {
    id: 'sea',
    slug: 'orti-36-sea-suite',
    cartella: 'sea-suite',
    nome: 'Sea Suite',
    tipo: ['Studio', 'Monolocale'],
    parcheggio: 'richiesta',
    posti: 2, camere: 0, bagni: 1, piano: 3,
    via: 'Via degli Orti 36',
    lat: 40.56481, lon: 8.31856, // il punto del numero civico, con cinque decimali: lo chiede Google per le case vacanza
    cin: 'IT090003C2000U1818',
    annuncio: '1656592735040943896',
    voto: 5, recensioni: 13,
    animali: 'piccoli', // nelle altre case tutti, qui solo quelli di piccola taglia
    letti: [['Double', 1]],
    apertura: 'terrazza-vista-mare',
    og: 'sea-suite',
    sotto: ['Three floors up, the sea between the palms.', 'Tre piani su, il mare tra le palme.'],
    piani: ['Three floors up with an elevator', 'Terzo piano con ascensore'],
    sintesi: [
      'Sea Suite is a light sea-view studio for two in Alghero, Sardinia, at Via degli Orti 36, between Lido beach, five minutes away on foot, and the old town, about ten. It has a double bed that folds into the wall, one bathroom, a full kitchen, air conditioning and a terrace with the sea between the palms. A garage is available on request. Minimum stay three nights; shorter stays on request.',
      'Sea Suite è un monolocale luminoso per due, con la terrazza e il mare tra le palme, ad Alghero, in Sardegna. È in Via degli Orti 36, fra la spiaggia del Lido, a cinque minuti a piedi, e il centro storico, a una decina. Ha un letto matrimoniale a scomparsa, un bagno, la cucina completa e l’aria condizionata. Il garage c’è su richiesta. Soggiorno minimo tre notti, meno su richiesta.',
    ],
    intro: [
      'White walls, pale wood, linen curtains. By day it’s a living room with a wooden table outside; in the evening the bed comes down from the wall.',
      'Pareti bianche, legno chiaro, tende di lino. Di giorno è un soggiorno con un tavolo di legno all’aperto; la sera il letto scende dalla parete.',
    ],
    scegli: ['there are two of you and you like things light and simple.', 'siete in due e vi piacciono le cose chiare e semplici.'],
    sappi: ['bed and living room share the same space. The garage is on request: otherwise you park on the street nearby, for free.', 'letto e soggiorno sono nello stesso ambiente. Il garage c’è su richiesta: altrimenti si parcheggia in strada, gratis, nelle vie intorno.'],
    tabella: {
      terrazza: ['The sea between the palms', 'Il mare tra le palme'],
      letti: ['One double, folds into the wall', 'Un matrimoniale a scomparsa'],
    },
    spazi: [
      {
        nome: ['The terrace', 'La terrazza'],
        testo: ['A wooden table and folding chairs, a row of palms, the bay behind them.', 'Un tavolo di legno con le sedie pieghevoli, una fila di palme e dietro il golfo.'],
        foto: [
          ['terrazza', ['Sea Suite terrace with a wooden table and the bay behind the palms', 'Terrazza della Sea Suite con tavolo in legno e il golfo dietro le palme']],
          ['cucina-terrazza', ['Round table and kitchen beside the terrace door', 'Tavolo rotondo e cucina accanto alla porta della terrazza']],
        ],
      },
      {
        nome: ['Living room and kitchen', 'Soggiorno e cucina'],
        testo: ['A long sofa, a round table and a kitchen with an oven, beside the terrace door.', 'Un divano lungo, un tavolo rotondo e una cucina con forno, accanto alla porta della terrazza.'],
        foto: [
          ['soggiorno-cucina', ['Living area of the Sea Suite with kitchen and round table', 'Zona giorno della Sea Suite con cucina e tavolo rotondo']],
          ['tavolo-divano', ['Round white table and sofa in the Sea Suite', 'Tavolo bianco e divano della Sea Suite']],
          ['zona-giorno', ['The same room by day, with the bed folded into the white wall', 'La stessa stanza di giorno, con il letto chiuso nella parete bianca']],
          ['letto-a-scomparsa', ['Double bed folded down from the wall in the Sea Suite', 'Letto matrimoniale a scomparsa aperto, nella Sea Suite']],
        ],
      },
      {
        nome: ['Bathroom', 'Bagno'],
        testo: ['Blue tiles, a shower, and a washing machine behind the door.', 'Piastrelle blu, doccia e una lavatrice dietro la porta.'],
        foto: [
          ['bagno', ['Blue and white bathroom in the Sea Suite', 'Bagno blu e bianco della Sea Suite']],
          ['bagno-doccia', ['Shower and laundry corner in the Sea Suite', 'Doccia e angolo lavanderia della Sea Suite']],
        ],
      },
    ],
  },

  {
    id: 'attico',
    slug: 'attico-vista-mare',
    cartella: 'attico',
    nome: 'Attico Vista Mare',
    tipo: ['Penthouse', 'Attico'],
    parcheggio: 'strada',
    posti: 6, camere: 3, bagni: 2, piano: 6, terrazza: 100,
    via: 'Via Kennedy 76',
    lat: 40.55239, lon: 8.32046, // il punto del numero civico, con cinque decimali: lo chiede Google per le case vacanza
    cin: 'IT090003C2SYQH3ADR',
    annuncio: '1386775523850087391',
    voto: 4.93, recensioni: 30,
    letti: [['Double', 2], ['Single', 2]],
    apertura: 'terrazza-lettini',
    og: 'attico',
    sotto: ['Six floors up, with a terrace the size of a home.', 'Sei piani su, con una terrazza grande come una casa.'],
    piani: ['Six floors up, elevator to the fifth', 'Sesto piano, ascensore fino al quinto'],
    sintesi: [
      'Attico Vista Mare is a sea-view penthouse for six in Alghero, Sardinia, at Via Kennedy 76, in town: the seafront is four minutes away on foot, the old town seven. It has three bedrooms, two bathrooms, a full kitchen, air conditioning and a 100 m² (1,080 sq ft) terrace with loungers, an outdoor table and the sea over the rooftops. Minimum stay three nights; shorter stays on request.',
      'Attico Vista Mare è un attico per sei persone ad Alghero, in Sardegna, in Via Kennedy 76. È in città: il lungomare è a quattro minuti a piedi, il centro storico a sette. Ha tre camere, due bagni, la cucina completa, l’aria condizionata e una terrazza di 100 m² con lettini, tavolo e vista sul mare sopra i tetti. Soggiorno minimo tre notti, meno su richiesta.',
    ],
    intro: [
      'Three bedrooms, two bathrooms, and a terrace where the day moves with the sun: coffee on one side, loungers on the other, a long table for the evening.',
      'Tre camere, due bagni e una terrazza dove la giornata segue il sole: il caffè da una parte, i lettini dall’altra, un tavolo lungo per la sera.',
    ],
    scegli: ['there are five or six of you, or you live outdoors when you travel.', 'siete in cinque o sei, o in vacanza vivete all’aperto.'],
    sappi: ['it’s in town rather than on the beach, and you climb the last flight of stairs on foot. Parking is on the street, free, nearby.', 'è in città, non sulla spiaggia, e l’ultima rampa di scale si fa a piedi. Si parcheggia in strada, gratis, nelle vie intorno.'],
    tabella: {
      terrazza: ['100 m² (1,080 sq ft), loungers and table', '100 m², lettini e tavolo'],
      letti: ['Two doubles, two singles', 'Due matrimoniali, due singoli'],
    },
    spazi: [
      {
        nome: ['The terrace', 'La terrazza'],
        testo: ['One hundred square meters (1,080 sq ft) in the open: loungers, a long table, tall grasses, and the sea past the rooftops.', 'Cento metri quadrati all’aperto: lettini, un tavolo lungo, piante alte e il mare oltre i tetti.'],
        foto: [
          ['terrazza-sedie', ['Two white chairs and a small table on the penthouse terrace, with the sea beyond the rooftops', 'Due sedie bianche e un tavolino sulla terrazza dell’attico, con il mare oltre i tetti']],
          ['hero-terrazza', ['The 100 m² terrace of Attico Vista Mare with table and loungers', 'La terrazza di 100 m² dell’Attico Vista Mare con tavolo e lettini']],
        ],
      },
      {
        nome: ['Living room and kitchen', 'Soggiorno e cucina'],
        testo: ['A long living room lined with books, terracotta floors, and a kitchen with its own table and terrace door.', 'Un soggiorno lungo con la libreria, pavimenti in cotto e una cucina con il suo tavolo e la porta sulla terrazza.'],
        foto: [
          ['soggiorno-libreria', ['Living room with a wall of books and a terracotta floor', 'Soggiorno con libreria e pavimento in cotto']],
          ['soggiorno-1', ['The living room of the penthouse', 'Il soggiorno dell’attico']],
          ['cucina', ['The penthouse kitchen, with a round table, an oven and a cooktop', 'La cucina dell’attico, con il tavolo rotondo, il forno e il piano cottura']],
          ['cucina-terrazza', ['Kitchen table beside the terrace door', 'Tavolo della cucina accanto alla porta della terrazza']],
        ],
      },
      {
        nome: ['Three bedrooms', 'Tre camere'],
        testo: ['Two doubles and one with two single beds. White rooms under a sloping ceiling, all air-conditioned; one opens onto the terrace.', 'Due matrimoniali e una con due letti singoli. Stanze bianche sotto il tetto, tutte con aria condizionata: una si apre sulla terrazza.'],
        foto: [
          ['camera-matrimoniale', ['Bedroom with a blue iron bed and a terracotta floor', 'Camera con letto in ferro blu e pavimento in cotto']],
          ['camera-terrazza', ['Bedroom that opens onto the terrace and the sea', 'Camera che si apre sulla terrazza e sul mare']],
          ['cameretta', ['Bedroom with two single beds', 'Camera con due letti singoli']],
        ],
      },
      {
        nome: ['Two bathrooms', 'Due bagni'],
        testo: ['One with a bathtub, one with a shower.', 'Uno con la vasca, uno con la doccia.'],
        foto: [
          ['bagno-vasca', ['Bathroom with a bathtub and a window', 'Bagno con vasca e finestra']],
          ['bagno-doccia', ['Second bathroom with a shower', 'Secondo bagno con doccia']],
        ],
      },
    ],
  },
];

export const casa = Object.fromEntries(case_.map((c) => [c.id, c]));

/* ------------------------------------------------------------- compreso */

export const compreso = {
  tutte: [
    ['Final cleaning', 'Pulizia finale'],
    ['Bed linen and bath towels', 'Lenzuola e asciugamani'],
    ['Beach towels and a beach umbrella', 'Teli mare e ombrellone'],
    ['Air conditioning', 'Aria condizionata'],
    ['Fast Wi-Fi', 'Wi-Fi veloce'],
    ['Washing machine', 'Lavatrice'],
    ['Fully equipped kitchen', 'Cucina attrezzata'],
    ['Crib, on request', 'Culla, su richiesta'],
  ],
  /** Solo dove la macchina ha un posto suo */
  auto: {
    posto: ['Private parking space in the building', 'Posto auto privato nel palazzo'],
    garage: ['Garage, for a small car', 'Garage, per un’auto piccola'],
  },
  dotazioni: {
    // la tenda di Sopra il Mare manca: quando c'è quella nuova, questa riga torna in «lido» e se ne riparla nel testo della sua terrazza
    fronte: [['Awning on the terrace', 'Tenda da sole in terrazza']],
    sky: [['Dishwasher', 'Lavastoviglie']],
    sea: [['Dishwasher', 'Lavastoviglie']],
    lido: [
      ['Dishwasher', 'Lavastoviglie'],
      ['Moka and capsule coffee', 'Moka e caffè in capsule'],
      ['Smart TV', 'Smart TV'],
      ['Hair dryer', 'Asciugacapelli'],
      ['Cooler bag for the beach', 'Borsa frigo per la spiaggia'],
      ['Iron, on request', 'Ferro da stiro, su richiesta'],
    ],
  },
};

/** La stessa cosa in poche parole, per la tabella che confronta le case */
export const parcheggi = {
  posto: ['Your own space', 'Posto tuo'],
  garage: ['Garage, for a small car', 'Garage, per un’auto piccola'],
  richiesta: ['Garage on request, or free on the street', 'Garage su richiesta, o gratis in strada'],
  strada: ['Free, on the street', 'Gratis, in strada'],
};

/* ------------------------------------------------------------- stagione */

/* Gradi misurati, medie di cinque anni recenti (scaricati il 25 dicembre 2026).
   Mare: satellite, NOAA OISST 2.1, media di tutti i giorni 2022-2026 nel punto davanti ad Alghero (40,375 N 8,125 E).
     15,0 14,5 14,8 15,9 18,6 22,8 25,5 26,2 24,9 22,9 20,3 17,1. Vicino a riva, nei pomeriggi d'estate, l'acqua è ancora più calda.
     noaa-cdr-sea-surface-temp-optimum-interpolation-pds.s3.amazonaws.com
   Aria: massime giornaliere alla stazione dell'aeroporto (NOAA GSOD, 16520), 2021-agosto 2025.
     14,7 16,2 17,6 20,0 24,3 30,4 32,8 32,1 28,9 25,2 19,8 16,4. Un giorno su dieci, a luglio, supera i 37.
     noaa-gsod-pds.s3.amazonaws.com
   Pioggia: giorni con almeno 1 mm alla stessa stazione, media 2011-2020 (gli anni con le misure complete), circa 610 mm l'anno.
   I numeri scritti nelle risposte (domande e famiglie) vanno d'accordo con questi: lo controlla una prova. */
export const mesi = [
  { n: 1, mare: 15, aria: 15, pioggia: 10 },
  { n: 2, mare: 14, aria: 16, pioggia: 10 },
  { n: 3, mare: 15, aria: 18, pioggia: 7 },
  { n: 4, mare: 16, aria: 20, pioggia: 7 },
  { n: 5, mare: 19, aria: 24, pioggia: 6 },
  { n: 6, mare: 23, aria: 30, pioggia: 3 },
  { n: 7, mare: 25, aria: 33, pioggia: 2 },
  { n: 8, mare: 26, aria: 32, pioggia: 3 },
  { n: 9, mare: 25, aria: 29, pioggia: 5 },
  { n: 10, mare: 23, aria: 25, pioggia: 6 },
  { n: 11, mare: 20, aria: 20, pioggia: 10 },
  { n: 12, mare: 17, aria: 16, pioggia: 8 },
];

/* Il consiglio di Federico per ogni mese: compare quando si scelgono le date */
export const consigliMese = [
  ['Alghero at its quietest: empty ramparts, a table wherever you like.', 'Alghero è quieta: bastioni vuoti e un tavolo dove vuoi.'],
  ['True low season. The best light for walking at Punta Giglio.', 'Fuori stagione vera. La luce migliore per camminare a Punta Giglio.'],
  ['First lunches outdoors. The sea is still cold, and prices are among the lowest of the year.', 'Primi pranzi all’aperto. Il mare è ancora freddo, e i prezzi sono fra i più bassi dell’anno.'],
  ['The month for the trails: Punta Giglio and Capo Caccia without the heat.', 'Il mese dei sentieri: Punta Giglio e Capo Caccia senza il caldo.'],
  ['Beach days with almost no one around. Swimming is for the brave.', 'Giornate da spiaggia quasi vuote. Il bagno è per chi non teme il fresco.'],
  ['With September, my favorite: warm water, fewer people, lower prices than August.', 'Con settembre, il mio mese preferito: mare caldo, meno gente, prezzi più bassi di agosto.'],
  ['Go to Le Bombarde before nine, or late in the afternoon.', 'Alle Bombarde vacci prima delle nove, o nel tardo pomeriggio.'],
  ['Everything is full and everything is alive. For space, drive up to Porto Ferro.', 'È tutto pieno e tutto vivo. Se vuoi spazio, vai a Porto Ferro.'],
  ['With June, my favorite: the sea is as warm as in July and the crowds have gone.', 'Con giugno, il mio mese preferito: il mare è caldo come a luglio e la gente è andata via.'],
  ['The sea is still swimmable, and the beaches belong to the locals again.', 'Si fa ancora il bagno, e le spiagge sono tornate degli algheresi.'],
  ['Dinner in the old town without booking days ahead, long walks along the sea.', 'Cene in centro senza prenotare giorni prima e lunghe passeggiate sul mare.'],
  ['Ramparts, wine and sunsets at five.', 'Bastioni, vino e tramonti alle cinque.'],
];

/* ------------------------------------------------------------- distanze */

export const distanze = [
  { cosa: ['Lido beach', 'Spiaggia del Lido'], quanto: ['10 m (33 ft), across the road', '10 m, dall’altra parte della strada'] },
  { cosa: ['Restaurants on the Lido', 'Ristoranti del Lido'], quanto: ['50 m (165 ft)', '50 m'] },
  { cosa: ['Supermarket', 'Supermercato'], quanto: ['200 m (650 ft)', '200 m'] },
  { cosa: ['Pharmacy', 'Farmacia'], quanto: ['300 m (1,000 ft)', '300 m'] },
  { cosa: ['Old town', 'Centro storico'], quanto: ['2 km (1.2 mi), 25 minutes on foot along the sea', '2 km, 25 minuti a piedi lungo il mare'] },
  { cosa: ['Alghero airport', 'Aeroporto di Alghero'], quanto: ['12 km (7.5 mi), 15 minutes by car', '12 km, 15 minuti in auto'] },
];
/* Misurate sulle strade di OpenStreetMap, 80 metri al minuto, il 26 dicembre 2026 */
export const distanzeOrti = [
  { cosa: ['Lido beach', 'Spiaggia del Lido'], quanto: ['About 5 minutes on foot', 'Circa 5 minuti a piedi'] },
  { cosa: ['Old town', 'Centro storico'], quanto: ['850 m (0.5 mi), about 10 minutes on foot', '850 m, una decina di minuti a piedi'] },
  { cosa: ['Boats to Neptune’s Grotto', 'Barche per le Grotte di Nettuno'], quanto: ['650 m (0.4 mi), 8 minutes on foot', '650 m, 8 minuti a piedi'] },
  { cosa: ['Alghero airport', 'Aeroporto di Alghero'], quanto: ['About 15 minutes by car', 'Circa 15 minuti in auto'] },
];
export const distanzeAttico = [
  { cosa: ['Seafront', 'Lungomare'], quanto: ['300 m (1,000 ft), 4 minutes on foot', '300 m, 4 minuti a piedi'] },
  { cosa: ['Old town', 'Centro storico'], quanto: ['550 m (1,800 ft), 7 minutes on foot', '550 m, 7 minuti a piedi'] },
  { cosa: ['Lido beach', 'Spiaggia del Lido'], quanto: ['1.7 km (1 mi), 20 minutes on foot', '1,7 km, 20 minuti a piedi'] },
  { cosa: ['Alghero airport', 'Aeroporto di Alghero'], quanto: ['15 to 20 minutes by car', '15-20 minuti in auto'] },
];

/* ---------------------------------------------------------------- arrivare */

/** Il paragrafo «come si arriva» della prima pagina: qui ogni lingua ha il suo, perché ognuno parte da un posto diverso */
export const arrivare = {
  en: ['From New York, one flight and a drive across the island', 'The nonstop flights from New York land in Olbia, on the other side of Sardinia: about two hours by car, coast to coast. From Rome, London, Dublin and Munich you land in Alghero, fifteen minutes from the door.'],
  it: ['Quindici minuti dall’aeroporto', 'Da Roma c’è il volo diretto. Nell’estate 2027 ci sono voli diretti anche da Milano, Bologna, Venezia, Napoli, Firenze, Torino e Verona. Dall’aeroporto di Alghero alla porta sono quindici minuti di macchina.'],
  de: ['Fünfzehn Minuten vom Flughafen', 'Im Sommer 2027 fliegen Sie direkt aus München, Memmingen und Frankfurt-Hahn nach Alghero. Vom Flughafen bis zur Haustür sind es fünfzehn Minuten mit dem Auto.'],
  fr: ['À quinze minutes de l’aéroport', 'À l’été 2027, des vols directs relient Paris, Lyon, Bordeaux et Bruxelles Charleroi à Alghero. De l’aéroport à votre porte, comptez quinze minutes en voiture.'],
  es: ['A quince minutos del aeropuerto', 'En el verano de 2027 hay vuelos directos a Alghero desde Barcelona y Madrid. Del aeropuerto a la puerta de casa son quince minutos en coche.'],
  pl: ['Piętnaście minut od lotniska', 'Latem 2027 do Alghero polecisz bezpośrednio z Warszawy (Modlin) i\u00a0z\u00a0Katowic. Z\u00a0lotniska w\u00a0Alghero do drzwi jest piętnaście minut samochodem.'],
};

/* Voli diretti, controllati il 24 dicembre 2026 (compagnie e giornali locali). Da ricontrollare ogni primavera. */
export const voli = {
  verificato: '2026-12-24',
  /** Le lingue con voli controllati in un altro giorno */
  verificatoPer: { pl: '2026-12-30' },
  righe: {
    jfk: { da: ['New York JFK', 'New York JFK'], a: 'Olbia', chi: 'Delta', quando: ['Nonstop from May, four times a week', 'Diretto da maggio, quattro volte a settimana'] },
    ewr: { da: ['New York Newark', 'New York Newark'], a: 'Olbia', chi: 'United', quando: ['Nonstop, planned from late May 2027', 'Diretto, previsto da fine maggio 2027'] },
    fco: { da: ['Rome Fiumicino', 'Roma Fiumicino'], a: 'Alghero', chi: 'Aeroitalia', quando: ['Nonstop; dates after mid-January 2027 to be confirmed', 'Diretto; date dopo metà gennaio 2027 da confermare'] }, // il 17 novembre 2026 la compagnia ha chiesto di lasciare la rotta dal 15 gennaio: da ricontrollare
    mil: { da: ['Milan Malpensa and Bergamo', 'Milano Malpensa e Bergamo'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027', 'Diretto, estate 2027'] },
    bvn: { da: ['Bologna, Venice and Naples', 'Bologna, Venezia e Napoli'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027', 'Diretto, estate 2027'] },
    ftv: { da: ['Florence, Turin and Verona', 'Firenze, Torino e Verona'], a: 'Alghero', chi: 'Volotea', quando: ['Nonstop, summer 2027', 'Diretto, estate 2027'] },
    muc: { da: ['Munich', 'Monaco di Baviera'], a: 'Alghero', chi: 'Discover Airlines', quando: ['Nonstop, June 4 to October 29, 2027, Mondays and Fridays', 'Diretto, dal 4 giugno al 29 ottobre 2027, lunedì e venerdì'] },
    fmm: { da: ['Memmingen', 'Memmingen'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027, from late March', 'Diretto, estate 2027, da fine marzo'] },
    hhn: { da: ['Frankfurt-Hahn', 'Francoforte Hahn'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, from June 2027', 'Diretto, da giugno 2027'] },
    stn: { da: ['London Stansted', 'Londra Stansted'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027, from late March', 'Diretto, estate 2027, da fine marzo'] },
    dub: { da: ['Dublin', 'Dublino'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, from May 2027', 'Diretto, da maggio 2027'] },
    ams: { da: ['Amsterdam', 'Amsterdam'], a: 'Alghero', chi: 'Transavia', quando: ['Nonstop in summer 2026; 2027 dates to be confirmed', 'Diretto nell’estate 2026; date 2027 da confermare'] },
    crl: { da: ['Brussels Charleroi', 'Bruxelles Charleroi'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027, from late March', 'Diretto, estate 2027, da fine marzo'] },
    fra: { da: ['Paris, Lyon and Bordeaux', 'Parigi, Lione e Bordeaux'], a: 'Alghero', chi: 'Volotea', quando: ['Nonstop, summer 2027', 'Diretto, estate 2027'] },
    bcn: { da: ['Barcelona', 'Barcellona'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027, from late March', 'Diretto, estate 2027, da fine marzo'] },
    mad: { da: ['Madrid', 'Madrid'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027, from late March', 'Diretto, estate 2027, da fine marzo'] },
    wmi: { da: ['Warsaw Modlin', 'Varsavia Modlin'], a: 'Alghero', chi: 'Wizz Air', quando: ['Nonstop, summer 2027, from late March', 'Diretto, estate 2027, da fine marzo'] },
    ktw: { da: ['Katowice', 'Katowice'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027, five times a week', 'Diretto, estate 2027, cinque volte a settimana'] },
  },
  /** Quali voli mostrare in ogni lingua, nell'ordine */
  per: {
    en: ['jfk', 'ewr', 'fco', 'stn', 'dub', 'muc', 'ams'],
    it: ['fco', 'mil', 'bvn', 'ftv'],
    de: ['muc', 'fmm', 'hhn', 'fco'],
    fr: ['fra', 'crl', 'fco'],
    es: ['bcn', 'mad', 'fco'],
    pl: ['wmi', 'ktw'],
  },
};

/* ------------------------------------------------------------ recensioni */

/* testo è [inglese, italiano]; se l'ospite ha scritto in un'altra lingua, originale è quello che ha scritto davvero */
export const recensioni = [
  {
    id: 'matt', nome: 'Matt', da: ['Texas, USA', 'Texas, Stati Uniti'], lingua: 'en',
    breve: ['Federico may just be the nicest human on planet earth.', 'Federico potrebbe essere la persona più gentile del pianeta.'],
    testo: ['This is a wonderful place and Federico may just be the nicest human on planet earth. He welcomed us in, gave us all the recommendations we needed. The location is perfect and the private gated parking is a huge plus!', 'Un posto meraviglioso, e Federico potrebbe essere la persona più gentile del pianeta. Ci ha accolti e ci ha dato tutti i consigli che ci servivano. La posizione è perfetta e il parcheggio privato è un grande vantaggio!'],
  },
  {
    id: 'marlen', nome: 'Marlén', da: ['a family of four', 'una famiglia di quattro'], lingua: 'en',
    testo: ['We, a family of four, had a fantastic time. The apartment was very well equipped with everything you need. Federico was an amazing host, friendly, helpful and easy to communicate with. We highly recommend!', 'Siamo una famiglia di quattro persone e siamo stati benissimo. L’appartamento aveva davvero tutto quello che serve. Federico è stato un padrone di casa fantastico: gentile, disponibile, facile da contattare. Lo consigliamo!'],
  },
  {
    id: 'ramune', nome: 'Ramune', da: ['guest at Via Lido 113', 'ospite in Via Lido 113'], lingua: 'en',
    testo: ['Beautiful apartment, the view from the balcony is very beautiful. Everything is clean. The host is extremely friendly and helpful, very quick to respond.', 'Appartamento bellissimo, la vista dal balcone è molto bella. Tutto è pulito. Il padrone di casa è gentilissimo e disponibile, risponde subito.'],
  },
  {
    id: 'phil', nome: 'Phil', da: ['Germany', 'Germania'], lingua: 'de',
    testo: ['We had a wonderful vacation! Federico is an exceptional person who takes care of every request. The apartment is clean and extremely well equipped. Thank you, Federico!', 'Una vacanza bellissima! Federico è una persona fuori dal comune, si occupa di ogni richiesta. L’appartamento è pulito e attrezzato benissimo. Grazie Federico!'],
    originale: 'Wir hatten einen wunderschönen Urlaub! Federico ist ein außergewöhnlicher Mensch, kümmert sich um jedes Anliegen. Die Wohnung ist sauber und hervorragend ausgestattet. Danke Federico!',
  },
];

/* --------------------------------------------------------------- domande */

export const domande = [
  {
    id: 'prenotare', gruppo: ['Booking and paying', 'Prenotare e pagare'],
    voci: [
      { id: 'come', d: ['How do I book?', 'Come si prenota?'], r: ['Choose your dates and send me the request on WhatsApp: the message is already written for you, and that’s where I answer fastest, usually within minutes. Or leave your name and email on the same page, and I’ll answer by email. I confirm the home and the price. A {acconto}% deposit and it’s yours.', 'Scegli le date e mandami la richiesta su WhatsApp: il messaggio è già scritto, ed è lì che rispondo prima, di solito in pochi minuti. Oppure lascia nome ed email nella stessa pagina, e ti rispondo per email. Ti confermo casa e prezzo, e con il {acconto}% di caparra è tua.'] },
      { id: 'pagare', d: ['How do I pay?', 'Come si paga?'], r: ['When I confirm, I send you the link to pay a {acconto}% deposit by card, on Stripe’s secure page. A bank transfer is fine too. You pay the balance when you arrive. Prices are in euros. If you see an amount in your own currency, it’s an estimate at the European Central Bank’s daily rate.', 'Quando confermo ti mando il link per pagare la caparra del {acconto}% con la carta, sulla pagina sicura di Stripe. Va bene anche il bonifico. Il saldo lo paghi quando arrivi.', 'Translate the English version, with the sentence on currencies'] },
      { id: 'compreso', d: ['What does the price include?', 'Che cosa è compreso nel prezzo?'], r: ['In every home: final cleaning, bed linen, bath towels, beach towels, a beach umbrella, air conditioning and Wi-Fi. At Via Lido 113 also a private parking space, at Sky Suite the garage.', 'In tutte le case: pulizia finale, lenzuola, asciugamani, teli mare, ombrellone, aria condizionata e Wi-Fi. In Via Lido 113 anche il posto auto privato, alla Sky Suite il garage.'] },
      { id: 'extra', d: ['Is there anything to pay on top?', 'Ci sono costi in più?'], r: ['Only the tourist tax of the town of Alghero. In {anno} it’s €2 per person per night, for the first seven nights, and children under 12 don’t pay. I’ll confirm the amount for your dates with the booking.', 'Solo l’imposta di soggiorno del Comune di Alghero. Nel {anno} è di 2 € a persona a notte, per le prime sette notti, e sotto i 12 anni non si paga. L’importo per le tue date te lo confermo con la prenotazione.'] },
      { id: 'airbnb', d: ['Why is it less than on Airbnb?', 'Perché costa meno che su Airbnb?'], r: ['Because there’s no platform in between. Every night on this site is {sconto}% below the same night on Airbnb, and you deal with me from the first message.', 'Perché non c’è una piattaforma in mezzo. Ogni notte su questo sito costa il {sconto}% in meno della stessa notte su Airbnb, e parli con me dal primo messaggio.'] },
      { id: 'sicuro', d: ['Is it safe to book directly?', 'È sicuro prenotare direttamente?'], r: ['Yes. Every home is registered with the Italian Ministry of Tourism under its own code, the CIN, which you’ll find on its page, and you receive a receipt. You pay the deposit on Stripe’s page, so I never see your card number. The same homes are on Airbnb with their reviews: read them there, then write to me.', 'Sì. Ogni casa è registrata al Ministero del Turismo con il suo codice, il CIN, che trovi nella sua pagina, e ricevi regolare ricevuta. La caparra la paghi sulla pagina di Stripe, quindi il numero della tua carta io non lo vedo. Le stesse case sono su Airbnb con le recensioni: leggile lì, poi scrivimi.'] },
      { id: 'minimo', d: ['What is the minimum stay?', 'Qual è il soggiorno minimo?'], r: ['Three nights. If you’d like fewer, write to me with your dates and I’ll tell you if I can do it. From seven nights the price drops by a further {settimana}%.', 'Tre notti. Se ne vuoi meno, scrivimi le date e ti dico se posso. Da sette notti in su il prezzo scende di un altro {settimana}%.'] },
      { id: 'cancellare', d: ['What if I need to cancel?', 'E se devo cancellare?'], r: ['Up to {disdetta} days before you arrive, I refund you in full: just write to me. After that, the {acconto}% deposit isn’t refunded.', 'Fino a {disdetta} giorni prima dell’arrivo ti rimborso tutto, basta scrivermi. Dopo, la caparra del {acconto}% non si rimborsa.'] },
    ],
  },
  {
    id: 'casa', gruppo: ['The homes', 'Le case'],
    voci: [
      { id: 'quanti', d: ['How many people can you host?', 'In quanti si può dormire?'], r: ['Two in the Sky and Sea Suites, four in Fronte Mare and in Sopra il Mare, six in Attico Vista Mare. Fronte Mare and Sopra il Mare are in the same building: together they sleep eight, which works well for two families.', 'In due nelle Suite Sky e Sea, in quattro a Fronte Mare e a Sopra il Mare, in sei all’Attico Vista Mare. Fronte Mare e Sopra il Mare sono nello stesso palazzo: insieme fanno otto posti letto, comodi per due famiglie.'] },
      { id: 'bambini', d: ['Which home is best with small children?', 'Quale casa va meglio con bambini piccoli?'], r: ['Fronte Mare. It has two separate bedrooms, everything on one level, and the sand ten meters away. In Sopra il Mare the loft is reached by a steep ladder, so I suggest it from about six years old.', 'Fronte Mare. Ha due camere separate, tutto su un piano, e la sabbia è a dieci metri. A Sopra il Mare si sale al soppalco con una scala ripida: la consiglio dai sei anni circa.'] },
      { id: 'animali', d: ['Can I bring my dog?', 'Posso portare il cane?'], r: ['Yes, pets are welcome in all five homes. At Sea Suite, only small ones. Tell me when you book.', 'Sì, gli animali sono benvenuti in tutte e cinque le case. Alla Sea Suite solo se sono di piccola taglia. Dimmelo quando prenoti.'] },
      { id: 'ascensore', d: ['Is there an elevator?', 'C’è l’ascensore?'], r: ['Yes, in every building. At Attico Vista Mare it stops one floor below: you climb the last flight of stairs on foot.', 'Sì, in tutti i palazzi. All’Attico Vista Mare si ferma un piano sotto: l’ultima rampa di scale si fa a piedi.'] },
      { id: 'clima', d: ['Is there air conditioning?', 'C’è l’aria condizionata?'], r: ['Yes, in every room of every home.', 'Sì, in tutte le stanze di tutte le case.'] },
      { id: 'wifi', d: ['Is there Wi-Fi?', 'C’è il Wi-Fi?'], r: ['Yes, fast and included.', 'Sì, veloce e compreso.'] },
      { id: 'portare', d: ['Do I need to bring towels or linen?', 'Devo portare lenzuola o asciugamani?'], r: ['No. Bed linen, bath towels, beach towels and a beach umbrella are waiting for you in every home.', 'No. Lenzuola, asciugamani, teli mare e ombrellone li trovi in ogni casa.'] },
      { id: 'fumo', d: ['Can I smoke?', 'Si può fumare?'], r: ['On the terrace, not indoors.', 'In terrazza, non dentro casa.'] },
      { id: 'prese', d: ['Will my chargers work?', 'Serve un adattatore per le prese?'], solo: ['en'], r: ['Italy runs on 230 volts with European plugs, types C, F and L. Phone and laptop chargers only need a plug adapter.', ''] },
    ],
  },
  {
    id: 'posizione', gruppo: ['Location and getting here', 'Dove siamo e come si arriva'], altro: ['zone', ['Which area to choose', 'Quale zona scegliere']],
    voci: [
      { id: 'spiaggia', d: ['How far is the beach?', 'Quanto dista la spiaggia?'], r: ['From Fronte Mare and Sopra il Mare, ten meters (33 feet): you cross Via Lido at the crosswalk and you’re on the sand. From the Sky and Sea Suites it’s about five minutes on foot. From Attico Vista Mare it’s about twenty to the Lido, and four to the seafront.', 'Da Fronte Mare e Sopra il Mare dieci metri: attraversi Via Lido sulle strisce e sei sulla sabbia. Dalle Suite Sky e Sea circa cinque minuti a piedi. Dall’Attico Vista Mare una ventina fino al Lido, e quattro fino al lungomare.'] },
      { id: 'parcheggio', d: ['Is there parking?', 'C’è il parcheggio?'], r: ['At Via Lido 113 you have your own space in the building’s private lot, free of charge. Sky Suite has a garage, narrow and best for a small car; at Sea Suite there’s one on request: tell me when you book. Otherwise you park for free on the streets nearby, and the same goes for Attico Vista Mare. If you’re coming with a large car, write to me first: I’ll tell you where to leave it.', 'In Via Lido 113 hai un posto tuo nel parcheggio privato del palazzo, gratis. La Sky Suite ha il garage, stretto e adatto a un’auto piccola; alla Sea Suite c’è su richiesta: dimmelo quando prenoti. Altrimenti si parcheggia gratis nelle vie intorno, e così anche all’Attico Vista Mare. Se arrivi con un’auto grande scrivimi prima: ti dico dove lasciarla.'] },
      { id: 'auto', d: ['Do I need a car?', 'Serve la macchina?'], r: ['Not for the beach, groceries, restaurants or the old town: you walk. For Le Bombarde, Capo Caccia or Stintino a car is the easiest way.', 'Per la spiaggia, la spesa, i ristoranti e il centro storico no: si va a piedi. Per Le Bombarde, Capo Caccia o Stintino l’auto è il modo più comodo.'] },
      { id: 'aeroporto', d: ['How do I get there from the airport?', 'Come si arriva dall’aeroporto?'], r: ['Alghero airport (AHO) is 12 km (7.5 miles) away, 15 minutes by taxi or rental car. From Olbia (OLB), where the New York flights land, it’s about two hours by car across the island.', 'L’aeroporto di Alghero (AHO) è a 12 km, 15 minuti in taxi o in auto. Da Olbia (OLB) sono circa due ore di macchina.', 'For German, French and Spanish translate the Italian version (no New York flights)'] },
      { id: 'centro', d: ['How far is the old town?', 'Quanto dista il centro storico?'], r: ['Two kilometers (1.2 miles) from Via Lido 113: 25 minutes on foot, all of it along the sea. From the Sky and Sea Suites it’s about ten minutes, from Attico Vista Mare seven.', 'Due chilometri da Via Lido 113: 25 minuti a piedi, tutti sul lungomare. Dalle Suite Sky e Sea una decina di minuti, dall’Attico Vista Mare sette.'] },
      { id: 'spesa', d: ['Where do I buy groceries?', 'Dove faccio la spesa?'], r: ['There’s a supermarket 200 meters from Via Lido 113 and a pharmacy 300 meters away.', 'C’è un supermercato a 200 metri da Via Lido 113 e una farmacia a 300.'] },
      { id: 'traghetto', d: ['Can I come by ferry?', 'E se arrivo in traghetto?'], r: ['Yes. The nearest port is Porto Torres, 35 km (22 miles) away, with ferries from Genoa, Civitavecchia and Barcelona.', 'Il porto più vicino è Porto Torres, a 35 km, collegato con Genova, Civitavecchia e Barcellona.'] },
    ],
  },
  {
    id: 'arrivo', gruppo: ['Arriving and leaving', 'Arrivo e partenza'],
    voci: [
      { id: 'checkin', d: ['What time can I arrive?', 'A che ora posso arrivare?'], r: ['From 3 PM. If you’re early, leave your bags and go to the beach.', 'Dalle 15:00. Se arrivi prima, lascia i bagagli e vai in spiaggia.'] },
      { id: 'chiavi', d: ['How does check-in work?', 'Come funziona il check-in?'], r: ['You choose. If you’d like to be welcomed, I meet you at the door, show you the home and leave you my notes on Alghero. If you’d rather go straight in, I send you a code and you let yourself in. Tell me which one when you book.', 'Scegli tu. Se ti fa piacere, ti aspetto alla porta, ti mostro la casa e ti lascio i miei consigli su Alghero. Se preferisci entrare per conto tuo, ti mando un codice. Dimmi che cosa scegli quando prenoti.'] },
      { id: 'documenti', d: ['Which documents do you need?', 'Quali documenti servono?'], r: ['A passport or identity card for each guest. Italian law asks every host to register the people who stay.', 'Un documento per ogni ospite. La legge chiede a chi ospita di registrare le persone che dormono in casa.'] },
      { id: 'checkout', d: ['What time do I leave?', 'A che ora devo lasciare la casa?'], r: ['By 10 AM. If no one is arriving that day we can move it: just ask.', 'Entro le 10:00. Se quel giorno non arriva nessuno possiamo spostare l’orario: chiedimelo.'] },
      { id: 'regole', d: ['Are there house rules?', 'Ci sono regole?'], r: ['The homes are in residential buildings: quiet at night, no parties, no smoking indoors.', 'Le case sono in palazzi dove vivono altre persone: silenzio la notte, niente feste, niente fumo in casa.'] },
    ],
  },
  {
    id: 'quando', gruppo: ['When to come', 'Quando venire'], altro: ['quando', ['When to come, month by month', 'Quando venire, mese per mese']],
    voci: [
      { id: 'mese', d: ['What is the best month to visit Alghero?', 'Qual è il mese migliore per una vacanza ad Alghero?'], r: ['June and September. The sea is at 73 to 77°F (23 to 25°C), the beaches are calmer and prices are below August. May and October are lovely if you don’t need to swim every day.', 'Giugno e settembre: il mare è tra 23 e 25 gradi, le spiagge sono più tranquille e i prezzi più bassi di agosto. Maggio e ottobre sono ottimi se non ti interessa fare il bagno ogni giorno.'] },
      { id: 'bagno', d: ['When is the sea warm enough to swim?', 'Quando si può fare il bagno?'], r: ['From June to October the average sea temperature is between 73 and 79°F (23 to 26°C). In May it’s around 66°F (19°C).', 'Da giugno a ottobre la temperatura media del mare sta tra 23 e 26 gradi. A maggio è intorno ai 19.'] },
      { id: 'caldo', d: ['How hot does it get in summer?', 'Quanto fa caldo d’estate?'], r: ['In July and August the average high is 90 to 91°F (32 to 33°C), with some hotter days. Every room has air conditioning. In June and September it’s 84 to 86°F (29 to 30°C).', 'A luglio e agosto la massima media è di 32-33 gradi, con qualche giorno più caldo. In ogni stanza c’è l’aria condizionata. A giugno e settembre si sta sui 29-30.'] },
      { id: 'visto', d: ['Do Americans need a visa for Italy?', 'Serve un visto?'], solo: ['en'], r: ['No, not for stays of up to 90 days in any 180-day period. ETIAS, the online travel authorization planned by the European Union, isn’t in operation yet (checked December 24, 2026).', ''] },
    ],
  },
];

/* ---------------------------------------------------------------- guida */

/* Ogni tema è una pagina. nome e intro servono all'indice; titolo, apre e scelte alla pagina. */
export const temi = [
  {
    id: 'spiagge', nome: ['Beaches', 'Spiagge'],
    intro: ['The first one is across the street. For the others take the car: the beach towels are already in the home.', 'La prima è sotto casa. Per le altre prendi la macchina: i teli mare sono già in casa.'],
    titolo: ['Alghero’s beaches, nearest first', 'Le spiagge di Alghero, dalla più vicina'],
    apre: ['They’re in order of distance from Via Lido 113, each with the thing I’d tell a friend. My favorite is the wildest one, and it isn’t the most famous.', 'Sono in ordine di distanza da Via Lido 113, ognuna con quello che direi a un amico. La mia preferita è la più selvaggia, e non è la più famosa.'],
    scelte: [
      [['If you don’t have a car', 'Se non hai la macchina'], ['Lido. From the two beachfront homes you cross the road and you’re on the sand. From the Suites it’s about five minutes on foot.', 'Il Lido. Dalle due case sulla spiaggia attraversi la strada e sei sulla sabbia. Dalle Suite sono circa cinque minuti a piedi.']],
      [['If you have small children', 'Se hai bambini piccoli'], ['Lido for the shallow water, Maria Pia for the shade of the pines, Mugoni for the calm water of a sheltered bay.', 'Il Lido per il fondale basso, Maria Pia per l’ombra dei pini, Mugoni per l’acqua calma di una baia riparata.']],
      [['If it’s the middle of August', 'Se è Ferragosto'], ['Porto Ferro. It’s so big that there’s always room. Go to the others before nine, or late in the afternoon.', 'Porto Ferro: è così grande che il posto si trova sempre. Nelle altre vai prima delle nove, o nel tardo pomeriggio.']],
      [['If you want the famous one', 'Se vuoi quella famosa'], ['La Pelosa, in Stintino. In season you need a booking: how it works is at the bottom of this page.', 'La Pelosa, a Stintino. In stagione serve la prenotazione: come funziona è spiegato in fondo a questa pagina.']],
    ],
  },
  {
    id: 'mangiare', nome: ['Restaurants', 'Mangiare'],
    intro: ['Places I go back to. In summer, book a few days ahead.', 'I posti dove torno. D’estate prenota con qualche giorno di anticipo.'],
    titolo: ['Where to eat in Alghero', 'Dove mangiare ad Alghero'],
    apre: ['Fourteen tables I like, from a trattoria in the lanes to a farmhouse in the country. In summer book a few days ahead; for Musciora and La Saletta, much earlier than that. If you’re staying with us, I’m happy to do it for you.', 'Quattordici tavoli che mi piacciono, dalla trattoria tra i vicoli all’agriturismo in campagna. D’estate prenota con qualche giorno di anticipo; per Musciora e La Saletta, molto prima. Se dormi da noi, ci penso volentieri io.'],
    scelte: [
      [['If you have one dinner only', 'Se hai una sera sola'], ['Trattoria Lo Romanì, in the old town.', 'Trattoria Lo Romanì, nel centro storico.']],
      [['For a special evening', 'Per una serata speciale'], ['Rafel, on the beach.', 'Rafel, sulla spiaggia.']],
      [['If dinner is half the trip', 'Se la cena è metà del viaggio'], ['Musciora or La Saletta. Book as soon as you have your dates: for Musciora that means months ahead.', 'Musciora o La Saletta. Prenota appena hai le date: per Musciora servono mesi di anticipo.']],
      [['To eat while the sun goes down', 'Per cenare mentre scende il sole'], ['Nautilus, facing the marina.', 'Nautilus, davanti al porto.']],
      [['To eat in the country', 'Per mangiare in campagna'], ['Sa Mandra, the best agriturismo in the area. Come hungry.', 'Sa Mandra, il miglior agriturismo della zona. Arriva con fame.']],
      [['If you don’t eat meat or fish', 'Se non mangi carne e pesce'], ['Vegamare, entirely vegetarian, in summer. MoS and Il Piccolo Lido also have a good choice.', 'Vegamare, tutto vegetariano, d’estate. Anche da MoS e al Piccolo Lido la scelta è buona.']],
      [['With children', 'Con i bambini'], ['Il Lido: pizza by the meter, almost on the sand.', 'Il Lido: pizza al metro, quasi sulla sabbia.']],
    ],
  },
  {
    id: 'colazione', nome: ['Breakfast', 'Colazione'],
    intro: ['A croissant with the sea in front of you, or a slow brunch.', 'Un cornetto davanti al mare, o un brunch con calma.'],
    titolo: ['Breakfast in Alghero', 'Dove fare colazione ad Alghero'],
    apre: ['Four places, from a croissant with the sea in front of you to a slow brunch. Here breakfast is sweet and quick: coffee and a croissant, often standing at the counter. If you’d like eggs, there’s a place for those too.', 'Quattro posti, dal cornetto davanti al mare al brunch con calma. Qui la mattina si mangia dolce: caffè e cornetto, spesso in piedi al banco. Se vuoi le uova, c’è un posto anche per quelle.'],
    scelte: [
      [['Near Fronte Mare and Sopra il Mare', 'Vicino a Fronte Mare e Sopra il Mare'], ['Rafel, on the beach along the same street. Deliciós is nine minutes away on foot.', 'Rafel, sulla spiaggia, lungo la stessa via. Deliciós è a nove minuti a piedi.']],
      [['Near Sky and Sea', 'Vicino a Sky e Sea'], ['Slow Bakery, toward the old town: about ten minutes on foot.', 'Slow Bakery, verso il centro storico: una decina di minuti a piedi.']],
      [['Near the Attico', 'Vicino all’Attico'], ['Il Chiosco, on the seafront: four minutes on foot.', 'Il Chiosco, sul lungomare: quattro minuti a piedi.']],
      [['If you want eggs and pancakes', 'Se vuoi uova e pancake'], ['Slow Bakery, on a day when you’re in no hurry.', 'Slow Bakery, un giorno che non hai fretta.']],
    ],
  },
  {
    id: 'bere', nome: ['Aperitivo', 'Aperitivi'],
    intro: ['From about seven, when the light turns.', 'Dalle sette in poi, quando cambia la luce.'],
    titolo: ['Aperitivo in Alghero', 'L’aperitivo ad Alghero'],
    apre: ['Alghero faces west, so every evening ends over the water. These are the places where I’d watch it with a glass in my hand, and a few where I’d go for what’s on the plate or in the bottle.', 'Alghero guarda a ovest, quindi ogni sera finisce sull’acqua. Questi sono i posti dove me la godrei con un bicchiere in mano, e alcuni dove andrei per quello che c’è nel piatto o nella bottiglia.'],
    scelte: [
      [['For the sunset', 'Per il tramonto'], ['Il Chiosco, on the seafront. In summer also Riservato and Maracaibo.', 'Il Chiosco, sul lungomare. D’estate anche Riservato e Maracaibo.']],
      [['For something Sardinian to eat', 'Per mangiare qualcosa di sardo'], ['Prosciutteria Sant Miquel, or the focaccia at Il Milese.', 'Prosciutteria Sant Miquel, o la focaccia del Milese.']],
      [['For a cocktail', 'Per un cocktail'], ['Agavy.', 'Agavy.']],
      [['For a good bottle', 'Per una buona bottiglia'], ['Musciora Bottega e Vineria, for natural wines.', 'Musciora Bottega e Vineria, per i vini naturali.']],
      [['Away from the sea', 'Lontano dal mare'], ['Parco Sant Giulià, among the olive trees.', 'Parco Sant Giulià, in mezzo agli ulivi.']],
    ],
  },
  {
    id: 'tramonti', nome: ['Sunsets', 'Tramonti'],
    intro: ['Four places to watch the sun go down, and what time to be there.', 'Quattro posti dove guardare il sole che scende, e a che ora esserci.'],
    titolo: ['Where to watch the sunset in Alghero', 'Dove vedere il tramonto ad Alghero'],
    apre: ['A cliff, a sailboat, a tower and a beach: four places worth going to just for the last hour of light. If you don’t feel like driving, the ramparts of the old town are enough.', 'Una falesia, una barca a vela, una torre e una spiaggia: quattro posti dove vale la pena andare solo per l’ultima ora di luce. Se non hai voglia di guidare, bastano i bastioni del centro storico.'],
    scelte: [
      [['If you don’t have a car', 'Se non hai la macchina'], ['The ramparts of the old town, or the sailboat: it leaves from the port.', 'I bastioni del centro storico, oppure la barca a vela: parte dal porto.']],
      [['For a special evening', 'Per una serata speciale'], ['The sailboat, with the aperitivo on board.', 'La barca a vela, con l’aperitivo a bordo.']],
      [['With children', 'Con i bambini'], ['Mugoni beach: the water is calm, and you stay until the sun goes down.', 'La spiaggia di Mugoni: l’acqua è calma, e si resta finché il sole scende.']],
      [['With a glass in your hand', 'Con un bicchiere in mano'], ['Il Chiosco, on the seafront. In summer also Riservato and Maracaibo.', 'Il Chiosco, sul lungomare. D’estate anche Riservato e Maracaibo.']],
    ],
  },
  {
    id: 'gelato', nome: ['Gelato', 'Gelato'],
    intro: ['Three, and one clear favorite.', 'Tre, con un preferito netto.'],
    titolo: ['Gelato in Alghero', 'Il gelato ad Alghero'],
    apre: ['Three shops, and one clear favorite. Then you walk: along the seafront from Oops, on the ramparts from the other two.', 'Tre gelaterie, con un preferito netto. Poi si cammina: sul lungomare partendo da Oops, sui bastioni dalle altre due.'],
  },
  {
    id: 'esperienze', nome: ['Things to do', 'Cose da fare'],
    intro: ['If you only have time for one, take the boat.', 'Se hai tempo per una cosa sola, prendi la barca.'],
    titolo: ['What to do in Alghero', 'Cosa fare ad Alghero'],
    apre: ['If you only have time for one thing, take the boat. If you have a week, choose one a day, and keep the old town for the evenings.', 'Se hai tempo per una cosa sola, prendi la barca. Se hai una settimana scegline una al giorno, e tieni il centro storico per la sera.'],
  },
  {
    id: 'nascosti', nome: ['Quiet corners', 'Luoghi segreti'],
    intro: ['A little harder to reach, and better for it.', 'Un po’ più scomodi da raggiungere, e per questo più belli.'],
    titolo: ['Quiet corners around Alghero', 'Luoghi segreti vicino ad Alghero'],
    apre: ['A little harder to reach, and better for it. Bring closed shoes and water, and take your trash home with you.', 'Un po’ più scomodi da raggiungere, e per questo più belli. Porta scarpe chiuse e acqua, e riportati via i rifiuti.'],
  },
];

/* I piatti da provare, nella pagina dei ristoranti */
export const piatti = [
  [['Catalan-style lobster', 'Aragosta alla catalana'], ['The dish of Alghero: spiny lobster with raw tomato and onion, oil and lemon. It’s sold by weight, so ask the price first.', 'Il piatto di Alghero: aragosta con pomodoro e cipolla crudi, olio e limone. Si vende a peso: chiedi prima il prezzo.']],
  [['Sea urchins', 'Ricci di mare'], ['Here they’re called bogamarì. The season is winter into spring: on bread, or with spaghetti.', 'Qui si chiamano bogamarì. La stagione va dall’inverno alla primavera: sul pane, o con gli spaghetti.']],
  [['Fregola with clams', 'Fregola con le arselle'], ['Small toasted beads of semolina, cooked almost like a risotto.', 'Piccole perle di semola tostata, cotte quasi come un risotto.']],
  [['Seadas', 'Seadas'], ['Fried pastry with fresh cheese inside and warm honey on top. It’s dessert, and it’s worth leaving room for.', 'Una sfoglia fritta con il formaggio fresco dentro e il miele caldo sopra. È il dolce, e conviene lasciargli spazio.']],
  [['A glass of Torbato', 'Un bicchiere di Torbato'], ['A white wine from a grape grown almost only around Alghero.', 'Un vino bianco da un’uva che si coltiva quasi solo intorno ad Alghero.']],
];

/* x,y in km dalla casa (est e sud positivi), solo per i posti segnati sulla mappa */
export const luoghi = [
  { c: 'spiagge', nome: 'Spiaggia del Lido', dove: ['Across the street from Via Lido 113', 'Di fronte a Via Lido 113'], testo: ['Fine sand, shallow water for tens of meters, lifeguards in season. Close enough to go up for lunch and come back down.', 'Sabbia fine, fondale basso per decine di metri, bagnini in stagione. Così vicina che torni su per pranzo e scendi di nuovo.'], q: 'Spiaggia del Lido Alghero' },
  { c: 'spiagge', nome: 'Maria Pia', dove: ['3 km (2 mi) north', '3 km a nord'], x: -1.2, y: -1.49, testo: ['White sand with a pine wood behind it, so there’s real shade. Long stretches without beach clubs.', 'Sabbia bianca con la pineta alle spalle, quindi ombra vera. Lunghi tratti senza stabilimenti.'], q: 'Spiaggia Maria Pia Alghero' },
  { c: 'spiagge', nome: 'Le Bombarde', dove: ['8 km (5 mi), past Fertilia', '8 km, dopo Fertilia'], x: -4.84, y: -0.76, testo: ['Astonishing water, cool even in mid-August. It’s small and fills up: go before nine or late in the afternoon. The J&B kiosk does the best mussels and fries in Alghero.', 'Acqua incredibile, fresca anche in pieno agosto. È piccola e si riempie: vacci prima delle nove o nel tardo pomeriggio. Al chiosco J&B fanno le cozze con le patatine migliori di Alghero.'], q: 'Spiaggia Le Bombarde Alghero' },
  { c: 'spiagge', nome: 'Lazzaretto', dove: ['Next to Le Bombarde', 'Accanto a Le Bombarde'], testo: ['A close relative of Le Bombarde: the same water, the same crowds in August.', 'Parente stretta delle Bombarde: stessa acqua, stessa folla ad agosto.'], q: 'Spiaggia Lazzaretto Alghero' },
  { c: 'spiagge', nome: 'Mugoni', dove: ['16 km (10 mi), Porto Conte bay', '16 km, baia di Porto Conte'], x: -8.82, y: -4.16, testo: ['A wide, sheltered bay with calm water, right for children. Walk north and you’ll always find room. Stay for the sunset.', 'Baia grande e riparata, acqua calma, giusta per i bambini. Se cammini verso nord trovi sempre spazio. Resta per il tramonto.'], q: 'Spiaggia Mugoni Alghero' },
  { c: 'spiagge', nome: 'Porto Ferro', dove: ['The wild coast to the north', 'La costa selvaggia a nord'], x: -9.2, y: -11.72, preferito: true, testo: ['My favorite. Big, wild, golden, often windy, with surfers. There’s space here even in the middle of August.', 'La mia preferita. Grande, selvaggia, dorata, spesso ventosa, con i surfisti. Qui il posto lo trovi anche a Ferragosto.'], q: 'Porto Ferro Alghero' },
  { c: 'spiagge', nome: 'Argentiera', dove: ['The old mining village', 'Il vecchio villaggio minerario'], x: -14.23, y: -18.42, testo: ['Clear water and remarkable depths beside an abandoned silver mine. The kiosk cooks well, fish and meat.', 'Acqua cristallina e fondali incredibili accanto alla miniera d’argento abbandonata. Il chiosco cucina bene, pesce e carne.'], q: 'Argentiera Sardegna' },
  { c: 'spiagge', nome: 'La Pelosa', dove: ['Stintino, 55 km (34 mi)', 'Stintino, 55 km'], x: -8.85, y: -43.29, testo: ['For me, the most beautiful beach in Sardinia. Places are limited: from mid-May to mid-October you enter only with a booking on the official site.', 'Per me la più bella della Sardegna. I posti sono contati: da metà maggio a metà ottobre si entra solo prenotando sul sito ufficiale.'], q: 'La Pelosa Stintino', link: [['Book your entry', 'Prenota l’ingresso'], 'https://spiaggialapelosa.it'] },

  { c: 'mangiare', nome: 'Trattoria Lo Romanì', dove: ['Old town', 'Centro storico'], preferito: true, testo: ['My favorite. Real Sardinian cooking, generous plates, always the same standard.', 'La mia preferita. Cucina sarda vera, porzioni abbondanti, sempre la stessa qualità.'], q: 'Trattoria Lo Romani Alghero' },
  { c: 'mangiare', nome: 'Musciora', dove: ['Via Mazzini, five minutes from the old town', 'Via Mazzini, a cinque minuti dal centro storico'], testo: ['Tasting menus, with wines to match. It’s in the Michelin guide and it fills up: book months ahead, as soon as you have your dates.', 'Menu degustazione, con i vini abbinati. È nella guida Michelin e si riempie: prenota con mesi di anticipo, appena hai le date.'], q: 'Musciora Alguer Restaurant Alghero' },
  { c: 'mangiare', nome: 'La Saletta', dove: ['Via Kennedy, a few minutes from the old town', 'Via Kennedy, a pochi minuti dal centro storico'], testo: ['Two chefs, and a place in the 2027 Michelin, Gambero Rosso and L’Espresso guides. Book this one well ahead too. From the Attico it’s on the same street.', 'Due chef, e un posto nelle guide Michelin, Gambero Rosso e L’Espresso del 2027. Anche qui prenota con largo anticipo. Dall’Attico è nella stessa via.'], q: 'La Saletta Alghero ristorante' },
  { c: 'mangiare', nome: 'Rafel', dove: ['On the beach', 'Sulla spiaggia'], testo: ['Elegant, precise cooking, a few steps from the water. For a special evening.', 'Elegante, piatti curati, a due passi dall’acqua. Per una serata speciale.'], q: 'Rafel Restaurant Alghero' },
  { c: 'mangiare', nome: 'Mabrouk', dove: ['Old town', 'Centro storico'], testo: ['There’s no menu to choose from: the fish arrives, one dish after another. Stanley Tucci came here to learn Catalan-style lobster. Ask the price when you book.', 'Non c’è una carta da cui scegliere: arriva il pesce, un piatto dopo l’altro. Stanley Tucci è venuto qui a imparare l’aragosta alla catalana. Chiedi il prezzo quando prenoti.'], q: 'Ristorante Mabrouk Alghero' },
  { c: 'mangiare', nome: 'Nautilus', dove: ['Old town, over the marina', 'Centro storico, sul porto'], testo: ['Dinner facing the marina while the sun goes down.', 'Una cena davanti al porto mentre scende il sole.'], q: 'Nautilus Alghero' },
  { c: 'mangiare', nome: 'Sa Mandra', dove: ['In the country, on the airport road', 'In campagna, sulla strada dell’aeroporto'], testo: ['The best agriturismo in the area: a farm that cooks. The family comes from Fonni, up in the mountains, and it’s a set menu from the starters to the digestif. Come hungry.', 'Il miglior agriturismo della zona. La famiglia viene da Fonni, in montagna, e il menu è fisso, dagli antipasti al digestivo. Arriva con fame.'], q: 'Agriturismo Sa Mandra Alghero' },
  { c: 'mangiare', nome: 'Cajo', dove: ['Alghero', 'Alghero'], testo: ['Sardinian flavors meet Neapolitan cooking. When you want something different.', 'Sapori sardi e cucina napoletana insieme. Se vuoi qualcosa di diverso.'], q: 'Cajo Alghero' },
  { c: 'mangiare', nome: 'MoS', dove: ['Alghero', 'Alghero'], testo: ['Very good tapas with plenty for vegetarians. An aperitivo that turns into dinner.', 'Tapas molto buone, con tanta scelta vegetariana. L’aperitivo che diventa cena.'], q: 'MoS Alghero' },
  { c: 'mangiare', nome: 'Il Piccolo Lido', dove: ['Alghero', 'Alghero'], testo: ['From pizza to more careful dishes, with good vegetarian choices. Everyone agrees on it.', 'Dalla pizza ai piatti più elaborati, con buone scelte vegetariane. Mette d’accordo tutti.'], q: 'Il Piccolo Lido Alghero' },
  { c: 'mangiare', nome: 'Il Lido', dove: ['On the beach', 'Sulla spiaggia'], testo: ['Pizza by the meter, eaten practically on the sand. Half a meter feeds two.', 'Pizza al metro, praticamente sulla sabbia. Mezzo metro basta per due.'], q: 'Il Lido Alghero' },
  { c: 'mangiare', nome: 'Alguer Mia', dove: ['Lido area', 'Zona Lido'], testo: ['Good pizza, good everything else. You go for the food, not the setting.', 'Buona la pizza, buono il resto. Ci vai per il cibo, non per la posizione.'], q: 'Alguer Mia Alghero' },
  { c: 'mangiare', nome: 'Vegamare', dove: ['On the beach, summer only', 'Sulla spiaggia, solo d’estate'], testo: ['Entirely vegetarian, right on the beach.', 'Tutto vegetariano, direttamente sulla spiaggia.'], q: 'Vegamare Alghero' },
  { c: 'mangiare', nome: 'Rifugio di Mare', dove: ['Punta Giglio, on foot', 'Punta Giglio, a piedi'], testo: ['A meal you earn by walking: the restaurant is in an old gun battery above the cliffs. Check the opening days before you set out.', 'Un pranzo che ti guadagni camminando: il ristorante è in una vecchia batteria militare, sopra la falesia. Prima di partire controlla i giorni di apertura.'], q: 'Rifugio di Mare Punta Giglio Alghero', link: [['Official website', 'Sito ufficiale'], 'https://rifugiodimare.it'] },

  { c: 'colazione', nome: 'Rafel', dove: ['On the beach', 'Sulla spiaggia'], testo: ['Coffee with the sand right there and the whole bay in front of you. By day it’s an elegant beach bar, in the evening a restaurant.', 'Il caffè con la sabbia lì accanto e tutto il golfo davanti. Di giorno è un beach bar elegante, la sera un ristorante.'], q: 'Rafel Restaurant Alghero' },
  { c: 'colazione', nome: 'Il Chiosco', dove: ['On the seafront, south of the old town', 'Sul lungomare, a sud del centro storico'], testo: ['Coffee and a croissant looking at the sea. Come back in the evening: it’s good for an aperitivo too.', 'Caffè e cornetto guardando il mare. Torna la sera: va bene anche per l’aperitivo.'], q: 'Il Chiosco Lungomare Dante Alghero' },
  { c: 'colazione', nome: 'Deliciós', dove: ['Lido area', 'Zona Lido'], testo: ['A pastry shop that makes its own croissants, nothing frozen. Try the pistachio one.', 'Una pasticceria che i cornetti li fa da sé, niente di surgelato. Prova quello al pistacchio.'], q: 'Pasticceria Delicios Alghero' },
  { c: 'colazione', nome: 'Slow Bakery', dove: ['A few minutes from the old town', 'A pochi minuti dal centro storico'], testo: ['Eggs, avocado toast, pancakes: this is the place for brunch. The name is honest, they really are slow. But it’s good, so come with time to spare.', 'Uova, avocado toast, pancake: è il posto del brunch. Il nome è sincero: sono lenti davvero. Ma è buono, quindi vacci con calma.'], q: 'Slow Bakery Alghero' },

  { c: 'bere', nome: 'Prosciutteria Sant Miquel', dove: ['Old town', 'Centro storico'], testo: ['A wine bar run by a husband and wife: Sardinian sausage, ham, local cheeses.', 'Enoteca di marito e moglie: salsicce sarde, prosciutto, formaggi locali.'], q: 'Prosciutteria Sant Miquel Alghero' },
  { c: 'bere', nome: 'Riservato', dove: ['Facing the sunset, summer only', 'Davanti al tramonto, solo d’estate'], testo: ['The place to watch the sun go down with a glass in your hand.', 'Il posto per guardare il sole che scende con un bicchiere in mano.'], q: 'Riservato Alghero' },
  { c: 'bere', nome: 'Agavy', dove: ['Alghero', 'Alghero'], testo: ['Very good cocktails and an easy atmosphere. The owners are friends of mine.', 'Ottimi cocktail e atmosfera rilassata. I proprietari sono amici miei.'], q: 'Agavy Alghero' },
  { c: 'bere', nome: 'Il Milese', dove: ['Alghero', 'Alghero'], testo: ['An institution, and inexpensive. Order the “milese” focaccia: the sauce is a secret.', 'Un’istituzione, ed economico. Prendi la focaccia «il milese»: la salsa è segreta.'], q: 'Il Milese Alghero' },
  { c: 'bere', nome: 'Maracaibo', dove: ['On the seafront, summer only', 'Sul lungomare, solo d’estate'], testo: ['On the beach, with music every day. Lively, and a remarkable sunset.', 'Sulla spiaggia, musica tutti i giorni. Vivace, con un gran tramonto.'], q: 'Maracaibo Alghero' },
  { c: 'bere', nome: 'Il Chiosco', dove: ['On the seafront, south of the old town', 'Sul lungomare, a sud del centro storico'], testo: ['Cocktails on the seafront, with the sun going down straight ahead. In the morning it does breakfast.', 'Un cocktail sul lungomare, con il sole che scende di fronte. La mattina fa le colazioni.'], q: 'Il Chiosco Lungomare Dante Alghero' },
  { c: 'bere', nome: 'Rafel', dove: ['On the beach', 'Sulla spiaggia'], testo: ['By day it’s an elegant beach bar, and at sunset it’s lovely. Some of the cocktails taste of Sardinia: myrtle, prickly pear.', 'Di giorno è un beach bar elegante, e al tramonto è bellissimo. Qualche cocktail sa di Sardegna: mirto, fico d’India.'], q: 'Rafel Restaurant Alghero' },
  { c: 'bere', nome: 'Musciora Bottega e Vineria', dove: ['Next door to Musciora, the restaurant', 'Accanto a Musciora, il ristorante'], testo: ['Natural wines, and good things to eat with them. The 2027 Slow Wine guide counts it among its 250 places to drink in Italy.', 'Vini naturali, e cose buone da mangiarci insieme. Per il 2027 la guida Slow Wine la mette fra i suoi 250 locali in Italia.'], q: 'Musciora Bottega e Vineria Alghero' },
  { c: 'bere', nome: 'Parco Sant Giulià', dove: ['Just outside town', 'Appena fuori città'], testo: ['An aperitivo in the country: a board of Sardinian cured meats and cheeses, with olive trees all around. Check the opening days before you go.', 'L’aperitivo in campagna: il tagliere sardo e gli ulivi tutt’intorno. Prima di andare controlla i giorni di apertura.'], q: 'Parco Sant Giulià Alghero' },

  { c: 'tramonti', nome: ['The Foradada viewpoint', 'Belvedere della Foradada'], dove: ['Capo Caccia, on the road to Neptune’s Grotto', 'Capo Caccia, sulla strada per le Grotte di Nettuno'], testo: ['High cliffs, the open sea and, straight ahead, the islet with a hole right through it that gives the place its name. In summer arrive early. There’s no bar, so bring what you need.', 'La falesia, il mare aperto e, di fronte, l’isolotto bucato da parte a parte che dà il nome al posto. D’estate arriva presto. Non c’è un bar: porta tu quello che ti serve.'], q: 'Belvedere Foradada Alghero' },
  { c: 'tramonti', nome: ['Sailing at sunset', 'In barca a vela al tramonto'], dove: ['From the port', 'Dal porto'], testo: ['About two hours on the bay, with the aperitivo on board. You can share the boat with others or keep it to yourselves. It goes out in season, when the sea allows.', 'Un paio d’ore nel golfo, con l’aperitivo a bordo. Puoi dividere la barca con altri o tenerla tutta per voi. Si esce in stagione, quando il mare lo permette.'], q: 'Aperitivo in barca a vela al tramonto Alghero' },
  { c: 'tramonti', nome: 'Torre del Porticciolo', dove: ['The coast to the north, about 20 km (12 mi)', 'La costa a nord, circa 20 km'], testo: ['A small bay open to the west, with a sixteenth-century watchtower at its edge. From the parking lot it’s about ten minutes on foot.', 'Una piccola baia aperta a ovest, con una torre di avvistamento del Cinquecento sul bordo. Dal parcheggio sono una decina di minuti a piedi.'], q: 'Torre del Porticciolo Alghero' },
  { c: 'tramonti', nome: 'Spiaggia della Speranza', dove: ['8 km (5 mi) south, on the road to Bosa', '8 km a sud, sulla strada per Bosa'], testo: ['Swim, eat what you’ve brought with you, and stay until it’s dark. Don’t go far out, though: there are currents.', 'Fai il bagno, mangia quello che hai portato e resta finché fa buio. Non andare troppo al largo, però: ci sono correnti.'], q: 'Spiaggia La Speranza Alghero' },

  { c: 'gelato', nome: 'Oops', dove: ['Lido, close to home', 'Zona Lido, vicino a casa'], preferito: true, testo: ['My favorite by far. Try Golostacchio, Golosa or Pino.', 'Il mio preferito in assoluto. Prova Golostacchio, Golosa o Pino.'], q: 'Oops Gelato Alghero' },
  { c: 'gelato', nome: 'Re Gelato', dove: ['Old town', 'Centro storico'], testo: ['Excellent, and in the right place for an evening walk.', 'Ottimo, e nel posto giusto se stai passeggiando.'], q: 'Re Gelato Alghero' },
  { c: 'gelato', nome: 'Ice Cream Fever', dove: ['Old town', 'Centro storico'], testo: ['Made on site. A good alternative, also in the center.', 'Artigianale. Una buona alternativa, sempre in centro.'], q: 'Ice Cream Fever Alghero' },

  { c: 'esperienze', nome: ['A day on a boat', 'Un giorno in barca'], dove: ['From the port', 'Dal porto'], preferito: true, testo: ['Probably the best thing you can do here: caves, coves, stops for a swim. Take the full day if you can.', 'Probabilmente la cosa più bella che puoi fare qui: grotte, calette, soste per il bagno. Se riesci scegli la giornata intera.'], q: 'Escursioni in barca Alghero' },
  { c: 'esperienze', nome: ['Neptune’s Grotto', 'Grotte di Nettuno'], dove: ['Capo Caccia, 24 km (15 mi)', 'Capo Caccia, 24 km'], x: -13.08, y: 1.47, testo: ['Reached by boat, or on foot down 654 steps cut into the cliff. By boat, if you can: the coast seen from the water is worth the trip.', 'Ci arrivi in barca, o a piedi per i 654 gradini nella falesia. Se puoi vai in barca: la costa vista dal mare vale da sola il viaggio.'], q: 'Grotte di Nettuno Alghero', link: [['Opening times', 'Orari ufficiali'], 'https://grottadinettuno.it'] },
  { c: 'esperienze', nome: 'Grotta Verde', dove: ['Capo Caccia', 'Capo Caccia'], testo: ['Columns and stalactites, in a cave where people lived more than seven thousand years ago. For years it was closed to the public. Now you can go in, from May to October, in small groups and only by reservation.', 'Colonne e stalattiti, in una grotta abitata già più di settemila anni fa. Per anni è rimasta chiusa al pubblico. Adesso si entra, da maggio a ottobre, in gruppi piccoli e solo su prenotazione.'], q: 'Grotta Verde Alghero', link: [['Times and booking', 'Orari e prenotazione'], 'https://www.algheroparks.it/grotta-verde/'] },
  { c: 'esperienze', nome: ['The old town and the ramparts', 'Centro storico e bastioni'], dove: ['25 minutes on foot from Via Lido 113', '25 minuti a piedi da Via Lido 113'], x: -0.06, y: 2.13, testo: ['Lanes, towers, the tiled dome of San Michele and the walk along the sea walls. Go at sunset.', 'Vicoli, torri, la cupola di maioliche di San Michele e la passeggiata sulle mura. Vacci al tramonto.'], q: 'Centro Storico Alghero' },
  { c: 'esperienze', nome: 'Punta Giglio', dove: ['Porto Conte park', 'Parco di Porto Conte'], x: -9.19, y: 0.92, testo: ['Easy trails to an old Second World War bunker, now a refuge above the cliffs.', 'Sentieri facili fino a un vecchio bunker della Seconda guerra mondiale, oggi rifugio sopra la falesia.'], q: 'Punta Giglio Alghero' },
  { c: 'esperienze', nome: 'Le Prigionette', dove: ['Porto Conte park', 'Parco di Porto Conte'], testo: ['A nature reserve where white donkeys, horses and fallow deer roam free. You go around on foot, by e-bike or in a small electric car.', 'Una riserva dove asinelli bianchi, cavalli e daini girano liberi. La visiti a piedi, in bici elettrica o con una piccola auto elettrica.'], q: 'Le Prigionette Alghero' },
  { c: 'esperienze', nome: ['Saint-Exupéry Museum', 'Museo Saint-Exupéry'], dove: ['Porto Conte, in a tower by the water', 'Porto Conte, in una torre sull’acqua'], testo: ['The author of The Little Prince was stationed here as a pilot in the spring of 1944, a few weeks before he disappeared in flight. The museum tells the story of those months.', 'L’autore del Piccolo Principe visse qui da pilota nella primavera del 1944, poche settimane prima di sparire in volo. Il museo racconta quei mesi.'], q: 'MASE Museo Antoine de Saint-Exupéry Alghero' },
  { c: 'esperienze', nome: ['Riding at Porto Ferro', 'A cavallo a Porto Ferro'], dove: ['The wild coast to the north', 'La costa selvaggia a nord'], testo: ['Along the beach, for every level. At sunset it’s another thing entirely.', 'Passeggiate in spiaggia per tutti i livelli. Al tramonto è un’altra cosa.'], q: 'Porto Ferro Alghero maneggio' },
  { c: 'esperienze', nome: ['Lake Baratz', 'Lago di Baratz'], dove: ['Behind Porto Ferro', 'Dietro Porto Ferro'], testo: ['The only natural lake in Sardinia, hidden behind the dunes. A trail takes you from the shore to Porto Ferro beach in about forty-five minutes: you swim there, not in the lake.', 'L’unico lago naturale della Sardegna, nascosto dietro le dune. Dalla riva un sentiero porta alla spiaggia di Porto Ferro in circa tre quarti d’ora: il bagno si fa lì, non nel lago.'], q: 'Lago di Baratz' },
  { c: 'esperienze', nome: ['Coral Museum', 'Museo del Corallo'], dove: ['Alghero', 'Alghero'], testo: ['The story of red coral, which is the story of this town.', 'La storia del corallo rosso, che è la storia di questa città.'], q: 'Museo Corallo Alghero' },
  { c: 'esperienze', nome: ['The coral aquarium', 'Acquario del corallo'], dove: ['Old town, in the San Giacomo tower', 'Centro storico, nella torre di San Giacomo'], testo: ['Red coral, alive, in the tower people here call the tower of the dogs. It stayed closed for the whole 2026 season because of problems with the building: make sure it has reopened before you go.', 'Il corallo rosso, vivo, nella torre che qui chiamiamo «dei cani». Nel 2026 è rimasto chiuso tutta la stagione per problemi alla torre: prima di andare controlla che abbia riaperto.'], q: 'Aquarium Rubrum Alghero', link: [['Official website', 'Sito ufficiale'], 'https://www.aquariumrubrum.it'] },
  { c: 'esperienze', nome: ['Archaeological Museum', 'Museo Archeologico'], dove: ['Old town, next to San Michele', 'Centro storico, accanto a San Michele'], testo: ['The town from the Stone Age to the Middle Ages, in three parts: the sea, the home, the sacred. It reopened in September 2026 after some work. The hours change from day to day: look them up first.', 'La città dal Neolitico al Medioevo, in tre parti: il mare, la casa, il sacro. Ha riaperto a settembre 2026 dopo i lavori. Gli orari cambiano da un giorno all’altro: guardali prima.'], q: 'Museo Archeologico della Città di Alghero', link: [['Official website', 'Sito ufficiale'], 'https://museialghero.it'] },
  { c: 'esperienze', nome: 'Nuraghe Palmavera', dove: ['Toward Porto Conte', 'Verso Porto Conte'], x: -6.0, y: -1.99, testo: ['A Bronze Age village, well preserved, a few minutes from Alghero. The guided visit takes about an hour.', 'Un villaggio nuragico ben conservato, a pochi minuti da Alghero. La visita guidata dura circa un’ora.'], q: 'Nuraghe Palmavera Alghero' },
  { c: 'esperienze', nome: 'Asinara', dove: ['From Stintino or Porto Torres, 50 km (31 mi)', 'Da Stintino o Porto Torres, 50 km'], x: -3.7, y: -54.16, testo: ['A national park on an island, with small white donkeys. It takes a full day; book in summer.', 'L’isola parco nazionale, con gli asinelli bianchi. Serve una giornata intera; d’estate va prenotata.'], q: 'Parco nazionale Asinara' },

  { c: 'nascosti', nome: 'Vasche di Ciù Peppì', dove: ['On the road to Bosa', 'Sulla strada per Bosa'], x: 1.05, y: 5.18, testo: ['Old sandstone quarries at the water’s edge, where the stone for the city was cut. Awkward to reach: closed shoes.', 'Antiche cave di arenaria a filo d’acqua, dove si tagliava la pietra per la città. Arrivarci è scomodo: scarpe chiuse.'], q: 'Vasche Ciu Peppi Alghero' },
  { c: 'nascosti', nome: ['The Lazzaretto coves', 'Calette del Lazzaretto'], dove: ['Beside Lazzaretto beach', 'Accanto al Lazzaretto'], testo: ['Small, private, beautiful. Before nine you may find one free.', 'Piccole, intime, bellissime. Prima delle nove forse ne trovi una libera.'], q: 'Calette Lazzaretto Alghero' },
  { c: 'nascosti', nome: ['The far end of Mugoni', 'La fine di Mugoni'], dove: ['Porto Conte bay', 'Baia di Porto Conte'], testo: ['The last stretch, where people don’t go. Clear water in the shade of the pines.', 'L’ultimo tratto, dove la gente non arriva. Acqua chiara all’ombra dei pini.'], q: 'Fine Mugoni Alghero' },
  { c: 'nascosti', nome: 'Grotta dei Vasi Rotti', dove: ['Capo Caccia', 'Capo Caccia'], testo: ['The Cave of the Broken Vases: from inside, its mouth frames the sea and the cliffs like a picture. It’s about twenty minutes on foot from the Foradada viewpoint, with a sheer drop beside you and a step to climb near the end. Closed shoes, no small children, and not if you’re afraid of heights. If you go for the sunset, bring a flashlight for the way back.', 'Da dentro, l’apertura incornicia il mare e la falesia come un quadro. Dal belvedere della Foradada sono una ventina di minuti a piedi, con lo strapiombo di lato e un gradino da superare verso la fine. Scarpe chiuse, niente bambini piccoli, e lascia stare se soffri di vertigini. Se vai per il tramonto, porta una torcia per il ritorno.'], q: 'Grotta dei Vasi Rotti Alghero' },
  { c: 'nascosti', nome: 'Cala Dragunara', dove: ['Capo Caccia', 'Capo Caccia'], testo: ['A tiny cove with room for twenty or thirty people, sheltered when the wind is from the north. Bring a mask: the fish come close to shore. The parking lot is small, so go early.', 'Una caletta da venti o trenta persone, riparata quando il vento viene da nord. Porta la maschera: i pesci arrivano vicino a riva. Il parcheggio è piccolo, quindi vai presto.'], q: 'Cala Dragunara Alghero' },
];

export const treGiorni = [
  { t: ['Day one: the Lido and the old town', 'Primo giorno: il Lido e la città vecchia'], r: ['Morning on the beach across the street. In the afternoon walk into town along the sea. Ramparts at sunset, dinner at Lo Romanì, a gelato through the lanes.', 'Mattina in spiaggia sotto casa. Nel pomeriggio vai in centro a piedi lungo il mare. Bastioni al tramonto, cena da Lo Romanì, un gelato tra i vicoli.'] },
  { t: ['Day two: Capo Caccia from the water', 'Secondo giorno: Capo Caccia dal mare'], r: ['A full day on a boat to Neptune’s Grotto, with stops to swim. In the evening something light: tapas at MoS or a board at Sant Miquel.', 'Una giornata intera in barca fino alle Grotte di Nettuno, con le soste per il bagno. La sera qualcosa di leggero: tapas da MoS o un tagliere da Sant Miquel.'] },
  { t: ['Day three: the beaches to the north', 'Terzo giorno: le spiagge a nord'], r: ['Le Bombarde before nine, mussels and fries at J&B. In the afternoon move to Mugoni, walk north until you find space, and stay for the sunset.', 'Alle Bombarde prima delle nove, cozze e patatine da J&B. Nel pomeriggio spostati a Mugoni, cammina verso nord finché trovi spazio e resta per il tramonto.'] },
];

export const riferimenti = [{ nome: ['Airport', 'Aeroporto'], x: -1.95, y: -6.08 }];

/* ------------------------------------------------------ gite di un giorno */

/* Distanze, date e misure controllate il 24 dicembre 2026 (Sardegna Turismo, UNESCO, parchi e comuni). Non sono consigli di Federico: sono fatti. */
export const gite = {
  id: 'gite', nome: ['Day trips', 'Gite di un giorno'],
  intro: ['Seven trips that start after breakfast and end with dinner at home.', 'Sette gite che cominciano dopo colazione e finiscono con la cena a casa.'],
  titolo: ['Day trips from Alghero', 'Gite di un giorno da Alghero'],
  apre: ['Seven trips that start after breakfast and end with dinner on your terrace. You need a car for all of them: you can rent one at the airport or in town.', 'Sette gite che cominciano dopo colazione e finiscono con la cena in terrazza. Serve la macchina per tutte: si noleggia in aeroporto o in città.'],
  scelte: [
    [['If you only have one day', 'Se hai un giorno solo'], ['Bosa, for the road as much as for the town.', 'Bosa, per la strada quanto per la città.']],
    [['With children', 'Con i bambini'], ['Asinara, for the white donkeys. Or Argentiera: a mine above, a beach below.', 'L’Asinara, per gli asinelli bianchi. Oppure l’Argentiera: sopra la miniera, sotto la spiaggia.']],
    [['When it’s windy on the coast', 'Quando sulla costa tira vento'], ['Saccargia and Santu Antine, inland.', 'Saccargia e Santu Antine, nell’interno.']],
    [['For half a day', 'Per mezza giornata'], ['Anghelu Ruju and the cellars of Sella & Mosca, next door to each other.', 'Anghelu Ruju e le cantine Sella & Mosca, una accanto all’altra.']],
  ],
  luoghi: [
    { nome: 'Bosa', dove: ['South along the coast road, about 45 km (28 mi)', 'A sud lungo la strada costiera, circa 45 km'], testo: ['Half the reason to go is the road: cliffs, empty coast and, with luck, griffon vultures overhead. Then the town, with its colored houses along the Temo and a castle begun in 1112. It’s the only town in Sardinia that grew up on a river.', 'Metà del motivo è la strada: falesie, costa vuota e, con un po’ di fortuna, i grifoni sopra la testa. Poi la città, con le case colorate lungo il Temo e un castello cominciato nel 1112. È l’unica in Sardegna cresciuta su un fiume.'], q: 'Bosa Sardegna' },
    { nome: ['Stintino and La Pelosa', 'Stintino e La Pelosa'], dove: ['North, 55 km (34 mi)', 'A nord, 55 km'], testo: ['A fishing village founded in 1885 by forty-five families who had to leave Asinara, with a museum about its tuna fishery. La Pelosa, the beach everyone has seen in photographs, is just beyond. In season you need a booking.', 'Un paese di pescatori fondato nel 1885 da quarantacinque famiglie costrette a lasciare l’Asinara, con il museo della sua tonnara. La Pelosa, la spiaggia che tutti hanno visto in fotografia, è subito dopo. In stagione serve la prenotazione.'], q: 'Stintino', link: [['Book La Pelosa', 'Prenota La Pelosa'], 'https://spiaggialapelosa.it'] },
    { nome: 'Asinara', dove: ['A national park on an island: ferry from Porto Torres, boat from Stintino', 'Il parco nazionale su un’isola: traghetto da Porto Torres, barca da Stintino'], testo: ['No private cars, and small white donkeys walking down the road. You get around by bike, by electric car, or with a guide in an off-road vehicle. The ferry from Porto Torres takes about an hour and a quarter and doesn’t take dogs; the boat from Stintino takes about twenty minutes.', 'Niente auto private, e gli asinelli bianchi che camminano per strada. Ci si muove in bici, in auto elettrica o in fuoristrada con una guida. Il traghetto da Porto Torres impiega circa un’ora e un quarto e non prende i cani; la barca da Stintino circa venti minuti.'], q: 'Parco nazionale dell’Asinara', link: [['The park’s website', 'Il sito del parco'], 'https://www.parcoasinara.org'] },
    { nome: 'Castelsardo', dove: ['Northeast, about 70 km (43 mi), just over an hour', 'A nord-est, circa 70 km, poco più di un’ora'], testo: ['A town stacked on a rock above the sea. In the Doria castle at the top there’s a museum of basket weaving, a craft people still practice here. A few minutes away, by the road, stands the Elephant Rock: it looks exactly like its name.', 'Un paese arrampicato su una roccia sopra il mare. In cima, nel castello dei Doria, c’è il museo dell’intreccio, un mestiere che qui si fa ancora. A pochi minuti, lungo la strada, c’è la Roccia dell’Elefante: somiglia davvero al suo nome.'], q: 'Castelsardo' },
    { nome: ['Saccargia and Santu Antine', 'Saccargia e Santu Antine'], dove: ['Inland, about 45 km (28 mi) to Saccargia, 50 minutes', 'Nell’interno, circa 45 km fino a Saccargia, 50 minuti'], testo: ['A striped church alone in a valley, finished in 1116 in white limestone and black basalt, with twelfth-century frescoes inside. Farther south, at Torralba, the nuraghe of Santu Antine: a stone tower still 17 meters (57 feet) high after some 3,600 years.', 'Una chiesa a strisce sola in mezzo a una valle, finita nel 1116 in calcare bianco e basalto nero, con gli affreschi del dodicesimo secolo. Più a sud, a Torralba, il nuraghe Santu Antine: una torre di pietra ancora alta 17 metri dopo circa 3.600 anni.'], q: 'Basilica di Saccargia' },
    { nome: ['Argentiera and Porto Ferro', 'Argentiera e Porto Ferro'], dove: ['The wild coast to the northwest', 'La costa selvaggia a nord-ovest'], testo: ['A mining village that closed in 1963 and is now an open-air museum, free to visit, with a beach of clear water at its feet. On the way back stop at Porto Ferro and watch the surfers.', 'Un villaggio minerario chiuso nel 1963 e oggi museo a cielo aperto, gratis, con una spiaggia d’acqua chiara ai suoi piedi. Al ritorno fermati a Porto Ferro a guardare i surfisti.'], q: 'Argentiera Sardegna' },
    { nome: ['Anghelu Ruju and Sella & Mosca', 'Anghelu Ruju e Sella & Mosca'], dove: ['On the road to Porto Torres, about 10 km (6 mi)', 'Sulla strada per Porto Torres, circa 10 km'], testo: ['Thirty-eight tombs cut into the rock about five thousand years ago, on the UNESCO World Heritage list since July 2025. They were found in 1903 at the edge of the Sella & Mosca vineyards. The winery, founded in 1899, takes visitors by reservation: about an hour and a half, with a tasting of three wines.', 'Trentotto tombe scavate nella roccia circa cinquemila anni fa, patrimonio UNESCO dal luglio 2025. Furono scoperte nel 1903 ai margini delle vigne Sella & Mosca. La cantina, fondata nel 1899, si visita su prenotazione: circa un’ora e mezza, con la degustazione di tre vini.'], q: 'Necropoli di Anghelu Ruju' },
  ],
};

/* -------------------------------------------------------------- famiglie */

export const famiglie = {
  id: 'famiglie', nome: ['With children', 'Con i bambini'],
  intro: ['Which home, which beach, and what you can leave out of the suitcase.', 'Quale casa, quale spiaggia e che cosa puoi non mettere in valigia.'],
  titolo: ['Alghero with children', 'Alghero con i bambini'],
  apre: ['Shallow water across the street, an old town made for walking, gelato on the ramparts. It’s an easy place to be small.', 'Il mare basso di fronte a casa, un centro storico da girare a piedi, il gelato sui bastioni. Per chi è piccolo è un posto facile.'],
  case: [
    ['fronte', ['With small children', 'Con bambini piccoli'], ['Two real bedrooms, everything on one level, and the sand ten meters (33 feet) away, across a crosswalk.', 'Due camere vere, tutto su un piano e la sabbia a dieci metri, attraversando sulle strisce.']],
    ['sopra', ['From about six years old', 'Dai sei anni circa'], ['The two beds up on the loft feel like a den. The ladder is steep, though: below six, choose Fronte Mare.', 'I due letti sul soppalco sembrano un rifugio. La scala però è ripida: sotto i sei anni scegli Fronte Mare.']],
    ['attico', ['If there are five or six of you', 'Se siete in cinque o sei'], ['Three bedrooms, two bathrooms and a terrace of 100 m² (1,080 sq ft). It’s six floors up, so keep an eye on the little ones out there.', 'Tre camere, due bagni e 100 m² di terrazza. È al sesto piano: fuori, i più piccoli vanno tenuti d’occhio.']],
  ],
  insieme: ['Two families? Take Fronte Mare and Sopra il Mare, one above the other in the same building: they sleep eight.', 'Siete due famiglie? Prendete Fronte Mare e Sopra il Mare, una sopra l’altra nello stesso palazzo: otto posti letto.'],
  valigia: [
    ['Bed linen and bath towels, in every home', 'Lenzuola e asciugamani, in tutte le case'],
    ['Beach towels and a beach umbrella, in every home', 'Teli mare e ombrellone, in tutte le case'],
    ['Half of the clothes: there’s a washing machine', 'Metà dei vestiti: c’è la lavatrice'],
    ['Baby food for the whole week: the kitchen is complete, and there’s a supermarket 200 meters (650 feet) from Via Lido 113', 'Le pappe per tutta la settimana: la cucina è completa e c’è un supermercato a 200 metri da Via Lido 113'],
    ['The travel crib: there’s a crib already, just tell Federico when you book', 'Il lettino da viaggio: la culla c’è, basta dirlo a Federico quando prenoti'],
    ['The stroller and the car seat: you can rent them in Alghero', 'Passeggino e seggiolino: ad Alghero si noleggiano'],
  ],
  spiagge: [
    ['Spiaggia del Lido', ['Shallow for tens of meters, with lifeguards and loungers to rent in season. When someone gets tired, home is across the street.', 'Fondale basso per decine di metri, bagnini e lettini a noleggio in stagione. Quando qualcuno è stanco, casa è dall’altra parte della strada.']],
    ['Maria Pia', ['White sand and a pine wood right behind it: real shade for the afternoon nap.', 'Sabbia bianca e la pineta subito dietro: ombra vera per il riposino.']],
    ['Mugoni', ['A wide, sheltered bay with calm water. It’s 16 km (10 mi) by car, and worth it.', 'Una baia grande e riparata, con l’acqua calma. Sono 16 km di macchina, e ne vale la pena.']],
  ],
  fuori: [
    [['Neptune’s Grotto, by boat', 'Le Grotte di Nettuno, in barca'], ['Forty minutes along the cliffs, then the cave. With children, take the boat: on foot it’s 654 steps down, and then back up.', 'Quaranta minuti lungo la falesia, poi la grotta. Con i bambini vai in barca: a piedi sono 654 gradini in discesa, e poi in salita.']],
    [['A village 3,500 years old', 'Un villaggio di 3.500 anni fa'], ['The nuraghe of Palmavera, a few minutes from Alghero. The guided visit takes about an hour.', 'Il nuraghe Palmavera, a pochi minuti da Alghero. La visita guidata dura circa un’ora.']],
    [['The white donkeys', 'Gli asinelli bianchi'], ['On the island of Asinara they walk around free. It takes a full day.', 'All’Asinara girano liberi. Serve una giornata intera.']],
  ],
  domande: [
    { d: ['Do children pay the tourist tax?', 'I bambini pagano l’imposta di soggiorno?'], r: ['Not under 12. Everyone else pays €2 per night, for the first seven nights ({anno} rate).', 'Sotto i 12 anni no. Gli altri pagano 2 € a notte, per le prime sette notti (tariffa {anno}).'] },
    { d: ['Do we need a car seat?', 'Serve il seggiolino in macchina?'], r: ['Yes. In Italy it’s compulsory for children shorter than 150 cm (4 ft 11 in). Ask the rental company for one when you book the car.', 'Sì, è obbligatorio per chi è più basso di 150 cm. Chiedilo al noleggio quando prenoti la macchina.'] },
    { d: ['When is the sea warm enough for children?', 'Quando il mare è abbastanza caldo per i bambini?'], r: ['From June to September. The average is between 73 and 79°F (23 to 26°C).', 'Da giugno a settembre. In media sta tra 23 e 26 gradi.'] },
    { d: ['Do the homes have a crib or a high chair?', 'In casa ci sono la culla e il seggiolone?'], r: ['Yes. There’s a crib for all five homes, and a high chair at Fronte Mare, Sopra il Mare, Sky Suite and Sea Suite. Write to me before you book, with the children’s ages, and I’ll have everything ready.', 'Sì. La culla c’è per tutte e cinque le case, il seggiolone a Fronte Mare, Sopra il Mare, Sky Suite e Sea Suite. Scrivimi prima di prenotare, con l’età dei bambini: ti faccio trovare tutto pronto.'] },
  ],
};

/* ------------------------------------------------------------ dove dormire */

/* Fatti, non consigli di Federico: strade e distanze da OpenStreetMap, a piedi 80 metri al minuto; ZTL, Fertilia, autobus e parco dalle pagine
   ufficiali e dalle guide locali. Controllati il 26 dicembre 2026.
   Di ogni zona: com'è, per chi va bene, che cosa sapere prima, e nella tabella quanto distano spiaggia e centro e se serve la macchina.
   x,y sulla mappa della città (disegni.mjs), in km da Via Lido 113: dove si scrive il nome, sull'acqua. */
export const zone = {
  id: 'zone', nome: ['Where to stay', 'Dove dormire'], aggiornata: '2026-12-26',
  intro: ['Six areas, from the beach to the old town, and who each one suits.', 'Sei zone, dalla spiaggia al centro storico, e per chi va bene ognuna.'],
  titolo: ['Where to stay in Alghero', 'Dove dormire ad Alghero'],
  apre: ['If you’re coming for the sea, stay on the Lido; if you’re coming for the evenings, stay in the old town. They’re twenty-five minutes apart on foot, along the water, and in between there’s the marina, handy for both. South of the walls there’s the rocky seafront, a few minutes from the lanes. Fertilia and Porto Conte are farther out, and there you’ll want a car. Our five homes are in three of these areas. I’ll tell you about the others too: the right one for you may be one of those.', 'Se vieni per il mare dormi al Lido, se vieni per le sere dormi nel centro storico. Fra l’uno e l’altro ci sono venticinque minuti a piedi, lungo l’acqua, e in mezzo c’è il porto, comodo per tutti e due. A sud delle mura c’è il lungomare di scogli, a pochi minuti dai vicoli. Fertilia e Porto Conte sono più lontane, e lì conviene avere la macchina. Le nostre cinque case stanno in tre di queste zone. Le altre te le racconto lo stesso: magari quella giusta per te è un’altra.'],
  scelte: [
    [['With small children', 'Con bambini piccoli'], ['The Lido. The sand starts across the road, and the water stays shallow for tens of meters.', 'Il Lido. La sabbia comincia dall’altra parte della strada, e il fondale resta basso per decine di metri.']],
    [['Without a car', 'Senza macchina'], ['The Lido, the marina or the old town. From all three you walk to a beach, to dinner and to the boats for Neptune’s Grotto.', 'Il Lido, il porto o il centro storico. Da tutti e tre vai a piedi in spiaggia, a cena e alle barche per le Grotte di Nettuno.']],
    [['For the evenings', 'Per uscire la sera'], ['The old town, or just outside it: from the marina and from the southern seafront it’s about ten minutes on foot.', 'Il centro storico, o appena fuori: dal porto e dal lungomare a sud sono una decina di minuti a piedi.']],
    [['For silence', 'Per il silenzio'], ['Porto Conte, with a car: pine woods, cliffs and a nature park all around.', 'Porto Conte, con la macchina: intorno ci sono pinete, falesie e un parco naturale.']],
    [['With an early flight', 'Se hai il volo presto'], ['Fertilia is the closest to the airport. From the Lido it’s fifteen minutes by car.', 'Fertilia è la più vicina all’aeroporto. Dal Lido sono quindici minuti di macchina.']],
  ],
  elenco: [
    {
      id: 'lido', nome: ['The Lido', 'Il Lido'], corto: ['Lido', 'Lido'], x: -0.3, y: 0.42,
      spiaggia: ['Across the road', 'Dall’altra parte della strada'], centro: ['25 minutes on foot', '25 minuti a piedi'], auto: ['Not needed', 'Non serve'],
      testo: ['It’s the town’s own beach: more than a kilometer (0.6 mi) of pale sand and, right behind it, a road with homes, gelato shops, restaurants and a supermarket. In the morning you cross over and you’re in the water. In the evening you eat on the beach, or walk along the sea to the old town: two kilometers (1.2 mi), twenty-five minutes.', 'È la spiaggia della città: più di un chilometro di sabbia chiara e, subito dietro, una strada con case, gelaterie, ristoranti e un supermercato. La mattina attraversi e sei in acqua. La sera ceni sulla spiaggia, o cammini lungo il mare fino al centro storico: due chilometri, venticinque minuti.'],
      scegli: ['you’d like to go in the water more than once a day, or you’re traveling with children.', 'vuoi scendere in acqua più volte al giorno, o viaggi con i bambini.'],
      sappi: ['in August the beach fills up. And the old town isn’t around the corner: it’s a walk.', 'ad agosto la spiaggia si riempie. E il centro storico non è dietro l’angolo: è una passeggiata.'],
      case: ['fronte', 'sopra'],
    },
    {
      id: 'porto', nome: ['Between the marina and the Lido', 'Fra il porto e il Lido'], corto: ['Marina', 'Porto'], x: -0.88, y: 1.5,
      spiaggia: ['5 minutes on foot', '5 minuti a piedi'], centro: ['About 10 minutes on foot', 'Una decina di minuti a piedi'], auto: ['Not needed', 'Non serve'],
      testo: ['It’s the middle way, in every sense. On one side the docks of the marina and the old town, about ten minutes away; on the other Lido beach, five. The boats to Neptune’s Grotto leave from the port too. Once you’ve arrived, the car can stay where it is.', 'È la via di mezzo, in tutti i sensi. Da una parte i pontili del porto turistico e il centro storico, a una decina di minuti; dall’altra la spiaggia del Lido, a cinque. Dal porto partono anche le barche per le Grotte di Nettuno. La macchina, una volta arrivati, può restare ferma.'],
      scegli: ['there are two of you and you’d like to do everything on foot.', 'siete in due e volete fare tutto a piedi.'],
      sappi: ['you see the sea from above, over the marina and the palms. For the sand there are those five minutes.', 'il mare lo vedi dall’alto, sopra il porto e le palme. Per la sabbia ci sono quei cinque minuti.'],
      case: ['sky', 'sea'],
    },
    {
      id: 'centro-storico', nome: ['The old town', 'Il centro storico'], corto: ['Old town', 'Centro storico'], x: -0.5, y: 2.24,
      spiaggia: ['About 10 minutes on foot', 'Una decina di minuti a piedi'], centro: ['You’re in it', 'Ci sei già'], auto: ['Not needed, and it can’t enter the lanes', 'Non serve, e nei vicoli non entra'],
      testo: ['Lanes, towers, churches and ramparts over the sea: it’s the oldest part of Alghero, and the liveliest in the evening. Dinner is downstairs and the sunset is at the end of the street. What it doesn’t have is sand: the nearest beach is outside the walls, about ten minutes on foot. And the lanes are a restricted traffic zone, the ZTL: only cars with a permit go in, so ask where to leave yours before you book.', 'Vicoli, torri, chiese e bastioni sul mare: è la parte più antica di Alghero, e la più viva la sera. Hai i ristoranti sotto casa e il tramonto in fondo alla via. La sabbia invece non c’è: la spiaggia più vicina è fuori dalle mura, a una decina di minuti a piedi. E nei vicoli c’è la ZTL: entra solo chi ha il permesso, quindi chiedi dove si lascia la macchina prima di prenotare.'],
      scegli: ['you’re coming for the dinners, the walks and the photographs.', 'vieni per le cene, le passeggiate e le fotografie.'],
      sappi: ['in summer people stay out late, and in the lanes you hear everything.', 'd’estate si resta fuori fino a tardi, e nei vicoli si sente tutto.'],
      vicine: ['We have no homes here. The closest are {attico}, seven minutes away on foot, and {sky} and {sea}, about ten.', 'Qui non abbiamo case. Le più vicine sono {attico}, a sette minuti a piedi, e {sky} e {sea}, a una decina.'],
    },
    {
      id: 'lungomare', nome: ['The seafront, south of the walls', 'Il lungomare, a sud delle mura'], corto: ['Seafront', 'Lungomare'], x: 0.0, y: 3.12,
      spiaggia: ['5 minutes to a small cove, 20 to the Lido', '5 minuti a una piccola cala, 20 al Lido'], centro: ['Under 10 minutes on foot', 'Meno di 10 minuti a piedi'], auto: ['Not needed', 'Non serve'],
      testo: ['Past the walls the Lungomare Dante begins: rocks, benches, and the sun going down straight ahead. It’s real town, with everyday shops and streets, and the old town is less than ten minutes away on foot. For a quick swim there’s a small sandy cove. For the big beach, the Lido, it’s twenty minutes on foot.', 'Passate le mura comincia il lungomare Dante: scogli, panchine e il sole che scende di fronte. È città vera, con i negozi e le strade di tutti i giorni, e il centro storico è a meno di dieci minuti a piedi. Per un bagno veloce c’è una piccola cala di sabbia. Per la spiaggia grande, quella del Lido, sono venti minuti a piedi.'],
      scegli: ['there are five or six of you and you need space, or you want to be in town with the sea at the end of the street.', 'siete in cinque o sei e vi serve spazio, o volete stare in città con il mare in fondo alla via.'],
      sappi: ['the coast here is rock, not sand. You leave the car on the street nearby, for free.', 'qui la costa è di scogli, non di sabbia. La macchina si lascia in strada, gratis, nelle vie intorno.'],
      case: ['attico'],
    },
    {
      id: 'fertilia', nome: 'Fertilia', corto: 'Fertilia', x: -2.25, y: -1.86, sotto: true,
      spiaggia: ['15 minutes on foot, Maria Pia', 'Un quarto d’ora a piedi, Maria Pia'], centro: ['6 km (4 mi), 10 minutes by car', '6 km, 10 minuti in macchina'], auto: ['Handy; there’s a bus too', 'Comoda; c’è anche l’autobus'],
      testo: ['A small, orderly town, founded in 1936, that grew after the war when it took in families from Istria and Dalmatia. It has its own little harbor, and Maria Pia beach is fifteen minutes away on foot. The center of Alghero is six kilometers (4 mi) away: ten minutes by car, or the airport bus, which comes by about once an hour.', 'Un paese piccolo e ordinato, fondato nel 1936 e cresciuto nel dopoguerra con gli esuli dell’Istria e della Dalmazia. Ha il suo porticciolo, e la spiaggia di Maria Pia è a un quarto d’ora a piedi. Il centro di Alghero è a sei chilometri: dieci minuti di macchina, o l’autobus dell’aeroporto, che passa circa ogni ora.'],
      scegli: ['you like quiet evenings, you have an early flight, or you’re aiming for Le Bombarde.', 'vuoi sere tranquille, hai un volo presto o punti alle Bombarde.'],
      sappi: ['for dinner in the old town you need the car or the bus every time.', 'per cenare in centro ogni volta serve la macchina o l’autobus.'],
    },
    {
      id: 'porto-conte', nome: 'Porto Conte', corto: 'Porto Conte', x: -3.22, y: -0.2, freccia: ['13 km (8 mi)', '13 km'],
      spiaggia: ['A few minutes by car', 'Pochi minuti in macchina'], centro: ['13 to 20 km (8 to 12 mi), up to 25 minutes by car', 'Da 13 a 20 km, fino a 25 minuti in macchina'], auto: ['You need one', 'Serve'],
      testo: ['A wide, sheltered bay inside a nature park, between Punta Giglio and Capo Caccia. There are Mugoni beach, the trails, a few hotels and not many houses. It’s the quietest place of all, and the farthest: from thirteen to twenty kilometers (8 to 12 mi) from the center, depending on where you sleep.', 'Una baia grande e riparata dentro un parco naturale, fra Punta Giglio e Capo Caccia. Ci sono la spiaggia di Mugoni, i sentieri, qualche albergo e poche case. È il posto più silenzioso di tutti, e il più lontano: da tredici a venti chilometri dal centro, secondo dove dormi.'],
      scegli: ['you’re coming for nature, snorkeling and the trails.', 'vieni per la natura, lo snorkeling e i sentieri.'],
      sappi: ['without a car you don’t get around. With one, it takes up to twenty-five minutes to reach the center.', 'senza macchina non ti muovi. Con la macchina, per il centro ci vogliono fino a venticinque minuti.'],
    },
  ],
};

/* ----------------------------------------------------------- quando venire */

/* I numeri vengono da «mesi», il consiglio da «consigliMese». Qui c'è il fatto che completa ogni mese, con un collegamento fra {a} e {b}.
   Da rivedere ogni inverno: la data di Pasqua (marzo o aprile) e il periodo di Cap d'Any. Fonti: Sardegna Turismo, AGI, L'Unione Sarda. */
export const quando = {
  id: 'quando', nome: ['When to come', 'Quando venire'], aggiornata: '2026-12-26',
  intro: ['Twelve months, each with its sea, its heat, its rain and its prices.', 'Dodici mesi, ognuno con il suo mare, il suo caldo, la sua pioggia e i suoi prezzi.'],
  titolo: ['The best time to visit Alghero', 'Quando andare ad Alghero'],
  apre: ['June and September are the best months for most people: warm sea, long days, lower prices than August. July and August are the hottest and the fullest. May and October are right if you don’t need to swim every day. From November to March Alghero goes back to being a quiet town by the sea.', 'Giugno e settembre sono i mesi migliori per quasi tutti: mare caldo, giornate lunghe e prezzi più bassi di agosto. Luglio e agosto sono i più caldi e i più pieni. Maggio e ottobre vanno bene se non ti interessa fare il bagno ogni giorno. Da novembre a marzo Alghero torna una città tranquilla sul mare.'],
  scelte: [
    [['To swim', 'Per fare il bagno'], ['From June to October. On average the sea is between 73 and 79°F (23 to 26°C).', 'Da giugno a ottobre. In media il mare sta tra 23 e 26 gradi.']],
    [['With children', 'Con i bambini'], ['From June to September: warm water, shallow at the Lido, and lifeguards in season.', 'Da giugno a settembre: acqua calda, fondale basso al Lido e bagnini in stagione.']],
    [['To walk', 'Per camminare'], ['April. Punta Giglio and Capo Caccia without the heat.', 'Aprile. Punta Giglio e Capo Caccia senza il caldo.']],
    [['To spend less', 'Per spendere meno'], ['March and April. Prices are among the lowest of the year, and lunch is already outdoors.', 'Marzo e aprile. I prezzi sono fra i più bassi dell’anno, e a pranzo si sta già fuori.']],
    [['For peace and quiet', 'Per stare tranquilli'], ['From November to February: empty ramparts and a table wherever you like.', 'Da novembre a febbraio: bastioni vuoti e un tavolo dove vuoi.']],
  ],
  mesi: [
    { testo: ['The New Year events, Cap d’Any in Catalan, go on into the first days of the month. After that the town goes back to its own rhythm.', 'Gli appuntamenti di Cap d’Any, il Capodanno in catalano, vanno avanti nei primi giorni del mese. Poi la città riprende il suo passo.'] },
    { testo: ['The sea is at its coldest of the year. There’s Carnival before Lent, and {a}the old town{b} without the crowds.', 'Il mare è al punto più freddo dell’anno. Prima della Quaresima c’è il Carnevale, e {a}il centro storico{b} si gira senza folla.'], via: ['esperienze', 'centro-storico'] },
    { testo: ['In 2027 Easter is on March 28. For Holy Week, a tradition more than five centuries old, the street lamps of the old town are wrapped in red cloth and the processions pass through the lanes.', 'Nel 2027 Pasqua è il 28 marzo. Per la Settimana Santa, una tradizione di oltre cinque secoli, i lampioni del centro storico si coprono di drappi rossi e le processioni passano per i vicoli.'] },
    { testo: ['The boats to {a}Neptune’s Grotto{b} start again, and so do the summer flights. For most people the water is still too cold.', 'Ripartono le barche per le {a}Grotte di Nettuno{b}, e anche i voli dell’estate. Per quasi tutti l’acqua è ancora troppo fredda.'], via: ['esperienze', 'grotte-di-nettuno'] },
    { testo: ['It’s a good month for the day trips: Bosa, Castelsardo, Asinara. From mid-May you {a}need a booking{b} to go into La Pelosa.', 'È un buon mese per le gite: Bosa, Castelsardo, l’Asinara. Da metà maggio per entrare alla Pelosa {a}serve la prenotazione{b}.'], via: ['spiagge', 'come-si-entra'] },
    { testo: ['The evenings are {a}the longest of the year{b}. On the night of the 23rd, for the feast of San Giovanni, bonfires are lit on the beach.', 'Le sere sono {a}le più lunghe dell’anno{b}. La notte del 23, per San Giovanni, si accendono i falò sulla spiaggia.'], via: ['tramonti', 'tramonto'] },
    { testo: ['It’s the hottest month and the driest: about two days of rain in all. For July and August write early: {a}Fronte Mare{b} is the most requested of the five homes.', 'È il mese più caldo e il più asciutto: in tutto piove un paio di giorni. Per luglio e agosto conviene scrivere presto: {a}Fronte Mare{b} è la più richiesta delle cinque case.'], via: ['fronte'] },
    { testo: ['The sea is at its warmest. On the 15th, for Ferragosto, there are fireworks over the port. For {a}dinner{b}, book a few days ahead.', 'Il mare è al punto più caldo dell’anno. Il 15, per Ferragosto, ci sono i fuochi d’artificio sul porto. Per {a}cena{b} prenota con qualche giorno di anticipo.'], via: ['mangiare'] },
    { testo: ['The water cools more slowly than the air, so the swims are still long ones. When the first rain comes, keep the day for {a}a trip inland{b}.', 'L’acqua si raffredda più piano dell’aria, quindi si nuota ancora a lungo. Quando arriva la prima pioggia, tieni la giornata per {a}una gita nell’interno{b}.'], via: ['gite'] },
    { testo: ['The sea is as warm as in June. From mid-month you walk into {a}La Pelosa{b} without a booking.', 'Il mare è caldo come a giugno. Da metà mese alla {a}Pelosa{b} si entra senza prenotare.'], via: ['spiagge', 'come-si-entra'] },
    { testo: ['It’s one of the rainiest months, with about ten wet days. At the end of it the New Year events begin, Cap d’Any in Catalan, and they go on into January.', 'È uno dei mesi più piovosi, con una decina di giorni di pioggia. Alla fine cominciano gli appuntamenti di Cap d’Any, il Capodanno in catalano, e arrivano fino a gennaio.'] },
    { testo: ['There are lights in the lanes and the events of Cap d’Any. {a}Neptune’s Grotto{b} is closed on the 24th and 25th, and whenever the sea is rough.', 'Ci sono le luci nei vicoli e gli appuntamenti di Cap d’Any. Le {a}Grotte di Nettuno{b} sono chiuse il 24 e il 25, e quando il mare è mosso.'], via: ['esperienze', 'grotte-di-nettuno'] },
  ],
  foto: { dopo: 6, nome: 'acqua' }, // una pausa a metà anno
  voli: ['From November to March there are fewer nonstop flights: {a}check them{b} before you choose your dates.', 'Da novembre a marzo i voli diretti sono meno: {a}controllali{b} prima di scegliere le date.'],
  numeri: [
    [['The sea', 'Il mare'], ['The average of five recent years, 2022 to 2026, measured by satellite off Alghero (NOAA). Near the shore, on summer afternoons, it’s often warmer.', 'La media di cinque anni recenti, dal 2022 al 2026, misurata dal satellite davanti ad Alghero (NOAA). Vicino a riva, nei pomeriggi d’estate, spesso è più caldo.']],
    [['Highs and rain', 'Massime e pioggia'], ['From the weather station at Alghero airport: average daily highs from 2021 to 2025, and days with at least one millimeter of rain from 2011 to 2020.', 'Dalla stazione meteo dell’aeroporto di Alghero: la media delle massime di ogni giorno dal 2021 al 2025, e i giorni con almeno un millimetro di pioggia dal 2011 al 2020.']],
    [['The sunset', 'Il tramonto'], ['Calculated for Alghero on the 15th of each month.', 'Calcolato per Alghero, il 15 di ogni mese.']],
    [['The price', 'Il prezzo'], ['The lowest of that month among the five homes, for one night, everything included.', 'Il più basso di quel mese fra le cinque case, per una notte, tutto compreso.']],
  ],
};

/** Tutte le pagine della guida, nell'ordine dell'indice: da qui le prendono menu, piede, indice, dati per Google e testi per gli assistenti */
export const guida = [...temi, gite, famiglie, zone, quando];
/** Quelle fatte di posti, con l'elenco e il collegamento alla mappa */
export const conPosti = [...temi, gite];
/** Quanti posti diversi: Rafel e Il Chiosco stanno in più di una pagina, e si contano una volta sola */
export const quantiPosti = new Set(luoghi.map((x) => (Array.isArray(x.nome) ? x.nome[0] : x.nome))).size;

/* -------------------------------------------------------------- aperture */

const dallaCasa = (id, nome) => [casa[id].cartella, nome, casa[id].spazi.flatMap((s) => s.foto).find(([n]) => n === nome)[1]];

/**
 * La foto con cui si apre ogni pagina: cartella, nome, che cosa si vede. Sono tutte fotografie vere delle case e di Alghero.
 * Al telefono se ne usa un ritaglio in piedi, foto/grandi/<pagina>, o quello scritto in «alta»: li prepara foto.py.
 * chiara: il cielo è quasi bianco, e il titolo ci sta sopra in blu. Nelle altre il titolo è bianco, in basso.
 * dove: quale parte resta in vista quando lo schermo è più basso della foto, se non va bene quella di tutte.
 * scheda: un ritaglio diverso per la scheda della guida, dove il nome sta in basso.
 */
export const aperture = {
  prenota: { foto: dallaCasa('fronte', 'terrazza-mare-2') },
  info: { foto: dallaCasa('fronte', 'soggiorno-vista-mare') },
  chi: { foto: ['loft', 'bancone-mare', ['A table laid on the terrace of Sopra il Mare, with the bay of Alghero behind it', 'La tavola apparecchiata sulla terrazza di Sopra il Mare, con il golfo di Alghero dietro']] },
  guida: { foto: ['fronte-mare', 'vista-alghero', ['The old town of Alghero across the water, with the bell tower of the cathedral', 'La città vecchia di Alghero oltre l’acqua, con il campanile della cattedrale']], chiara: true },
  spiagge: { foto: ['alghero', 'lido', ['Lido beach and the bay of Alghero from above', 'La spiaggia del Lido e il golfo di Alghero dall’alto']], alta: 'lido' },
  mangiare: { foto: dallaCasa('sky', 'tavolo-dettaglio') },
  colazione: { foto: ['sea-suite', 'cucina-terrazza', ['Croissants, fruit and strawberries on the table of the Sea Suite, with the sea beyond the terrace', 'Cornetti, frutta e fragole sul tavolo della Sea Suite, con il mare oltre la terrazza']], chiara: true, dove: '50% 93%' },
  bere: { foto: ['sea-suite', 'spumante', ['Sparkling rosé from Alghero, two glasses and a bowl of strawberries on the terrace of the Sea Suite', 'Uno spumante rosé di Alghero, due calici e una ciotola di fragole sulla terrazza della Sea Suite']], dove: '50% 12%' },
  tramonti: { foto: ['alghero', 'capo-caccia', ['Capo Caccia from the terrace of Fronte Mare, in Alghero: the sun goes down on that side', 'Capo Caccia dalla terrazza di Fronte Mare, ad Alghero: il sole scende da quella parte']], dove: '50% 42%' },
  gelato: { foto: ['alghero', 'palme', ['Palms by the sea in Alghero, with the town across the water', 'Le palme sul mare di Alghero, con la città dall’altra parte dell’acqua']], chiara: true },
  esperienze: { foto: ['alghero', 'citta-vecchia', ['The old town of Alghero across the water, with the bell tower of the cathedral', 'La città vecchia di Alghero oltre l’acqua, con il campanile della cattedrale']], chiara: true },
  nascosti: { foto: ['alghero', 'acqua', ['The water off the Lido in Alghero, seen from above', 'L’acqua davanti al Lido di Alghero, vista dall’alto']] },
  gite: { foto: dallaCasa('attico', 'terrazza-sedie') },
  famiglie: { foto: ['fronte-mare', 'cameretta-2', ['The bunk bed in the second bedroom of Fronte Mare', 'Il letto a castello nella seconda camera di Fronte Mare']] },
  zone: { foto: ['alghero', 'citta-dal-lido', ['The old town and the port of Alghero across the bay, seen from the Lido', 'Il centro storico e il porto di Alghero oltre il golfo, visti dal Lido']], scheda: 'citta-vicina', chiara: true, dove: '50% 88%' },
  quando: { foto: ['alghero', 'spiaggia-e-mare', ['Lido beach on a spring day: pale sand, turquoise water and the islet with the lighthouse', 'La spiaggia del Lido in un giorno di primavera: sabbia chiara, acqua turchese e l’isolotto con il faro']], chiara: true, dove: '50% 74%' },
};
