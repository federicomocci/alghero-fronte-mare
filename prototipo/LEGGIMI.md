# Il nuovo sito, in prova

Undici pagine in inglese (`/prototipo/en/`) e undici in italiano (`/prototipo/`). Il sito in linea non è stato toccato e la prova non viene indicizzata da Google.

## I prezzi

Ogni casa ha un link segreto dell'app, che dà le notti libere e il prezzo pieno di Airbnb. Lo legge solo il server del sito (`/api`): il link non compare nelle pagine, nelle risposte né nei registri.

**Lo sconto del 10% si toglie qui, e solo qui.** L'app deve continuare a dare il prezzo pieno, altrimenti lo sconto si conta due volte. Per cambiarlo: `SCONTO` in `api/_prezzi.mjs` e `regolePrezzo.sconto` in `_sorgenti/dati.mjs`. Lo sconto da sette notti in su e l'acconto sono in `regolePrezzo`.

### Dove vanno i link

Su Vercel, nel progetto: Settings → Environment Variables. Una variabile per casa, valida per Production e Preview. Poi si ripubblica, perché Vercel le legge solo a ogni nuova pubblicazione.

| Variabile | Casa nell'app |
| --- | --- |
| `PREZZI_FRONTE_MARE` | Alghero Fronte Mare |
| `PREZZI_SOPRA_IL_MARE` | Alghero Sopra il Mare |
| `PREZZI_SKY_SUITE` | Orti 36 SKY Suite |
| `PREZZI_SEA_SUITE` | Orti 36 SEA Suite |
| `PREZZI_ATTICO` | Attico Vista Mare |

Questo repository è pubblico: i link non vanno mai scritti in un file del progetto.

### Come sapere se funziona

Apri `/api/stato`: dice casa per casa se il link risponde, senza mostrarlo. Se serve una persona la pagina risponde con un errore 500, così un controllo automatico se ne accorge.

| Che cosa succede | Che cosa fa il sito |
| --- | --- |
| Tutto bene | Prezzi aggiornati ogni 10 minuti |
| L'app non risponde (429, 503, rete) | Tiene l'ultima risposta buona, per 24 ore al massimo |
| Link cambiato o disattivato (404) | «Prezzo su richiesta» per quella casa, e avviso in `/api/stato` |
| Due link scambiati | Se ne accorge dal nome della casa e non mostra i prezzi dell'altra |
| Prezzo non ancora deciso | «Prezzo su richiesta» per quella notte |

In tutti i casi le date si possono scegliere e la richiesta parte lo stesso.

## Come si rigenera

Le pagine si scrivono con Node, senza installare niente:

```bash
node prototipo/_sorgenti/genera.mjs
```

I file `.html` e `sito.js` dentro `prototipo/` vengono riscritti: non modificarli a mano.

| Per cambiare | Apri |
| --- | --- |
| testi, case, luoghi, domande, recensioni | `_sorgenti/dati.mjs` |
| struttura delle pagine | `_sorgenti/pagine.mjs` |
| aspetto | `_sorgenti/stile.css` |
| calendario e richiesta | `_sorgenti/sito.js`, `_sorgenti/calcoli.mjs` |
| dati per Google e per gli assistenti AI | `_sorgenti/schema.mjs`, `_sorgenti/testi-ai.mjs` |
| logo, foto, icone | `_sorgenti/logo/logo.py`, `_sorgenti/foto.py`, `_sorgenti/icone.mjs` |

I prezzi «da …» scritti nelle pagine stanno in `_sorgenti/prezzi-base.json`. Si aggiornano, una volta a stagione, con `_sorgenti/leggi-prezzi.mjs`: le istruzioni sono all'inizio del file.

Le prove del server, con un'app finta:

```bash
npm install && node --test "prototipo/_sorgenti/prove/*.test.mjs"
```

La versione definitiva, con gli indirizzi di oggi e aperta a Google, si genera in una cartella a parte:

```bash
node prototipo/_sorgenti/genera.mjs --pubblica /percorso/di/una/cartella
```

## Prima di metterlo in linea

Da chiedere a Federico:

- rileggere i testi in prima persona, i consigli mese per mese e il programma di tre giorni;
- pulizia finale compresa per tutte e cinque le case, soggiorno minimo di tre notti anche per le tre che non sono sue, e con quale ruolo le propone;
- condizioni di cancellazione scritte, importo dell'imposta di soggiorno, cauzione, ascensore, culla, riscaldamento;
- letti di Attico e Sky Suite, metri quadri di Attico, Sky Suite e Sea Suite;
- orario del silenzio: oggi il sito dice 22–8 in italiano e 23–8 in inglese;
- foto originali, più grandi di 1600 pixel, e un suo ritratto.

Da fare:

- generare la versione definitiva nella cartella principale e tenere `privacy-policy`, `cookie-policy`, il consenso ai cookie e le statistiche di oggi;
- unire `sitemap-nuove.xml` a `sitemap.xml`;
- decidere che cosa fare di tedesco, francese e spagnolo, e guardare in Google Search Console quali pagine di oggi portano visite prima di unirle con un redirect 301;
- togliere `calendario-disponibilita.js`: la fonte da cui leggeva le date non c'è più;
- dare a `caratteri/`, `foto/` e `icone/` una cache lunga in `vercel.json`;
- far controllare `/api/stato` una volta al giorno.
