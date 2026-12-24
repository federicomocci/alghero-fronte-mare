/**
 * Dati strutturati (schema.org) per Google e per gli assistenti AI, nella lingua della pagina.
 * I nomi dei servizi sono quelli in inglese previsti da Google per le case vacanza.
 * I voti non ci sono di proposito: Google non accetta recensioni scritte dal sito su se stesso.
 */
import { sito, case_, casa as perId, domande, luoghi } from './dati.mjs';
import { percorso } from './pagine.mjs';

const U = sito.url;
const FED = `${U}/#federico`;
const ATT = `${U}/#attivita`;
const idCasa = (c) => `${U}/${c.slug}#casa`;
const foto = (c, n) => `${U}/foto/${c}/${n}-1600.webp`;
const indirizzo = (via) => ({ '@type': 'PostalAddress', streetAddress: via, addressLocality: sito.citta, postalCode: sito.cap, addressRegion: sito.provincia, addressCountry: 'IT' });

export function datiStrutturati(k, p, l, base) {
  const i = l === 'it' ? 1 : 0;
  const t = (x) => (Array.isArray(x) ? x[i] : x);
  const _ = (en, it) => (i ? it : en);
  const url = (q) => U + percorso(q, l);
  /** Dal più basso al più alto dell'anno, di una casa o di tutte */
  const fascia = (...ids) => {
    const v = ids.flatMap((id) => [...Object.values(base.casa[id] || {}), base.massimo?.[id]]).filter(Boolean);
    return v.length ? `€${Math.min(...v)}–€${Math.max(...v)}` : undefined;
  };
  const tutte = fascia(...case_.map((c) => c.id));

  const attivita = {
    '@type': 'LodgingBusiness', '@id': ATT, name: sito.nome,
    description: _('Five sea-view homes for vacation rental in Alghero, Sardinia, booked directly with the host. Two are at Via Lido 113, ten meters (33 feet) from Lido beach.', 'Cinque case vacanza vista mare ad Alghero, in Sardegna, prenotabili direttamente. Due sono in Via Lido 113, a 10 metri dalla spiaggia del Lido.'),
    url: url('home'), telephone: sito.tel, email: sito.email, logo: `${U}/logo/simbolo-quadrato.svg`,
    image: [`${U}/icone/og-alghero.jpg`, ...case_.slice(0, 2).map((c) => foto(c.cartella, c.apertura))],
    address: indirizzo(sito.via), geo: { '@type': 'GeoCoordinates', latitude: sito.lat, longitude: sito.lon },
    ...(tutte ? { priceRange: tutte } : {}),
    currenciesAccepted: 'EUR', checkinTime: '15:00', checkoutTime: '10:00', petsAllowed: true, availableLanguage: ['en', 'it'],
    founder: { '@id': FED }, containsPlace: case_.map((c) => ({ '@id': idCasa(c) })),
  };
  const federico = { '@type': 'Person', '@id': FED, name: 'Federico', url: url('chi'), telephone: sito.tel, email: sito.email, worksFor: { '@id': ATT }, homeLocation: { '@type': 'City', name: 'Alghero' } };

  const casa = (c) => ({
    '@type': 'VacationRental', '@id': idCasa(c), additionalType: c.id === 'attico' ? 'Penthouse' : 'Apartment', identifier: c.cin,
    name: c.nome, description: t(c.sintesi), url: url(c.id),
    image: [foto(c.cartella, c.apertura), ...c.spazi.flatMap((s) => s.foto).map(([n]) => foto(c.cartella, n))],
    address: indirizzo(c.via), ...(c.lido ? { latitude: sito.lat, longitude: sito.lon } : {}),
    telephone: sito.tel, ...(fascia(c.id) ? { priceRange: fascia(c.id) } : {}),
    checkinTime: '15:00', checkoutTime: '10:00', petsAllowed: true, parentOrganization: { '@id': ATT },
    containsPlace: {
      '@type': 'Accommodation', additionalType: 'EntirePlace', floorLevel: String(c.piano),
      ...(c.mq ? { floorSize: { '@type': 'QuantitativeValue', value: c.mq, unitCode: 'MTK' } } : {}),
      occupancy: { '@type': 'QuantitativeValue', value: c.posti },
      ...(c.camere ? { numberOfBedrooms: c.camere } : {}), numberOfBathroomsTotal: c.bagni,
      ...(c.letti ? { bed: c.letti.map(([typeOfBed, numberOfBeds]) => ({ '@type': 'BedDetails', typeOfBed, numberOfBeds })) } : {}),
      amenityFeature: [['ac', true], ['wifi', true], ['balcony', true], ['washerDryer', true], ...(c.lido ? [['beachAccess', true]] : []), ...(c.id === 'fronte' ? [['childFriendly', true]] : []), ['internetType', 'Free'], ['parkingType', 'Free'], ['licenseNum', c.cin]]
        .filter(([n]) => n !== 'washerDryer').map(([name, value]) => ({ '@type': 'LocationFeatureSpecification', name, value })),
    },
  });

  const briciole = (...voci) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', url('home')], ...voci].map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, ...(item ? { item } : {}) })) });
  const LE_CASE = _('Homes', 'Le case');
  const TIPI = { spiagge: 'Beach', mangiare: 'Restaurant', bere: 'BarOrPub', gelato: 'IceCreamShop', nascosti: 'TouristAttraction', esperienze: 'TouristAttraction' };

  const pagina = {
    '@type': { info: 'FAQPage', chi: 'ProfilePage', case: 'CollectionPage' }[k] || 'WebPage',
    '@id': `${url(k)}#pagina`, url: url(k), name: p.titolo, description: p.descrizione, inLanguage: l, isPartOf: { '@id': `${U}/#sito` }, dateModified: sito.aggiornato,
  };
  const grafo = [{ '@type': 'WebSite', '@id': `${U}/#sito`, url: `${U}/`, name: sito.nome, inLanguage: ['en', 'it'], publisher: { '@id': ATT } }, attivita, federico, pagina];

  if (k === 'home' || k === 'prenota' || k === 'case') grafo.push(...case_.map(casa));
  if (perId[k]) {
    grafo.push(casa(perId[k]), briciole([LE_CASE, url('case')], [perId[k].nome]));
    pagina.mainEntity = { '@id': idCasa(perId[k]) };
  }
  if (k === 'prenota') grafo.push(briciole([_('Dates and prices', 'Date e prezzi')]));
  if (k === 'case') {
    grafo.push(briciole([LE_CASE]), { '@type': 'ItemList', name: p.titolo, itemListElement: case_.map((c, n) => ({ '@type': 'ListItem', position: n + 1, url: url(c.id), name: c.nome })) });
  }
  if (k === 'guida') {
    pagina.author = { '@id': FED };
    grafo.push(briciole([_('Alghero guide', 'Guida di Alghero')]), {
      '@type': 'ItemList', name: _('Places in and around Alghero chosen by Federico', 'I posti di Alghero scelti da Federico'), numberOfItems: luoghi.length,
      itemListElement: luoghi.map((x, n) => ({ '@type': 'ListItem', position: n + 1, item: { '@type': TIPI[x.c] || 'Place', name: t(x.nome), description: t(x.testo), address: { '@type': 'PostalAddress', addressRegion: 'SS', addressCountry: 'IT' } } })),
    });
  }
  if (k === 'info') {
    pagina.mainEntity = domande.flatMap((g) => g.voci).filter((x) => !x.solo || x.solo === l).map((x) => ({ '@type': 'Question', name: t(x.d), acceptedAnswer: { '@type': 'Answer', text: t(x.r) } }));
    grafo.push(briciole([_('Questions', 'Domande')]));
  }
  if (k === 'chi') { pagina.mainEntity = { '@id': FED }; grafo.push(briciole([_('Your host', 'Chi ti ospita')])); }
  return { '@context': 'https://schema.org', '@graph': grafo };
}
