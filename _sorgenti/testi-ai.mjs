/**
 * llms.txt e llms-full.txt: lo stesso contenuto del sito in testo semplice, in inglese,
 * per gli assistenti che preferiscono leggerlo così. Nasce dagli stessi dati delle pagine.
 */
import { sito, regolePrezzo, case_, casa, mesi, distanze, distanzeOrti, distanzeAttico, compreso, voli, domande, temi, gite, famiglie, zone, quando, consigliMese, guida, piatti, luoghi, quantiPosti, treGiorni } from './dati.mjs';
import { LINGUE, MESI, NOMI, percorso, voce } from './lingue.mjs';
import { daIso, euro, gradi, ora, tramonto } from './calcoli.mjs';

const { t: e } = voce('en', { sconto: regolePrezzo.sconto, settimana: regolePrezzo.settimana, acconto: regolePrezzo.acconto, disdetta: regolePrezzo.disdetta, anno: regolePrezzo.imposta.anno });
const senzaCodice = (s) => String(s).replace(/<[^>]+>/g, '');

export function testiAi(base) {
  const u = (k, l = 'en') => sito.url + percorso(k, l);
  const da = (id) => { const v = Object.values(base.casa[id] || {}); return v.length ? ` From ${euro(Math.min(...v), 'en')} a night.` : ''; };
  const riga = (c) => `- [${c.nome}](${u(c.id)}): ${e(c.sintesi)}${da(c.id)} Rated ${c.voto} out of 5 across ${c.recensioni} reviews on Airbnb. Registration code (CIN) ${c.cin}`;
  const R = regolePrezzo;
  const breve = `# ${sito.nome}

> Five sea-view homes for vacation rental in Alghero, Sardinia (Italy), booked directly with the host, Federico, who lives in Alghero. Two are at ${sito.via}, ten meters (33 feet) from Lido beach; three look over the town to the same sea. On Airbnb Federico is a Superhost, has been hosting for ${sito.anniHost} years and is rated ${sito.voto} out of 5 across ${sito.recensioni} reviews. The website is in ${LINGUE.map((l) => ({ en: 'English', it: 'Italian', de: 'German', fr: 'French', es: 'Spanish' })[l]).join(', ').replace(/, ([^,]+)$/, ' and $1')}.

## The homes

${case_.map(riga).join('\n')}
- Fronte Mare and Sopra il Mare are in the same building and can be booked together for eight people

## Booking

- The calendar shows the price of each night, ${R.sconto}% below the same night on Airbnb; stays of seven nights or more get another ${R.settimana}% off the total. Where a price isn’t set yet, as in most of the winter, it says “price on request”
- Cleaning, bed linen, bath towels, beach towels, a beach umbrella, Wi-Fi, air conditioning and utilities are included in every home. No service fee
- Not included: Alghero's tourist tax, €${R.imposta.euro} per person per night for the first ${R.imposta.notti} nights (${R.imposta.anno} rate), children under 12 exempt
- Minimum stay ${R.minNotti} nights; guests who want fewer can write to Federico with their dates. Once Federico confirms, guests pay a ${R.acconto}% deposit, by card on Stripe’s secure page or by bank transfer, and the balance on arrival
- Cancellation: full refund up to ${R.disdetta} days before arrival; after that the ${R.acconto}% deposit isn’t refunded
- Check-in from 3 PM, check-out by 10 AM. Guests choose how to check in: Federico welcomes them in person, or they let themselves in with a code. Pets are welcome, only small ones at Sea Suite
- Elevator: in every building. At Attico Vista Mare it stops one floor below, so the last flight of stairs is on foot
- Parking: a private space in the building at ${sito.via} (Fronte Mare, Sopra il Mare), a garage for a small car at Sky Suite, a garage on request at Sea Suite, free street parking near Attico Vista Mare
- Contact: WhatsApp ${sito.telScritto} is the fastest way, usually with a reply within minutes. The dates page also has a request form: name and email, nothing to pay until Federico confirms. Also phone, same number, and ${sito.email}

## Pages

- [Home](${u('home')}) in ${LINGUE.filter((l) => l !== 'en').map((l) => `[${NOMI[l]}](${u('home', l)})`).join(', ')}
- [Compare the five homes](${u('case')})
- [Dates and prices](${u('prenota')}): calendar with the price of each night
- [Questions and answers](${u('info')}): booking, flights, driving, parking, pets
- [Your host](${u('chi')})

## Alghero guide

${quantiPosti} places chosen by Federico, plus day trips, where to stay and when to come.

- [Three days in Alghero, and an index](${u('guida')})
${guida.map((x) => `- [${e(x.titolo)}](${u(x.id)}): ${e(x.intro)}`).join('\n')}

## Optional

- [Everything in plain text](${sito.url}/llms-full.txt)
`;
  const conPrezzo = case_.filter((c) => base.casa[c.id]);
  const dist = (x) => x.map((d) => `- ${e(d.cosa)}: ${e(d.quanto)}`).join('\n');
  const posto = (x) => `- ${e(x.nome)} (${e(x.dove)}): ${e(x.testo)}`;
  const F = famiglie;
  const completo = `${breve.replace(/\n## Optional[\s\S]*$/, '')}
## Seasons and prices

Lowest price per night by month, as of ${base.data}. The live price of each night is on ${u('prenota')}. “On request” means the price isn’t set yet. Temperatures are averages of five recent years: the sea by satellite off Alghero (NOAA OISST, 2022–2026), the daily highs at Alghero airport (NOAA GSOD, 2021–2025). Rain is the number of days with at least 1 mm at the same station (2011–2020). Sunset is on the 15th.

| Month | Sea | Average high | Days of rain | Sunset |${conPrezzo.map((c) => ` ${c.nome} |`).join('')}
| --- | --- | --- | --- | --- |${conPrezzo.map(() => ' --- |').join('')}
${mesi.map((m) => `| ${MESI.en[m.n - 1]} | ${gradi(m.mare, 'en')}°F (${m.mare}°C) | ${gradi(m.aria, 'en')}°F (${m.aria}°C) | ${m.pioggia} | ${ora(tramonto(daIso(`2027-${String(m.n).padStart(2, '0')}-15`)), 'en')} |${conPrezzo.map((c) => ` ${base.casa[c.id][m.n] ? euro(base.casa[c.id][m.n], 'en') : 'on request'} |`).join('')}`).join('\n')}

Included in every home: ${compreso.tutte.map((x) => e(x)).join(', ').toLowerCase()}. At ${sito.via} also: ${e(compreso.auto.posto).toLowerCase()}. At Sky Suite also: ${e(compreso.auto.garage).toLowerCase()}.

## Each home in detail

${case_.map((c) => `### ${c.nome}

${e(c.sintesi)} ${e(c.intro)}

Choose it if ${e(c.scegli)} Good to know: ${e(c.sappi)}

${c.spazi.map((s) => `- ${e(s.nome)}: ${e(s.testo)}`).join('\n')}

Distances:
${dist(c.lido ? distanze : c.id === 'attico' ? distanzeAttico : distanzeOrti)}`).join('\n\n')}

## Nonstop flights

Checked on ${voli.verificato}; confirm with the airline.

${Object.values(voli.righe).map((r) => `- ${e(r.da)} to ${r.a}, ${r.chi}: ${e(r.quando)}`).join('\n')}

## Questions and answers

${domande.map((g) => `### ${e(g.gruppo)}\n\n${g.voci.map((x) => `**${e(x.d)}** ${senzaCodice(e(x.r))}`).join('\n\n')}`).join('\n\n')}

## Three days in Alghero

${treGiorni.map((g) => `- ${e(g.t)}: ${e(g.r)}`).join('\n')}

## Alghero guide in full

${temi.map((c) => `### ${e(c.titolo)}\n\n${e(c.apre)}\n\n${(c.scelte || []).map(([a, b]) => `- ${e(a)}: ${e(b)}`).join('\n')}${c.scelte ? '\n\n' : ''}${luoghi.filter((x) => x.c === c.id).map(posto).join('\n')}`).join('\n\n')}

### What to order in Alghero

${piatti.map(([a, b]) => `- ${e(a)}: ${e(b)}`).join('\n')}

### ${e(gite.titolo)}

${e(gite.apre)}

${gite.luoghi.map(posto).join('\n')}

### ${e(zone.titolo)}

${e(zone.apre)}

${zone.scelte.map(([a, b]) => `- ${e(a)}: ${e(b)}`).join('\n')}

| Area | To the beach | To the old town | Car | Our homes there |
| --- | --- | --- | --- | --- |
${zone.elenco.map((z) => `| ${e(z.nome)} | ${e(z.spiaggia)} | ${e(z.centro)} | ${e(z.auto)} | ${(z.case || []).map((c) => casa[c].nome).join(', ') || 'None'} |`).join('\n')}

${zone.elenco.map((z) => `**${e(z.nome)}.** ${e(z.testo)} It’s for you if ${e(z.scegli)} Good to know: ${e(z.sappi)}`).join('\n\n')}

### ${e(quando.titolo)}

${e(quando.apre)}

${quando.scelte.map(([a, b]) => `- ${e(a)}: ${e(b)}`).join('\n')}

${quando.mesi.map((x, n) => `**${MESI.en[n]}.** ${e(consigliMese[n])} ${e(x.testo, { a: '', b: '' })}`).join('\n\n')}

### ${e(F.titolo)}

${e(F.apre)} ${e(F.insieme)}

${F.case.map(([c, a, b]) => `- ${casa[c].nome} (${e(a)}): ${e(b)}`).join('\n')}

${F.domande.map((x) => `**${e(x.d)}** ${e(x.r)}`).join('\n\n')}
`;
  return { breve, completo };
}
