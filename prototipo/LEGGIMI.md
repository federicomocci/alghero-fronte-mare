# Prototipo del nuovo sito

Otto pagine nuove, separate dal sito attuale. Le pagine in linea non sono state toccate e il prototipo non viene indicizzato da Google (`noindex`).

## Come si rigenera

Servono solo Node 18 o più recente, nessun pacchetto da installare. Dalla cartella principale del progetto:

```bash
node prototipo/_sorgenti/genera.mjs
```

Riscrive le pagine dentro `prototipo/`. Non modificare a mano i file `.html` e `sito.js` che trovi lì: verrebbero sovrascritti.

| Per cambiare | Apri |
| --- | --- |
| prezzi, testi, domande, luoghi, recensioni | `_sorgenti/dati.mjs` |
| struttura delle pagine | `_sorgenti/pagine.mjs` |
| colori, caratteri, spazi | `_sorgenti/stile.css` |
| calendario e richiesta | `_sorgenti/sito.js` e `_sorgenti/calcoli.mjs` |
| disegno della casa e mappa | `_sorgenti/disegni.mjs` |

I prezzi stanno in un posto solo: da `dati.mjs` finiscono in testata, calendario, tabelle, dati per Google e testi per gli assistenti AI.

La versione definitiva, con gli indirizzi di oggi e aperta a Google, si genera in una cartella a parte:

```bash
node prototipo/_sorgenti/genera.mjs --pubblica /percorso/di/una/cartella
```

## Il calendario

Legge le stesse date del sito attuale. Indirizzo e chiave pubblica sono presi da `calendario-disponibilita.js`, quindi non sono ripetuti nei sorgenti. Se il calendario non risponde, la pagina lo dice e lascia mandare la richiesta lo stesso.

## Prima di metterlo in linea

- Far rileggere a Federico i testi in prima persona, i consigli mese per mese e l'itinerario di tre giorni.
- Confermare: importo dell'imposta di soggiorno e come si paga, cauzione, ascensore, culla e seggiolone, riscaldamento, condizioni di cancellazione scritte.
- Sostituire il segnaposto nella pagina «Chi sono» con una foto di Federico.
- Tradurre in inglese, tedesco, francese e spagnolo.
- Guardare in Google Search Console quali pagine di oggi portano visite. Quelle vanno tenute con la nuova grafica; le altre si uniscono alla guida o alle domande con un redirect 301 in `vercel.json`.
- Aggiornare `sitemap.xml`, `llms.txt` e la pagina 404.
- In `vercel.json`, dare ai file in `caratteri/` una cache lunga (`public, max-age=31536000, immutable`).
