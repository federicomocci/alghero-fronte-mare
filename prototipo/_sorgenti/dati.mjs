/**
 * Tutti i dati e i testi del sito, in un posto solo e in due lingue.
 * Da qui nascono pagine, calendario, dati per Google e testi per gli assistenti AI.
 * Ogni testo è una coppia [inglese, italiano].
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
  voto: 4.94,
  recensioni: 218,
  aggiornato: '2026-12-24',
};

/* Le regole di prezzo che la pagina racconta. Lo sconto su Airbnb lo toglie il server: se cambia qui, va cambiato anche SCONTO in api/_prezzi.mjs (le prove controllano). */
export const regolePrezzo = {
  sconto: 10, // % in meno della stessa notte su Airbnb
  minNotti: 3,
  settimana: 10, // sconto in % sul totale da 7 notti in su, come quello che Airbnb applica da solo
  acconto: 30, // % per confermare
};

/* ------------------------------------------------------------------ case */

export const case_ = [
  {
    id: 'fronte',
    slug: 'lido-113-fronte-mare',
    cartella: 'fronte-mare',
    nome: 'Fronte Mare',
    lido: true,
    posti: 4, camere: 2, bagni: 1, piano: 2, mq: 65, terrazza: 12,
    via: 'Via Lido 113',
    cin: 'IT090003B4000F3434',
    voto: 4.99, recensioni: 108,
    letti: [['Double', 1], ['Bunk bed', 1]],
    apertura: 'terrazza-mare-2',
    og: 'fronte-mare',
    sotto: ['Two floors up, straight over the sand.', 'Due piani sopra la sabbia.'],
    piani: ['Two floors up', 'Secondo piano'],
    sintesi: [
      'Fronte Mare is a two-bedroom apartment for four at Via Lido 113 in Alghero, Sardinia, ten meters (33 feet) from the beach. It has a 12 m² (130 sq ft) sea-facing terrace, one bathroom, 65 m² (700 sq ft) of space and a private parking space in the building. Minimum stay three nights.',
      'Fronte Mare è un appartamento con due camere per quattro persone in Via Lido 113 ad Alghero, a 10 metri dalla spiaggia. Ha una terrazza di 12 m² sul mare, un bagno, 65 m² di spazio e il posto auto privato nel palazzo. Soggiorno minimo tre notti.',
    ],
    intro: [
      'You see the water from the sofa. Slide the door open and you hear it too. A terrace with a table for four, a red lighthouse on its islet, and Capo Caccia closing the horizon.',
      'Il mare lo vedi dal divano. Apri la porta finestra e lo senti. Una terrazza con il tavolo per quattro, un faro rosso sul suo isolotto e Capo Caccia che chiude l’orizzonte.',
    ],
    scegli: ['you’re traveling with small children, or you’d like two real bedrooms.', 'viaggi con bambini piccoli, o vuoi due camere vere.'],
    sappi: ['it’s the most requested of the five. For July and August, write early.', 'è la più richiesta delle cinque. Per luglio e agosto conviene scrivere presto.'],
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
          ['hero-terrazza', ['The Fronte Mare terrace set for lunch, with Lido beach and Capo Caccia on the horizon', 'La terrazza di Fronte Mare apparecchiata, con la spiaggia del Lido e Capo Caccia all’orizzonte']],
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
        testo: ['A double bed, a built-in wardrobe, sheer curtains and air conditioning.', 'Letto matrimoniale, armadio a muro, tende chiare e aria condizionata.'],
        foto: [
          ['camera-matrimoniale-1', ['Main bedroom with sea-green walls and a double bed', 'Camera matrimoniale con pareti verde acqua']],
          ['camera-matrimoniale-2', ['Main bedroom, looking toward the living room and the sea', 'Camera matrimoniale, sul fondo il soggiorno e il mare']],
        ],
      },
      {
        nome: ['Second bedroom', 'Seconda camera'],
        testo: ['A bunk bed, a chest of drawers and its own glass door. For children, teenagers or two friends.', 'Un letto a castello, una cassettiera e la sua porta finestra. Per bambini, ragazzi o due amici.'],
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
    lido: true,
    posti: 4, camere: 1, bagni: 1, piano: 3, mq: 60,
    via: 'Via Lido 113',
    cin: 'IT090003B4000U3808',
    letti: [['Double', 1], ['Single', 2]],
    apertura: 'terrazza-vista-mare',
    og: 'loft',
    sotto: ['One floor higher, and the whole bay opens.', 'Un piano più su, e il golfo si apre tutto.'],
    piani: ['Three floors up', 'Terzo piano'],
    sintesi: [
      'Sopra il Mare is a top-floor apartment for four at Via Lido 113 in Alghero, Sardinia, ten meters (33 feet) from the beach. It has one bedroom, two single beds on an open loft, one bathroom, 60 m² (650 sq ft) of space, a terrace over the bay and a private parking space in the building. Minimum stay three nights.',
      'Sopra il Mare è un appartamento mansardato per quattro persone in Via Lido 113 ad Alghero, a 10 metri dalla spiaggia. Ha una camera matrimoniale, due letti singoli su un soppalco aperto, un bagno, 60 m² di spazio, una terrazza sul golfo e il posto auto privato nel palazzo. Soggiorno minimo tre notti.',
    ],
    intro: [
      'Blue tiles underfoot, a roof that slopes, two beds up on an open loft. Meals happen on the terrace, at a long counter that faces the water.',
      'Pavimenti blu, il tetto che scende, due letti sul soppalco. Si mangia in terrazza, a un lungo bancone rivolto verso l’acqua.',
    ],
    scegli: ['there are two of you, your children are older, or the view comes before everything else.', 'siete in due, avete ragazzi grandi, o la vista viene prima di tutto.'],
    sappi: ['the loft is reached by a steep ladder and the ceilings follow the roof. It suits children from about six.', 'al soppalco si sale con una scala ripida e i soffitti seguono il tetto. Va bene per bambini dai sei anni circa.'],
    tabella: {
      terrazza: ['A long counter over the bay', 'Un lungo bancone sul golfo'],
      letti: ['One double, two singles on the loft', 'Un matrimoniale, due singoli sul soppalco'],
    },
    spazi: [
      {
        nome: ['The terrace', 'La terrazza'],
        testo: [
          'A counter as long as the terrace, with the stools turned to the sea, and an awning for the middle of the day. From this height you look over the trees, all the way to Capo Caccia.',
          'Un bancone lungo quanto la terrazza, con gli sgabelli rivolti al mare e la tenda per le ore calde. Da quassù lo sguardo passa sopra gli alberi e arriva fino a Capo Caccia.',
        ],
        foto: [
          ['terrazza-tenda', ['The Sopra il Mare terrace with the awning open, over the bay of Alghero', 'La terrazza di Sopra il Mare con la tenda aperta sul golfo di Alghero']],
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
        foto: [['soppalco-letti', ['Two single beds on the open loft', 'Due letti singoli sul soppalco']]],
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
    posti: 2, bagni: 1, piano: 4,
    via: 'Via degli Orti 36',
    cin: 'IT090003C2000U2517',
    letti: [['Double', 1]],
    apertura: 'hero-terrazza',
    og: 'sky-suite',
    sotto: ['Four floors up, above the marina.', 'Quattro piani sopra il porto turistico.'],
    piani: ['Four floors up', 'Quarto piano'],
    sintesi: [
      'Sky Suite is a modern apartment for two at Via degli Orti 36 in Alghero, Sardinia, between the old town and Lido beach, a five-minute walk away. It has one bathroom, a full kitchen, air conditioning and a terrace over the marina and the bay. Minimum stay three nights.',
      'Sky Suite è un appartamento moderno per due in Via degli Orti 36 ad Alghero, tra il centro storico e la spiaggia del Lido, a cinque minuti a piedi. Ha un bagno, la cucina completa, l’aria condizionata e una terrazza sul porto turistico e sul golfo. Soggiorno minimo tre notti.',
    ],
    intro: [
      'The kitchen opens straight onto the terrace. From the table you follow the masts in the marina, then the bay, then the cliffs on the other side.',
      'La cucina si apre direttamente sulla terrazza. Dal tavolo segui gli alberi delle barche nel porto, poi il golfo, poi le falesie dall’altra parte.',
    ],
    scegli: ['there are two of you and you’d like the beach and the old town on foot.', 'siete in due e volete la spiaggia e il centro storico a piedi.'],
    sappi: ['parking is on the street, free, in the roads around the building.', 'si parcheggia in strada, gratis, nelle vie intorno.'],
    tabella: {
      terrazza: ['Over the marina and the bay', 'Sul porto turistico e sul golfo'],
      letti: ['One double', 'Un matrimoniale'],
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
    posti: 2, bagni: 1, piano: 3,
    via: 'Via degli Orti 36',
    cin: 'IT090003C2000U1818',
    letti: [['Double', 1]],
    apertura: 'terrazza-vista-mare',
    og: 'sea-suite',
    sotto: ['Three floors up, the sea between the palms.', 'Tre piani su, il mare tra le palme.'],
    piani: ['Three floors up', 'Terzo piano'],
    sintesi: [
      'Sea Suite is a studio for two at Via degli Orti 36 in Alghero, Sardinia, between the old town and Lido beach, a five-minute walk away. It has a double bed that folds into the wall, one bathroom, a full kitchen, air conditioning and a terrace with a view of the sea through the palms. Minimum stay three nights.',
      'Sea Suite è un monolocale per due in Via degli Orti 36 ad Alghero, tra il centro storico e la spiaggia del Lido, a cinque minuti a piedi. Ha un letto matrimoniale a scomparsa, un bagno, la cucina completa, l’aria condizionata e una terrazza con il mare tra le palme. Soggiorno minimo tre notti.',
    ],
    intro: [
      'White walls, pale wood, linen curtains. By day it’s a living room with a wooden table outside; in the evening the bed comes down from the wall.',
      'Pareti bianche, legno chiaro, tende di lino. Di giorno è un soggiorno con un tavolo di legno all’aperto; la sera il letto scende dalla parete.',
    ],
    scegli: ['there are two of you and you like things light and simple.', 'siete in due e vi piacciono le cose chiare e semplici.'],
    sappi: ['bed and living room share the same space. Parking is on the street, free, nearby.', 'letto e soggiorno sono nello stesso ambiente. Si parcheggia in strada, gratis, nelle vie intorno.'],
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
    posti: 6, camere: 3, bagni: 2, piano: 6, terrazza: 100,
    via: 'Via Kennedy 76',
    cin: 'IT090003C2SYQH3ADR',
    letti: null, // da confermare con Federico
    apertura: 'terrazza-lettini',
    og: 'attico',
    sotto: ['Six floors up, with a terrace the size of a home.', 'Sei piani su, con una terrazza grande come una casa.'],
    piani: ['Six floors up', 'Sesto piano'],
    sintesi: [
      'Attico Vista Mare is a penthouse for six at Via Kennedy 76 in Alghero, Sardinia. It has three bedrooms, two bathrooms, a full kitchen, air conditioning and a 100 m² (1,080 sq ft) terrace with loungers, an outdoor table and a view of the sea over the rooftops. Minimum stay three nights.',
      'Attico Vista Mare è un attico per sei persone in Via Kennedy 76 ad Alghero. Ha tre camere, due bagni, la cucina completa, l’aria condizionata e una terrazza di 100 m² con lettini, tavolo e vista sul mare sopra i tetti. Soggiorno minimo tre notti.',
    ],
    intro: [
      'Three bedrooms, two bathrooms, and a terrace where the day moves with the sun: coffee on one side, loungers on the other, a long table for the evening.',
      'Tre camere, due bagni e una terrazza dove la giornata segue il sole: il caffè da una parte, i lettini dall’altra, un tavolo lungo per la sera.',
    ],
    scegli: ['there are five or six of you, or you live outdoors when you travel.', 'siete in cinque o sei, o in vacanza vivete all’aperto.'],
    sappi: ['it’s in town rather than on the beach. Parking is on the street, free, nearby.', 'è in città, non sulla spiaggia. Si parcheggia in strada, gratis, nelle vie intorno.'],
    tabella: {
      terrazza: ['100 m² (1,080 sq ft), loungers and table', '100 m², lettini e tavolo'],
      letti: ['Three bedrooms for six', 'Tre camere per sei'],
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
          ['cucina-terrazza', ['Kitchen table beside the terrace door', 'Tavolo della cucina accanto alla porta della terrazza']],
        ],
      },
      {
        nome: ['Three bedrooms', 'Tre camere'],
        testo: ['White rooms under a sloping ceiling, all air-conditioned. One opens onto the terrace.', 'Stanze bianche sotto il tetto, tutte con aria condizionata. Una si apre sulla terrazza.'],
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
    ['Air conditioning', 'Aria condizionata'],
    ['Fast Wi-Fi', 'Wi-Fi veloce'],
    ['Washing machine', 'Lavatrice'],
    ['Fully equipped kitchen', 'Cucina attrezzata'],
  ],
  lido: [
    ['Private parking space in the building', 'Posto auto privato nel palazzo'],
    ['Beach towels, umbrella and chairs', 'Teli mare, ombrellone e sedie'],
  ],
  dotazioni: {
    lido: [
      ['Awning on the terrace', 'Tenda da sole in terrazza'],
      ['Moka and capsule coffee', 'Moka e caffè in capsule'],
      ['Smart TV', 'Smart TV'],
      ['Hair dryer', 'Asciugacapelli'],
      ['Cooler bag for the beach', 'Borsa frigo per la spiaggia'],
      ['Iron, on request', 'Ferro da stiro, su richiesta'],
    ],
  },
};

/* ------------------------------------------------------------- stagione */

/* Mare: medie mensili (seatemperature.org, weather-atlas.com).
   Aria: massime medie stazione Alghero Fertilia 1981-2010. */
export const mesi = [
  { n: 1, en: 'January', it: 'gennaio', mare: 14, aria: 14 },
  { n: 2, en: 'February', it: 'febbraio', mare: 13, aria: 15 },
  { n: 3, en: 'March', it: 'marzo', mare: 14, aria: 17 },
  { n: 4, en: 'April', it: 'aprile', mare: 15, aria: 20 },
  { n: 5, en: 'May', it: 'maggio', mare: 18, aria: 25 },
  { n: 6, en: 'June', it: 'giugno', mare: 22, aria: 28 },
  { n: 7, en: 'July', it: 'luglio', mare: 23, aria: 32 },
  { n: 8, en: 'August', it: 'agosto', mare: 24, aria: 32 },
  { n: 9, en: 'September', it: 'settembre', mare: 23, aria: 28 },
  { n: 10, en: 'October', it: 'ottobre', mare: 21, aria: 24 },
  { n: 11, en: 'November', it: 'novembre', mare: 19, aria: 19 },
  { n: 12, en: 'December', it: 'dicembre', mare: 16, aria: 15 },
];

/* Il consiglio di Federico per ogni mese: compare quando si scelgono le date */
export const consigliMese = [
  ['Alghero at its quietest: empty ramparts, a table wherever you like.', 'Alghero è quieta: bastioni vuoti e un tavolo dove vuoi.'],
  ['True low season. The best light for walking at Punta Giglio.', 'Fuori stagione vera. Per camminare a Punta Giglio è il momento giusto.'],
  ['First lunches outdoors. The sea is still cold, the prices are the lowest of the year.', 'Primi pranzi all’aperto. Il mare è ancora freddo, i prezzi sono i più bassi dell’anno.'],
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
export const distanzeOrti = [
  { cosa: ['Lido beach', 'Spiaggia del Lido'], quanto: ['About 5 minutes on foot', 'Circa 5 minuti a piedi'] },
  { cosa: ['Old town', 'Centro storico'], quanto: ['A short walk', 'Una passeggiata breve'] },
  { cosa: ['Alghero airport', 'Aeroporto di Alghero'], quanto: ['About 15 minutes by car', 'Circa 15 minuti in auto'] },
];
export const distanzeAttico = [
  { cosa: ['The sea and the old town', 'Il mare e il centro storico'], quanto: ['Both within easy reach', 'Comodi da raggiungere'] },
  { cosa: ['Alghero airport', 'Aeroporto di Alghero'], quanto: ['15 to 20 minutes by car', '15-20 minuti in auto'] },
];

/* ---------------------------------------------------------------- arrivare */

export const voli = {
  verificato: '2026-12-24',
  righe: [
    { da: ['New York JFK', 'New York JFK'], a: 'Olbia', chi: 'Delta', quando: ['Nonstop from May, four times a week', 'Diretto da maggio, quattro volte a settimana'] },
    { da: ['New York Newark', 'New York Newark'], a: 'Olbia', chi: 'United', quando: ['Nonstop, planned from late May 2027', 'Diretto, previsto da fine maggio 2027'] },
    { da: ['Rome Fiumicino', 'Roma Fiumicino'], a: 'Alghero', chi: 'Aeroitalia', quando: ['Nonstop, all year', 'Diretto, tutto l’anno'] },
    { da: ['Munich', 'Monaco di Baviera'], a: 'Alghero', chi: 'Discover Airlines', quando: ['Nonstop, June 4 to October 29, 2027, Mondays and Fridays', 'Diretto, dal 4 giugno al 29 ottobre 2027, lunedì e venerdì'] },
    { da: ['London Stansted', 'Londra Stansted'], a: 'Alghero', chi: 'Ryanair', quando: ['Nonstop, summer 2027', 'Diretto, estate 2027'] },
    { da: ['Amsterdam', 'Amsterdam'], a: 'Alghero', chi: 'Transavia', quando: ['Nonstop in summer 2026; 2027 dates to be confirmed', 'Diretto nell’estate 2026; date 2027 da confermare'] },
  ],
};

/* ------------------------------------------------------------ recensioni */

export const recensioni = [
  {
    id: 'matt', nome: 'Matt', da: ['Texas, USA', 'Texas, Stati Uniti'], lingua: 'en',
    breve: ['Federico may just be the nicest human on planet earth.', 'Federico potrebbe essere la persona più gentile del pianeta.'],
    originale: 'This is a wonderful place and Federico may just be the nicest human on planet earth. He welcomed us in, gave us all the recommendations we needed. The location is perfect and the private gated parking is a huge plus!',
    it: 'Un posto meraviglioso, e Federico potrebbe essere la persona più gentile del pianeta. Ci ha accolti e ci ha dato tutti i consigli che ci servivano. La posizione è perfetta e il parcheggio privato è un grande vantaggio!',
  },
  {
    id: 'marlen', nome: 'Marlén', da: ['a family of four', 'una famiglia di quattro'], lingua: 'en',
    originale: 'We, a family of four, had a fantastic time. The apartment was very well equipped with everything you need. Federico was an amazing host, friendly, helpful and easy to communicate with. We highly recommend!',
    it: 'Siamo una famiglia di quattro persone e siamo stati benissimo. L’appartamento aveva davvero tutto quello che serve. Federico è stato un padrone di casa fantastico: gentile, disponibile, facile da contattare. Lo consigliamo!',
  },
  {
    id: 'ramune', nome: 'Ramune', da: ['guest at Via Lido 113', 'ospite in Via Lido 113'], lingua: 'en',
    originale: 'Beautiful apartment, the view from the balcony is very beautiful. Everything is clean. The host is extremely friendly and helpful, very quick to respond.',
    it: 'Appartamento bellissimo, la vista dal balcone è molto bella. Tutto è pulito. Il padrone di casa è gentilissimo e disponibile, risponde subito.',
  },
  {
    id: 'phil', nome: 'Phil', da: ['Germany', 'Germania'], lingua: 'de',
    originale: 'Wir hatten einen wunderschönen Urlaub! Federico ist ein außergewöhnlicher Mensch, kümmert sich um jedes Anliegen. Die Wohnung ist sauber und hervorragend ausgestattet. Danke Federico!',
    en: 'We had a wonderful vacation! Federico is an exceptional person who takes care of every request. The apartment is clean and extremely well equipped. Thank you, Federico!',
    it: 'Una vacanza bellissima! Federico è una persona fuori dal comune, si occupa di ogni richiesta. L’appartamento è pulito e attrezzato benissimo. Grazie Federico!',
  },
];

/* --------------------------------------------------------------- domande */

export const domande = [
  {
    id: 'prenotare', gruppo: ['Booking and paying', 'Prenotare e pagare'],
    voci: [
      { id: 'come', d: ['How do I book?', 'Come si prenota?'], r: ['Choose your dates and send me the request. It reaches me as an email or a WhatsApp message, already written for you. I confirm the home and the price, usually within minutes. A 30% deposit and it’s yours.', 'Scegli le date e mandami la richiesta. Mi arriva come email o messaggio WhatsApp, già scritto. Ti confermo casa e prezzo, di solito in pochi minuti. Con il 30% di acconto è tua.'] },
      { id: 'pagare', d: ['How do I pay?', 'Come si paga?'], r: ['A 30% deposit by card or bank transfer, the balance when you arrive. Prices are in euros. If you see an amount in your own currency, it’s an estimate at the European Central Bank’s daily rate.', 'Un acconto del 30% con carta o bonifico, il saldo quando arrivi.'] },
      { id: 'compreso', d: ['What does the price include?', 'Che cosa è compreso nel prezzo?'], r: ['Final cleaning, bed linen, bath towels, air conditioning and Wi-Fi. At Via Lido 113 also a private parking space, beach towels, an umbrella and beach chairs.', 'Pulizia finale, lenzuola, asciugamani, aria condizionata e Wi-Fi. In Via Lido 113 anche il posto auto privato, i teli mare, l’ombrellone e le sedie da spiaggia.'] },
      { id: 'extra', d: ['Is there anything to pay on top?', 'Ci sono costi in più?'], r: ['Only the tourist tax of the town of Alghero, charged per person, per night. You’ll find it in my confirmation.', 'Solo l’imposta di soggiorno del Comune di Alghero, per persona e per notte. La trovi nella mia conferma.'] },
      { id: 'airbnb', d: ['Why is it less than on Airbnb?', 'Perché costa meno che su Airbnb?'], r: [`Because there’s no platform in between. Every night on this site is ${regolePrezzo.sconto}% below the same night on Airbnb, and you deal with me from the first message.`, `Perché non c’è una piattaforma in mezzo. Ogni notte su questo sito costa il ${regolePrezzo.sconto}% in meno della stessa notte su Airbnb, e parli con me dal primo messaggio.`] },
      { id: 'sicuro', d: ['Is it safe to book directly?', 'È sicuro prenotare direttamente?'], r: ['Yes. Every home is registered with the Italian Ministry of Tourism under its own code, the CIN, which you’ll find on its page, and you receive a receipt. The same homes are on Airbnb with their reviews: read them there, then write to me.', 'Sì. Ogni casa è registrata al Ministero del Turismo con il suo codice, il CIN, che trovi nella sua pagina, e ricevi regolare ricevuta. Le stesse case sono su Airbnb con le recensioni: leggile lì, poi scrivimi.'] },
      { id: 'minimo', d: ['What is the minimum stay?', 'Qual è il soggiorno minimo?'], r: [`Three nights. From seven nights the price drops by a further ${regolePrezzo.settimana}%.`, `Tre notti. Da sette notti in su il prezzo scende di un altro ${regolePrezzo.settimana}%.`] },
      { id: 'cancellare', d: ['What if I need to cancel?', 'E se devo cancellare?'], r: ['Write to me. I’m flexible and we always look for a solution, all the more if you let me know early.', 'Scrivimi. Sono flessibile e cerchiamo sempre una soluzione, soprattutto se mi avvisi con un po’ di anticipo.'] },
    ],
  },
  {
    id: 'casa', gruppo: ['The homes', 'Le case'],
    voci: [
      { id: 'quanti', d: ['How many people can you host?', 'In quanti si può dormire?'], r: ['Two in the Sky and Sea Suites, four in Fronte Mare and in Sopra il Mare, six in Attico Vista Mare. Fronte Mare and Sopra il Mare are in the same building: together they sleep eight, which works well for two families.', 'In due nelle Suite Sky e Sea, in quattro a Fronte Mare e a Sopra il Mare, in sei all’Attico Vista Mare. Fronte Mare e Sopra il Mare sono nello stesso palazzo: insieme fanno otto posti letto, comodi per due famiglie.'] },
      { id: 'bambini', d: ['Which home is best with small children?', 'Quale casa va meglio con bambini piccoli?'], r: ['Fronte Mare. It has two separate bedrooms, level floors, and the sand is ten meters away. In Sopra il Mare the loft is reached by a steep ladder, so I suggest it from about six years old.', 'Fronte Mare. Ha due camere separate, tutto su un piano, e la sabbia è a dieci metri. A Sopra il Mare si sale al soppalco con una scala ripida: la consiglio dai sei anni circa.'] },
      { id: 'animali', d: ['Can I bring my dog?', 'Posso portare il cane?'], r: ['Yes, pets are welcome in all five homes. Tell me when you book.', 'Sì, gli animali sono benvenuti in tutte e cinque le case. Dimmelo quando prenoti.'] },
      { id: 'clima', d: ['Is there air conditioning?', 'C’è l’aria condizionata?'], r: ['Yes, in every room of every home.', 'Sì, in tutte le stanze di tutte le case.'] },
      { id: 'wifi', d: ['Is there Wi-Fi?', 'C’è il Wi-Fi?'], r: ['Yes, fast and included.', 'Sì, veloce e compreso.'] },
      { id: 'portare', d: ['Do I need to bring towels or linen?', 'Devo portare lenzuola o asciugamani?'], r: ['No, you’ll find both in the home. At Via Lido 113 also beach towels, an umbrella and chairs.', 'No, trovi tutto in casa. In Via Lido 113 anche i teli mare, l’ombrellone e le sedie.'] },
      { id: 'fumo', d: ['Can I smoke?', 'Si può fumare?'], r: ['On the terrace, not indoors.', 'In terrazza, non dentro casa.'] },
      { id: 'prese', d: ['Will my chargers work?', 'Serve un adattatore per le prese?'], solo: 'en', r: ['Italy runs on 230 volts with European plugs, types C, F and L. Phone and laptop chargers only need a plug adapter.', ''] },
    ],
  },
  {
    id: 'posizione', gruppo: ['Where it is', 'Posizione'],
    voci: [
      { id: 'spiaggia', d: ['How far is the beach?', 'Quanto dista la spiaggia?'], r: ['From Fronte Mare and Sopra il Mare, ten meters (33 feet): you cross Via Lido at the crosswalk and you’re on the sand. From the Sky and Sea Suites it’s about five minutes on foot.', 'Da Fronte Mare e Sopra il Mare dieci metri: attraversi Via Lido sulle strisce e sei sulla sabbia. Dalle Suite Sky e Sea circa cinque minuti a piedi.'] },
      { id: 'parcheggio', d: ['Is there parking?', 'C’è il parcheggio?'], r: ['At Via Lido 113 you have your own space in the building’s private lot, free of charge. For the other homes, parking is free on the streets nearby.', 'In Via Lido 113 hai un posto tuo nel parcheggio privato del palazzo, gratis. Per le altre case si parcheggia gratis nelle vie intorno.'] },
      { id: 'auto', d: ['Do I need a car?', 'Serve la macchina?'], r: ['Not for the beach, groceries, restaurants or the old town: you walk. For Le Bombarde, Capo Caccia or Stintino a car is the easiest way.', 'Per la spiaggia, la spesa, i ristoranti e il centro storico no: si va a piedi. Per Le Bombarde, Capo Caccia o Stintino l’auto è il modo più comodo.'] },
      { id: 'aeroporto', d: ['How do I get there from the airport?', 'Come si arriva dall’aeroporto?'], r: ['Alghero airport (AHO) is 12 km (7.5 miles) away, 15 minutes by taxi or rental car. From Olbia (OLB), where the New York flights land, it’s about two hours by car across the island.', 'L’aeroporto di Alghero (AHO) è a 12 km, 15 minuti in taxi o in auto. Da Olbia (OLB) sono circa due ore di macchina.'] },
      { id: 'centro', d: ['How far is the old town?', 'Quanto dista il centro storico?'], r: ['Two kilometers (1.2 miles) from Via Lido 113: 25 minutes on foot, all of it along the sea.', 'Due chilometri da Via Lido 113: 25 minuti a piedi, tutti sul lungomare.'] },
      { id: 'spesa', d: ['Where do I buy groceries?', 'Dove faccio la spesa?'], r: ['There’s a supermarket 200 meters from Via Lido 113 and a pharmacy 300 meters away.', 'C’è un supermercato a 200 metri da Via Lido 113 e una farmacia a 300.'] },
      { id: 'traghetto', d: ['Can I come by ferry?', 'E se arrivo in traghetto?'], r: ['Yes. The nearest port is Porto Torres, 35 km (22 miles) away, with ferries from Genoa, Civitavecchia and Barcelona.', 'Il porto più vicino è Porto Torres, a 35 km, collegato con Genova, Civitavecchia e Barcellona.'] },
    ],
  },
  {
    id: 'arrivo', gruppo: ['Arriving and leaving', 'Arrivo e partenza'],
    voci: [
      { id: 'checkin', d: ['What time can I arrive?', 'A che ora posso arrivare?'], r: ['From 3 PM. If you’re early, leave your bags and go to the beach.', 'Dalle 15:00. Se arrivi prima, lascia i bagagli e vai in spiaggia.'] },
      { id: 'chiavi', d: ['Who gives me the keys?', 'Chi mi dà le chiavi?'], r: ['I do, in person. I show you the home and leave you my notes on Alghero.', 'Io, di persona. Ti mostro la casa e ti lascio i miei consigli su Alghero.'] },
      { id: 'checkout', d: ['What time do I leave?', 'A che ora devo lasciare la casa?'], r: ['By 10 AM. If no one is arriving that day we can move it: just ask.', 'Entro le 10:00. Se quel giorno non arriva nessuno possiamo spostare l’orario: chiedimelo.'] },
      { id: 'regole', d: ['Are there house rules?', 'Ci sono regole?'], r: ['The homes are in residential buildings: quiet at night, no parties, no smoking indoors.', 'Le case sono in palazzi dove vivono altre persone: silenzio la notte, niente feste, niente fumo in casa.'] },
    ],
  },
  {
    id: 'quando', gruppo: ['When to come', 'Quando venire'],
    voci: [
      { id: 'mese', d: ['What is the best month to visit Alghero?', 'Qual è il mese migliore per una vacanza ad Alghero?'], r: ['June and September. The sea is at 72 to 73°F (22 to 23°C), the beaches are calmer and prices are below August. May and October are lovely if you don’t need to swim every day.', 'Giugno e settembre: il mare è tra 22 e 23 gradi, le spiagge sono più tranquille e i prezzi più bassi di agosto. Maggio e ottobre sono ottimi se non ti interessa fare il bagno ogni giorno.'] },
      { id: 'bagno', d: ['When is the sea warm enough to swim?', 'Quando si può fare il bagno?'], r: ['From June to October the average sea temperature is between 70 and 75°F (21 to 24°C). In May it’s around 64°F (18°C).', 'Da giugno a ottobre la temperatura media del mare sta tra 21 e 24 gradi. A maggio è intorno ai 18.'] },
      { id: 'visto', d: ['Do Americans need a visa for Italy?', 'Serve un visto?'], solo: 'en', r: ['No, not for stays of up to 90 days in any 180-day period. ETIAS, the online travel authorization planned by the European Union, isn’t in operation yet (checked December 24, 2026).', ''] },
    ],
  },
];

/* ---------------------------------------------------------------- guida */

export const categorie = [
  { id: 'spiagge', nome: ['Beaches', 'Spiagge'], intro: ['The first one is across the street. For the others, take the car and a towel.', 'La prima è sotto casa. Per le altre servono la macchina e un telo.'] },
  { id: 'mangiare', nome: ['Restaurants', 'Mangiare'], intro: ['Places I go back to. In summer, book a few days ahead.', 'I posti dove torno. D’estate prenota con qualche giorno di anticipo.'] },
  { id: 'bere', nome: ['Aperitivo', 'Aperitivi'], intro: ['From about seven, when the light turns.', 'Dalle sette in poi, quando cambia la luce.'] },
  { id: 'gelato', nome: ['Gelato', 'Gelato'], intro: ['Three, and one clear favorite.', 'Tre, con un preferito netto.'] },
  { id: 'esperienze', nome: ['Things to do', 'Cose da fare'], intro: ['If you only have time for one, take the boat.', 'Se hai tempo per una cosa sola, prendi la barca.'] },
  { id: 'nascosti', nome: ['Quiet corners', 'Angoli quieti'], intro: ['A little harder to reach, and better for it.', 'Un po’ più scomodi da raggiungere, e per questo più belli.'] },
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
  { c: 'mangiare', nome: 'Rafel', dove: ['On the beach', 'Sulla spiaggia'], testo: ['Elegant, precise cooking, a few steps from the water. For a special evening.', 'Elegante, piatti curati, a due passi dall’acqua. Per una serata speciale.'], q: 'Rafel Restaurant Alghero' },
  { c: 'mangiare', nome: 'Nautilus', dove: ['Old town, over the marina', 'Centro storico, sul porto'], testo: ['Dinner facing the marina while the sun goes down.', 'Una cena davanti al porto mentre scende il sole.'], q: 'Nautilus Alghero' },
  { c: 'mangiare', nome: 'Cajo', dove: ['Alghero', 'Alghero'], testo: ['Sardinian flavors meet Neapolitan cooking. When you want something different.', 'Sapori sardi e cucina napoletana insieme. Se vuoi qualcosa di diverso.'], q: 'Cajo Alghero' },
  { c: 'mangiare', nome: 'MoS', dove: ['Alghero', 'Alghero'], testo: ['Very good tapas with plenty for vegetarians. An aperitivo that turns into dinner.', 'Tapas molto buone, con tanta scelta vegetariana. L’aperitivo che diventa cena.'], q: 'MoS Alghero' },
  { c: 'mangiare', nome: 'Il Piccolo Lido', dove: ['Alghero', 'Alghero'], testo: ['From pizza to more careful dishes, with good vegetarian choices. Everyone agrees on it.', 'Dalla pizza ai piatti più elaborati, con buone scelte vegetariane. Mette d’accordo tutti.'], q: 'Il Piccolo Lido Alghero' },
  { c: 'mangiare', nome: 'Il Lido', dove: ['On the beach', 'Sulla spiaggia'], testo: ['Pizza by the meter, eaten practically on the sand. Half a meter feeds two.', 'Pizza al metro, praticamente sulla sabbia. Mezzo metro basta per due.'], q: 'Il Lido Alghero' },
  { c: 'mangiare', nome: 'Alguer Mia', dove: ['Lido', 'Zona Lido'], testo: ['Good pizza, good everything else. You go for the food, not the setting.', 'Buona la pizza, buono il resto. Ci vai per il cibo, non per la posizione.'], q: 'Alguer Mia Alghero' },
  { c: 'mangiare', nome: 'Vegamare', dove: ['On the beach, summer only', 'Sulla spiaggia, solo d’estate'], testo: ['Entirely vegetarian, right on the beach.', 'Tutto vegetariano, direttamente sulla spiaggia.'], q: 'Vegamare Alghero' },

  { c: 'bere', nome: 'Prosciutteria Sant Miquel', dove: ['Old town', 'Centro storico'], testo: ['A wine bar run by a husband and wife: Sardinian sausage, ham, local cheeses.', 'Enoteca di marito e moglie: salsicce sarde, prosciutto, formaggi locali.'], q: 'Prosciutteria Sant Miquel Alghero' },
  { c: 'bere', nome: 'Riservato', dove: ['Facing the sunset, summer only', 'Davanti al tramonto, solo d’estate'], testo: ['The place to watch the sun go down with a glass in your hand.', 'Il posto per guardare il sole che scende con un bicchiere in mano.'], q: 'Riservato Alghero' },
  { c: 'bere', nome: 'Agavy', dove: ['Alghero', 'Alghero'], testo: ['Very good cocktails and an easy atmosphere. The owners are friends of mine.', 'Ottimi cocktail e atmosfera rilassata. I proprietari sono amici miei.'], q: 'Agavy Alghero' },
  { c: 'bere', nome: 'Il Milese', dove: ['Alghero', 'Alghero'], testo: ['An institution, and inexpensive. Order the “milese” focaccia: the sauce is a secret.', 'Un’istituzione, ed economico. Prendi la focaccia «il milese»: la salsa è segreta.'], q: 'Il Milese Alghero' },
  { c: 'bere', nome: 'Maracaibo', dove: ['On the seafront, summer only', 'Sul lungomare, solo d’estate'], testo: ['On the beach, with music every day. Lively, and a remarkable sunset.', 'Sulla spiaggia, musica tutti i giorni. Vivace, con un gran tramonto.'], q: 'Maracaibo Alghero' },

  { c: 'gelato', nome: 'Oops', dove: ['Lido, close to home', 'Zona Lido, vicino a casa'], preferito: true, testo: ['My favorite by far. Try Golostacchio, Golosa or Pino.', 'Il mio preferito in assoluto. Prova Golostacchio, Golosa o Pino.'], q: 'Oops Gelato Alghero' },
  { c: 'gelato', nome: 'Re Gelato', dove: ['Old town', 'Centro storico'], testo: ['Excellent, and in the right place for an evening walk.', 'Ottimo, e nel posto giusto se stai passeggiando.'], q: 'Re Gelato Alghero' },
  { c: 'gelato', nome: 'Ice Cream Fever', dove: ['Old town', 'Centro storico'], testo: ['Made on site. A good alternative, also in the center.', 'Artigianale. Una buona alternativa, sempre in centro.'], q: 'Ice Cream Fever Alghero' },

  { c: 'esperienze', nome: ['A day on a boat', 'Un giorno in barca'], dove: ['From the port', 'Dal porto'], preferito: true, testo: ['Probably the best thing you can do here: caves, coves, stops for a swim. Take the full day if you can.', 'Probabilmente la cosa più bella che puoi fare qui: grotte, calette, soste per il bagno. Se riesci scegli la giornata intera.'], q: 'Escursioni in barca Alghero' },
  { c: 'esperienze', nome: ['Neptune’s Grotto', 'Grotte di Nettuno'], dove: ['Capo Caccia, 24 km (15 mi)', 'Capo Caccia, 24 km'], x: -13.08, y: 1.47, testo: ['Reached by boat, or on foot down 654 steps cut into the cliff. By boat, if you can: the coast seen from the water is worth the trip.', 'Ci arrivi in barca, o a piedi per i 654 gradini nella falesia. Se puoi vai in barca: la costa vista dal mare vale da sola il viaggio.'], q: 'Grotte di Nettuno Alghero', link: [['Opening times', 'Orari ufficiali'], 'https://grottadinettuno.it'] },
  { c: 'esperienze', nome: ['The old town and the ramparts', 'Centro storico e bastioni'], dove: ['25 minutes on foot from Via Lido 113', '25 minuti a piedi da Via Lido 113'], x: -0.06, y: 2.13, testo: ['Lanes, towers, the tiled dome of San Michele and the walk along the sea walls. Go at sunset.', 'Vicoli, torri, la cupola di maioliche di San Michele e la passeggiata sulle mura. Vacci al tramonto.'], q: 'Centro Storico Alghero' },
  { c: 'esperienze', nome: 'Punta Giglio', dove: ['Porto Conte park', 'Parco di Porto Conte'], x: -9.19, y: 0.92, testo: ['Easy trails to an old Second World War bunker, now a refuge above the cliffs.', 'Sentieri facili fino a un vecchio bunker della Seconda guerra mondiale, oggi rifugio sopra la falesia.'], q: 'Punta Giglio Alghero' },
  { c: 'esperienze', nome: ['Riding at Porto Ferro', 'A cavallo a Porto Ferro'], dove: ['The wild coast to the north', 'La costa selvaggia a nord'], testo: ['Along the beach, for every level. At sunset it’s another thing entirely.', 'Passeggiate in spiaggia per tutti i livelli. Al tramonto è un’altra cosa.'], q: 'Porto Ferro Alghero maneggio' },
  { c: 'esperienze', nome: ['Coral Museum', 'Museo del Corallo'], dove: ['Alghero', 'Alghero'], testo: ['The story of red coral, which is the story of this town.', 'La storia del corallo rosso, che è la storia di questa città.'], q: 'Museo Corallo Alghero' },
  { c: 'esperienze', nome: 'Nuraghe Palmavera', dove: ['Toward Porto Conte', 'Verso Porto Conte'], x: -6.0, y: -1.99, testo: ['A Bronze Age village, well preserved, a few minutes from Alghero.', 'Un villaggio nuragico ben conservato, a pochi minuti da Alghero.'], q: 'Nuraghe Palmavera Alghero' },
  { c: 'esperienze', nome: 'Asinara', dove: ['From Stintino or Porto Torres, 50 km (31 mi)', 'Da Stintino o Porto Torres, 50 km'], x: -3.7, y: -54.16, testo: ['A national park on an island, with small white donkeys. It takes a full day; book in summer.', 'L’isola parco nazionale, con gli asinelli bianchi. Serve una giornata intera; d’estate va prenotata.'], q: 'Parco nazionale Asinara' },

  { c: 'nascosti', nome: 'Vasche di Ciù Peppì', dove: ['On the road to Bosa', 'Sulla strada per Bosa'], x: 1.05, y: 5.18, testo: ['Old sandstone quarries at the water’s edge, where the stone for the city was cut. Awkward to reach: closed shoes.', 'Antiche cave di arenaria a filo d’acqua, dove si tagliava la pietra per la città. Arrivarci è scomodo: scarpe chiuse.'], q: 'Vasche Ciu Peppi Alghero' },
  { c: 'nascosti', nome: ['The Lazzaretto coves', 'Calette del Lazzaretto'], dove: ['Beside Lazzaretto beach', 'Accanto al Lazzaretto'], testo: ['Small, private, beautiful. Before nine you may find one free.', 'Piccole, intime, bellissime. Prima delle nove forse ne trovi una libera.'], q: 'Calette Lazzaretto Alghero' },
  { c: 'nascosti', nome: ['The far end of Mugoni', 'La fine di Mugoni'], dove: ['Porto Conte bay', 'Baia di Porto Conte'], testo: ['The last stretch, where people don’t go. Clear water in the shade of the pines.', 'L’ultimo tratto, dove la gente non arriva. Acqua chiara all’ombra dei pini.'], q: 'Fine Mugoni Alghero' },
];

export const treGiorni = [
  { t: ['Day one: the Lido and the old town', 'Primo giorno: il Lido e la città vecchia'], r: ['Morning on the beach across the street. In the afternoon walk into town along the sea. Ramparts at sunset, dinner at Lo Romanì, a gelato through the lanes.', 'Mattina in spiaggia sotto casa. Nel pomeriggio vai in centro a piedi lungo il mare. Bastioni al tramonto, cena da Lo Romanì, un gelato tra i vicoli.'] },
  { t: ['Day two: Capo Caccia from the water', 'Secondo giorno: Capo Caccia dal mare'], r: ['A full day on a boat to Neptune’s Grotto, with stops to swim. In the evening something light: tapas at MoS or a board at Sant Miquel.', 'Una giornata intera in barca fino alle Grotte di Nettuno, con le soste per il bagno. La sera qualcosa di leggero: tapas da MoS o un tagliere da Sant Miquel.'] },
  { t: ['Day three: the beaches to the north', 'Terzo giorno: le spiagge a nord'], r: ['Le Bombarde before nine, mussels and fries at J&B. In the afternoon move to Mugoni, walk north until you find space, and stay for the sunset.', 'Alle Bombarde prima delle nove, cozze e patatine da J&B. Nel pomeriggio spostati a Mugoni, cammina verso nord finché trovi spazio e resta per il tramonto.'] },
];

export const riferimenti = [
  { nome: ['Airport', 'Aeroporto'], x: -1.95, y: -6.08 },
  { nome: ['Porto Torres', 'Porto Torres'], x: 7.38, y: -29.26 },
];
