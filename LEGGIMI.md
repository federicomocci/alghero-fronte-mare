# Il sito di Alghero Fronte Mare

Ventiquattro pagine in sei lingue: inglese (`/en/`), italiano (`/`), tedesco (`/de/`), francese (`/fr/`), spagnolo (`/es/`), polacco (`/pl/`). Le pagine sono file già pronti; solo i prezzi e le notti libere arrivano in diretta dall'app, tramite il server del sito (`/api`).

## In linea

Il sito è in linea dal 25 dicembre 2026. Quello che arriva su `main` Vercel lo pubblica da solo; gli altri rami hanno un'anteprima, che si apre con l'accesso a Vercel.

Prima di unire una modifica a `main`:

1. Nell'anteprima apri `/api/stato`: deve dire «tutto bene» per tutte e cinque le case, per il modulo delle richieste e per la caparra.
2. Se hai toccato il calendario o la richiesta, provane una dal telefono: date, casa, totale, messaggio. Anche dall'anteprima il modulo scrive nell'app vera: dopo la prova rifiuta la richiesta, così le notti tornano libere.

Per tornare indietro: su Vercel, nella pagina del progetto, «Instant Rollback» riporta alla pubblicazione subito prima; con il piano gratuito non si va oltre. Il sito vecchio è il commit `69d1e1f`: per rimetterlo si riportano i suoi file su `main`.

## Google, Bing e gli assistenti AI

`sitemap.xml` elenca le 120 pagine con le loro traduzioni e si aggiorna da sola. Di ogni pagina dice anche quando è cambiata, e la data è vera: vedi «Le date delle pagine». Quando le pagine in linea cambiano, GitHub avvisa anche Bing e gli altri motori che usano IndexNow (`.github/workflows/avviso-motori.yml`). Il file `e39795136ea7c36a1e2bdf2065c4e94f.txt` serve a loro per riconoscere il sito: non va tolto.

Google non usa IndexNow: per lui c'è [Google Search Console](https://search.google.com/search-console). Nel DNS di `algherofrontemare.it` c'è già un codice di verifica di Google (il record TXT `google-site-verification`, visto il 25 dicembre 2026): non va tolto, e quasi sempre vuol dire che qualcuno ha già aggiunto il dominio a Search Console. Una volta sola e a mano:

1. Apri la proprietà `algherofrontemare.it` con l'account Google usato allora. Se nessun account la vede, aggiungi la proprietà «Prefisso URL» `https://www.algherofrontemare.it/` e scegli la verifica con il tag HTML: la riga che ti dà va nell'intestazione delle pagine, in `_sorgenti/genera.mjs`.
2. In «Sitemap» invia `https://www.algherofrontemare.it/sitemap.xml` e, dopo un paio di settimane, guarda il rapporto «Pagine».
3. Su [Bing Webmaster Tools](https://www.bing.com/webmasters) importa il sito da Search Console.
4. Su Vercel, Settings → Domains, rendi permanente (308) il rimando da `algherofrontemare.it` a `www.algherofrontemare.it`: oggi è temporaneo (307).

## I prezzi

Ogni casa ha un link segreto dell'app, che dà le notti libere e il prezzo pieno di Airbnb, e che riceve le richieste del modulo. Lo usa solo il server del sito: il link non compare nelle pagine, nelle risposte né nei registri.

**Lo sconto del 10% si toglie qui, e solo qui.** L'app deve continuare a dare il prezzo pieno, altrimenti lo sconto si conta due volte. Per cambiarlo: `SCONTO` in `api/_prezzi.mjs` e `regolePrezzo.sconto` in `_sorgenti/dati.mjs` (una prova controlla che siano uguali). Lo sconto da sette notti in su, il minimo di notti, la caparra e i giorni per disdire sono in `regolePrezzo`.

**Chi disdice:** fino a 30 giorni prima dell'arrivo, quel giorno compreso, riceve tutto indietro; dopo, la caparra del 30% non si rimborsa (regola di chi ospita, 25 dicembre 2026). È nelle domande, nella pagina «Date e prezzi», nei testi per gli assistenti e sotto il totale, dove c'è la data precisa. In italiano si scrive «caparra» e non «acconto», in francese «arrhes» e non «acompte»: sono le parole che permettono a chi la riceve di tenerla.

Il minimo è di tre notti, ma chi ne vuole meno può chiedere: il calendario non le prende e, dove si ferma, invita a scrivere su WhatsApp con un messaggio già pronto, date comprese (`messaggioBreve` in `_sorgenti/parole/`).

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

Apri `/api/stato`: dice casa per casa se il link risponde, senza mostrarlo.

Ogni tre ore, durante il giorno, lo fa da solo anche GitHub (`.github/workflows/controllo-prezzi.yml`): se c'è qualcosa da sistemare apre una segnalazione nella scheda Issues e la assegna al proprietario del progetto, così GitHub gli manda un'email. Chi altro vuole riceverla preme «Watch» in alto. Quando è tutto a posto la chiude. È attivo dal 25 dicembre 2026. Per provarlo subito: scheda Actions, «Controllo dei prezzi», «Run workflow».

| Che cosa succede | Che cosa fa il sito |
| --- | --- |
| Tutto bene | Prezzi aggiornati ogni 10 minuti |
| L'app non risponde (429, 503, rete) | Tiene l'ultima risposta buona, per 24 ore al massimo |
| Link cambiato o disattivato (404) | «Prezzo su richiesta» per quella casa, e avviso |
| Due link scambiati | Se ne accorge dal nome della casa, non mostra i prezzi dell'altra e avvisa |
| Prezzo non ancora deciso | «Prezzo su richiesta» per quella notte |

In tutti i casi le date si possono scegliere e la richiesta parte lo stesso.

### I prezzi «da …» scritti nelle pagine

Quelli che leggono Google e gli assistenti AI stanno in `_sorgenti/prezzi-base.json`. La pagina li corregge da sola quando si apre, ma ogni tanto conviene rifarli, per esempio a inizio stagione: le istruzioni sono all'inizio di `_sorgenti/leggi-prezzi.mjs`.

## Il modulo delle richieste

Scelte date e casa, il primo pulsante è WhatsApp. Sotto c'è il modulo: nome, email e, se servono, telefono e messaggio. Chi lo invia non prenota e non paga: la richiesta arriva nell'app, che manda una notifica sul telefono di Federico. Si conferma o si rifiuta da lì.

Il browser parla solo con il server del sito (`api/richiesta.mjs`), che usa lo stesso link segreto dei prezzi con `/richiesta` in fondo. Prima di passarla rilegge prezzi e notti e rifà il conto:

| Che cosa succede | Che cosa vede chi scrive |
| --- | --- |
| Tutto bene, anche al secondo tentativo dopo una risposta persa | «Richiesta inviata», con l'indirizzo a cui arriverà la risposta |
| Nel frattempo è cambiato il prezzo, o una notte è stata presa | La situazione di adesso. Non è partito niente |
| L'app non la vuole, per esempio perché ne sono arrivate troppe | «Non è partita», con WhatsApp ed email già scritti: niente si perde |
| L'app non risponde, e il server l'ha già rimandata una volta | «Non è sicuro che sia arrivata», con «Riprova», WhatsApp ed email |
| Di due case chieste insieme ne è arrivata una | Quale è arrivata e quale no, con «Riprova», WhatsApp ed email |

Riprovare non fa danni: l'app riconosce la stessa richiesta (casa, date, email) e non la salva due volte. Se è cambiato qualcosa, per esempio il telefono, corregge quella che aspetta e avvisa di nuovo.

Finché Federico non risponde, le notti chieste sul sito risultano occupate, su Airbnb e Booking no.

- **Fronte Mare e Sopra il Mare insieme** diventano due richieste, una per casa, e in tutte e due c'è scritto che vanno insieme.
- **Il modulo non compare**, e resta il pulsante dell'email, per chi arriva oggi, per più di 30 notti (è anche il limite dell'app), per due case con un adulto solo e quando la casa non si legge dall'app.
- **In una casa le richieste senza risposta occupano al massimo 60 notti**: lo decide l'app. Oltre, il modulo dice che la richiesta non è partita e propone WhatsApp, così nessuno può chiudere il calendario di un anno intero.
- **Quanti posti letto** ha ogni casa è scritto due volte, in `CASE` in `api/_prezzi.mjs` e in `_sorgenti/dati.mjs`: una prova controlla che siano uguali. Anche nell'app il massimo di ospiti deve essere almeno quello, altrimenti le richieste più numerose non passano.
- **Nei registri di Vercel** le righe `[richiesta]` dicono perché una non è partita, senza nomi, email o link.
- **Le funzioni girano a Stoccolma** (`regions` in `vercel.json`), dove stanno l'app e i suoi dati. È scritto anche nella pagina sulla privacy.
- **Chi scrive su WhatsApp** non passa da qui: il messaggio arriva solo nella chat. Federico può incollarlo nell'app, che prepara la richiesta e la risposta con il link della caparra. Per sapere quanto costano quelle notti sul sito, e dove si paga, l'app chiede ad `api/soggiorno.mjs`: gli dice casa, date e lingua, dell'ospite niente. Se si cambiano le frasi dei messaggi in `_sorgenti/parole/`, conviene provare che l'app li legga ancora.
- **Se si cambia l'app**, la pagina che riceve le richieste deve restarci. Se sparisce, `/api/stato` lo dice ed entro qualche ora arriva l'avviso di GitHub.

## La caparra

Quando Federico conferma una richiesta, nel messaggio per l'ospite c'è il link di una pagina del sito dove si paga il 30% con la carta: `/caparra`, `/en/deposit`, `/de/anzahlung`, `/fr/arrhes`, `/es/senal`. Si paga su una pagina di Stripe, quindi i dati della carta da qui non passano mai. Quando la caparra è arrivata il sito lo dice all'app, che la segna e manda una notifica.

**Quanto si paga lo dice l'app a ogni lettura**, il 30% del totale scritto nella prenotazione, all'euro. Se si concorda uno sconto basta cambiare il totale: il link già mandato chiede la cifra nuova.

| Che cosa succede | Che cosa legge l'ospite |
| --- | --- |
| Federico non ha ancora confermato | «Manca ancora la conferma» |
| Ha confermato | Date, totale, caparra, saldo, e il pulsante per pagare |
| La caparra è arrivata, con la carta o segnata a mano nell'app dopo un bonifico | «Ci vediamo ad Alghero» |
| La prenotazione è annullata, o il giorno di arrivo è passato | Che da lì non si paga |
| Ha pagato, ma l'app non trova la prenotazione | «La caparra è arrivata», e di scrivere a Federico |
| Torna dopo aver pagato, ma Stripe in quel momento non risponde | «Controlliamo il pagamento»: di non pagare di nuovo e di riprovare fra un minuto |
| Stripe non accetta la chiave | Che la carta adesso non va, e come chiedere i dati per il bonifico |
| L'app o Stripe non rispondono | Che può riprovare o scrivere |
| Il link è tagliato, o è spento: nell'app è cambiato il link dei prezzi della casa, o dalla nota è stata tolta la riga della caparra | «Il link non funziona»: di riaprirlo dal messaggio, o di scrivere |

- **Di pagine di pagamento ce n'è una sola aperta per volta**, e dura al massimo un'ora e mezza: se ne serve un'altra quella di prima si chiude, così nessuno paga due volte. Si chiude anche quando l'ospite riapre il link e intanto sono cambiati il prezzo o le date, la caparra è arrivata con un bonifico, o la prenotazione è stata annullata.
- **Se la prenotazione passa a un'altra casa**, il link già mandato vale ancora e la pagina parla della casa nuova.
- **Se chi paga chiude il telefono prima di tornare sul sito**, l'app lo sa lo stesso: ci pensa `/api/stato`, che GitHub apre ogni tre ore durante il giorno e che dice all'app quelle degli ultimi tre giorni che ancora non sa.
- **Il codice della prenotazione sta dopo il `#`** del link, che il browser tiene per sé: non arriva ai server né alle statistiche. Chi ha il link vede casa, date e importi, mai il nome; l'email compare già scritta solo sulla pagina di Stripe.
- **La ricevuta la manda Stripe**, e la pagina la promette solo quando è certa, cioè se il sito gli ha passato l'email. Chi ha scritto su WhatsApp può non averla data: gliela chiede Stripe, e la ricevuta parte se nel conto è accesa quella dei [pagamenti riusciti](https://dashboard.stripe.com/account/emails).
- **La pagina non si trova su Google** e non è nella mappa del sito: si apre solo dal messaggio.
- **I rimborsi si fanno da Stripe**, a mano. Annullare la prenotazione nell'app non restituisce i soldi. E un rimborso il sito non lo vede: se la prenotazione resta confermata, l'ospite continua a leggere che la caparra è arrivata e da lì non può pagarla di nuovo. In quel caso si usa il bonifico.
- **Le parole contano**: «caparra», «arrhes», «señal», non «acconto» o «acompte». Anche su Stripe.
- **Nei registri di Vercel** le righe `[caparra]` dicono che cosa non è andato, senza chiave, codici, nomi o email.

### La chiave di Stripe

Serve una chiave con limitazioni, che può solo aprire e leggere le pagine di pagamento: anche se finisse in mani sbagliate non potrebbe rimborsare né spostare soldi.

1. Entra nell'account Stripe vero, non nella Sandbox, e apri [la pagina già compilata](https://dashboard.stripe.com/apikeys/create?name=Sito%20Alghero%20Fronte%20Mare&permissions%5B%5D=rak_checkout_session_write): l'unico permesso è «Checkout Sessions: Scrittura». La chiave comincia per `rk_live_` e si vede una volta sola. Se la pagina si apre vuota, o Stripe parla di «chiave segreta», è la stessa cosa: scegli i permessi personalizzati, mai l'accesso completo, e dai «Scrittura» solo a «Checkout Sessions».
2. Su Vercel mettila nella variabile `CHIAVE_STRIPE`, di tipo Secret, per Production e Preview, e ripubblica il sito.
3. Apri `/api/stato`: deve dire «Caparra con la carta: tutto bene». Per saperlo apre davvero una pagina di pagamento, per una prenotazione che non esiste, e la chiude subito. Lo rifà una volta al giorno: nessuno la vede e non si muovono soldi.

Finché la chiave non c'è, le richieste arrivano all'app senza la caparra e nel messaggio di conferma il link non compare. Per spegnere tutto si toglie la chiave e si ripubblica: chi ha già il link legge come fare il bonifico. Chi in quel momento è già sulla pagina di Stripe può ancora pagare per un'ora e mezza, e senza chiave il sito non lo viene a sapere: dopo un paio d'ore guarda i pagamenti su Stripe. Le domande e risposte del sito, però, continuano a parlare della carta: se si spegne per sempre vanno cambiate anche quelle (`pagare` e `sicuro` in `_sorgenti/dati.mjs`).

Le chiavi di prova (`rk_test_`, `sk_test_`) valgono solo nelle anteprime. Con una chiave di prova in Preview si può pagare con le [carte finte di Stripe](https://docs.stripe.com/testing) e vedere tutto il giro, notifica compresa. Con le carte vere non si fanno prove: Stripe non lo permette.

| `/api/stato` dice | Che cosa fare |
| --- | --- |
| non attiva | Manca `CHIAVE_STRIPE`: va bene così, se la carta non si vuole |
| MANCA UN PERMESSO | Su Stripe apri la chiave e dalle il permesso che c'è scritto lì |
| NON ACCETTA PIÙ LA CHIAVE, NON È DEL TIPO GIUSTO, È QUELLA DI PROVA | Creane una nuova, come sopra |
| NON APRE LA PAGINA DI PAGAMENTO | Entra su Stripe: di solito l'account ha qualcosa da completare |
| L'APP NON HA LA PAGINA DELLE CAPARRE | È in linea una versione dell'app che non la conosce, per esempio perché se n'è rimessa una di prima: va rimessa quella nuova. Intanto le caparre si prendono con un bonifico |
| L'APP NON RISPONDE SULLE CAPARRE | L'app c'è, ma da un giorno la parte delle caparre dà errore: guarda i registri dell'app su Vercel. Intanto le caparre si prendono con un bonifico |
| si paga, ma Stripe non accetta la pagina completa | Si può pagare lo stesso, ma senza la regola per chi disdice: fra parentesi c'è che cosa non piace a Stripe, da correggere nella funzione `apri` di `api/_caparra.mjs` |
| DA GUARDARE, con un codice | Una caparra pagata due volte, che nell'app non risulta più, o che dopo un giorno l'app non è ancora riuscita a segnare: la riga dice che cosa fare. Per ogni caso GitHub apre una segnalazione a parte, una volta sola: chiudila quando hai sistemato |

La versione di Stripe è fissata in `api/_caparra.mjs`: quello che Stripe cambia nelle versioni nuove qui non arriva da solo.

## Come si cambia il sito

I file `.html`, `script/`, `sitemap.xml`, `llms.txt` e `llms-full.txt` li scrive un programma: non modificarli a mano. Si cambia un sorgente e poi:

```bash
node _sorgenti/genera.mjs
```

Serve solo Node 18 o più recente, senza installare niente.

| Per cambiare | Apri |
| --- | --- |
| case, luoghi, domande, recensioni, voli | `_sorgenti/dati.mjs` |
| frasi e struttura delle pagine | `_sorgenti/pagine.mjs`, `_sorgenti/pagine-guida.mjs`, `_sorgenti/privacy.mjs` |
| tedesco, francese, spagnolo, polacco | `_sorgenti/lingue/de.json`, `fr.json`, `es.json`, `pl.json` |
| parole del calendario e messaggio per Federico | `_sorgenti/parole/` |
| indirizzi delle pagine | `_sorgenti/lingue.mjs` e, per i rimandi dai vecchi, `vercel.json` |
| aspetto | `_sorgenti/stile.css` |
| la foto con cui si apre ogni pagina | `aperture` in `_sorgenti/dati.mjs`; i ritagli in `_sorgenti/foto.py` |
| caratteri | `_sorgenti/caratteri/riduci.py` |
| calendario e modulo | `_sorgenti/sito.js`, `_sorgenti/calcoli.mjs` |
| quello che il server fa con una richiesta | `api/richiesta.mjs` |
| la pagina della caparra e quello che si legge su Stripe | `paginaCaparra` in `_sorgenti/pagine.mjs`, `caparra` in `_sorgenti/sito.js`, `api/_caparra.mjs` |
| dati per Google e per gli assistenti AI | `_sorgenti/schema.mjs`, `_sorgenti/testi-ai.mjs` |
| logo, foto, icone e immagini dei link condivisi | `_sorgenti/logo/logo.py`, `_sorgenti/foto.py`, `_sorgenti/icone.mjs` |

### Lo stile

- **Caratteri**: titoli in Fraunces 700, tutto il resto in Figtree 500 e 700. Stanno nel sito, in `_sorgenti/caratteri/`, e non arrivano da Google. Niente pesi più leggeri, niente testo sotto i 16 pixel.
- **Colori**: blu notte `#06324A` per testi, pulsanti e fasce scure, sabbia `#F7F3EC` per il fondo, acqua chiara `#E4F0F2` per la parte dei prezzi. Sono in cima a `_sorgenti/stile.css`.
- **Foto**: da bordo a bordo. Dove c'è una scritta sopra, sotto la scritta la foto si scurisce verso il blu notte.
- **Niente righe divisorie e niente riquadri**: le parti si separano con lo spazio.
- **Un solo pulsante pieno per schermata**, quello delle date. WhatsApp è nel suo verde (`--whatsapp`), l'unico altro colore del sito, così si trova subito. Sul telefono si vede sempre: nella barra in basso, oppure nella pagina quando i suoi pulsanti sono sullo schermo; mentre c'è la domanda sui cookie sta dentro quel riquadro. Sui tablet e sul computer sta in alto. Non copre mai i testi.
- **La lingua** si cambia in alto, anche sul telefono, accanto a «Menu». Si legge il codice (IT, EN, DE), senza bandiere: le bandiere indicano i Paesi, non le lingue.

### Le lingue

Ogni frase nasce in inglese e in italiano, una accanto all'altra: `['The terrace', 'La terrazza']`. Le altre quattro lingue si agganciano alla frase inglese. Se la cambi, il programma si ferma e dice quale traduzione manca: aggiungila nei quattro file di `_sorgenti/lingue/`, con la frase inglese nuova come chiave.

Il **polacco** ha due particolarità. I mesi cambiano forma: «kwiecień» da solo, «8 kwietnia» in una data (`MESI_DA_SOLI` e `MESI` in `_sorgenti/lingue.mjs`). E l'app non lo conosce: a chi scrive dal sito in polacco risponde in inglese, con una nota per Federico nella richiesta (`PER_APP` in `api/richiesta.mjs`). La pagina della caparra resta in polacco.

Per aggiungere una lingua si parte da `LINGUE` in `_sorgenti/lingue.mjs`: il programma e le prove dicono, uno alla volta, tutti i testi che mancano. Servono anche le sue parole in `_sorgenti/parole/` e in `api/_caparra.mjs`, i voli in `_sorgenti/dati.mjs`, e le sue lettere nei caratteri (`_sorgenti/caratteri/riduci.py`).

### Le foto

Gli originali stanno in `_sorgenti/originali/`, larghi 3200 pixel (4800 quelli da cui si ritaglia): non vanno in linea. Quelle del sito stanno in `foto/`, ognuna in più misure, e il browser prende da solo quella adatta allo schermo. `_sorgenti/foto.py` dà a tutte la luce di una giornata limpida: cambia solo luce e colore, non aggiunge e non toglie niente. I ritagli grandi stanno in `foto/grandi/` (in piedi, per il telefono), in `foto/alghero/` (distesi, per il computer) e in `foto/eroe-*` (la prima pagina).

Per una foto nuova, dal file del fotografo:

```bash
python3 -B _sorgenti/foto.py originale ~/Scaricati/DSC_0123.jpg sky-suite/terrazza-sera
```

Non trasformare i file del fotografo con altri programmi: alcuni hanno colori più ampi di quelli dello schermo (Adobe RGB) e senza il loro profilo si spengono. Era successo a sette foto, fra cui la copertina di Fronte Mare. Il comando qui sopra il profilo lo legge.

Poi il nome della foto va aggiunto in due posti: in `FOTO`, dentro `_sorgenti/foto.py`, con il trattamento (`FUORI` o `DENTRO`), e nella sua casa in `_sorgenti/dati.mjs`, con la descrizione in inglese e in italiano. Per rifare solo le foto di una casa, o solo i ritagli:

```bash
python3 -B _sorgenti/foto.py sky-suite
```

```bash
python3 -B _sorgenti/foto.py ritagli
```

**La tenda di Sopra il Mare.** Per ora non c'è, e ne arriverà una nuova. Per questo in tre foto la struttura bianca è stata tolta con il fotoritocco: `terrazza-vista-mare`, `soggiorno-terrazza` e `tavolo-colazione`, in `_sorgenti/originali/loft/`. Sono le uniche foto ritoccate: se le rifai dai file del fotografo, la struttura torna. Quando c'è la tenda nuova servono foto nuove, e in `_sorgenti/dati.mjs` la riga «Tenda da sole in terrazza» torna in `dotazioni.lido`.

**Fronte Mare e Sopra il Mare nella prima pagina.** Stanno una accanto all'altra perché sono nello stesso palazzo e hanno la stessa vista. I due ritagli sono gemelli (`GEMELLE` in `_sorgenti/foto.py`): orizzonte, isolotto e Capo Caccia cadono nello stesso punto. Se cambi una delle due foto, rimisura anche il suo ritaglio.

Quali misure esistono lo legge `_sorgenti/misure.mjs` dalla cartella `foto/`: se ne aggiungi o ne togli una, le pagine si adeguano da sole. La vecchia cartella `images/` resta perché qualcuno può avere ancora quegli indirizzi.

Dopo aver rifatto le foto servono anche questi due, nell'ordine:

```bash
node _sorgenti/icone.mjs
```

```bash
node _sorgenti/genera.mjs
```

L'indirizzo di ogni foto finisce con un'impronta (`?v=…`) che cambia insieme alla foto: chi aveva già visitato il sito vede subito quella nuova.

La copertina di ogni casa è `apertura` in `_sorgenti/dati.mjs`.

### I gradi del mare e dell'aria

Stanno in `mesi`, in `_sorgenti/dati.mjs`, con le fonti: il mare dal satellite davanti ad Alghero (2022-2026), l'aria dalle massime dell'aeroporto (2021-2025). Se li cambi, una prova dice quali risposte vanno riscritte.

### La guida

I temi (spiagge, mangiare, colazione, aperitivi, tramonti, gelato, cose da fare, luoghi segreti) sono `temi` in `_sorgenti/dati.mjs`, i posti sono `luoghi`: `c` dice in quale tema stanno. Le gite sono `gite`, lì accanto.

- **Un posto in due temi** si scrive due volte, con una frase diversa: Rafel è un ristorante, un bar e un posto per la colazione. Quando il sito conta i posti (`quantiPosti`) lo conta una volta sola.
- **I numeri scritti nelle frasi** («Quattordici tavoli…») devono essere quelli veri: una prova li confronta con l'elenco.
- **Le frasi sono di chi ospita**, o fatti controllati. Se un posto ha giorni o stagioni incerte lo si dice, e si mette il collegamento al sito ufficiale.
- **I nomi lunghi in tedesco** sul telefono non stanno in una riga: il titolo si rimpicciolisce da solo (`lunga`), e nelle schede piccole `SILLABE`, in `_sorgenti/pagine-guida.mjs`, dice dove andare a capo.

### «Dove dormire» e «Quando andare»

Rispondono alle due domande che si fanno prima di scegliere la casa. Testi e numeri sono `zone` e `quando` in `_sorgenti/dati.mjs`, la struttura è in `_sorgenti/pagine-guida.mjs`.

- **Le zone** sono sei, anche quelle dove non ci sono case: chi legge deve poter scegliere davvero. I minuti a piedi sono misurati sulle strade, a 80 metri al minuto.
- **La mappa** è disegnata da `mappaCitta`, in `_sorgenti/disegni.mjs`, con costa e strade di `_sorgenti/citta.mjs`. Vengono da OpenStreetMap: la riga «© OpenStreetMap» sotto la mappa è obbligatoria e non va tolta. I punti delle case sono `lat` e `lon` in `_sorgenti/dati.mjs`, gli stessi che legge Google: se si spostano, vanno rimisurati anche i minuti.
- **I mesi**: mare e massime sono quelli di `mesi`. I giorni di pioggia stanno lì accanto: la media 2011-2020 dei giorni con almeno un millimetro, dalla stazione dell'aeroporto (NOAA, 16520). Il tramonto lo calcola il programma. Il prezzo è il più basso del mese in `_sorgenti/prezzi-base.json`; dove l'app non ne ha ancora uno c'è «su richiesta».
- **Che cosa invecchia**: le frasi legate a un anno, come la data di Pasqua. Sono nella tabella «Da tenere aggiornato».

### Le date delle pagine

I motori di ricerca si fidano della data di una pagina solo se è vera. Il programma confronta ogni pagina con l'ultima volta e cambia la sua data solo se sono cambiati testi, foto o dati; i prezzi «da», che si muovono ogni giorno, non contano. Le date stanno in `_sorgenti/date-pagine.json`: lo scrive il programma, e va salvato insieme alle pagine.

### «Quanti siete?»

Nella home (`.scegli`) i numeri portano al confronto; nel confronto tolgono dall'elenco le case troppo piccole. La regola è `adatte`, in `_sorgenti/sito.js`: usa i posti letto di `_sorgenti/dati.mjs`, e oltre i sei posti propone le due di Via Lido insieme. Le frasi della risposta sono `inQuanti`, in `_sorgenti/parole/`. Il numero scelto vale anche per il calendario. Una prova controlla che con 3 restino Fronte Mare, Sopra il Mare e l'Attico, in ogni lingua.

### WhatsApp

Il pulsante che resta sullo schermo apre la conversazione con un messaggio già cominciato: la casa della pagina e, se sono state scelte, date e ospiti. Si nasconde quando coprirebbe le date, il calendario o il totale, e quando nella pagina c'è già un altro pulsante WhatsApp in vista. Il numero è `sito.wa` in `_sorgenti/dati.mjs`.

### Le prove

```bash
npm install
```

```bash
node --test "_sorgenti/prove/*.test.mjs"
```

Controllano il server dei prezzi, quello delle richieste e quello della caparra con un'app e uno Stripe finti, le traduzioni (complete, senza numeri o segnaposto persi), i titoli, i collegamenti, i vecchi indirizzi, i gradi scritti nelle risposte, quanti posti ha ogni tema della guida, le date delle pagine, il punto di ogni casa sulla mappa, WhatsApp su ogni pagina, le dotazioni di ogni casa, la chiave per Bing, e che nessun link segreto sia finito in un file. Dove c'è [Playwright](https://playwright.dev) aprono anche la pagina della caparra in un browser vero, dal link della conferma al pagamento; altrove quella prova si salta.

## Da tenere aggiornato

| Che cosa | Quando | Dove |
| --- | --- | --- |
| voli diretti | a inizio stagione | `voli` in `_sorgenti/dati.mjs` |
| imposta di soggiorno | quando esce la tariffa del nuovo anno | `regolePrezzo.imposta` |
| prenotazione della Pelosa | in primavera | `_sorgenti/pagine-guida.mjs` |
| acquario del corallo: chiuso per tutto il 2026 | in primavera: se ha riaperto, togliere l'avviso | `luoghi` in `_sorgenti/dati.mjs` |
| Grotta Verde: da maggio a ottobre, su prenotazione | in primavera | `luoghi` in `_sorgenti/dati.mjs` |
| guide dei ristoranti: La Saletta e Musciora Bottega nelle edizioni 2027, Musciora nella Michelin | a fine anno, quando escono le nuove | `luoghi` in `_sorgenti/dati.mjs` |
| voto, recensioni e anni da host, dal profilo Airbnb | ogni tanto; letti il 26 dicembre 2026 | `voto`, `recensioni` e `anniHost` di `sito`, in `_sorgenti/dati.mjs` |
| anni ad Alghero: «otto anni», detto da chi ospita il 26 dicembre 2026 | una volta l'anno | la frase nella home e in «Chi ti ospita», in `_sorgenti/pagine.mjs`, con le sue traduzioni |
| voto e recensioni di ogni casa, dal suo annuncio Airbnb | ogni tanto; letti il 26 dicembre 2026 | `voto` e `recensioni` delle case, in `_sorgenti/dati.mjs` |
| ascensore, letti, garage, culla, seggiolone, lavastoviglie, animali, strada che si sente in terrazza: dagli annunci Airbnb, letti il 26 dicembre 2026 | quando cambia un annuncio | `piani`, `sappi`, `letti`, `animali`, `compreso`, `parcheggi` e le domande, in `_sorgenti/dati.mjs` |
| gradi del mare e dell'aria | ogni due o tre anni | `mesi` in `_sorgenti/dati.mjs` |
| data di Pasqua, mese del Carnevale, date di Cap d'Any | a ogni inizio d'anno | `quando.mesi` in `_sorgenti/dati.mjs` |
| volo da Roma tutto l'anno | da metà gennaio 2027: la compagnia ha chiesto di lasciare la rotta | `voli` e le domande in `_sorgenti/dati.mjs` |
| «Aggiornata il …» in «Dove dormire» e «Quando andare» | quando si rileggono i loro contenuti | `aggiornata` di `zone` e `quando`, in `_sorgenti/dati.mjs` |

## Deciso

- Ricci di mare: restano in «Dove mangiare», anche se in Sardegna la pesca si ferma per tre anni dal 1° gennaio 2027 (L'Unione Sarda, Dire, dicembre 2026). Lo ha deciso chi ospita, il 26 dicembre 2026.
- Annunci Airbnb: il numero di ogni casa (`annuncio`, in `_sorgenti/dati.mjs`) va solo nei dati per Google, nella voce `sameAs`. Nelle pagine non c'è nessun link ad Airbnb, altrimenti gli ospiti prenotano là; lo controllano le prove.
- Arrivo: in tutte e cinque le case, Attico compreso, l'ospite sceglie fra accoglienza di persona e ingresso con un codice. Lo ha confermato chi ospita, il 26 dicembre 2026.
- Mappa: i punti di Via degli Orti 36 e Via Kennedy 76 vengono da OpenStreetMap e vanno d'accordo, entro una cinquantina di metri, con quelli degli annunci Airbnb. Se cambiano, vanno rimisurati anche i minuti a piedi (`lat`, `lon`, `distanzeOrti` e `distanzeAttico` in `_sorgenti/dati.mjs`).
- Bar Sport: resta fuori dalla guida. Con quel nome non si trova, e chi ospita ha deciso di lasciar perdere, il 26 dicembre 2026.

## Ancora da decidere

- La guida: il 26 dicembre 2026 chi ospita ha scelto i posti nuovi, che si sono aggiunti a quelli di prima. La sta rifacendo anche nell'app: quando è pronta le due si riallineano.
- Slow Bakery: le fonti più recenti (maggio 2026) danno via Eleonora d'Arborea 26, prima era in via Cagliari 30. Da confermare; nella guida c'è solo il collegamento alla mappa.
- Gli altri testi in prima persona: li rilegge chi ospita.
- «Dove dormire» e «Quando andare»: oltre alle frasi mese per mese contengono solo fatti controllati. I consigli personali di chi ospita vanno aggiunti quando ci sono.
- Sky Suite, Sea Suite e Attico: con quale ruolo le propone Federico.
- Cauzione, riscaldamento, orario del silenzio.
- Metri quadri di Attico, Sky Suite e Sea Suite.
- Le traduzioni in tedesco, francese, spagnolo e polacco: le ha scritte un'intelligenza artificiale, conviene farle leggere a una persona madrelingua.
- Tenda di Sopra il Mare: quando c'è quella nuova, foto e testi vanno aggiornati (vedi «Le foto»).
- Foto: il Lido dall'alto è largo solo 1920 pixel, ne serve uno più grande. Mancano un ritratto di Federico, un tramonto vero per la pagina «Tramonti», che ora si apre con la terrazza che guarda Capo Caccia di giorno, e qualche foto dei posti della guida: «Gelato» e «Cose da fare» mostrano la stessa veduta.
