/**
 * Dati strutturati (schema.org) per Google e per gli assistenti AI.
 * I nomi dei servizi sono quelli in inglese previsti da Google per le case vacanza.
 * I voti non ci sono di proposito: Google non accetta recensioni scritte dal sito su se stesso.
 */
import { sito, case_, elencoCase, altre, domande, luoghi } from './dati.mjs';

const U = sito.url;
const FED = { '@type': 'Person', '@id': `${U}/#federico`, name: 'Federico', url: `${U}/chi-sono`, telephone: sito.tel, email: sito.email };

const indirizzo = { '@type': 'PostalAddress', streetAddress: sito.via, addressLocality: sito.citta, postalCode: sito.cap, addressRegion: sito.provincia, addressCountry: 'IT' };
const url = (p) => (p.file === 'index' ? `${U}/` : `${U}/${p.file}`);
const immagine = (c, n) => `${U}/images/${c}/${n}.webp`;

function attivita() {
  return {
    '@type': 'LodgingBusiness',
    '@id': `${U}/#attivita`,
    name: sito.nome,
    description: 'Due appartamenti in affitto per vacanza in Via Lido 113 ad Alghero, a 10 metri dalla spiaggia del Lido, prenotabili direttamente dal proprietario.',
    url: `${U}/`,
    telephone: sito.tel,
    email: sito.email,
    image: [`${U}/images/og/alghero.jpg`, immagine('loft', 'terrazza-vista-mare'), immagine('fronte-mare', 'hero-terrazza')],
    address: indirizzo,
    geo: { '@type': 'GeoCoordinates', latitude: sito.lat, longitude: sito.lon },
    priceRange: '€80–€500 a notte',
    currenciesAccepted: 'EUR',
    checkinTime: '15:00',
    checkoutTime: '10:00',
    petsAllowed: true,
    founder: { '@id': `${U}/#federico` },
    containsPlace: elencoCase.map((c) => ({ '@id': `${U}/${c.slug}#casa` })),
  };
}

function casa(c) {
  const foto = c.stanze.flatMap((s) => s.foto).map(([n]) => immagine(c.cartella, n));
  const servizi = [
    ['ac', true], ['wifi', true], ['balcony', true], ['beachAccess', true], ...(c.id === 'fronte' ? [['childFriendly', true]] : []),
    ['internetType', 'Free'], ['parkingType', 'Free'], ['licenseNum', c.cin],
  ].map(([name, value]) => ({ '@type': 'LocationFeatureSpecification', name, value }));
  return {
    '@type': 'VacationRental',
    '@id': `${U}/${c.slug}#casa`,
    additionalType: 'Apartment',
    identifier: c.cin,
    name: c.nome,
    description: c.sintesi,
    url: `${U}/${c.slug}`,
    image: foto,
    address: indirizzo,
    latitude: sito.lat,
    longitude: sito.lon,
    telephone: sito.tel,
    priceRange: `€${c.prezzi[3]}–€${c.prezzi[8]} a notte`,
    checkinTime: '15:00',
    checkoutTime: '10:00',
    petsAllowed: true,
    parentOrganization: { '@id': `${U}/#attivita` },
    containsPlace: {
      '@type': 'Accommodation',
      additionalType: 'EntirePlace',
      floorLevel: String(c.piano),
      floorSize: { '@type': 'QuantitativeValue', value: c.mq, unitCode: 'MTK' },
      occupancy: { '@type': 'QuantitativeValue', value: c.posti },
      numberOfBedrooms: c.camere,
      numberOfBathroomsTotal: c.bagni,
      bed: c.letti.map(([typeOfBed, numberOfBeds]) => ({ '@type': 'BedDetails', typeOfBed, numberOfBeds })),
      amenityFeature: servizi,
    },
  };
}

const briciole = (voci) => ({
  '@type': 'BreadcrumbList',
  itemListElement: voci.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(item ? { item } : {}) })),
});

const TIPI = { spiagge: 'Beach', mangiare: 'Restaurant', bere: 'BarOrPub', gelato: 'IceCreamShop', nascosti: 'TouristAttraction', esperienze: 'TouristAttraction' };

export function datiStrutturati(k, p, PAGINE) {
  const u = url(PAGINE[k]);
  const pagina = {
    '@type': { info: 'FAQPage', chi: 'ProfilePage', case: 'CollectionPage' }[k] || 'WebPage',
    '@id': `${u}#pagina`, url: u, name: p.titolo, description: p.descrizione, inLanguage: 'it', isPartOf: { '@id': `${U}/#sito` }, dateModified: sito.aggiornato,
  };
  const grafo = [
    { '@type': 'WebSite', '@id': `${U}/#sito`, url: `${U}/`, name: sito.nome, inLanguage: 'it', publisher: { '@id': `${U}/#attivita` } },
    attivita(),
    FED,
    pagina,
  ];
  const casaU = `${U}/`;
  if (k === 'home') grafo.push(...elencoCase.map(casa));
  if (k === 'fronte' || k === 'sopra') {
    grafo.push(casa(case_[k]), briciole([['Home', casaU], ['Le case', `${U}/case-vacanze-alghero`], [case_[k].nome]]));
    pagina.mainEntity = { '@id': `${U}/${case_[k].slug}#casa` };
  }
  if (k === 'prenota') {
    grafo.push(briciole([['Home', casaU], ['Date e prezzi']]));
    pagina.about = elencoCase.map((c) => ({ '@id': `${U}/${c.slug}#casa` }));
    grafo.push(...elencoCase.map(casa));
  }
  if (k === 'guida') {
    grafo.push(briciole([['Home', casaU], ['Guida di Alghero']]), {
      '@type': 'ItemList', name: 'I posti di Alghero consigliati da Federico', numberOfItems: luoghi.length,
      itemListElement: luoghi.map((l, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': TIPI[l.c], name: l.nome, description: l.testo, address: { '@type': 'PostalAddress', addressRegion: 'SS', addressCountry: 'IT' } } })),
    });
    pagina.author = { '@id': `${U}/#federico` };
  }
  if (k === 'info') {
    pagina.mainEntity = domande.flatMap((g) => g.voci).map(([d, r]) => ({ '@type': 'Question', name: d, acceptedAnswer: { '@type': 'Answer', text: r } }));
    grafo.push(briciole([['Home', casaU], ['Domande']]));
  }
  if (k === 'case') {
    grafo.push(briciole([['Home', casaU], ['Le case']]), ...elencoCase.map(casa), {
      '@type': 'ItemList', name: 'Case vacanza ad Alghero',
      itemListElement: [...elencoCase.map((c) => ({ url: `${U}/${c.slug}`, name: c.nome })), ...altre.map((a) => ({ url: `${U}/${a.slug}`, name: a.nome }))].map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })),
    });
  }
  if (k === 'chi') {
    pagina.mainEntity = { '@id': `${U}/#federico` };
    grafo.push(briciole([['Home', casaU], ['Chi sono']]));
  }
  return { '@context': 'https://schema.org', '@graph': grafo };
}
