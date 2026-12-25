/**
 * La pagina «Privacy e cookie», in coppie [inglese, italiano].
 * Dice quello che il sito fa davvero: se cambia lo script (sito.js), la memoria del browser o le statistiche, va cambiata anche questa.
 * Fra graffe i collegamenti, che il generatore riempie: {email}, {garante}, {whatsapp}, {vercel}, {vercelAnalytics}, {google}.
 */
export const privacy = {
  aggiornata: '2026-12-25',
  titolo: ['Privacy and cookies', 'Privacy e cookie'],
  apre: ['This website collects as little as it can. Here is what happens to your data, in plain words.', 'Questo sito raccoglie il meno possibile. Qui trovi che fine fanno i tuoi dati, in parole semplici.'],
  collegamenti: {
    garante: ['https://www.garanteprivacy.it', ['Garante per la protezione dei dati personali', 'Garante per la protezione dei dati personali']],
    whatsapp: ['https://www.whatsapp.com/legal/privacy-policy', ['WhatsApp’s privacy policy', 'regole sulla privacy di WhatsApp']],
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
        ['If a request sent with the form is never confirmed, your name, contact details and message are deleted from the app within four months of the departure date you asked for.', 'Se una richiesta mandata con il modulo non viene confermata, nome, contatti e messaggio si cancellano dall’app entro quattro mesi dalla data di partenza che avevi chiesto.'],
        ['If you write on WhatsApp, {whatsapp} applies too.', 'Se scrivi su WhatsApp valgono anche le {whatsapp}.'],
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
