/**
 * llms.txt e llms-full.txt: lo stesso contenuto del sito in testo semplice, in inglese,
 * per gli assistenti che preferiscono leggerlo così. Nasce dagli stessi dati delle pagine.
 */
import { sito, regolePrezzo, case_, casa, mesi, distanze, distanzeOrti, distanzeAttico, compreso, voli, domande, categorie, luoghi, treGiorni } from './dati.mjs';
import { percorso } from './pagine.mjs';
import { euro, gradi } from './calcoli.mjs';

const e = (x) => (Array.isArray(x) ? x[0] : x);
const senzaCodice = (s) => String(s).replace(/<[^>]+>/g, '');

export function testiAi(base) {
  const u = (k, l = 'en') => sito.url + percorso(k, l);
  const da = (id) => { const v = Object.values(base.casa[id] || {}); return v.length ? ` From ${euro(Math.min(...v), 'en')} a night.` : ''; };
  const riga = (c) => `- [${c.nome}](${u(c.id)}): ${e(c.sintesi)}${da(c.id)} Registration code (CIN) ${c.cin}`;
  const breve = `# ${sito.nome}

> Five sea-view homes for vacation rental in Alghero, Sardinia (Italy), booked directly with the host, Federico, who grew up in Alghero. Two are at ${sito.via}, ten meters (33 feet) from Lido beach; three look over the town to the same sea. Average guest rating ${sito.voto} out of 5 across ${sito.recensioni} reviews. The website is in English and Italian.

## The homes

${case_.map(riga).join('\n')}
- Fronte Mare and Sopra il Mare are in the same building and can be booked together for eight people

## Booking

- The website shows a price for every night, ${regolePrezzo.sconto}% below the same night on Airbnb; stays of seven nights or more get another ${regolePrezzo.settimana}% off the total
- Cleaning, linens, towels, Wi-Fi, air conditioning and utilities are included. No service fee. Alghero's tourist tax is extra
- Minimum stay ${regolePrezzo.minNotti} nights. ${regolePrezzo.acconto}% deposit by card or bank transfer to confirm, balance on arrival
- Check-in from 3 PM, check-out by 10 AM. Pets are welcome
- Contact: ${sito.email}, phone and WhatsApp ${sito.telScritto}

## Pages

- [Home](${u('home')}) ([Italiano](${u('home', 'it')}))
- [Compare the five homes](${u('case')})
- [Dates and prices](${u('prenota')}): calendar with the price of every night
- [Alghero guide by Federico](${u('guida')}): ${luoghi.length} places chosen by a local
- [Questions and answers](${u('info')}): booking, flights, driving, parking, pets
- [Your host](${u('chi')})
- [Everything in plain text](${sito.url}/llms-full.txt)
`;
  const conPrezzo = case_.filter((c) => base.casa[c.id]);
  const dist = (x) => x.map((d) => `- ${e(d.cosa)}: ${e(d.quanto)}`).join('\n');
  const completo = `${breve}
## Seasons and prices

Lowest price per night by month, as of ${base.data}. The live price of every night is on ${u('prenota')}.

| Month | Sea | Average high |${conPrezzo.map((c) => ` ${c.nome} |`).join('')}
| --- | --- | --- |${conPrezzo.map(() => ' --- |').join('')}
${mesi.map((m) => `| ${m.en} | ${gradi(m.mare, 'en')}°F (${m.mare}°C) | ${gradi(m.aria, 'en')}°F (${m.aria}°C) |${conPrezzo.map((c) => ` ${base.casa[c.id][m.n] ? euro(base.casa[c.id][m.n], 'en') : 'on request'} |`).join('')}`).join('\n')}

Included in every home: ${compreso.tutte.map(e).join(', ').toLowerCase()}. At ${sito.via} also: ${compreso.lido.map(e).join(', ').toLowerCase()}.

## Each home in detail

${case_.map((c) => `### ${c.nome}

${e(c.sintesi)} ${e(c.intro)}

Choose it if ${e(c.scegli)} Good to know: ${e(c.sappi)}

${c.spazi.map((s) => `- ${e(s.nome)}: ${e(s.testo)}`).join('\n')}

Distances:
${dist(c.lido ? distanze : c.id === 'attico' ? distanzeAttico : distanzeOrti)}`).join('\n\n')}

## Nonstop flights

Checked on ${voli.verificato}; confirm with the airline.

${voli.righe.map((r) => `- ${e(r.da)} to ${r.a}, ${r.chi}: ${e(r.quando)}`).join('\n')}

## Questions and answers

${domande.map((g) => `### ${e(g.gruppo)}\n\n${g.voci.map((x) => `**${e(x.d)}** ${senzaCodice(e(x.r))}`).join('\n\n')}`).join('\n\n')}

## Three days in Alghero

${treGiorni.map((g) => `- ${e(g.t)}: ${e(g.r)}`).join('\n')}

## Alghero guide

${categorie.map((c) => `### ${e(c.nome)}\n\n${luoghi.filter((x) => x.c === c.id).map((x) => `- ${e(x.nome)} (${e(x.dove)}): ${e(x.testo)}`).join('\n')}`).join('\n\n')}
`;
  return { breve, completo };
}
