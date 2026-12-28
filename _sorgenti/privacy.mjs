/**
 * La pagina «Privacy e cookie», in coppie [inglese, italiano].
 * Dice quello che il sito fa davvero: se cambia lo script (sito.js), la memoria del browser o le statistiche, va cambiata anche questa.
 * Fra graffe i collegamenti, che il generatore riempie: {email}, {garante}, {whatsapp}, {stripe}, {vercel}, {vercelAnalytics}, {google}.
 */
export const privacy = {
  aggiornata: '2026-12-28',
  titolo: ['Privacy and cookies', 'Privacy e cookie'],
  apre: ['This website collects as little as it can. Here is what happens to your data, in plain words.', 'Questo sito raccoglie il meno possibile. Qui trovi che fine fanno i tuoi dati, in parole semplici.'],
  collegamenti: {
    garante: ['https://www.garanteprivacy.it', ['Garante per la protezione dei dati personali', 'Garante per la protezione dei dati personali']],
    whatsapp: ['https://www.whatsapp.com/legal/privacy-policy', ['WhatsApp’s privacy policy', 'regole sulla privacy di WhatsApp']],
    stripe: ['https://stripe.com/privacy', ['Stripe', 'Stripe']],
    vercel: ['https://vercel.com/legal/privacy-policy', ['Vercel', 'Vercel']],
    vercelAnalytics: ['https://vercel.com/docs/analytics/privacy-policy', ['Vercel Web Analytics', 'Vercel Web Analytics']],
    google: ['https://policies.google.com/privacy', ['Google Analytics 4', 'Google Analytics 4']],
  },
  sezioni: [
    {
      id: 'titolare', titolo: ['Who is responsible', 'Chi è il titolare'],
      testo: [['Federico Mocci, Alghero (Sassari), Italy, VAT number 02821390909. For anything about your data, write to {email}.', 'Federico Mocci, Alghero (SS), partita IVA 02821390909. Per qualsiasi cosa sui tuoi dati scrivi a {email}.']],
    },
    {
      id: 'richiesta', titolo: ['What you send me', 'Quello che mi mandi tu'],
      testo: [
        ['There are no accounts. You can ask for a home in two ways: with a message on WhatsApp or by email, which the website writes and you send yourself, or with the form on the website. The form sends me your name, your email, the home, the dates, the number of guests, whether you’re bringing a pet, the total, the language of the page and, if you add them, your phone number and your message. I use them to answer you, to prepare your stay and to do what the law asks of a host, such as registering guests and issuing a receipt.', 'Non ci si registra. Una casa si può chiedere in due modi: con un messaggio su WhatsApp o per email, che il sito scrive e mandi tu, oppure con il modulo del sito. Il modulo mi manda nome, email, casa, date, quanti siete, se portate un animale, il totale, la lingua della pagina e, se li aggiungi, telefono e messaggio. Li uso per risponderti, per preparare il soggiorno e per quello che la legge chiede a chi ospita, come registrare gli ospiti e fare la ricevuta.'],
        ['A request sent with the form passes through this website’s server and is saved in ToDo Host, the app I manage the homes with. Both work on servers in Stockholm, Sweden, run for me by {vercel} and Supabase. The app tells me with a notification on my phone, which Apple or Google deliver without being able to read it, or, if the phone can’t be reached, with an email that has your name, the home and the dates and goes through Resend, in the United States. To stop anyone flooding the form, the server turns your IP address into a code, kept for two days at most.', 'Una richiesta mandata con il modulo passa dal server di questo sito e viene salvata in ToDo Host, l’app con cui gestisco le case. Lavorano tutti e due su server a Stoccolma, in Svezia, che {vercel} e Supabase tengono per me. L’app mi avvisa con una notifica sul telefono, che Apple o Google consegnano senza poterla leggere, oppure, se il telefono non si raggiunge, con un’email che contiene il tuo nome, la casa e le date e passa da Resend, negli Stati Uniti. Perché nessuno possa intasare il modulo, il server trasforma il tuo indirizzo IP in un codice, che resta al massimo due giorni.'],
        ['The legal basis is your own request and, once you book, our agreement and the law. I keep messages for as long as the request and the stay need them, and accounting documents for as long as the law requires.', 'La base giuridica è la tua richiesta e, quando prenoti, il nostro accordo e la legge. Tengo i messaggi per il tempo che serve alla richiesta e al soggiorno, i documenti contabili per il tempo previsto dalla legge.'],
        ['If a request is never confirmed, your name, contact details and message are deleted from the app within four months of the departure date you asked for.', 'Se una richiesta non viene confermata, nome, contatti e messaggio si cancellano dall’app entro quattro mesi dalla data di partenza che avevi chiesto.'],
        ['If you write on WhatsApp, I may copy your request into the same app, to answer you with the link for the deposit, and {whatsapp} applies too.', 'Se scrivi su WhatsApp posso copiare la tua richiesta nella stessa app, per risponderti con il link della caparra, e valgono anche le {whatsapp}.'],
      ],
    },
    {
      id: 'caparra', titolo: ['If you pay the deposit by card', 'Se paghi la caparra con la carta'],
      testo: [
        ['You pay on a page of {stripe}, the company that handles the payment for me. Your card details go only there, and on that page Stripe’s own rules and cookies apply. The website tells Stripe the home, the dates, the amounts, your language, the code of your booking and, if you’ve given it to me, your email, to which Stripe sends the receipt; otherwise Stripe asks you for it. On Stripe I see your name, the last four digits of the card, the amount and the date of the payment, and I keep them for as long as the law requires for accounting documents. When the deposit arrives, the app lets me know as it does for a request, with the amount too.', 'Paghi su una pagina di {stripe}, la società che si occupa del pagamento per me. I dati della carta vanno solo lì, e su quella pagina valgono le regole e i cookie di Stripe. Il sito dice a Stripe la casa, le date, gli importi, la lingua, il codice della prenotazione e, se me l’hai data, la tua email, a cui Stripe manda la ricevuta; altrimenti te la chiede Stripe. Su Stripe io vedo il nome, le ultime quattro cifre della carta, l’importo e la data del pagamento, e li tengo per il tempo che la legge prevede per i documenti contabili. Quando la caparra arriva me lo dice l’app, come per le richieste, con in più l’importo.'],
        ['In Europe the company is Stripe Payments Europe, Limited, in Ireland. It also uses the data for its own purposes, to prevent fraud and to follow the rules on payments, and may transfer them to the United States under the EU–U.S. Data Privacy Framework. The legal basis is our agreement.', 'In Europa la società è Stripe Payments Europe, Limited, in Irlanda. Usa i dati anche per conto proprio, per prevenire le frodi e rispettare le regole sui pagamenti, e può trasferirli negli Stati Uniti nell’ambito del Data Privacy Framework UE-USA. La base giuridica è il nostro accordo.'],
        ['The link I send you contains a code that stands for your booking. Anyone who has it sees the home, the dates, the amounts and, on the payment page, your email: share it only with people you trust. To stop anyone trying codes at random, the server counts the attempts with a code made from the IP address, as it does for the form.', 'Il link che ti mando contiene un codice che indica la tua prenotazione. Chi ce l’ha vede la casa, le date, gli importi e, nella pagina di pagamento, la tua email: passalo solo a persone di cui ti fidi. Perché nessuno provi codici a caso, il server conta i tentativi con un codice ricavato dall’indirizzo IP, come fa per il modulo.'],
      ],
    },
    {
      id: 'browser', titolo: ['What stays in your browser', 'Quello che resta nel tuo browser'],
      testo: [
        ['So that you don’t have to start again on every page, the website remembers your dates, the number of guests, the home, the currency, the name you typed and which dates you have already asked for. All of this stays in your browser. I see it only when you send me a request. The email, the phone number and the message you write in the form are not kept there.', 'Per non farti ricominciare a ogni pagina, il sito ricorda le date, quanti siete, la casa, la valuta, il nome che hai scritto e quali date hai già chiesto. Tutto questo resta nel tuo browser. Io lo vedo solo quando mi mandi una richiesta. L’email, il telefono e il messaggio che scrivi nel modulo lì non restano.'],
        ['On the booking page, the dates and the number of guests also appear in the address of the page, so that you can share the link with the people traveling with you.', 'Nella pagina delle prenotazioni le date e il numero di ospiti compaiono anche nell’indirizzo, così puoi mandare il link a chi viene con te.'],
      ],
    },
    {
      id: 'server', titolo: ['What the server receives', 'Quello che riceve il server'],
      testo: [
        ['The website is hosted by {vercel}. Like any server, theirs receives the technical data your browser sends: IP address, type of browser, page and time. They are used to show you the pages and to keep the website safe. The legal basis is my legitimate interest in a website that works.', 'Il sito è ospitato da {vercel}. Come ogni server, il loro riceve i dati tecnici che manda il browser: indirizzo IP, tipo di browser, pagina e ora. Servono a mostrarti le pagine e a tenere il sito al sicuro. La base giuridica è il mio legittimo interesse ad avere un sito che funziona.'],
        ['Fonts, photographs and maps are stored on this website: to show them, your browser contacts no one else. Links to Google Maps and to other websites open there, under their own rules.', 'Caratteri, fotografie e mappe stanno su questo sito: per mostrarli il browser non contatta nessun altro. I collegamenti a Google Maps e ad altri siti si aprono lì, con le loro regole.'],
      ],
    },
    {
      id: 'statistiche', titolo: ['Statistics', 'Statistiche'],
      testo: [
        ['{vercelAnalytics} counts visits without cookies and without storing anything on your device. It works with a code calculated from the request, discarded after 24 hours, and gives me only totals: pages, countries, types of device. The legal basis is my legitimate interest in knowing which pages are useful.', '{vercelAnalytics} conta le visite senza cookie e senza salvare niente sul tuo dispositivo. Usa un codice calcolato dalla richiesta, cancellato dopo 24 ore, e mi dà solo dei totali: pagine, Paesi, tipi di dispositivo. La base giuridica è il mio legittimo interesse a capire quali pagine servono.'],
        ['{google}, provided by Google Ireland Limited, starts only if you say yes. It uses cookies and tells me which pages are visited and how many people then write, call or use the form. Google may transfer data to the United States under the EU–U.S. Data Privacy Framework. The legal basis is your consent, and you can withdraw it whenever you like.', '{google}, di Google Ireland Limited, parte solo se dici di sì. Usa i cookie e mi dice quali pagine vengono visitate e quante persone poi scrivono, chiamano o usano il modulo. Google può trasferire dati negli Stati Uniti nell’ambito del Data Privacy Framework UE-USA. La base giuridica è il tuo consenso, che puoi ritirare quando vuoi.'],
      ],
    },
    {
      id: 'cookie', titolo: ['Cookies and browser memory', 'Cookie e memoria del browser'],
      tabella: {
        testa: [['Name', 'Nome'], ['What it’s for', 'A cosa serve'], ['How long it lasts', 'Quanto dura']],
        righe: [
          ['afm-soggiorno', ['Remembers dates, guests, home, currency, name and dates already requested', 'Ricorda date, ospiti, casa, valuta, nome e date già chieste'], ['Until you delete it', 'Finché non la cancelli']],
          ['afm-mese', ['Opens the calendar on the month you tapped', 'Apre il calendario sul mese che hai toccato'], ['Until you close the tab', 'Finché non chiudi la scheda']],
          ['afm-lingua', ['Remembers that you closed the language suggestion', 'Ricorda che hai chiuso il suggerimento della lingua'], ['Until you delete it', 'Finché non la cancelli']],
          ['cookie-consent', ['Remembers your answer about statistics', 'Ricorda la tua risposta sulle statistiche'], ['Until you delete it', 'Finché non la cancelli']],
          ['_ga, _ga_*', ['Google Analytics cookies, only if you say yes', 'Cookie di Google Analytics, solo se dici di sì'], ['2 years', '2 anni']],
        ],
      },
      testo: [['The first four aren’t cookies: they are technical notes in your browser’s memory, and they need no consent. There are no advertising or profiling cookies. You can delete everything from your browser settings.', 'I primi quattro non sono cookie: sono appunti tecnici nella memoria del browser e non richiedono consenso. Non ci sono cookie pubblicitari né di profilazione. Puoi cancellare tutto dalle impostazioni del browser.']],
      scelta: ['Change my answer about statistics', 'Cambia la risposta sulle statistiche'],
    },
    {
      id: 'diritti', titolo: ['Your rights', 'I tuoi diritti'],
      testo: [['You can ask me for a copy of your data, have it corrected or deleted, limit its use, take it elsewhere, object to its use or withdraw your consent (articles 7 and 15 to 22 of the GDPR). Write to {email}: I answer within a month. If you think something is wrong you can complain to the Italian authority, the {garante}, or to the one in your country.', 'Puoi chiedermi una copia dei tuoi dati, farli correggere o cancellare, limitarne l’uso, portarli altrove, opporti al loro uso o ritirare il consenso (articoli 7 e da 15 a 22 del GDPR). Scrivi a {email}: rispondo entro un mese. Se pensi che qualcosa non vada puoi fare reclamo al {garante} o all’autorità del tuo Paese.']],
    },
  ],
};
