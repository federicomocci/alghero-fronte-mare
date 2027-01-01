(() => {
'use strict';
const D = {"modo":"sito","wa":"393293370792","tel":"+393293370792","telScritto":"+39 329 337 0792","email":"algherovistamare@gmail.com","regole":{"sconto":10,"minNotti":3,"settimana":10,"acconto":30,"disdetta":30,"imposta":{"euro":2,"notti":7,"anno":2027}},"case":[{"id":"fronte","nome":"Fronte Mare","posti":4,"piano":{"de":"Zweiter Stock mit Aufzug"},"foto":"/foto/fronte-mare/hero-terrazza-800.webp?v=199a6d"},{"id":"sopra","nome":"Sopra il Mare","posti":4,"piano":{"de":"Dritter Stock mit Aufzug"},"foto":"/foto/loft/terrazza-vista-mare-800.webp?v=d2eaf4"},{"id":"sky","nome":"Sky Suite","posti":2,"piano":{"de":"Vierter Stock mit Aufzug"},"foto":"/foto/sky-suite/hero-terrazza-800.webp?v=942029"},{"id":"sea","nome":"Sea Suite","posti":2,"piano":{"de":"Dritter Stock mit Aufzug"},"foto":"/foto/sea-suite/terrazza-vista-mare-800.webp?v=63dfff"},{"id":"attico","nome":"Attico Vista Mare","posti":6,"piano":{"de":"Sechster Stock, Aufzug bis zum fünften"},"foto":"/foto/attico/terrazza-lettini-800.webp?v=f1a9c6"}],"mesi":{"de":["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"]},"mesiDaSoli":{"de":["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"]},"stagione":[[15,15],[14,16],[15,18],[16,20],[19,24],[23,30],[25,33],[26,32],[25,29],[23,25],[20,20],[17,16]],"consigli":{"de":["So still ist Alghero sonst nie: leere Bastionen und ein Tisch, wo immer Sie möchten.","Echte Nebensaison. Das schönste Licht für eine Wanderung an der Punta Giglio.","Die ersten Mittagessen im Freien. Das Meer ist noch kalt, und die Preise gehören zu den niedrigsten des Jahres.","Der Monat zum Wandern: Punta Giglio und Capo Caccia ohne Hitze.","Strandtage fast ohne Menschen. Baden ist etwas für Mutige.","Neben dem September mein Lieblingsmonat: warmes Wasser, weniger Menschen, niedrigere Preise als im August.","Nach Le Bombarde fahren Sie vor 9 Uhr oder am späten Nachmittag.","Alles ist voll, und alles ist lebendig. Wer Platz sucht, fährt hinauf nach Porto Ferro.","Neben dem Juni mein Lieblingsmonat: Das Meer ist so warm wie im Juli, und der Andrang ist vorbei.","Baden kann man noch immer, und die Strände gehören wieder den Einheimischen.","Abendessen in der Altstadt, ohne Tage vorher zu reservieren, und lange Spaziergänge am Meer.","Bastionen, Wein und Sonnenuntergänge um fünf."]},"link":{"de":{"prenota":"/de/buchen","privacy":"/de/datenschutz","fronte":"/de/lido-113-fronte-mare","sopra":"/de/lido-113-loft","sky":"/de/orti-36-sky-suite","sea":"/de/orti-36-sea-suite","attico":"/de/attico-vista-mare"}},"icone":{"prec":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15 4 7 12l8 8\"/><\/svg>","succ":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m9 4 8 8-8 8\"/><\/svg>","whatsapp":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\"/><\/svg>"},"api":"/api/prezzi","apiCambio":"/api/cambio","apiRichiesta":"/api/richiesta","apiCaparra":"/api/caparra","ga":"G-SWY4HV4168"};
const GG = 86400000;
const daIso = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / GG;
const aIso = (n) => new Date(n * GG).toISOString().slice(0, 10);
function parti(n) {
const d = new Date(n * GG);
return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, g: d.getUTCDate(), s: (d.getUTCDay() + 6) % 7 };
}
const primoDelMese = (a, m) => Date.UTC(a, m - 1, 1) / GG;
const giorniDelMese = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
function oggiAdAlghero(adesso = new Date()) {
return daIso(
new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(adesso)
);
}
function notte(cal, n) {
const i = n - cal.primo;
return i < 0 || i >= cal.notti.length ? undefined : cal.notti[i];
}
const dormibile = (cal, n) => { const v = notte(cal, n); return v !== undefined && v !== 0; };
function libera(cal, da, a) {
for (let n = da; n < a; n++) if (!dormibile(cal, n)) return false;
return true;
}
function conto(cal, da, a, regole) {
const righe = [];
let somma = 0;
let chiedi = !cal;
for (let n = da; cal && n < a; n++) {
const v = notte(cal, n);
if (!v) { chiedi = true; continue; }
somma += v;
const u = righe[righe.length - 1];
if (u && u.prezzo === v) u.notti++;
else righe.push({ prezzo: v, notti: 1 });
}
const sconto = !chiedi && a - da >= 7 ? Math.round((somma * regole.settimana) / 100) : 0;
return { notti: a - da, righe, somma, sconto, totale: chiedi ? null : somma - sconto };
}
const ultimoRimborso = (arrivo, oggi, regole) => (arrivo - regole.disdetta >= oggi ? arrivo - regole.disdetta : null);
function vicine(cal, da, notti, oggi, raggio = 28) {
let prima = null;
let dopo = null;
for (let k = 1; k <= raggio && (prima === null || dopo === null); k++) {
if (prima === null && da - k >= oggi && libera(cal, da - k, da - k + notti)) prima = da - k;
if (dopo === null && libera(cal, da + k, da + k + notti)) dopo = da + k;
}
return [prima, dopo].filter((x) => x !== null);
}
function minimiPerMese(cal) {
const m = {};
cal.notti.forEach((v, i) => {
if (!v) return;
const { m: k } = parti(cal.primo + i);
if (!m[k] || v < m[k]) m[k] = v;
});
return m;
}
function tramonto(n, lat = 40.57744, lon = 8.31382) {
const { a, m, g } = parti(n);
const rad = Math.PI / 180;
const y = ((2 * Math.PI) / 365) * (n - primoDelMese(a, 1) + 0.25);
const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(y) - 0.032077 * Math.sin(y) - 0.014615 * Math.cos(2 * y) - 0.040849 * Math.sin(2 * y));
const dec =
0.006918 - 0.399912 * Math.cos(y) + 0.070257 * Math.sin(y) - 0.006758 * Math.cos(2 * y) + 0.000907 * Math.sin(2 * y) -
0.002697 * Math.cos(3 * y) + 0.00148 * Math.sin(3 * y);
const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
const minuti = 720 - 4 * (lon - ha) - eq;
const [ore, min] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false })
.format(new Date(Date.UTC(a, m - 1, g, 0, Math.round(minuti)))).split(':').map(Number);
return { ore, min };
}
const imposta = (adulti, notti, r) => adulti * Math.min(notti, r.notti) * r.euro;
const due = (n) => String(n).padStart(2, '0');
const FORMA = {
en: { mila: ',', euro: (x) => `€${x}`, giorno: (g, m) => `${m} ${g}`, lungo: (s, x) => `${s}, ${x}`, ora: (h, m) => `${h % 12 || 12}:${due(m)} ${h < 12 ? 'AM' : 'PM'}` },
it: { mila: '.', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g === 1 ? '1º' : g} ${m}`, lungo: (s, x) => `${s} ${x}`, ora: (h, m) => `${h}:${due(m)}` },
de: { mila: '.', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g}. ${m}`, lungo: (s, x) => `${s}, ${x}`, ora: (h, m) => `${h}:${due(m)}` },
fr: { mila: '\u202f', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g === 1 ? '1er' : g} ${m}`, lungo: (s, x) => `${s} ${x}`, ora: (h, m) => `${h}\u00a0h\u00a0${due(m)}` },
es: { mila: '.', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g} de ${m}`, lungo: (s, x) => `${s}, ${x}`, ora: (h, m) => `${h}:${due(m)}` },
pl: { mila: '\u00a0', euro: (x) => `${x}\u00a0€`, giorno: (g, m) => `${g} ${m}`, lungo: (s, x) => `${s}, ${x}`, ora: (h, m) => `${h}:${due(m)}` },
};
const migliaia = (n, l) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, FORMA[l].mila);
const euro = (n, l) => FORMA[l].euro(migliaia(n, l));
const decimale = (n, l) => (l === 'en' ? String(n) : String(n).replace('.', ','));
const gradi = (c, l) => (l === 'en' ? Math.round((c * 9) / 5 + 32) : c);
const ora = ({ ore, min }, l) => FORMA[l].ora(ore, min);
const giorno = (n, l, nomi) => { const p = parti(n); return FORMA[l].giorno(p.g, nomi[p.m - 1]); };
const giornoLungo = (n, l, giorni, nomi) => FORMA[l].lungo(giorni[parti(n).s], giorno(n, l, nomi));
function periodo(da, a, l, nomi) {
const x = parti(da);
const y = parti(a);
if (x.m !== y.m || x.a !== y.a) return `${giorno(da, l, nomi)} – ${giorno(a, l, nomi)}`;
return l === 'en' ? `${giorno(da, l, nomi)} – ${y.g}` : `${x.g}${l === 'de' ? '.' : ''}–${giorno(a, l, nomi)}`;
}

const T = {};
T.de = {
formato: 'de-DE',
giorni: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
numeri: ['Keine', 'Eine', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs'],
notti: (n) => `${n} ${n === 1 ? 'Nacht' : 'Nächte'}`,
adulti: (n) => `${n} Erwachsene${n === 1 ? 'n' : ''}`,
bambini: (n) => `${n} Kind${n === 1 ? '' : 'er'}`,
e: ' und ',
da: (p) => `Ab <b>${p}</b> pro Nacht`,
daCorto: (p) => `ab ${p}`,
richiesta: 'Preis auf Anfrage',
passato: 'vorbei', occupata: 'nicht frei', chiedi: 'Preis auf Anfrage', corta: 'weniger als drei freie Nächte', aNotte: (p) => `${p} pro Nacht`,
tuoArrivo: 'Ihre Anreise', tuaPartenza: 'Ihre Abreise', dentro: 'Teil Ihres Aufenthalts',
guida0: 'Wählen Sie den Anreisetag.',
guida1: (g) => `Anreise: ${g}. Wählen Sie jetzt den Abreisetag.`,
minimo: 'Der Mindestaufenthalt beträgt drei Nächte, deshalb hat sich der Abreisetag verschoben. Möchten Sie kürzer bleiben?',
brevi: (g) => `${g}: weniger als drei freie Nächte. Wenn Ihnen das reicht, fragen Sie Federico.`,
scriviLui: 'schreiben Sie Federico',
mesePrec: 'Voriger Monat', meseSucc: 'Nächster Monat',
tutte: 'Alle Wohnungen zeigen',
nota: (c, p, scelta, via) => (scelta ? `Preis pro Nacht für ${scelta}, alles inbegriffen.` : c ? 'Preis pro Nacht, alles inbegriffen.' : p > 6 ? 'Preis pro Nacht für Fronte Mare und Sopra il Mare zusammen, alles inbegriffen.' : `Niedrigster Preis pro Nacht unter den Wohnungen für ${p} ${p === 1 ? 'Person' : 'Personen'}, alles inbegriffen.`) + ` Mindestaufenthalt drei Nächte; für weniger ${via}. Ab sieben Nächten ${D.regole.settimana}\u00a0% günstiger.`,
errore: 'Die Preise lassen sich gerade nicht laden. Wählen Sie trotzdem Ihre Reisedaten: Federico bestätigt Preis und Verfügbarkeit selbst, meist innerhalb weniger Minuten.',
spenta: 'Für diese Wohnung gibt es den Preis zurzeit auf Anfrage. Wählen Sie Ihre Reisedaten, Federico antwortet Ihnen.',
esempio: 'Vorschau: Preise und freie Nächte sind hier erfunden, um zu zeigen, wie die Seite funktioniert.',
istantanea: (q) => `Vorschau: echte Preise und freie Nächte, abgerufen am ${q}. Auf der Website aktualisieren sie sich von selbst.`,
soggiorno: 'Ihr Aufenthalt',
vuoto: 'Wählen Sie Anreise- und Abreisetag. Der Gesamtpreis erscheint hier.',
dubbi: 'Noch unsicher bei den Reisedaten? Fragen Sie Federico.', scrivi: 'Per WhatsApp schreiben',
scegliCasa: 'Wählen Sie jetzt eine Wohnung.',
settimana: `${D.regole.settimana}\u00a0% weniger ab sieben Nächten`,
totale: 'Gesamt', dubbio: 'Den Preis für diese Nächte nennt Ihnen Federico.',
circa: (x) => `Etwa ${x}. Sie zahlen in Euro.`, valuta: 'Gesamtpreis auch in einer anderen Währung zeigen',
valute: { '': 'Nur Euro', USD: 'US-Dollar', GBP: 'Britische Pfund', CHF: 'Schweizer Franken', DKK: 'Dänische Kronen', SEK: 'Schwedische Kronen', NOK: 'Norwegische Kronen', PLN: 'Polnische Zloty' },
acconto: `Zur Bestätigung ${D.regole.acconto}\u00a0%`, saldo: 'Bei der Ankunft',
disdetta: (g) => `Bei Stornierung bis zum ${g} erstattet Ihnen Federico alles. Danach wird die Anzahlung von ${D.regole.acconto}\u00a0% nicht erstattet.`,
disdettaTardi: `Bis zur Ankunft sind es weniger als ${D.regole.disdetta}\u00a0Tage: Wenn Sie stornieren, wird die Anzahlung von ${D.regole.acconto}\u00a0% nicht erstattet.`,
imposta: (x, anno) => `Dazu kommt die Kurtaxe von Alghero: ${x} für die Erwachsenen (Tarif ${anno}; Kinder unter 12 Jahren zahlen nichts).`,
giorniQuelli: (m, a, t) => `<b>In dieser Zeit</b> hat das Meer ${m}, tagsüber sind es bis zu ${a}, und die Sonne geht um ${t}\u00a0Uhr unter.`,
quantiAdulti: 'Erwachsene', quantiBambini: 'Kinder', animali: 'Wir bringen ein Haustier mit', nome: 'Ihr Name',
meno: 'Eins weniger', piu: 'Eins mehr',
wa: 'Anfrage per WhatsApp senden', email: 'Per E-Mail senden',
niente: 'Sie zahlen jetzt nichts. Per WhatsApp antwortet Federico meist innerhalb weniger Minuten.',
oppureQui: 'Oder per E-Mail anfragen', tuaEmail: 'Ihre E-Mail-Adresse', altro: 'Telefonnummer oder Nachricht hinzufügen', telefono: 'Telefon, mit Ländervorwahl', testo: 'Nachricht',
riprova: 'Noch einmal senden', invia: 'Anfrage senden', invio: 'Wird gesendet…',
risponde: 'Federico antwortet Ihnen an diese Adresse und nutzt die Angaben nur für Ihre Anfrage und Ihren Aufenthalt.', privacy: 'Datenschutz',
errori: { nome: 'Bitte schreiben Sie Ihren Namen.', email: 'Bitte prüfen Sie die E-Mail-Adresse: Sie muss vollständig sein, zum Beispiel name@beispiel.de.', telefono: 'Bitte schreiben Sie die ganze Nummer mit Ländervorwahl, zum Beispiel +49.' },
inviata: 'Anfrage gesendet', rispondeA: (m) => (m ? `Federico antwortet Ihnen an <b>${m}</b>.` : 'Federico antwortet Ihnen per E-Mail.'), nonAncora: 'Noch ist nichts gebucht und nichts zu zahlen: Zuerst bestätigt Federico.', fretta: 'Eilt es, oder möchten Sie etwas ändern?',
cambiata: 'Die Anfrage wurde nicht gesendet: Während Sie gewählt haben, hat sich etwas geändert. So sieht es jetzt aus.',
fallita: 'Die Anfrage konnte nicht gesendet werden. Schicken Sie sie per WhatsApp oder E-Mail: Die Nachricht ist schon geschrieben.',
incerta: 'Es ist nicht sicher, ob die Anfrage angekommen ist. Senden Sie sie noch einmal: Falls Federico sie schon hat, kommt sie nicht doppelt an. Oder schicken Sie sie per WhatsApp oder E-Mail: Die Nachricht ist schon geschrieben.',
meta: (si, no) => `Die Anfrage für ${si} ist angekommen, die für ${no} vielleicht nicht. Senden Sie sie noch einmal: Bei Federico kommt nichts doppelt an. Oder schreiben Sie per WhatsApp oder E-Mail.`,
presa: (si, no) => `Die Anfrage für ${si} ist bei Federico angekommen, aber ${no} ist inzwischen anderweitig vergeben. Schreiben Sie per WhatsApp, was Ihnen lieber ist.`,
moduloProva: 'Vorschau: Von hier wird nichts gesendet. Auf der Website kommt die Anfrage auf Federicos Telefon an.',
leggi: 'Nachricht lesen oder kopieren', copia: 'Nachricht kopieren', copiato: 'Kopiert', noCopia: 'Markieren Sie den Text oben, um ihn zu kopieren',
oppure: 'Oder schreiben Sie an',
occupataTitolo: (c, p) => `${c} ist nicht in allen Nächten frei, ${p}`, vicine: 'Freie Termine davor oder danach:', altrove: 'In Ihrem Zeitraum frei:', nienteLibero: 'Vielleicht findet Federico trotzdem etwas für Sie. Schreiben Sie ihm Ihre Reisedaten.',
troppi: (c, x, n) => `${c} hat Platz für ${x} Personen, für ${n} ist die Wohnung zu klein.`,
lista0: 'Die fünf Wohnungen', listaPer: (n) => (n === 1 ? 'Wohnungen für eine Person' : `Wohnungen für ${n} Personen`), listaDue: (p) => `Beide Wohnungen am Strand sind frei, ${p}`,
lista: (n, p) => (n === 'Keine' ? `Keine Wohnung ist in allen Nächten frei, ${p}` : `${n} ${n === 'Eine' ? 'Wohnung ist' : 'Wohnungen sind'} frei, ${p}`),
dorme: (n) => `Für ${n} Personen`, media: (p) => `etwa ${p} pro Nacht`, scegli: 'Wählen', scelta: 'Gewählt', vedi: 'Zur Wohnung',
nonLibera: 'Nicht in allen diesen Nächten frei', prossime: 'Nicht in allen diesen Nächten frei. Freie Termine davor oder danach:', virgolette: (x) => `„${x}“ Federico`,
insieme: 'Fronte Mare und Sopra il Mare zusammen', insiemeSotto: 'Im selben Haus, für 8 Personen',
piccole: 'Sky Suite und Sea Suite sind für zwei Personen, deshalb fehlen sie in dieser Liste.',
inQuanti: (n, nomi, quante) => {
const q = n === 1 ? 'eine Person' : `${['zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'][n - 2]} Personen`;
if (quante === 5) return `Für ${q} passen alle fünf Wohnungen.`;
if (n > 6) return `Für ${q} nehmen Sie ${nomi} zusammen: im selben Haus, mit Platz für acht.`;
return n > 4 ? `Für ${q} passt ${nomi}. Oder Fronte Mare und Sopra il Mare zusammen: im selben Haus, mit Platz für acht.` : `Für ${q} passen ${nomi}.`;
},
barra0: (p) => (p ? `Ab <b>${p}</b> pro Nacht` : 'Termine und Preise'), barraVia0: 'Datum wählen', barraVia1: 'Wohnungen zeigen', barraVia2: 'Anfragen', vaiCasa: 'Gesamtpreis zeigen',
fotoDi: (a, b) => `${a} von ${b}`,
messaggio: (x) => `Hallo Federico,\n\nich möchte ${x.casa} vom ${x.stessoMese ? `${x.numero(x.da)}.` : x.giorno(x.da) + (x.stessoAnno ? '' : ` ${x.anno(x.da)}`)} bis ${x.giorno(x.a)} ${x.anno(x.a)} buchen (${x.notti}), für ${x.adulti}${x.bambini ? ` und ${x.bambini}` : ''}${x.animali ? ', mit einem Haustier' : ''}. ${x.totale ? `Die Website zeigt einen Gesamtpreis von ${x.totale}.` : 'Können Sie mir den Preis nennen?'} ${x.due ? 'Sind beide noch frei?' : 'Ist die Wohnung noch frei?'}\n\nVielen Dank${x.nome ? `\n${x.nome}` : '!'}\n\n${x.perFederico}`,
messaggioBreve: (x) => `Hallo Federico,\n\nich möchte ${x.casa || 'eine Ihrer Wohnungen'} für ${x.adulti}${x.bambini ? ` und ${x.bambini}` : ''}${x.animali ? ' und ein Haustier' : ''} buchen, ${x.notti ? `aber nur für ${x.notti}: ${x.periodo} ${x.anno}` : `aber für weniger als drei Nächte${x.arrivo ? `, Anreise am ${x.arrivo} ${x.anno}` : ''}`}. ${x.notti ? 'Ich weiß, dass der Mindestaufenthalt drei Nächte beträgt. ' : ''}Wäre das möglich?\n\n${x.arrivo ? `Vielen Dank!\n\n${x.perFederico}` : `${x.perFederico}\n\nMeine Reisedaten: `}`,
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const oggi = oggiAdAlghero();
const art = D.modo === 'artefatto';
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const CASE = D.case;
const casaDi = Object.fromEntries(CASE.map((c) => [c.id, c]));
const MIN = D.regole.minNotti;
const linguaDi = (el) => el.closest('[data-l]').dataset.l;
const LINGUA = navigator.language || '';
const ZONA = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
const inAmerica = /^(America|US)\/|^Pacific\/Honolulu/.test(ZONA);
const daDomenica = inAmerica && /^en(-(US|CA))?$/i.test(LINGUA);
const fahrenheit = inAmerica && /^en(-US)?$/i.test(LINGUA);
const caldo = (c, l) => (l !== 'en' ? `${c}°` : fahrenheit ? `${gradi(c, l)}°F` : `${c}°C`);
if (!fahrenheit) $$('[data-c]').forEach((x) => { x.textContent = `${x.dataset.c}°${x.dataset.corta === undefined ? 'C' : ''}`; });
const quando = (l) => periodo(S.da, S.a, l, D.mesi[l]);
const lungo = (n, l) => giornoLungo(n, l, T[l].giorni, D.mesi[l]);
const minuscola = (x) => x.charAt(0).toLowerCase() + x.slice(1);
const maiuscola = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const VALUTE = { US: 'USD', GB: 'GBP', CH: 'CHF', LI: 'CHF', DK: 'DKK', SE: 'SEK', NO: 'NOK', PL: 'PLN' };
const VALUTE_LINGUA = { da: 'DKK', sv: 'SEK', nb: 'NOK', nn: 'NOK', no: 'NOK', pl: 'PLN' };
const VALUTE_ZONA = { London: 'GBP', Zurich: 'CHF', Copenhagen: 'DKK', Stockholm: 'SEK', Oslo: 'NOK', Warsaw: 'PLN' };
const valutaDiCasa = () => {
const [l, p] = LINGUA.split('-');
const paese = (p || '').toUpperCase();
if (paese && !(paese === 'US' && !inAmerica)) return VALUTE[paese] || '';
return VALUTE_LINGUA[l] || VALUTE_ZONA[ZONA.replace('Europe/', '')] || '';
};
const S = { da: null, a: null, casa: null, adulti: 2, bambini: 0, detto: false, animali: false, nome: '', valuta: valutaDiCasa(), chieste: [] };
const M = { email: '', telefono: '', testo: '' };
const persone = () => S.adulti + S.bambini;
const CHIAVE = 'afm-soggiorno';
const fermo = () => ({ ...S, da: S.da === null ? null : aIso(S.da), a: S.a === null ? null : aIso(S.a) });
const numero = (v, min, max, se) => (Number.isInteger(+v) && +v >= min && +v <= max ? +v : se);
function riprendi(v) {
if (!v || typeof v !== 'object') return;
const data = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(x || '') ? daIso(x) : null);
const da = data(v.da), a = data(v.a);
if (da !== null && da >= oggi) { S.da = da; S.a = a !== null && a - da >= MIN ? a : null; }
S.adulti = numero(v.adulti, 1, 8, S.adulti);
S.bambini = numero(v.bambini, 0, 8 - S.adulti, S.bambini);
if (v.detto === true) S.detto = true;
if (v.casa === 'due' || casaDi[v.casa]) S.casa = v.casa;
if (typeof v.animali === 'boolean') S.animali = v.animali;
if (typeof v.nome === 'string') S.nome = v.nome.slice(0, 60);
if (v.valuta === '' || Object.values(VALUTE).includes(v.valuta)) S.valuta = v.valuta;
if (Array.isArray(v.chieste)) S.chieste = v.chieste.filter((x) => x && (x.casa === 'due' || casaDi[x.casa]) && data(x.da) !== null && data(x.a) > oggi && Number.isFinite(x.il)).map(({ casa, da: d, a: f, il }) => ({ casa, da: d, a: f, il })).slice(-6);
}
function salva() {
try { localStorage.setItem(CHIAVE, JSON.stringify(fermo())); } catch { /* memoria non disponibile: si va avanti lo stesso */ }
if (art || !$('[data-pr]')) return;
const q = new URLSearchParams(location.search); // il resto dell'indirizzo, per esempio le etichette delle campagne, rimane
['arrivo', 'partenza', 'ospiti', 'casa'].forEach((k) => q.delete(k));
if (S.da !== null && S.a !== null) { q.set('arrivo', aIso(S.da)); q.set('partenza', aIso(S.a)); q.set('ospiti', persone()); if (S.casa) q.set('casa', S.casa); }
history.replaceState(null, '', location.pathname + (`${q}` ? `?${q}` : '') + location.hash);
}
try { riprendi(JSON.parse(localStorage.getItem(CHIAVE) || 'null')); } catch { /* idem */ }
if (!art) {
const q = new URLSearchParams(location.search);
if (q.get('arrivo') || q.get('ospiti')) {
riprendi({ da: q.get('arrivo'), a: q.get('partenza'), adulti: q.get('ospiti') && +q.get('ospiti') !== persone() ? q.get('ospiti') : S.adulti, bambini: q.get('ospiti') && +q.get('ospiti') !== persone() ? 0 : S.bambini, detto: Boolean(q.get('ospiti')), casa: q.get('casa') });
salva(); // chi apre un link ricevuto ritrova le date anche nelle altre pagine
}
}
const cal = {}; // casa -> { primo, notti }
const stato = {}; // casa -> attesa | ok | errore | altro (link cambiato, da sistemare)
let letti = 0;
async function carica(c) {
if (art) { cal[c] = { primo: daIso(D.dati.case[c].primo), notti: D.dati.case[c].notti }; stato[c] = 'ok'; return; }
if (!stato[c]) stato[c] = 'attesa';
try {
const r = await fetch(`${D.api}?casa=${c}`, AbortSignal.timeout ? { signal: AbortSignal.timeout(28000) } : {});
const j = await r.json();
if (!r.ok) throw new Error(r.status);
if (j.stato !== 'ok') { stato[c] = 'spenta'; delete cal[c]; return; }
if (Date.now() - Date.parse(j.letta_il) > 24 * 36e5) throw new Error('vecchia');
cal[c] = { primo: daIso(j.primo), notti: j.notti };
stato[c] = 'ok';
} catch {
if (!cal[c] || Date.now() - letti > 24 * 36e5) { delete cal[c]; stato[c] = 'errore'; }
}
}
function caricaTutte() {
return Promise.all(CASE.map((c) => carica(c.id).then(ridisegnaAppena))).then(() => { if (CASE.some((c) => stato[c.id] === 'ok')) letti = Date.now(); aggiornaPrezzi(); });
}
function aggiornaPrezzi() {
const minimi = {};
for (const c of CASE) {
const spenta = stato[c.id] === 'spenta'; // il link non vale più: anche i «da» scritti nella pagina diventano da chiedere
$$(`[data-da-mese^="${c.id}-"]`).forEach((x) => { x.closest('table').hidden = spenta; });
if (spenta) $$(`[data-da="${c.id}"]`).forEach((x) => { x.textContent = T[linguaDi(x)].richiesta; });
if (!cal[c.id]) continue;
const m = (minimi[c.id] = minimiPerMese(cal[c.id]));
const v = Object.values(m);
if (!v.length) continue;
$$(`[data-da="${c.id}"]`).forEach((x) => { const l = linguaDi(x); x.innerHTML = T[l].da(euro(Math.min(...v), l)); });
$$(`[data-da-mese^="${c.id}-"]`).forEach((x) => { const p = m[x.dataset.daMese.split('-')[1]]; if (p) x.textContent = euro(p, linguaDi(x)); });
}
$$('[data-da-tutte]').forEach((x) => {
const v = CASE.map((c) => minimi[c.id] && minimi[c.id][x.dataset.daTutte]).filter(Boolean);
if (v.length) { const l = linguaDi(x); x.textContent = T[l].daCorto(euro(Math.min(...v), l)); }
});
}
const DUE = { id: 'due', case: ['fronte', 'sopra'] };
const una = (c) => ({ id: c, case: [c] });
const opzioniPer = (p) => [...CASE.filter((c) => c.posti >= p).map((c) => una(c.id)), ...(p > 4 ? [DUE] : [])];
const opzione = (id) => (id === 'due' ? DUE : id ? una(id) : null);
const nomeDi = (o, l) => o.case.map((c) => casaDi[c].nome).join(T[l].e);
function valore(o, n) {
let somma = 0;
let chiedi = false;
for (const c of o.case) {
const v = cal[c] ? notte(cal[c], n) : n < oggi + 365 ? null : undefined;
if (v === 0 || v === undefined) return v;
if (v === null) chiedi = true; else somma += v;
}
return chiedi ? null : somma;
}
function aperta(o, da, a) {
for (let n = da; n < a; n++) { const v = valore(o, n); if (v === 0 || v === undefined) return false; }
return true;
}
function contoDi(o) {
const k = o.case.map((c) => conto(cal[c], S.da, S.a, D.regole));
if (k.length === 1) return k[0];
const chiedi = k.some((x) => x.totale === null);
const t = (f) => k.reduce((s, x) => s + x[f], 0);
return { notti: S.a - S.da, righe: [], case: k, somma: t('somma'), sconto: chiedi ? 0 : t('sconto'), totale: chiedi ? null : t('totale') };
}
function vicineDi(o) {
const n = S.a - S.da;
const r = [];
for (let k = 1; k <= 45 && r.length < 1; k++) if (S.da - k >= oggi && aperta(o, S.da - k, S.da - k + n)) r.push(S.da - k);
for (let k = 1, d = r.length; k <= 45 && r.length < d + 1; k++) if (aperta(o, S.da + k, S.da + k + n)) r.push(S.da + k);
return r;
}
const giaChiesta = (o) => S.chieste.some((x) => (x.casa === o.id || (x.casa === 'due' && DUE.case.includes(o.id))) && daIso(x.da) === S.da && daIso(x.a) === S.a && (Date.now() - x.il < GG || !aperta(o, S.da, S.a)));
const istanze = [];
let conta = 0;
function attiva(el) {
const l = linguaDi(el);
const t = T[l];
const foglio = el.matches('dialog');
const casa = el.dataset.casa || null;
const n0 = `s${++conta}`;
const nodi = { cal: $('[data-cal]', el), guida: $('[data-guida]', el), azzera: $('[data-azzera]', el), avviso: $('[data-avviso]', el), nota: $('[data-nota]', el), conto: $('[data-conto]', el), lista: $('[data-lista]', el) };
const hMese = foglio || casa ? 'h3' : 'h2'; // nella pagina delle prenotazioni i mesi vengono subito dopo il titolo
const I = { el, l, casa, nodi, foglio, mese: null, fuoco: null, breve: null, toccato: false, aperti: [], invio: false, provato: false, esito: null };
const opzioni = () => (casa ? [una(casa)] : opzioniPer(persone()));
I.opzioni = opzioni;
const scelta = () => (casa || foglio ? null : opzioni().find((o) => o.id === S.casa) || null);
const nelCalendario = () => { const o = scelta(); return o ? [o] : opzioni(); };
const quanti = () => (nodi.cal.clientWidth >= 560 ? 2 : 1);
const primoMese = () => { const o = parti(oggi); return o.a * 12 + o.m - 1; };
const ultimoMese = () => { const u = parti(oggi + 364); return u.a * 12 + u.m - 1; };
const indice = (n) => { const p = parti(n); return p.a * 12 + p.m - 1; };
function iniziale() {
if (S.da !== null) return indice(S.da);
const os = nelCalendario();
for (let n = oggi; n < oggi + 365; n++) if (os.some((o) => valore(o, n) > 0)) return indice(n);
return primoMese();
}
const sposta = (k) => { I.toccato = true; I.mese = Math.min(Math.max(I.mese + k, primoMese()), Math.max(ultimoMese() - quanti() + 1, primoMese())); };
const visibile = (n) => { const d = indice(n) - I.mese; return d >= 0 && d < quanti(); };
I.vaiMese = (m) => {
const o = parti(oggi);
I.mese = (m < o.m ? o.a + 1 : o.a) * 12 + m - 1;
I.toccato = true;
I.fuoco = null;
I.disegna();
};
I.vaiDate = () => { if (S.da !== null && (I.mese === null || !visibile(S.da))) I.mese = indice(S.da); };
const breve = (os, n) => n + MIN <= oggi + 365 && os.some((o) => aperta(o, n, n + 1));
function meseHtml(x, i, quante, os) {
const a = Math.floor(x / 12);
const m = (x % 12) + 1;
const primo = primoDelMese(a, m);
const giorni = giorniDelMese(a, m);
const colonna = (s) => (daDomenica && l === 'en' ? (s + 1) % 7 : s);
const vuoti = colonna(parti(primo).s);
const aspetta = S.da !== null && S.a === null;
const mia = S.da !== null && S.a !== null && os.length === 1 && giaChiesta(os[0]); // le notti appena chieste non si barrano a chi le ha chieste
let celle = '<td></td>'.repeat(vuoti);
let conPrezzo = false;
for (let g = 1; g <= giorni; g++) {
const n = primo + g - 1;
const v = os.map((o) => valore(o, n));
const numeri = v.filter((y) => y > 0);
const min = numeri.length ? Math.min(...numeri) : v.includes(null) ? null : v.includes(0) ? 0 : undefined;
const passato = n < oggi || min === undefined;
const arrivo = !passato && os.some((o) => aperta(o, n, n + MIN));
const partenza = aspetta && n > S.da && os.some((o) => aperta(o, S.da, Math.max(n, S.da + MIN)));
const capo = n === S.da || n === S.a;
const dentro = S.da !== null && S.a !== null && n > S.da && n < S.a;
const pieno = min === 0 && !partenza && !capo && !(mia && dentro);
const corta = !passato && !pieno && !arrivo && !partenza && !capo && !dentro;
if (min) conPrezzo = true;
const cls = ['g', passato && 'passato', !passato && pieno && 'pieno', corta && 'no-qui', capo && 'capo', dentro && 'dentro'].filter(Boolean).join(' ');
const dice = passato ? t.passato : pieno ? t.occupata : corta ? t.corta : min ? t.aNotte(euro(min, l)) : min === null ? t.chiedi : '';
const suo = n === S.da ? t.tuoArrivo : n === S.a ? t.tuaPartenza : dentro ? t.dentro : '';
const chiuso = passato || (!arrivo && !partenza && !breve(os, n));
const data = lungo(n, l);      // «1º marzo» e «1er mars» si leggono così, ma chi comanda a voce dice «1»
celle += `<td><button type="button" class="${cls}" data-g="${n}" tabindex="${n === I.fuoco ? 0 : -1}"${passato ? ' disabled' : chiuso ? ' aria-disabled="true"' : ''}${capo || dentro ? ' aria-pressed="true"' : ''} aria-label="${[/ 1(º|er)/.test(` ${data}`) && 1, data, dice, suo].filter(Boolean).join(', ')}"><b>${g}</b><span${!passato && min && !corta ? ` data-p="${euro(min, l)}"` : ''}></span></button></td>`;
if ((vuoti + g) % 7 === 0 && g < giorni) celle += '</tr><tr>';
}
const id = `${n0}-m${i}`;
const nomi = daDomenica && l === 'en' ? [6, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
const carico = os.some((o) => o.case.some((c) => stato[c] === 'attesa'));
return `<div class="mese"><div class="mese-testa">${i === 0 ? `<button type="button" class="freccia" data-passo="-1" data-k="prec" aria-label="${t.mesePrec}"${x <= primoMese() ? ' disabled' : ''}>${D.icone.prec}</button>` : ''}<${hMese} id="${id}">${D.mesiDaSoli[l][m - 1].replace(/^./, (y) => y.toUpperCase())} ${a}${!conPrezzo && !carico ? `<small>${t.richiesta}</small>` : ''}</${hMese}>${i === quante - 1 ? `<button type="button" class="freccia" data-passo="1" data-k="succ" aria-label="${t.meseSucc}"${x >= ultimoMese() ? ' disabled' : ''}>${D.icone.succ}</button>` : ''}</div><table aria-labelledby="${id}"><thead><tr>${nomi.map((s) => `<th scope="col" abbr="${t.giorni[s]}">${t.giorni[s].slice(0, 2)}</th>`).join('')}</tr></thead><tbody><tr>${celle}</tr></tbody></table></div>`;
}
function metti(dove, html, poi) {
const f = document.activeElement;
const k = f && dove.contains(f) ? (f.dataset.g ? `[data-g="${f.dataset.g}"]` : f.dataset.k ? `[data-k="${f.dataset.k}"]` : null) : null;
const cursore = f && f.selectionStart;
dove.innerHTML = html;
if (poi) poi();
if (!k) return;
const x = $(k, dove);
if (!x) return;
x.focus({ preventScroll: true });
if (cursore != null) x.setSelectionRange(cursore, cursore);
}
function disegnaMesi() {
const os = nelCalendario();
const q = quanti();
if (I.mese === null || !I.toccato) { const x = iniziale(); if (I.mese === null || S.da === null) I.mese = x; }
I.mese = Math.min(Math.max(I.mese, primoMese()), Math.max(ultimoMese() - q + 1, primoMese()));
if (I.fuoco === null || !visibile(I.fuoco)) {
const p = primoDelMese(Math.floor(I.mese / 12), (I.mese % 12) + 1);
I.fuoco = S.da !== null && visibile(S.da) ? S.da : Math.max(p, oggi);
}
nodi.cal.toggleAttribute('data-uno', q === 1);
metti(nodi.cal, Array.from({ length: q }, (_, i) => meseHtml(I.mese + i, i, q, os)).join(''));
}
function disegnaGuida() {
const suo = scelta();
const s = S.da === null ? t.guida0 : (suo ? `${nomeDi(suo, l)}. ` : '') + (S.a === null ? t.guida1(lungo(S.da, l)) : `${quando(l)}, ${t.notti(S.a - S.da)}.`);
if (nodi.guida.textContent !== s) nodi.guida.textContent = s;
disegnaAvviso();
if (nodi.azzera && !foglio) nodi.azzera.hidden = S.da === null;
if (nodi.nota) {
const suoi = nelCalendario().flatMap((o) => o.case).map((c) => stato[c]);
const o = scelta();
const guaio = suoi.every((x) => x === 'errore' || x === 'spenta') ? (suoi.includes('errore') ? t.errore : t.spenta) : '';
const prova = art ? (D.dati.vero ? t.istantanea(D.dati.letti[l]) : t.esempio) : '';
metti(nodi.nota, `${guaio ? `<span class="avviso">${guaio}</span>` : t.nota(casa, persone(), o && nomeDi(o, l), `<a href="${viaBreve({})}" target="_blank" rel="noopener" data-breve data-k="breve">${t.scriviLui}</a>`)}${o ? ` <button type="button" class="testuale" data-tutte data-k="tutte">${t.tutte}</button>` : ''}${prova && !guaio ? ` <span class="prova">${prova}</span>` : ''}`);
}
}
function disegnaAvviso() {
const b = I.breve;
const s = !b ? '' : b.a === null ? t.brevi(maiuscola(lungo(b.da, l))) : t.minimo;
const via = b && viaBreve(b);
if (nodi.avviso.textContent !== (b ? `${s} ${t.scrivi}` : '')) nodi.avviso.innerHTML = b ? `${esc(s)} <a href="${via}" target="_blank" rel="noopener" data-breve>${t.scrivi}</a>` : '';
else if (b) $('a', nodi.avviso).href = via;
}
const passo = (k, nome, min, max) => `<div class="passo"><span id="${n0}-${k}">${nome}</span><span class="passo-tasti" role="group" aria-labelledby="${n0}-${k}"><button type="button" data-meno="${k}" data-k="meno-${k}" aria-label="${t.meno}"${S[k] <= min ? ' disabled' : ''}>−</button><output>${S[k]}</output><button type="button" data-piu="${k}" data-k="piu-${k}" aria-label="${t.piu}"${persone() >= max ? ' disabled' : ''}>+</button></span></div>`;
const nelleGiornate = () => {
const m = parti(Math.floor((S.da + S.a) / 2)).m;
const [mare, aria] = D.stagione[m - 1];
return `<div class="conto-giorni"><p>${t.giorniQuelli(caldo(mare, l), caldo(aria, l), ora(tramonto(S.da), l))}</p><p>${t.virgolette(D.consigli[l][m - 1])}</p></div>`;
};
const altreLibere = (tranne) => opzioniPer(persone()).filter((o) => o.id !== tranne && aperta(o, S.da, S.a))
.map((o) => { const k = contoDi(o); return `<li><a href="${o.id === 'due' ? D.link[l].prenota : D.link[l][o.id]}">${nomeDi(o, l)}</a> <span>${k.totale === null ? t.richiesta : euro(k.totale, l)}</span></li>`; }).join('');
function cambioHtml(tot) {
if (!cambi) return '';
const v = S.valuta && cambi.tassi[S.valuta];
const x = v ? new Intl.NumberFormat(t.formato, { style: 'currency', currency: S.valuta, maximumFractionDigits: 0, useGrouping: 'always', currencyDisplay: /USD|GBP/.test(S.valuta) ? 'narrowSymbol' : 'symbol' }).format(tot * v) : '';
return `<div class="conto-cambio"><span>${x ? t.circa(x) : ''}</span><select data-valuta data-k="valuta" id="${n0}-valuta" aria-label="${t.valuta}">${Object.entries(t.valute).filter(([k]) => !k || cambi.tassi[k]).map(([k, nome]) => `<option value="${k}"${k === S.valuta ? ' selected' : ''}>${nome}</option>`).join('')}</select></div>`;
}
function contoHtml(o) {
const k = contoDi(o);
let voci = '';
if (k.case && k.totale !== null) voci = o.case.map((c, i) => `<div><dt>${casaDi[c].nome}, ${t.notti(k.notti)}</dt><dd>${euro(k.case[i].somma, l)}</dd></div>`).join('');
else if (k.totale !== null) {
const p = k.righe.map((r) => r.prezzo);
voci = k.righe.length > 4
? `<div><dt>${t.notti(k.notti)}, ${euro(Math.min(...p), l)} – ${euro(Math.max(...p), l)}</dt><dd>${euro(k.somma, l)}</dd></div>`
: k.righe.map((r) => `<div><dt>${t.notti(r.notti)} × ${euro(r.prezzo, l)}</dt><dd>${euro(r.prezzo * r.notti, l)}</dd></div>`).join('');
}
if (k.sconto) voci += `<div><dt>${t.settimana}</dt><dd>−${euro(k.sconto, l)}</dd></div>`;
const acc = k.totale === null ? 0 : Math.round((k.totale * D.regole.acconto) / 100);
const resto = k.totale === null
? `<p class="conto-dubbio">${t.richiesta}. ${t.dubbio}</p>`
: `<dl class="conto-voci">${voci}<div class="tot"><dt>${t.totale}</dt><dd>${euro(k.totale, l)}</dd></div></dl>${cambioHtml(k.totale)}<dl class="conto-voci conto-rate"><div><dt>${t.acconto}</dt><dd>${euro(acc, l)}</dd></div><div><dt>${t.saldo}</dt><dd>${euro(k.totale - acc, l)}</dd></div></dl><p class="piccolo conto-imposta">${t.imposta(euro(imposta(S.adulti, S.a - S.da, D.regole.imposta), l), D.regole.imposta.anno)}</p>`;
const fino = ultimoRimborso(S.da, oggi, D.regole);
const posti = o.case.reduce((s, c) => s + casaDi[c].posti, 0);
return `<div class="conto"><h3>${nomeDi(o, l)}</h3><p class="conto-quando">${quando(l)}, ${t.notti(S.a - S.da)}</p>${resto}<p class="piccolo conto-disdetta">${fino === null ? t.disdettaTardi : t.disdetta(giorno(fino, l, D.mesi[l]))}</p>
<div class="conto-ospiti">${passo('adulti', t.quantiAdulti, 1, posti)}${passo('bambini', t.quantiBambini, 0, posti)}<label class="spunta"><input type="checkbox" id="${n0}-animali" data-animali data-k="animali"${S.animali ? ' checked' : ''}> ${t.animali}</label></div>
<div class="conto-invio">${viaWa('wa')}${conModulo(o) ? '' : viaMail('mail')}</div><p class="piccolo">${t.niente}</p>
${conModulo(o) ? moduloHtml() : ''}<details class="conto-testo" data-apre="messaggio"><summary data-k="leggi">${t.leggi}</summary><p data-testo-msg></p><button type="button" class="testuale" data-copia data-k="copia">${t.copia}</button><p class="conto-recapiti">${t.oppure} <a href="mailto:${D.email}">${D.email}</a>, <a href="tel:${D.tel}">${D.telScritto}</a></p></details>
${nelleGiornate()}</div>`;
}
const viaWa = (k) => `<a class="btn" data-wa data-k="${k}" target="_blank" rel="noopener">${D.icone.whatsapp}${t.wa}</a>`;
const viaMail = (k) => `<a class="btn btn-2" data-mail data-k="${k}">${t.email}</a>`;
const conModulo = (o) => S.da > oggi && S.a - S.da <= 30 && S.adulti >= o.case.length && !o.case.some((c) => stato[c] === 'errore' || stato[c] === 'spenta');
const campo = (k, nome, dentro) => `<label class="campo">${nome}${dentro.replace(' ', ` id="${n0}-${k}" name="${k}" data-campo="${k}" data-k="${k}" `)}</label>${t.errori[k] ? `<p class="campo-errore" id="${n0}-${k}-e" hidden>${t.errori[k]}</p>` : ''}`;
const moduloHtml = () => `<form class="conto-modulo" data-modulo novalidate aria-labelledby="${n0}-oppure"><h4 id="${n0}-oppure">${t.oppureQui}</h4>
${campo('nome', t.nome, '<input type="text" autocomplete="name" maxlength="60" required>')}
${campo('email', t.tuaEmail, '<input type="email" autocomplete="email" maxlength="255" required>')}
<details class="conto-altro" data-apre="altro"><summary data-k="altro">${t.altro}</summary>${campo('telefono', t.telefono, '<input type="tel" autocomplete="tel" maxlength="40">')}${campo('testo', t.testo, '<textarea rows="3" maxlength="800"></textarea>')}</details>
${nonVa() ? `<div class="conto-esito" data-esito="${nonVa()}" tabindex="-1" hidden><p>${nonVa() === 'meta' ? t.meta(...dueNomi()) : t[nonVa()]}</p><div class="conto-invio">${viaWa('wa2')}${viaMail('mail2')}</div></div>` : ''}<p class="conto-esito" data-esito="prova" tabindex="-1" hidden>${t.moduloProva}</p>
<button class="btn btn-2" data-invia data-k="invia">${t.invia}</button><span class="solo-voce" role="status" data-invio></span>
<p class="piccolo">${t.risponde} <a href="${D.link[l].privacy}">${t.privacy}</a></p></form>
`;
const errori = () => {
const tel = M.telefono.replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
return { nome: S.nome.trim().length < 2, email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(M.email.trim()), telefono: M.telefono.trim() !== '' && !/^(\+|00)\d{8,15}$/.test(tel) && !(l === 'it' && /^3\d{8,9}$/.test(tel)) };
};
const adesso = () => [casa || S.casa, S.da, S.a, S.adulti, S.bambini].join();
const dice = (tipo) => Boolean(I.esito && I.esito.tipo === tipo && I.esito.per === adesso());
const nonVa = () => ['fallita', 'incerta', 'meta'].find(dice);
const dueNomi = () => [I.esito.arrivata, DUE.case.find((c) => c !== I.esito.arrivata)].map((c) => nomeDi(una(c), l));
function riempi() {
const c = nodi.conto;
const o = I.scelta();
if (!o || !$('[data-wa]', c)) return;
const m = messaggio(o);
$('[data-testo-msg]', c).textContent = m;
$$('[data-wa]', c).forEach((x) => { x.href = `https://wa.me/${D.wa}?text=${encodeURIComponent(m)}`; });
$$('[data-mail]', c).forEach((x) => { x.href = `mailto:${D.email}?subject=${encodeURIComponent(`${nomeDi(o, l)}, ${quando(l)}`)}&body=${encodeURIComponent(m)}`; });
const no = I.provato ? errori() : {};
$$('[data-campo]', c).forEach((x) => {
const k = x.dataset.campo;
const v = k === 'nome' ? S.nome : M[k];
if (x.value !== v) x.value = v;
const e = document.getElementById(`${x.id}-e`);
if (!e) return;
e.hidden = !no[k];
if (no[k]) { x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', e.id); } else { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); }
});
$$('[data-esito]', c).forEach((x) => { x.hidden = !dice(x.dataset.esito); });
const b = $('[data-invia]', c);
if (!b) return;
b.textContent = I.invio ? t.invio : nonVa() ? t.riprova : t.invia;
if (I.invio) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
$('[data-invio]', c).textContent = I.invio ? t.invio : '';
}
I.riempi = riempi;
let scritto = '';
function mettiConto(html) {
const tutto = (dice('cambiata') ? `<p class="avviso" data-esito="cambiata" tabindex="-1">${I.esito.arrivata ? t.presa(...dueNomi()) : t.cambiata}</p>` : '') + html;
if (tutto === scritto) { riempi(); return; }
scritto = tutto;
const aperti = $$('[data-apre][open]', nodi.conto).map((x) => x.dataset.apre);
if ($('[data-apre]', nodi.conto)) I.aperti = aperti;
metti(nodi.conto, tutto, () => { $$('[data-apre]', nodi.conto).forEach((x) => { x.open = I.aperti.includes(x.dataset.apre); }); riempi(); });
guardaWhatsApp(nodi.conto);
}
const mostra = (quale, sopra) => {
const x = $(quale, nodi.conto);
if (sopra) nodi.conto.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'start' });
if (x) x.focus({ preventScroll: Boolean(sopra) });
};
I.manda = async (modulo) => {
const o = I.scelta();
if (!o || I.invio) return;
$$('[data-campo]', modulo).forEach((x) => { if (x.name === 'nome') S.nome = x.value; else M[x.name] = x.value; });
salva();
I.provato = true;
I.esito = null;
const no = errori();
const primo = Object.keys(no).find((k) => no[k]);
if (primo) { if (primo === 'telefono') $('[data-apre="altro"]', modulo).open = true; riempi(); mostra(`[data-campo="${primo}"]`); return; }
if (art) { I.esito = { tipo: 'prova', per: adesso() }; riempi(); mostra('[data-esito="prova"]'); return; }
const tot = contoDi(o).totale;
const chiesta = { casa: o.id, da: aIso(S.da), a: aIso(S.a) };
const per = adesso();
I.invio = true;
riempi();
let r = null;
try {
r = await (await fetch(D.apiRichiesta, {
method: 'POST', headers: { 'content-type': 'application/json' }, ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(90000) } : {}),
body: JSON.stringify({ casa: o.id, arrivo: chiesta.da, partenza: chiesta.a, adulti: S.adulti, bambini: S.bambini, animali: S.animali, lingua: l, totale: tot, nome: S.nome, ...M }),
})).json();
} catch { /* rete giù, o una risposta che non è la nostra: può essere arrivata lo stesso */ }
I.invio = false;
const arrivata = r && DUE.case.includes(r.arrivata) ? r.arrivata : null;
if (arrivata) S.chieste.push({ ...chiesta, casa: arrivata, il: Date.now() });
if (adesso() !== per) { S.da = daIso(chiesta.da); S.a = daIso(chiesta.a); if (!casa) S.casa = o.id; }
if (r && r.esito === 'ricevuta') {
S.chieste.push({ ...chiesta, il: Date.now() });
for (const c of o.case) if (cal[c]) cal[c] = { ...cal[c], notti: cal[c].notti.map((v, i) => (cal[c].primo + i >= S.da && cal[c].primo + i < S.a ? 0 : v)) };
I.provato = false;
M.testo = '';
cambiato();
mostra('[data-fatto]', true);
segna('modulo', o, tot);
} else if (r && r.esito === 'cambiata' && Array.isArray(r.prezzi)) {
r.prezzi.forEach((p) => { cal[p.casa] = { primo: daIso(p.primo), notti: p.notti }; stato[p.casa] = 'ok'; });
if (!casa && !aperta(o, S.da, S.a)) S.casa = null;
I.esito = { tipo: 'cambiata', per: adesso(), arrivata };
cambiato();
mostra('[data-esito="cambiata"]', true);
} else {
I.esito = { tipo: arrivata ? 'meta' : r && r.esito === 'fallita' ? 'fallita' : 'incerta', per: adesso(), arrivata };
cambiato();
mostra(`[data-esito="${I.esito.tipo}"]`);
}
};
const cifre = (n) => aIso(n).split('-').reverse().join('/');
const inItaliano = (o, date, coda) => `(${o ? nomeDi(o, l).replace(t.e, ' e ') : 'Una delle case'}${date ? `: ${date}` : ''}, ${S.adulti} adult${S.adulti === 1 ? 'o' : 'i'}${S.bambini ? `, ${S.bambini} bambin${S.bambini === 1 ? 'o' : 'i'}` : ''}${S.animali ? ', un animale' : ''}, ${coda})`;
function viaBreve({ da = null, a = null }) {
const o = casa ? una(casa) : opzione(S.casa);
const testo = t.messaggioBreve({
casa: o ? nomeDi(o, l) : '', notti: a === null ? '' : t.notti(a - da), periodo: a === null ? '' : periodo(da, a, l, D.mesi[l]),
arrivo: da === null ? '' : giorno(da, l, D.mesi[l]), anno: da === null ? '' : parti(a === null ? da : a).a,
adulti: t.adulti(S.adulti), bambini: S.bambini ? t.bambini(S.bambini) : '', animali: S.animali,
perFederico: inItaliano(o, da === null ? '' : a === null ? `arrivo ${cifre(da)}` : `${cifre(da)} - ${cifre(a)}`, 'meno di tre notti'),
});
return `https://wa.me/${D.wa}?text=${encodeURIComponent(testo)}`;
}
function messaggio(o) {
const x = parti(S.da), y = parti(S.a);
const tot = contoDi(o).totale;
return t.messaggio({
casa: nomeDi(o, l), due: o.case.length > 1, da: S.da, a: S.a, stessoMese: x.m === y.m && x.a === y.a, stessoAnno: x.a === y.a,
giorno: (n) => giorno(n, l, D.mesi[l]), numero: (n) => parti(n).g, anno: (n) => parti(n).a, notti: t.notti(S.a - S.da),
adulti: t.adulti(S.adulti), bambini: S.bambini ? t.bambini(S.bambini) : '', solo: S.adulti === 1 && !S.bambini, animali: S.animali,
totale: tot === null ? '' : euro(tot, l), nome: S.nome.trim(),
perFederico: inItaliano(o, `${cifre(S.da)} - ${cifre(S.a)}`, tot === null ? 'prezzo da dire' : `totale ${tot} euro`),
}) + [M.testo.trim(), M.telefono.trim()].filter(Boolean).map((x) => `\n\n${x}`).join(''); // quello che si è già scritto nel modulo non va riscritto
}
I.scelta = () => { const o = casa ? una(casa) : opzione(S.casa); return o && S.da !== null && S.a !== null && aperta(o, S.da, S.a) ? o : null; };
I.messaggio = () => messaggio(I.scelta());
const chiedi = (testo) => `<div class="conto-chiedi">${testo ? `<p>${testo}</p>` : ''}<a class="btn btn-2" data-saluto data-k="chiedi" href="${viaSaluto(l)}" target="_blank" rel="noopener">${D.icone.whatsapp}${t.scrivi}</a></div>`;
function disegnaConto() {
if (S.da === null || S.a === null) { mettiConto(`<div class="conto"><h3>${t.soggiorno}</h3><p>${t.vuoto}</p>${chiedi(t.dubbi)}</div>`); return; }
const sua = casa ? una(casa) : opzione(S.casa);
if (sua && giaChiesta(sua)) { mettiConto(`<div class="conto"><h3 data-fatto tabindex="-1">${t.inviata}</h3><p class="conto-quando">${nomeDi(sua, l)}, ${quando(l)}, ${t.notti(S.a - S.da)}</p><p class="conto-dubbio">${t.rispondeA(esc(M.email.trim()))} ${t.nonAncora}</p>${chiedi(t.fretta)}${nelleGiornate()}</div>`); return; }
if (!casa) {
const os = opzioni();
if (S.casa && (!os.some((o) => o.id === S.casa) || !aperta(opzione(S.casa), S.da, S.a))) S.casa = null;
if (!S.casa) { mettiConto(`<div class="conto"><h3>${quando(l)}</h3><p>${t.notti(S.a - S.da)}. ${os.some((o) => aperta(o, S.da, S.a)) ? `${t.scegliCasa}</p>` : `</p>${chiedi(t.nienteLibero)}`}${nelleGiornate()}</div>`); return; }
}
const o = I.scelta();
if (!o) {
const v = vicineDi(una(casa));
const altre = altreLibere(casa);
mettiConto(`<div class="conto"><h3>${t.occupataTitolo(casaDi[casa].nome, quando(l))}</h3>${v.length ? `<p>${t.vicine}</p><p class="vicine">${v.map((n) => `<button type="button" class="testuale" data-sposta="${n}" data-k="v${n}">${periodo(n, n + S.a - S.da, l, D.mesi[l])}</button>`).join('')}</p>` : ''}${altre ? `<p>${t.altrove}</p><ul class="altrove">${altre}</ul>` : ''}${chiedi(v.length || altre ? '' : t.nienteLibero)}</div>`);
return;
}
const posti = o.case.reduce((s, c) => s + casaDi[c].posti, 0);
if (persone() > posti) {
const voci = altreLibere(casa);
mettiConto(`<div class="conto"><h3>${t.troppi(nomeDi(o, l), posti, persone())}</h3>${voci ? `<p>${t.altrove}</p><ul class="altrove">${voci}</ul>` : ''}<div class="conto-ospiti">${passo('adulti', t.quantiAdulti, 1, 8)}${passo('bambini', t.quantiBambini, 0, 8)}</div>${chiedi(voci ? '' : t.nienteLibero)}</div>`);
return;
}
mettiConto(contoHtml(o));
}
function disegnaLista() {
const os = opzioni();
const scelte = S.da !== null && S.a !== null;
const righe = os.map((o) => {
const c = casaDi[o.case[0]];
const mandata = scelte && giaChiesta(o);
const ok = !scelte || mandata || aperta(o, S.da, S.a);
const k = scelte && ok && !mandata ? contoDi(o) : null;
const nome = o.id === 'due' ? t.insieme : c.nome;
const sotto = o.id === 'due' ? t.insiemeSotto : `${t.dorme(c.posti)}, ${minuscola(c.piano[l])}`;
const presa = scelte && ok && S.casa === o.id;
let prezzo = '';
if (mandata) prezzo = `<span class="da">${t.inviata}</span>`;
else if (scelte && ok) prezzo = `<strong>${k.totale === null ? t.richiesta : euro(k.totale, l)}</strong>${k.totale === null ? '' : `<small>${t.media(euro(Math.round(k.totale / k.notti), l))}</small>`}<button type="button" class="btn${presa ? '' : ' btn-2'}" data-scegli="${o.id}" data-k="sc-${o.id}" aria-pressed="${presa}">${presa ? t.scelta : t.scegli}<span class="solo-voce"> ${esc(nome)}</span></button>`;
else if (!scelte && o.id !== 'due') { const v = cal[c.id] ? Object.values(minimiPerMese(cal[c.id])) : []; prezzo = `<span class="da">${v.length ? t.da(euro(Math.min(...v), l)) : t.richiesta}</span>`; }
const v = scelte && !ok ? vicineDi(o) : [];
const link = o.id === 'due' ? '' : `<a href="${D.link[l][o.id]}">${t.vedi}<span class="solo-voce"> ${c.nome}</span></a>`;
return { ok, tot: k && k.totale !== null ? k.totale : Infinity, html: `<li><div class="scelta${ok ? '' : ' via'}${presa ? ' presa' : ''}"><img src="${c.foto}" width="800" height="534" alt="" loading="lazy" decoding="async"><div><b>${nome}</b><span class="sc-dati">${ok ? sotto : v.length ? t.prossime : t.nonLibera}</span><span class="sc-via">${v.map((n) => `<button type="button" class="testuale" data-sposta="${n}" data-scegli="${o.id}" data-k="v${o.id}${n}">${periodo(n, n + S.a - S.da, l, D.mesi[l])}</button>`).join('') || link}</span></div><div class="sc-prezzo">${prezzo}</div></div></li>` };
});
const libere = righe.filter((r) => r.ok);
const ordine = scelte ? [...libere, ...righe.filter((r) => !r.ok)] : righe;
const singole = os.filter((o) => o.id !== 'due' && aperta(o, S.da ?? oggi, S.a ?? oggi)).length;
metti(nodi.lista, `<h2>${!scelte ? (os.length < CASE.length ? t.listaPer(persone()) : t.lista0) : !singole && libere.length ? t.listaDue(quando(l)) : t.lista(t.numeri[singole], quando(l))}</h2><ul>${ordine.map((r) => r.html).join('')}</ul>${persone() > 2 ? `<p class="piccolo">${t.piccole}</p>` : ''}`);
}
I.visibile = () => (foglio ? el.open : el.offsetParent !== null);
I.disegna = () => {
if (!I.visibile()) return;
disegnaMesi();
disegnaGuida();
if (nodi.lista) disegnaLista();
if (nodi.conto) disegnaConto();
};
I.scegli = (n) => {
const os = nelCalendario();
const partenza = S.da !== null && S.a === null && n > S.da && os.some((o) => aperta(o, S.da, Math.max(n, S.da + MIN)));
const arrivo = os.some((o) => aperta(o, n, n + MIN));
if (!partenza && !arrivo && !breve(os, n)) return;
I.breve = null;
I.fuoco = n;
I.toccato = true;
if (partenza) {
S.a = Math.max(n, S.da + MIN);
if (S.a !== n) I.breve = { da: S.da, a: n };
} else if (arrivo) { S.da = n; S.a = null; } else { I.breve = { da: n, a: null }; I.disegna(); return; } // meno di tre notti libere: le date restano com'erano
cambiato();
};
nodi.cal.addEventListener('click', (e) => {
const g = e.target.closest('[data-g]');
if (g) { I.scegli(+g.dataset.g); return; }
const f = e.target.closest('[data-passo]');
if (f) { sposta(+f.dataset.passo); I.fuoco = null; disegnaMesi(); }
});
nodi.cal.addEventListener('keydown', (e) => {
const g = e.target.closest('[data-g]');
if (!g) return;
const n = +g.dataset.g;
const p = parti(n);
const col = daDomenica && l === 'en' ? (p.s + 1) % 7 : p.s;
let meta = { ArrowLeft: n - 1, ArrowRight: n + 1, ArrowUp: n - 7, ArrowDown: n + 7, Home: n - col, End: n + 6 - col }[e.key];
if (e.key === 'PageDown' || e.key === 'PageUp') {
const x = indice(n) + (e.key === 'PageDown' ? 1 : -1);
const a = Math.floor(x / 12), m = (x % 12) + 1;
meta = primoDelMese(a, m) + Math.min(p.g, giorniDelMese(a, m)) - 1;
}
if (meta === undefined) return;
e.preventDefault();
meta = Math.min(Math.max(meta, oggi), oggi + 364);
I.fuoco = meta;
I.toccato = true;
if (!visibile(meta)) I.mese = meta > n ? indice(meta) - quanti() + 1 : indice(meta);
disegnaMesi();
const b = $(`[data-g="${meta}"]`, nodi.cal);
if (b) b.focus();
});
nodi.cal.addEventListener('pointerover', (e) => {
if (e.pointerType === 'touch' || S.da === null || S.a !== null) return;
const g = e.target.closest('[data-g]');
const n = g && !g.hasAttribute('aria-disabled') ? +g.dataset.g : null;
$$('[data-g]', nodi.cal).forEach((b) => { const d = +b.dataset.g; b.classList.toggle('dentro', n !== null && d > S.da && d < n); });
});
let largo = 0;
new ResizeObserver(() => { const q = nodi.cal.clientWidth ? quanti() : 0; if (q && q !== largo) { largo = q; I.disegna(); } }).observe(nodi.cal);
istanze.push(I);
return I;
}
const istanzaDi = (x) => istanze.find((i) => i.el.contains(x));
function ridisegna() { arretrato = false; istanze.forEach((i) => i.disegna()); contaOspiti(); confronta(); barra(); saluti(); }
function cambiato() { salva(); ridisegna(); }
let dito = 0;
let arretrato = false;
const aspetta = (ms) => { clearTimeout(dito); dito = setTimeout(() => { dito = 0; if (arretrato) ridisegna(); }, ms); };
for (const [evento, ms] of [['pointerdown', 4000], ['pointerup', 350], ['pointercancel', 0], ['click', 0]]) addEventListener(evento, () => aspetta(ms), true);
function ridisegnaAppena() { if (dito) arretrato = true; else ridisegna(); }
function contaOspiti() {
const q = S.da !== null && S.a !== null ? `?arrivo=${aIso(S.da)}&partenza=${aIso(S.a)}&ospiti=${persone()}` : '';
$$('[data-vedi], [data-vai]').forEach((x) => { const p = D.link[linguaDi(x)].prenota; x.href = !q ? p : art ? `${p}-case` : `${p}${q}#case`; });
$$('[data-n="ospiti"]').forEach((x) => { x.textContent = persone(); });
$$('[data-meno="ospiti"]').forEach((b) => { b.disabled = persone() <= 1; });
$$('[data-piu="ospiti"]').forEach((b) => { b.disabled = persone() >= 8; });
}
const adatte = (p) => { const v = CASE.filter((c) => c.posti >= p).map((c) => c.id); return v.length ? v : DUE.case; };
function confronta() {
const p = persone();
$$('.numeri [data-per]').forEach((b) => {
const scelto = S.detto && +b.dataset.per === p;
if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', scelto);
else if (scelto) b.setAttribute('aria-current', 'true');
else b.removeAttribute('aria-current');
});
$$('[data-confronto]').forEach((elenco) => {
const l = linguaDi(elenco);
const v = S.detto ? adatte(p) : CASE.map((c) => c.id);
const poche = v.length < 4;
elenco.style.setProperty('--quante', v.length);
elenco.classList.toggle('poche', poche);
elenco.classList.toggle('una-sola', v.length === 1);
$$('[data-di]', elenco).forEach((c) => { c.hidden = !v.includes(c.dataset.di); });
const media = poche ? 'all' : '(max-width:1099px)';
$$('source', elenco).forEach((s) => { if (s.media !== media) s.media = media; });
const esito = $$('[data-esito]').find((x) => linguaDi(x) === l);
if (!esito.dataset.prima) esito.dataset.prima = esito.textContent;
const nomi = v.map((c) => casaDi[c].nome.replace(/ /g, '\u00a0')); // un nome non si spezza fra due righe
const testo = S.detto ? T[l].inQuanti(p, nomi.slice(0, -1).join(', ') + (nomi.length > 1 ? T[l].e : '') + nomi[nomi.length - 1], v.length) : esito.dataset.prima;
if (esito.textContent !== testo) esito.textContent = testo; // chi ascolta la pagina lo sente solo quando cambia
esito.nextElementSibling.hidden = v.length === CASE.length;
});
}
function inIndirizzo() {
if (art || !$('[data-confronto]')) return;
const q = new URLSearchParams(location.search);
if (S.detto) q.set('ospiti', persone()); else q.delete('ospiti');
history.replaceState(null, '', location.pathname + (`${q}` ? `?${q}` : '') + location.hash);
}
function risposto() {
inIndirizzo();
if (!calmo()) $$('[data-confronto] [data-di]:not([hidden])').forEach((c) => { if (c.animate) c.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }); });
}
function barra() {
$$('[data-barra]').forEach((b) => {
if (!b.parentElement.offsetParent && !b.parentElement.offsetHeight) return;
const l = linguaDi(b);
const t = T[l];
const qui = istanze.find((i) => !i.foglio && i.l === l && i.visibile());
const o = qui && qui.scelta();
const via = $('[data-barra-via]', b);
const c = qui && qui.casa;
let testo;
if (S.da !== null && S.a !== null) { const k = o && contoDi(o); testo = `<b>${quando(l)}</b>${k && k.totale !== null ? `<br>${euro(k.totale, l)}` : ''}`; } else {
const v = CASE.filter((x) => (c ? x.id === c : !S.detto || x.posti >= persone())).flatMap((x) => (cal[x.id] ? Object.values(minimiPerMese(cal[x.id])) : []));
testo = t.barra0(v.length ? euro(Math.min(...v), l) : '');
}
$('[data-barra-testo]', b).innerHTML = testo;
via.textContent = S.da === null || S.a === null ? t.barraVia0 : o ? t.barraVia2 : c ? t.vaiCasa : t.barraVia1;
via.onclick = qui ? (e) => {
e.preventDefault();
const meta = S.da === null || S.a === null ? $('.pr-guida', qui.el) : o || c ? qui.nodi.conto : qui.nodi.lista;
meta.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'start' });
} : null;
});
}
const visti = new Set();
const domanda = $('[data-domanda]');
function mostraBarra() {
const chiede = Boolean(domanda && !domanda.hidden);
$$('[data-barra]').forEach((b) => { b.hidden = chiede || visti.size > 0; });
}
const oss = 'IntersectionObserver' in window && new IntersectionObserver((voci) => {
voci.forEach((v) => (v.isIntersecting ? visti.add(v.target) : visti.delete(v.target)));
mostraBarra();
}, { rootMargin: '-70px 0px 0px', threshold: 0.6 });   // 70: la testata, che sta sopra a tutto
function guardaWhatsApp(dove) {
if (oss) $$('main :is(.tondo, a.btn:is([data-saluto], [data-wa], [data-scrivi]))', dove).forEach((x) => oss.observe(x));
}
guardaWhatsApp(document);
function viaSaluto(l) {
const b = $$('[data-wa-veloce]').find((x) => linguaDi(x) === l);
const qui = istanze.find((i) => i.casa && i.l === l && i.visibile());
const o = qui ? null : opzione(S.casa);
let testo = qui ? b.dataset.ciaoCasa.replace('{casa}', casaDi[qui.casa].nome) : b.dataset.ciao;
if (S.da !== null && S.a !== null) testo += `${[o && nomeDi(o, l), quando(l), T[l].adulti(S.adulti), S.bambini && T[l].bambini(S.bambini)].filter(Boolean).join(', ')}. `;
return `https://wa.me/${D.wa}?text=${encodeURIComponent(testo)}`;
}
function saluti() {
$$('[data-wa-veloce]').forEach((b) => {
const via = viaSaluto(linguaDi(b));
$$('[data-saluto]', b.closest('[data-l]')).forEach((a) => { a.href = via; });
});
}
function testate() {
$$('[data-testa]').forEach((t) => {
const e = $$('.eroe', t.parentElement).find((x) => x.offsetParent !== null);
t.classList.toggle('ferma', !e); // senza la foto in cima è piena da subito
t.classList.toggle('scorsa', Boolean(e) && e.getBoundingClientRect().bottom < t.offsetHeight + e.offsetHeight * 0.3);
});
}
addEventListener('scroll', testate, { passive: true });
function menu(t, aperto) {
const b = $('[data-menu]', t);
if (t.classList.toggle('menu-aperto', aperto) !== (b.getAttribute('aria-expanded') === 'true')) [b.textContent, b.dataset.altro] = [b.dataset.altro, b.textContent];
b.setAttribute('aria-expanded', aperto);
document.documentElement.classList.toggle('fermo', aperto);
}
const PROPOSTA = {
en: ['This page is also in English.', 'Read it in English', 'Close'], it: ['Questa pagina c’è anche in italiano.', 'Leggila in italiano', 'Chiudi'],
de: ['Diese Seite gibt es auch auf Deutsch.', 'Auf Deutsch lesen', 'Schließen'], fr: ['Cette page existe aussi en français.', 'La lire en français', 'Fermer'],
es: ['Esta página también está en español.', 'Leerla en español', 'Cerrar'], pl: ['Ta strona jest też po polsku.', 'Czytaj po polsku', 'Zamknij'],
};
const RICORDA_LINGUA = 'afm-lingua';
function ricordaLingua(l) { try { localStorage.setItem(RICORDA_LINGUA, l); } catch { /* niente */ } $$('[data-proposta]').forEach((x) => { x.hidden = true; }); }
function proponi(qui) {
let gia = 1;
try { gia = localStorage.getItem(RICORDA_LINGUA); } catch { /* senza memoria non si propone niente */ }
const sua = [...(navigator.languages || []), LINGUA].map((x) => x.slice(0, 2).toLowerCase()).find((x) => PROPOSTA[x]) || 'en';
$$('[data-proposta]').forEach((x) => {
if (gia || linguaDi(x) !== qui || sua === qui) { x.hidden = true; return; }
const link = $(`[data-lingua="${sua}"]`, x.parentElement);
const [frase, invito, chiudi] = PROPOSTA[sua];
x.lang = sua;
x.setAttribute('aria-label', frase);
x.innerHTML = `<p><span>${frase}</span> <a href="${link.getAttribute('href')}" hreflang="${sua}" data-lingua="${sua}">${invito}</a></p><button type="button" class="testuale" data-basta>${chiudi}</button>`;
x.hidden = false;
});
}
const CONSENSO = 'cookie-consent';
const cap = $('[data-caparra]');
function contaConGoogle() {
window[`ga-disable-${D.ga}`] = false;
if (window.gtag || cap) return;
window.dataLayer = window.dataLayer || [];
window.gtag = function gtag() { window.dataLayer.push(arguments); };
window.gtag('js', new Date());
window.gtag('config', D.ga);
const s = document.createElement('script');
s.async = true;
s.src = `https://www.googletagmanager.com/gtag/js?id=${D.ga}`;
document.head.append(s);
}
function chiediStatistiche(mostra) {
if (!domanda) return;
domanda.hidden = !mostra;
mostraBarra();
}
function rispondi(r) {
try { localStorage.setItem(CONSENSO, r); } catch { /* niente */ }
chiediStatistiche(false);
if (r === 'accepted') contaConGoogle();
}
function ripensaci() {
try { localStorage.removeItem(CONSENSO); } catch { /* niente */ }
window[`ga-disable-${D.ga}`] = true;
const domini = ['', ...location.hostname.split('.').map((x, i, v) => `; domain=.${v.slice(i).join('.')}`)];
document.cookie.split('; ').map((x) => x.split('=')[0]).filter((x) => x.startsWith('_ga')).forEach((n) => domini.forEach((d) => { document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`; }));
chiediStatistiche(true);
$('button', domanda).focus();
}
function segna(come, o, tot) {
if (window.gtag) window.gtag('event', 'generate_lead', { contact_method: come, ...(o ? { casa: o.id } : {}), ...(tot ? { value: tot, currency: 'EUR' } : {}) });
}
function contatto(x) {
if (!window.gtag || !x.href) return;
const come = x.href.startsWith('mailto:') ? 'email' : x.href.startsWith('tel:') ? 'telefono' : x.href.startsWith('https://wa.me/') ? 'whatsapp' : '';
if (!come) return;
const I = istanzaDi(x);
const o = I && !I.foglio && I.scelta();
segna(come, o, o && contoDi(o).totale);
}
const soldi = (n, l) => (Number.isInteger(n) ? euro(n, l) : new Intl.NumberFormat(T[l].formato, { style: 'currency', currency: 'EUR', useGrouping: 'always' }).format(n));
function caparra() {
const codice = (/^#[a-z]+-[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}/.exec(location.hash) || [''])[0];
const [casa, id] = [codice.slice(1, codice.indexOf('-')), codice.slice(codice.indexOf('-') + 1)];
const l = linguaDi(cap);
const t = T[l];
const scrivi = (k, testo) => $$(`[data-v="${k}"]`, cap).forEach((x) => { x.textContent = testo; });
const novita = $('[data-novita]', cap);
const pulsante = $('[data-paga]', cap);
const nonVa = $('[data-nonva]', cap);
let inFoto;
function mettiFoto(quale) {
if (quale === inFoto) return;
inFoto = quale;
$('[data-qui-foto]', cap).replaceChildren(...$$(`[data-foto-di="${quale}"]`, cap).map((x) => x.content.cloneNode(true)));
}
function occupato(si) {
if (si) pulsante.setAttribute('aria-disabled', 'true'); else pulsante.removeAttribute('aria-disabled');
[...pulsante.children].forEach((x, i) => { x.hidden = Boolean(i) !== si; });
if (si) novita.textContent = pulsante.lastElementChild.textContent;
}
function mostra(r) {
let quandoE = '';
if (r.arrivo) {
const [da, a] = [daIso(r.arrivo), daIso(r.partenza)];
const anno = (n) => `${l === 'en' ? ', ' : l === 'es' ? ' de ' : ' '}${parti(n).a}`;
const fino = ultimoRimborso(da, oggi, D.regole);
quandoE = periodo(da, a, l, D.mesi[l]) + anno(a);
scrivi('arrivo', lungo(da, l) + anno(da));
scrivi('partenza', lungo(a, l) + anno(a));
scrivi('notti', t.notti(a - da));
scrivi('regola', fino === null ? t.disdettaTardi : t.disdetta(giorno(fino, l, D.mesi[l])));
}
if (r.caparra) {
scrivi('totale', soldi(r.totale, l));
scrivi('caparra', soldi(r.caparra, l));
scrivi('saldo', soldi(Math.max(0, Math.round((r.totale - r.caparra) * 100) / 100), l));
scrivi('percento', Math.round((r.caparra / r.totale) * 100));
}
if (r.pagata) scrivi('pagata', giorno(daIso(r.pagata), l, D.mesi[l]));
const nome = r.nome || (casaDi[casa] ? casaDi[casa].nome : '');
if ('casa' in r) mettiFoto(r.casa);
scrivi('casa', nome);
const stati = [r.esito, r.ricevuta ? 'ricevuta' : ''];
$$('[data-quando]', cap).forEach((x) => { x.hidden = !x.dataset.quando.split(' ').some((s) => stati.includes(s)); });
$$('[data-scrivi]', cap).forEach((x) => {
const testo = cap.dataset[`msg${maiuscola(quandoE ? x.dataset.scrivi : 'link')}`].replace('{casa}', nome).replace('{quando}', quandoE);
x.href = `https://wa.me/${D.wa}?text=${encodeURIComponent(testo)}`;
});
nonVa.hidden = true;
occupato(false);
novita.textContent = $$('h1', cap).find((x) => !x.parentElement.hidden).textContent;
}
async function chiedi(altro) {
try {
const r = await fetch(D.apiCaparra, {
method: 'POST', headers: { 'content-type': 'application/json' }, ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(60000) } : {}),
body: JSON.stringify({ casa, id, lingua: l, ...altro }),
});
const j = await r.json();
if (j.indirizzo || $(`[data-quando="${j.esito}"] h1`, cap)) return j;
} catch { /* la risposta non è arrivata, o non si capisce */ }
return { esito: 'errore' };
}
async function guarda() {
if (!codice) { mostra({ esito: 'niente' }); return; }
const s = new URLSearchParams(location.search).get('s');
const r = await chiedi(s ? { s } : {});
if (s && r.esito === 'pagata') history.replaceState(null, '', location.pathname + codice);
mostra(r);
}
async function paga() {
if (pulsante.hasAttribute('aria-disabled')) return;
nonVa.hidden = true;
occupato(true);
const r = await chiedi({ paga: true });
if (r.esito === 'paga' && /^https:\/\/[\w.-]+\.stripe\.com\//.test(r.indirizzo)) { location.href = r.indirizzo; return; }
if (r.esito === 'errore' || r.esito === 'paga') { occupato(false); nonVa.hidden = false; return; }
mostra(r); // intanto è cambiato qualcosa: per esempio ha già pagato chi viene con lui
}
mettiFoto(casaDi[casa] ? casa : 'fronte');
if (codice) $$('[data-testa] [data-lingua]').forEach((a) => { a.href = a.getAttribute('href').split('#')[0] + codice; });
$('.salta').onclick = (e) => { e.preventDefault(); $('main').focus(); };
cap.onclick = (e) => {
if (e.target.closest('[data-paga]')) paga();
if (e.target.closest('[data-riprova]')) { mostra({ esito: 'carico' }); guarda(); }
};
window.onpageshow = (e) => { if (e.persisted) guarda(); };
guarda();
}
function apriFoto(b) {
const l = linguaDi(b);
const lente = $$('[data-lente]').find((x) => linguaDi(x) === l);
const tutte = $$('.apri-foto', b.closest('.stanze'));
const nastro = $('[data-nastro]', lente);
let i = tutte.indexOf(b);
nastro.innerHTML = tutte.map((x) => `<figure><img src="${x.dataset.foto}" srcset="${$('img', x).srcset}" sizes="100vw" alt="${esc(x.dataset.testo)}" width="1600" height="1067" loading="lazy"></figure>`).join('');
const scrivi = () => { $('[data-lente-testo]', lente).textContent = `${tutte[i].dataset.testo}. ${T[l].fotoDi(i + 1, tutte.length)}`; };
const vai = (k, liscio) => { i = (k + tutte.length) % tutte.length; nastro.scrollTo({ left: i * nastro.clientWidth, behavior: liscio && !calmo() ? 'smooth' : 'auto' }); scrivi(); };
lente.vai = (k) => vai(i + k, true);
lente.showModal();
vai(i, false);
let t;
nastro.onscroll = () => { clearTimeout(t); t = setTimeout(() => { const k = Math.round(nastro.scrollLeft / nastro.clientWidth); if (k !== i && tutte[k]) { i = k; scrivi(); } }, 90); };
lente.onclose = () => { nastro.innerHTML = ''; tutte[i].focus({ preventScroll: true }); };
}
document.addEventListener('keydown', (e) => {
const l = $('[data-lente][open]');
if (l && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); l.vai(e.key === 'ArrowRight' ? 1 : -1); }
if (e.key !== 'Escape') return;
$$('[data-lingue][open]').forEach((x) => { x.open = false; $('summary', x).focus(); });
$$('.menu-aperto').forEach((t) => { menu(t, false); $('[data-menu]', t).focus(); });
});
const RICORDA = 'afm-mese';
document.addEventListener('click', (e) => {
const x = e.target.closest('button, a');
$$('[data-lingue][open]').forEach((y) => { if (!y.contains(e.target) || x) y.open = false; });
if (e.target.matches('dialog.foglio')) { e.target.close(); return; }
if (!x) return;
const d = x.dataset;
contatto(x);
if (d.risposta) { rispondi(d.risposta); return; }
if (d.consenso !== undefined) { ripensaci(); return; }
if (d.basta !== undefined) { ricordaLingua(linguaDi(x)); return; }
if (d.lingua) ricordaLingua(d.lingua);
if (d.menu !== undefined) { const t = x.closest('[data-testa]'); menu(t, !t.classList.contains('menu-aperto')); return; }
if (x.closest('.menu')) menu(x.closest('[data-testa]'), false);
if (d.apri !== undefined) {
const f = $$('[data-foglio]').find((y) => linguaDi(y) === linguaDi(x));
f.showModal();
const I = istanzaDi(f);
I.toccato = false;
I.breve = null;
I.disegna();
return;
}
if (d.chiudi !== undefined) { x.closest('dialog').close(); return; }
if (d.vedi !== undefined) { x.closest('dialog').close(); return; }
if (x.matches('.apri-foto')) { apriFoto(x); return; }
if (d.lentePasso) { x.closest('dialog').vai(+d.lentePasso); return; }
if (d.per || d.rivedi !== undefined) { // «quanti siete?» e «siete in otto?»: anche il calendario poi si apre già per quel numero
S.detto = Boolean(d.per);
S.adulti = +d.per || 2;
S.bambini = 0;
cambiato();
if (x.tagName === 'BUTTON') risposto();
if (!d.per) $('.numeri button', x.closest('.quanti')).focus({ preventScroll: true }); // il pulsante appena toccato è sparito
return;
}
if (d.mese) {
if (art) meseVoluto = +d.mese;
else try { sessionStorage.setItem(RICORDA, d.mese); } catch { /* niente */ }
return;
}
if (d.piu || d.meno) {
const k = d.piu || d.meno;
const q = d.piu ? 1 : -1;
if (k === 'ospiti') { if (q < 0 && S.adulti === 1) S.bambini--; else S.adulti += q; } else S[k] += q;
S.adulti = Math.max(1, S.adulti);
S.bambini = Math.max(0, S.bambini);
S.detto = true;
cambiato();
return;
}
const I = istanzaDi(x);
if (!I) return;
if (d.azzera !== undefined || d.tutte !== undefined) { if (d.azzera !== undefined) S.da = S.a = null; if (!I.casa) S.casa = null; I.breve = null; cambiato(); const f = $('[tabindex="0"]', I.nodi.cal); if (f) f.focus({ preventScroll: true }); return; }
if (d.sposta) { const n = S.a - S.da; S.da = +d.sposta; S.a = S.da + n; I.breve = null; I.vaiDate(); }
if (d.scegli) {
S.casa = d.scegli;
cambiato();
if (matchMedia('(max-width: 1099px)').matches) I.nodi.conto.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'start' });
return;
}
if (d.sposta) { cambiato(); return; }
if (d.copia !== undefined) {
const fatto = (s) => { x.textContent = s; setTimeout(() => { x.textContent = T[I.l].copia; }, 2600); };
(navigator.clipboard ? navigator.clipboard.writeText(I.messaggio()) : Promise.reject()).then(() => fatto(T[I.l].copiato), () => fatto(T[I.l].noCopia));
}
});
document.addEventListener('submit', (e) => { if (e.target.matches('[data-modulo]')) { e.preventDefault(); istanzaDi(e.target).manda(e.target); } });
document.addEventListener('change', (e) => {
const x = e.target;
if (x.matches('[data-animali]')) S.animali = x.checked;
else if (x.matches('[data-valuta]')) S.valuta = x.value;
else return;
cambiato();
});
document.addEventListener('input', (e) => {
const k = e.target.dataset.campo;
if (!k) return;
if (k === 'nome') { S.nome = e.target.value; salva(); } else M[k] = e.target.value;
istanzaDi(e.target).riempi();
});
let cambi = D.cambi || null;
let meseVoluto = null;
$$('[data-foglio], [data-pr]').forEach(attiva);
if (art) {
const sopra = (k) => (casaDi[k] ? 'case' : D.guida.includes(k) ? 'guida' : k);
const pagine = $$('[data-pagina]');
const rotta = () => {
const h = decodeURIComponent(location.hash.slice(1));
const punto = h && (document.getElementById(h) || document.getElementById(h.split('-').slice(0, 2).join('-')));
if (punto && punto.matches('main')) { punto.focus(); return; }
const pag = (punto && punto.closest('[data-pagina]')) || pagine[0];
const l = linguaDi(pag);
const k = pag.dataset.pagina;
$$('dialog[open]').forEach((d) => d.close());
$$('[data-l]').forEach((x) => { x.hidden = x.dataset.l !== l; });
pagine.forEach((p) => { p.hidden = p !== pag; });
document.documentElement.lang = l;
document.title = pag.dataset.titolo;
const t = $(`[data-l="${l}"] [data-testa]`);
menu(t, false);
$$('[data-voce]', t).forEach((a) => { if (a.dataset.voce === sopra(k)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
$$('[data-lingua]', t).forEach((a) => { a.href = `#${a.dataset.lingua}-${k}`; });
$$('[data-cta]', t).forEach((a) => { a.href = casaDi[k] ? `#${l}-${k}-date` : `#${l}-prenota`; });
proponi(l);
visti.clear();
ridisegna();
if (meseVoluto && k === 'prenota' && S.da === null) istanze.filter((i) => i.visibile() && !i.casa).forEach((i) => i.vaiMese(meseVoluto));
meseVoluto = null;
if (punto && punto !== pag) punto.scrollIntoView({ behavior: 'instant' });
else scrollTo({ top: 0, behavior: 'instant' });
testate();
};
caricaTutte();
addEventListener('hashchange', rotta);
rotta();
const sostituita = window.claude && window.claude.hot;
if (sostituita && sostituita.snapshot) sostituita.snapshot(fermo);
if (sostituita && sostituita.ready) sostituita.ready((v) => { riprendi(v); ridisegna(); });
} else {
ridisegna();
if (S.detto) inIndirizzo(); // il numero toccato nella home, o una visita fa
testate();
if (cap) { caparra(); addEventListener('hashchange', caparra); }
proponi(document.body.dataset.l);
let risposta = 'rejected';
try { risposta = localStorage.getItem(CONSENSO); } catch { /* senza memoria non si chiede e non si conta */ }
if (risposta === 'accepted') contaConGoogle();
else if (!risposta && !cap) {
const chiedi = () => { if (scrollY > innerHeight * 0.4) { removeEventListener('scroll', chiedi); chiediStatistiche(true); } };
addEventListener('scroll', chiedi, { passive: true });
}
if (location.hash === '#case') { const e = document.getElementById('case'); if (e) e.scrollIntoView({ behavior: 'instant' }); }
const subito = $('[data-pr]');
const parte = () => { caricaTutte(); if (!cambi) fetch(D.apiCambio).then((r) => (r.ok ? r.json() : null)).then((c) => { cambi = c && c.tassi ? c : null; ridisegnaAppena(); }).catch(() => {}); };
if (subito) parte();
else if (!cap) { // dove si paga la caparra i prezzi del calendario non servono
if ('requestIdleCallback' in window) requestIdleCallback(parte, { timeout: 2500 });
else setTimeout(parte, 600);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && letti && Date.now() - letti > 6e5) caricaTutte(); });
try {
const m = +sessionStorage.getItem(RICORDA);
if (m && S.da === null) istanze.filter((i) => !i.foglio && !i.casa).forEach((i) => i.vaiMese(m));
sessionStorage.removeItem(RICORDA);
} catch { /* niente */ }
}

})();
