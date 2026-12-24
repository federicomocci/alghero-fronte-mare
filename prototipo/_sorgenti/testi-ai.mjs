/**
 * llms.txt e llms-full.txt: lo stesso contenuto del sito in testo semplice,
 * per gli assistenti che preferiscono leggerlo così. Nasce dagli stessi dati delle pagine.
 */
import { sito, case_, elencoCase, altre, mesi, distanze, compreso, regole, domande, categorie, luoghi } from './dati.mjs';
import { euro } from './calcoli.mjs';

export function testiAi(PAGINE) {
  const u = (k) => `${sito.url}/${PAGINE[k].file === 'index' ? '' : PAGINE[k].file}`;
  const breve = `# ${sito.nome}

> Due appartamenti in affitto per vacanza in ${sito.via}, ${sito.cap} ${sito.citta} (${sito.provincia}), Sardegna, a 10 metri dalla spiaggia del Lido. Si prenotano direttamente dal proprietario, Federico, senza commissioni. Voto medio ${sito.voto} su 5 in ${sito.recensioni} recensioni.

- ${case_.fronte.nome}: 2° piano, 65 m², 4 posti letto, 2 camere, 1 bagno, terrazza 12 m² sul mare. Da €100 (marzo) a €500 (agosto) a notte. CIN ${case_.fronte.cin}
- ${case_.sopra.nome}: 3° piano mansardato, 60 m², 4 posti letto (camera matrimoniale e soppalco), 1 bagno, terrazza sul mare. Da €80 (marzo) a €400 (agosto) a notte. CIN ${case_.sopra.cin}
- Insieme, nello stesso palazzo: 8 posti letto
- Soggiorno minimo 3 notti. Check-in dalle 15:00, check-out entro le 10:00. Animali ammessi. Posto auto gratuito nel palazzo
- Contatti: WhatsApp e telefono ${sito.telScritto}, ${sito.email}

## Pagine

- [Home](${u('home')}): le due case, la posizione, i prezzi
- [${case_.fronte.nome}](${u('fronte')}): foto, stanze, dotazioni, date libere
- [${case_.sopra.nome}](${u('sopra')}): foto, stanze, dotazioni, date libere
- [Date e prezzi](${u('prenota')}): calendario, totale per le date scelte, richiesta di prenotazione
- [Guida di Alghero](${u('guida')}): ${luoghi.length} posti consigliati da chi ci vive
- [Domande e risposte](${u('info')}): prenotazione, parcheggio, arrivo, animali
- [Le case](${u('case')}): le due di Federico e tre di altri proprietari
- [Chi sono](${u('chi')}): Federico
- [Versione completa in testo](${sito.url}/llms-full.txt)
`;
  const prezzo = (p) => (p ? euro(p) : 'su richiesta');
  const completo = `${breve}
## Prezzi e stagioni

Prezzo a notte a partire da. Mare: temperatura media. Aria: massima media.

| Mese | ${case_.fronte.nome} | ${case_.sopra.nome} | Mare | Aria |
| --- | --- | --- | --- | --- |
${mesi.map((m) => `| ${m.nome} | ${prezzo(case_.fronte.prezzi[m.n])} | ${prezzo(case_.sopra.prezzi[m.n])} | ${m.mare} °C | ${m.aria} °C |`).join('\n')}

Per confermare si versa il ${sito.acconto}% con bonifico o carta; il resto all’arrivo. L’imposta di soggiorno comunale è a parte.

Compreso nel prezzo: ${compreso.join('; ')}.

## Le case

${elencoCase.map((c) => `### ${c.nome}\n\n${c.sintesi}\n\nSceglila se ${c.sceglila} Da sapere: ${c.sappi}\n\n${c.stanze.map((s) => `- ${s.nome}: ${s.testo}`).join('\n')}`).join('\n\n')}

### Case di altri proprietari consigliate da Federico

${altre.map((a) => `- ${a.nome}, ${a.via}, ${a.piano}, ${a.posti} posti letto, ${a.bagni} ${a.bagni > 1 ? 'bagni' : 'bagno'}. ${a.testo} CIN ${a.cin}`).join('\n')}

## Distanze da ${sito.via}

${distanze.map((d) => `- ${d.cosa}: ${d.km} (${d.come})`).join('\n')}

## Regole

${regole.map(([k, v]) => `- ${k}: ${v}`).join('\n')}

## Domande e risposte

${domande.map((g) => `### ${g.gruppo}\n\n${g.voci.map(([d, r]) => `**${d}** ${r}`).join('\n\n')}`).join('\n\n')}

## Guida di Alghero

${categorie.map(([id, t]) => `### ${t}\n\n${luoghi.filter((l) => l.c === id).map((l) => `- ${l.nome} (${l.dove}${l.km && l.km !== '10 m' ? `, ${l.km}` : ''}): ${l.testo}`).join('\n')}`).join('\n\n')}
`;
  return { breve, completo };
}
