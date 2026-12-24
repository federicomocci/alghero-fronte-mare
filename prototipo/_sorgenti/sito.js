/* Copiato da genera.mjs dentro sito.js, dopo i dati (D) e i calcoli. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const oggi = oggiAdAlghero();
const MESI = D.mesi.map((m) => m.nome);
const GIORNI = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
const CASE = ['fronte', 'sopra'];
const art = D.modo === 'artefatto';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seg = (t) => D.segni[t];
const linkWa = (t) => `https://wa.me/${D.wa}?text=${encodeURIComponent(t)}`;
const giornoLungo = (n) => { const p = parti(n); return `${GIORNI[p.s]} ${p.g} ${MESI[p.m - 1]}`; };
const plurale = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;

/* ------------------------------------------------------------------- memoria */

const S = { da: null, a: null, casa: null, adulti: 2, bambini: 0, animali: false, nome: '' };
const CHIAVE = 'afm-richiesta';
function salva() {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify({ ...S, da: S.da && aIso(S.da), a: S.a && aIso(S.a) }));
  } catch { /* memoria non disponibile: si va avanti lo stesso */ }
}
(function ricorda() {
  try {
    const v = JSON.parse(localStorage.getItem(CHIAVE) || 'null');
    if (v) {
      Object.assign(S, v, { da: v.da ? daIso(v.da) : null, a: v.a ? daIso(v.a) : null });
      if (S.da === null || S.da < oggi) S.da = S.a = null;
    }
  } catch { /* idem */ }
  if (art) return;
  const q = new URLSearchParams(location.search);
  const buona = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x || '');
  if (buona(q.get('arrivo')) && buona(q.get('partenza'))) {
    const da = daIso(q.get('arrivo'));
    const a = daIso(q.get('partenza'));
    if (da >= oggi && a - da >= D.minNotti) { S.da = da; S.a = a; }
  }
  if (['fronte', 'sopra', 'due'].includes(q.get('casa'))) { S.casa = q.get('casa'); S.dueVoluto = S.casa === 'due'; }
})();

/* ------------------------------------------------------------- disponibilità */

const occ = {};
const stato = {}; // attesa | ok | esempio | errore
const carichi = {};
function carica(slug) {
  if (carichi[slug]) return carichi[slug];
  stato[slug] = 'attesa';
  occ[slug] = new Set();
  if (D.esempi) {
    occ[slug] = nottiOccupate(D.esempi[slug] || []);
    stato[slug] = 'esempio';
    return (carichi[slug] = Promise.resolve());
  }
  const stop = new AbortController();
  const tempo = setTimeout(() => stop.abort(), 9000);
  return (carichi[slug] = fetch(`${D.sb.url}/rest/v1/disponibilita_pubblica?appartamento_id=eq.${D.ids[slug]}&select=data_checkin,data_checkout`, {
    headers: { apikey: D.sb.chiave, Authorization: `Bearer ${D.sb.chiave}` },
    signal: stop.signal,
  })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((righe) => { occ[slug] = nottiOccupate(righe.map((x) => [x.data_checkin, x.data_checkout])); stato[slug] = 'ok'; })
    .catch(() => { stato[slug] = 'errore'; })
    .finally(() => clearTimeout(tempo)));
}
const occDi = (c) => occ[D.slug[c]] || new Set();
const pronto = () => CASE.every((c) => ['ok', 'esempio'].includes(stato[D.slug[c]]));
const guasto = () => CASE.some((c) => stato[D.slug[c]] === 'errore');

/* ------------------------------------------------------------- prenotazione */

const istanze = [];
const persone = () => S.adulti + S.bambini;

function contoDi(quale) {
  if (quale === 'due') {
    const x = conto(D.prezzi.fronte, S.da, S.a);
    const y = conto(D.prezzi.sopra, S.da, S.a);
    return { totale: x.suRichiesta ? null : x.totale + y.totale, suRichiesta: x.suRichiesta, righe: [] };
  }
  return conto(D.prezzi[quale], S.da, S.a);
}
const righeConto = (c) => c.righe.map((r) => (r.prezzo ? `${euro(r.prezzo)} × ${plurale(r.notti, 'notte', 'notti')}` : `${plurale(r.notti, 'notte', 'notti')} su richiesta`)).join(' + ');

function messaggio(extra) {
  const n = S.a - S.da;
  const x = parti(S.da);
  const y = parti(S.a);
  const quando = x.m === y.m ? `dal ${x.g} al ${y.g} ${MESI[y.m - 1]} ${y.a}` : `dal ${x.g} ${MESI[x.m - 1]} al ${y.g} ${MESI[y.m - 1]} ${y.a}`;
  const cosa = extra || { fronte: D.nomi.fronte, sopra: D.nomi.sopra, due: 'tutte e due le case' }[S.casa];
  const chi = S.bambini
    ? `Siamo ${plurale(S.adulti, 'adulto', 'adulti')} e ${plurale(S.bambini, 'bambino', 'bambini')}`
    : S.adulti === 1 ? 'Sono una persona sola' : `Siamo in ${S.adulti}`;
  const c = extra ? null : contoDi(S.casa);
  return [
    'Ciao Federico!',
    `Vorrei prenotare ${cosa} ${quando} (${plurale(n, 'notte', 'notti')}).`,
    `${chi}${S.animali ? ', con un animale' : ''}.`,
    c ? (c.totale === null ? 'Mi dici il prezzo per quel periodo?' : `Sul sito vedo da ${euro(c.totale)}.`) : '',
    `È ancora libera?${S.nome.trim() ? ` Grazie, ${S.nome.trim()}` : ' Grazie!'}`.replace('libera?', S.casa === 'due' && !extra ? 'tutto libero?' : 'libera?'),
  ].filter(Boolean).join(' ');
}

function prossimoMese(m) {
  const o = parti(oggi);
  return m < o.m ? { a: o.a + 1, m } : { a: o.a, m };
}

function attiva(el) {
  const I = { el, casa: el.dataset.casa, filtro: el.dataset.casa, durata: 0, mese: null, fuoco: null, avviso: '' };
  const nodi = { mesi: $('[data-mesi]', el), esito: $('[data-esito]', el), guida: $('[data-guida]', el), leg: $('[data-legenda]', el), avv: $('[data-avviso]', el), voce: $('[data-voce]', el) };
  I.nodi = nodi;

  // si parte dalle date già scelte, altrimenti dal primo mese con un prezzo
  const iniziale = () => {
    if (S.da !== null) { const p = parti(S.da); return { a: p.a, m: p.m }; }
    const o = parti(oggi);
    let a = o.a, m = o.m;
    if (giorniDelMese(a, m) - o.g < D.minNotti) { m++; if (m > 12) { m = 1; a++; } }
    while (!D.prezzi.sopra[m]) { m++; if (m > 12) { m = 1; a++; } }
    return { a, m };
  };
  I.mese = iniziale();

  const quanti = () => (nodi.mesi.clientWidth >= 634 ? 2 : 1);
  const sposta = (k) => {
    const t = I.mese.a * 12 + I.mese.m - 1 + k;
    const o = parti(oggi);
    const min = o.a * 12 + o.m - 1;
    const x = Math.min(Math.max(t, min), min + 23);
    I.mese = { a: Math.floor(x / 12), m: (x % 12) + 1 };
  };
  const visibile = (n) => {
    const p = parti(n);
    const d = p.a * 12 + p.m - (I.mese.a * 12 + I.mese.m);
    return d >= 0 && d < quanti();
  };
  I.vaiMese = (m) => { I.mese = prossimoMese(m); I.disegna(); };

  function statoGiorno(n) {
    const f = !occDi('fronte').has(n);
    const s = !occDi('sopra').has(n);
    if (!pronto()) return ['incerto', 'disponibilità da confermare'];
    if (I.filtro === 'fronte') return f ? ['lf', 'libera'] : ['pieno', 'occupata'];
    if (I.filtro === 'sopra') return s ? ['ls', 'libera'] : ['pieno', 'occupata'];
    if (f && s) return ['lf ls', 'libere tutte e due'];
    if (f) return ['lf', 'libera solo Fronte Mare'];
    if (s) return ['ls', 'libera solo Sopra il Mare'];
    return ['pieno', 'occupate'];
  }

  function meseHtml(a, m, i, n) {
    const primo = primoDelMese(a, m);
    const giorni = giorniDelMese(a, m);
    const vuoti = parti(primo).s;
    const o = parti(oggi);
    const pf = D.prezzi.fronte[m];
    const ps = D.prezzi.sopra[m];
    const prezzi = !pf ? 'prezzo su richiesta' : I.filtro ? `${euro(I.filtro === 'fronte' ? pf : ps)} a notte` : `Fronte Mare ${euro(pf)}, Sopra il Mare ${euro(ps)}`;
    let celle = '';
    for (let k = 0; k < vuoti; k++) celle += '<td></td>';
    for (let g = 1; g <= giorni; g++) {
      const d = primo + g - 1;
      const [cl, dice] = statoGiorno(d);
      const passato = d < oggi;
      const capo = d === S.da || d === S.a;
      const dentro = S.da !== null && S.a !== null && d > S.da && d < S.a;
      const cls = ['g', passato ? 'passato' : cl, d === oggi && 'oggi', capo && 'capo', dentro && 'dentro'].filter(Boolean).join(' ');
      const nota = d === S.da ? ', il tuo arrivo' : d === S.a ? ', la tua partenza' : dentro ? ', nel tuo soggiorno' : '';
      celle += `<td><button type="button" class="${cls}" data-g="${d}" tabindex="${d === I.fuoco ? 0 : -1}"${passato ? ' disabled' : ''} aria-label="${GIORNI[parti(d).s]} ${g} ${MESI[m - 1]}, ${passato ? 'passato' : dice}${nota}"${capo ? ` aria-pressed="true" data-nota="${d === S.da ? 'arrivo' : 'uscita'}"` : ''}><span>${g}</span></button></td>`;
      if ((vuoti + g) % 7 === 0 && g < giorni) celle += '</tr><tr>';
    }
    const id = `${el.id}-m${i}`;
    const alMinimo = a === o.a && m === o.m;
    return `<div class="mese"><div class="mese-testa">${i === 0 ? `<button type="button" class="freccia" data-passo="-1" data-k="prec" aria-label="Mese precedente"${alMinimo ? ' disabled' : ''}>${D.icone.prec}</button>` : ''}<h3 id="${id}">${MESI[m - 1]} ${a}<small>${prezzi}</small></h3>${i === n - 1 ? `<button type="button" class="freccia freccia-s" data-passo="1" data-k="succ" aria-label="Mese successivo">${D.icone.succ}</button>` : ''}</div><table aria-labelledby="${id}"><thead><tr>${GIORNI.map((x) => `<th scope="col" abbr="${x}">${x.slice(0, 2)}</th>`).join('')}</tr></thead><tbody><tr>${celle}</tr></tbody></table></div>`;
  }

  /** Cambia il contenuto senza perdere il punto in cui si trova chi usa la tastiera */
  function metti(dove, html) {
    const f = document.activeElement;
    const k = f && dove.contains(f) ? f.dataset.g ? `[data-g="${f.dataset.g}"]` : f.dataset.k ? `[data-k="${f.dataset.k}"]` : null : null;
    dove.innerHTML = html;
    if (k) { const x = $(k, dove); if (x) x.focus({ preventScroll: true }); }
  }

  function disegnaMesi() {
    const n = quanti();
    if (I.fuoco === null || !visibile(I.fuoco)) {
      const p = primoDelMese(I.mese.a, I.mese.m);
      I.fuoco = S.da !== null && visibile(S.da) ? S.da : Math.max(p, oggi);
    }
    let h = '';
    for (let i = 0; i < n; i++) {
      const t = I.mese.a * 12 + I.mese.m - 1 + i;
      h += meseHtml(Math.floor(t / 12), (t % 12) + 1, i, n);
    }
    metti(nodi.mesi, h);
    const p = parti(primoDelMese(I.mese.a, I.mese.m));
    $$('.pr-anno button', el).forEach((b) => {
      const m = +b.dataset.m;
      const vis = [...Array(n)].some((_, i) => ((p.m - 1 + i) % 12) + 1 === m);
      if (vis) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }

  function disegnaGuida() {
    let t;
    if (S.da === null) t = I.durata ? `Tocca il giorno di arrivo: conto io ${I.durata === 3 ? 'le 3 notti' : I.durata === 7 ? 'la settimana' : 'le due settimane'}.` : 'Tocca il giorno di arrivo.';
    else if (S.a === null) t = `Arrivi ${giornoLungo(S.da)}. Ora tocca il giorno di partenza.`;
    else t = `${periodo(S.da, S.a, MESI)}, ${plurale(S.a - S.da, 'notte', 'notti')}.${I.avviso ? ' ' + I.avviso : ''}`;
    if (nodi.guida.textContent !== t) nodi.guida.textContent = t;
    nodi.leg.innerHTML = (I.filtro ? [[I.filtro === 'fronte' ? 'pienaf' : 'pienas', 'Libera'], ['niente', 'Occupata']] : [['due', 'Libere tutte e due'], ['fronte', 'Solo Fronte Mare'], ['sopra', 'Solo Sopra il Mare'], ['niente', 'Occupate']])
      .map(([s, x]) => `<li>${seg(s)} ${x}</li>`).join('');
    const a = guasto()
      ? 'Non riesco a leggere il calendario in questo momento. Scegli pure le date: te le confermo io.'
      : stato[D.slug.fronte] === 'esempio' ? 'Prototipo: i giorni occupati qui sono di esempio. Nel sito vero arrivano dal calendario delle case.' : '';
    nodi.avv.hidden = !a;
    nodi.avv.textContent = a;
  }

  /* pannello del totale ---------------------------------------------------- */

  function ideeHtml() {
    if (!pronto()) return '';
    const quali = I.filtro ? [I.filtro] : CASE;
    const o = parti(oggi);
    const stagione = (m) => primoDelMese(o.m > m || (o.m === m && o.g > 20) ? o.a + 1 : o.a, m);
    const inizio = D.prezzi.sopra[o.m] ? oggi + 1 : stagione(3);
    const prove = [
      ['Il primo weekend lungo libero', inizio, 3, 4],
      ['Una settimana di giugno', Math.max(stagione(6), oggi + 1), 7, 5],
      ['Una settimana di settembre', Math.max(stagione(9), oggi + 1), 7, 5],
    ];
    const h = prove.map(([titolo, da, notti, sett]) => {
      const v = quali
        .map((c) => ({ c, n: primaLibera(occDi(c), da, notti, sett, 30) }))
        .filter((x) => x.n !== null)
        .map((x) => ({ ...x, t: conto(D.prezzi[x.c], x.n, x.n + notti).totale }))
        .filter((x) => x.t !== null)
        .sort((x, y) => x.n - y.n || x.t - y.t)[0];
      return v ? `<button type="button" class="idea" data-da="${v.n}" data-a="${v.n + notti}" data-casa="${v.c}"><b>${titolo}</b><span>${periodo(v.n, v.n + notti, MESI)}, ${D.brevi[v.c]}</span><strong>${euro(v.t)}</strong></button>` : '';
    }).join('');
    return h ? `<p class="etichetta" style="margin:6px 0 -12px">Non hai ancora le date? Prova una di queste.</p><div class="idee">${h}</div>` : '';
  }

  const meteoHtml = () => {
    const meta = parti(Math.floor((S.da + S.a) / 2));
    const m = D.mesi[meta.m - 1];
    return `<div><p class="etichetta">In quei giorni</p><ul class="meteo"><li><b>${m.mare}°</b>il mare</li><li><b>${m.aria}°</b>la massima</li><li><b>${tramonto(S.da).ora}</b>il tramonto</li></ul></div><p class="meteo-nota">${D.consigli[meta.m]}</p>`;
  };

  function moduloHtml() {
    const passo = (k, t, min, max) => `<div class="passo"><span id="${el.id}-${k}">${t}</span><div role="group" aria-labelledby="${el.id}-${k}"><button type="button" data-meno="${k}" data-k="meno-${k}" aria-label="Uno in meno"${S[k] <= min ? ' disabled' : ''}>−</button><output>${S[k]}</output><button type="button" data-piu="${k}" data-k="piu-${k}" aria-label="Uno in più"${persone() >= max ? ' disabled' : ''}>+</button></div></div>`;
    return `<div class="ospiti">${passo('adulti', 'Adulti', 1, 8)}${passo('bambini', 'Bambini', 0, 8)}<label class="spunta"><input type="checkbox" data-animali data-k="animali"${S.animali ? ' checked' : ''}> Porto un animale</label></div>
<label class="campo">Il tuo nome<input type="text" data-nome data-k="nome" autocomplete="given-name" value="${esc(S.nome)}"></label>
<div><p class="etichetta">Il messaggio che mi arriva</p><p class="bolla" data-bolla>${esc(messaggio())}</p></div>
<div class="pr-invio"><a class="btn btn-c" data-wa data-k="wa" href="${linkWa(messaggio())}" target="_blank" rel="noopener">${D.icone.wa} Manda la richiesta</a><p class="piccolo">Si apre WhatsApp con il messaggio pronto. Non paghi niente adesso: prima ti rispondo io, di solito in pochi minuti.</p>
<div class="pr-altri"><a data-mail href="mailto:${D.email}?subject=${encodeURIComponent('Richiesta dal sito')}&body=${encodeURIComponent(messaggio())}">Per email</a><a href="tel:${D.tel}">${D.telScritto}</a><button type="button" data-copia data-k="copia">Copia il testo</button>${art ? '' : '<button type="button" data-condividi data-k="condividi">Manda le date a chi viene con te</button>'}</div></div>`;
  }

  function disegnaEsito() {
    if (S.da === null || S.a === null) {
      const testa = S.da === null
        ? '<h3>La tua vacanza</h3><p>Tocca il giorno di arrivo e quello di partenza: qui compare il totale, casa per casa.</p>'
        : `<div class="pr-date"><div><h3>Arrivi il ${parti(S.da).g} ${MESI[parti(S.da).m - 1]}</h3><p>Ora tocca il giorno di partenza. Il minimo è ${D.minNotti} notti.</p></div><button type="button" data-azzera data-k="azzera">Annulla</button></div>`;
      metti(nodi.esito, testa + (S.da === null ? ideeHtml() : ''));
      return;
    }
    const notti = S.a - S.da;
    const certo = pronto();
    const libere = CASE.filter((c) => !certo || libera(occDi(c), S.da, S.a));
    const possibili = [...libere, ...(libere.length === 2 ? ['due'] : [])];
    const tanti = persone() > 4;
    if (tanti && possibili.includes('due')) S.casa = 'due';
    if (!possibili.includes(S.casa) || (S.casa === 'due' && !tanti && !S.dueVoluto)) S.casa = null;
    if (!S.casa) S.casa = I.casa && libere.includes(I.casa) ? I.casa : libere.includes('sopra') ? 'sopra' : libere[0] || null;

    const testa = `<div class="pr-date"><div><h3>${periodo(S.da, S.a, MESI)}</h3><p>da ${GIORNI[parti(S.da).s]} a ${GIORNI[parti(S.a).s]}, ${plurale(notti, 'notte', 'notti')}</p></div><button type="button" data-azzera data-k="azzera">Cambia</button></div>`;
    const scelta = (c) => {
      const k = contoDi(c);
      const nome = c === 'due' ? 'Tutte e due' : D.brevi[c];
      const sotto = c === 'due' ? '8 posti letto, stesso palazzo' : k.suRichiesta ? 'd’inverno il prezzo lo facciamo insieme' : righeConto(k);
      return `<label class="opzione"><input type="radio" name="${el.id}-casa" value="${c}" data-k="casa-${c}"${S.casa === c ? ' checked' : ''}>${seg(c)}<b>${nome}</b><span>${sotto}</span><strong>${k.totale === null ? 'chiedi' : euro(k.totale)}</strong></label>`;
    };
    const occupata = (c) => {
      const v = vicine(occDi(c), S.da, notti, oggi);
      return `<div class="opzione no">${seg('niente')}<b>${D.brevi[c]}</b><span>occupata in questi giorni</span>${v.length ? `<div class="vicine">${v.map((n) => `<button type="button" class="testuale" data-da="${n}" data-a="${n + notti}" data-casa="${c}">${periodo(n, n + notti, MESI)}</button>`).join('')}</div>` : ''}</div>`;
    };
    const ordine = I.casa === 'sopra' ? ['sopra', 'fronte'] : CASE;
    let h = testa + `<fieldset class="opzioni"><legend class="solo-voce">Scegli la casa</legend>${ordine.map((c) => (libere.includes(c) ? scelta(c) : occupata(c))).join('')}${possibili.includes('due') ? scelta('due') : ''}</fieldset>`;

    if (!S.casa) {
      // tutte e due occupate: date vicine qui sopra, case amiche qui sotto
      const adatte = D.altre.filter((x) => x.posti >= persone());
      adatte.forEach((x) => { if (!carichi[x.slug]) carica(x.slug).then(() => I.disegna()); });
      const voci = adatte.map((x) => {
        const st = stato[x.slug];
        if (st === 'attesa') return '';
        const ok = st === 'errore' || libera(occ[x.slug], S.da, S.a);
        return ok ? `<a class="idea" style="text-decoration:none;color:inherit" href="${linkWa(messaggio(x.nome))}" target="_blank" rel="noopener"><b>${x.nome}</b><span>${x.posti} posti letto, ${st === 'errore' ? 'da verificare' : 'libera'}</span><strong>${D.icone.wa}</strong></a>` : '';
      }).join('');
      h += `<p>Queste date sono piene. Tocca uno dei periodi qui sopra${voci ? ', oppure chiedimi di una casa che conosco' : ' o scrivimi: a volte si libera qualcosa'}.</p>${voci ? `<div class="idee">${voci}</div>` : ''}<a class="btn btn-b" href="${linkWa(`Ciao Federico! Cerco una casa ${periodo(S.da, S.a, MESI)} (${plurale(notti, 'notte', 'notti')}), siamo in ${persone()}. Hai qualcosa?`)}" target="_blank" rel="noopener">${D.icone.wa} Chiedimi un consiglio</a>`;
      metti(nodi.esito, h);
      return;
    }

    if (tanti && S.casa !== 'due') h += `<p class="pr-avviso" style="margin:0">Ogni casa ha 4 posti letto. In ${persone()} vi servono tutte e due: in queste date è libera solo ${D.brevi[S.casa]}.</p>`;
    const c = contoDi(S.casa);
    if (c.totale !== null) {
      const acc = Math.round((c.totale * D.acconto) / 100);
      h += `<dl class="quote"><div><dt>Per confermare, il ${D.acconto}%</dt><dd>${euro(acc)}</dd></div><div><dt>Quando arrivi</dt><dd>${euro(c.totale - acc)}</dd></div><div><dt>Commissioni</dt><dd>nessuna</dd></div></dl>`;
    }
    h += meteoHtml() + moduloHtml();
    metti(nodi.esito, h);
  }

  function aggiornaTesto() {
    const t = messaggio();
    const b = $('[data-bolla]', el);
    if (!b) return;
    b.textContent = t;
    $('[data-wa]', el).href = linkWa(t);
    $('[data-mail]', el).href = `mailto:${D.email}?subject=${encodeURIComponent('Richiesta dal sito')}&body=${encodeURIComponent(t)}`;
  }

  I.disegna = () => {
    el.classList.toggle('una-fronte', I.filtro === 'fronte');
    el.classList.toggle('una-sopra', I.filtro === 'sopra');
    $$('[data-f]', el).forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === I.filtro));
    $$('[data-n]', el).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === I.durata));
    $$('.pr-anno button', el).forEach((b) => {
      const p = D.prezzi[I.filtro || 'sopra'][b.dataset.m];
      b.lastElementChild.textContent = p ? euro(p) : 'chiedi';
    });
    disegnaMesi();
    disegnaGuida();
    disegnaEsito();
  };

  function dice(t) { nodi.voce.textContent = ''; setTimeout(() => { nodi.voce.textContent = t; }, 60); }

  function scegli(n) {
    I.avviso = '';
    I.fuoco = n;
    if (I.durata) { S.da = n; S.a = n + I.durata; }
    else if (S.da === null || S.a !== null || n <= S.da) { S.da = n; S.a = null; }
    else if (n - S.da < D.minNotti) { S.a = S.da + D.minNotti; I.avviso = `Il minimo è ${D.minNotti} notti, ho spostato la partenza.`; }
    else S.a = n;
    cambiato();
    dice(nodi.guida.textContent);
  }

  /* eventi ----------------------------------------------------------------- */

  nodi.mesi.addEventListener('click', (e) => {
    const g = e.target.closest('[data-g]');
    if (g) return scegli(+g.dataset.g);
    const f = e.target.closest('[data-passo]');
    if (f) { sposta(+f.dataset.passo); I.fuoco = null; I.disegna(); dice($('h3', nodi.mesi).firstChild.textContent); }
  });

  nodi.mesi.addEventListener('keydown', (e) => {
    const g = e.target.closest('[data-g]');
    if (!g) return;
    const n = +g.dataset.g;
    const p = parti(n);
    const vai = { ArrowLeft: n - 1, ArrowRight: n + 1, ArrowUp: n - 7, ArrowDown: n + 7, Home: n - p.s, End: n + 6 - p.s }[e.key];
    let meta = vai;
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      const t = p.a * 12 + p.m - 1 + (e.key === 'PageDown' ? 1 : -1);
      const a = Math.floor(t / 12);
      const m = (t % 12) + 1;
      meta = primoDelMese(a, m) + Math.min(p.g, giorniDelMese(a, m)) - 1;
    }
    if (meta === undefined) return;
    e.preventDefault();
    meta = Math.max(meta, oggi);
    I.fuoco = meta;
    if (!visibile(meta)) { const q = parti(meta); const avanti = meta > n; I.mese = { a: q.a, m: q.m }; if (avanti && quanti() === 2) sposta(-1); }
    disegnaMesi();
    const b = $(`[data-g="${meta}"]`, nodi.mesi);
    if (b) b.focus();
  });

  // anteprima del soggiorno mentre si passa sopra i giorni
  let ultimo = null;
  nodi.mesi.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const g = e.target.closest('[data-g]');
    const n = g ? +g.dataset.g : null;
    if (n === ultimo) return;
    ultimo = n;
    if (S.a !== null) return;
    const da = I.durata ? n : S.da;
    const a = I.durata ? n + I.durata : n;
    $$('[data-g]', nodi.mesi).forEach((b) => { const d = +b.dataset.g; b.classList.toggle('dentro', n !== null && da !== null && d > da && d < a); });
  });
  nodi.mesi.addEventListener('pointerleave', () => { ultimo = null; if (S.a === null) $$('.dentro', nodi.mesi).forEach((b) => b.classList.remove('dentro')); });

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.f !== undefined) { I.filtro = b.dataset.f; I.disegna(); }
    else if (b.dataset.n !== undefined) {
      I.durata = +b.dataset.n;
      I.avviso = '';
      if (S.da !== null && I.durata) { S.a = S.da + I.durata; cambiato(); } else I.disegna();
    }
    else if (b.dataset.m) I.vaiMese(+b.dataset.m);
    else if (b.dataset.azzera !== undefined) { S.da = S.a = null; I.avviso = ''; cambiato(); const f = $('[tabindex="0"]', nodi.mesi); if (f) f.focus({ preventScroll: true }); }
    else if (b.dataset.da) {
      S.da = +b.dataset.da; S.a = +b.dataset.a; S.casa = b.dataset.casa || null; I.avviso = '';
      if (!visibile(S.da)) { const p = parti(S.da); I.mese = { a: p.a, m: p.m }; }
      cambiato();
      dice(nodi.guida.textContent);
    }
    else if (b.dataset.piu) { S[b.dataset.piu]++; cambiato(); }
    else if (b.dataset.meno) { S[b.dataset.meno]--; cambiato(); }
    else if (b.dataset.copia !== undefined) {
      const fatto = (t) => { b.textContent = t; dice(t); setTimeout(() => { b.textContent = 'Copia il testo'; }, 2600); };
      const p = navigator.clipboard ? navigator.clipboard.writeText(messaggio()) : Promise.reject();
      p.then(() => fatto('Copiato'), () => fatto('Copia non riuscita: seleziona il testo qui sopra'));
    }
    else if (b.dataset.condividi !== undefined) {
      const u = new URL(D.link.prenota, location.href);
      u.search = new URLSearchParams({ arrivo: aIso(S.da), partenza: aIso(S.a), casa: S.casa });
      const t = `Alghero, ${periodo(S.da, S.a, MESI)}: che ne dici?`;
      if (navigator.share) navigator.share({ title: 'Alghero Fronte Mare', text: t, url: u.href }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(`${t} ${u.href}`).then(() => { b.textContent = 'Link copiato'; });
    }
  });
  el.addEventListener('change', (e) => {
    if (e.target.type === 'radio') { S.casa = e.target.value; S.dueVoluto = S.casa === 'due'; cambiato(); }
    if (e.target.matches('[data-animali]')) { S.animali = e.target.checked; salva(); aggiornaTesto(); }
  });
  el.addEventListener('input', (e) => { if (e.target.matches('[data-nome]')) { S.nome = e.target.value.slice(0, 60); salva(); aggiornaTesto(); } });

  let largo = quanti();
  new ResizeObserver(() => { const q = quanti(); if (nodi.mesi.clientWidth && q !== largo) { largo = q; I.disegna(); } }).observe(nodi.mesi);
  istanze.push(I);
}

function cambiato() {
  salva();
  istanze.forEach((i) => i.disegna());
  barra();
  if (D.barraVia) D.barraVia();
}

const blocchi = $$('[data-prenota]');
if (blocchi.length) {
  Promise.all(CASE.map((c) => carica(D.slug[c]))).then(() => { istanze.forEach((i) => i.disegna()); barra(); });
  blocchi.forEach(attiva);
  istanze.forEach((i) => i.disegna());
}

/* mesi cliccabili sparsi nelle pagine (testata, tabella) */
const RICORDA_MESE = 'afm-mese';
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-mese]');
  if (!a) return;
  istanze.forEach((i) => i.vaiMese(+a.dataset.mese));
  try { sessionStorage.setItem(RICORDA_MESE, a.dataset.mese); } catch { /* niente */ }
});
try {
  const m = +sessionStorage.getItem(RICORDA_MESE);
  if (m && S.da === null) istanze.forEach((i) => i.vaiMese(m));
  sessionStorage.removeItem(RICORDA_MESE);
} catch { /* niente */ }

/* ------------------------------------------------- barra in basso (telefono) */

function barra() {
  const cta = $('[data-barra-cta]');
  if (!cta) return;
  const qui = istanze.find((i) => i.el.offsetParent !== null);
  const scelte = S.da !== null && S.a !== null && S.casa;
  const c = scelte ? contoDi(S.casa) : null;
  cta.firstElementChild.textContent = scelte ? `${periodo(S.da, S.a, MESI)}${c.totale === null ? '' : `, ${euro(c.totale)}`}` : 'Vedi date e prezzi';
  cta.onclick = qui ? (e) => {
    e.preventDefault();
    (scelte ? qui.nodi.esito : qui.el.closest('section') || qui.el).scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
  } : null;
}
barra();

// la barra resta nascosta quando sullo schermo c'è già un pulsante per prenotare, o il calendario stesso
(() => {
  const b = $('[data-barra]');
  if (!b || !('IntersectionObserver' in window)) return;
  const visti = new Set();
  const aggiorna = () => {
    const scelte = S.da !== null && S.a !== null;
    b.classList.toggle('via', [...visti].some((x) => !x.matches('.pr-cal') || !scelte));
  };
  const segui = (sel, opz) => {
    const oss = new IntersectionObserver((v) => { v.forEach((x) => (x.isIntersecting ? visti.add(x.target) : visti.delete(x.target))); aggiorna(); }, opz);
    $$(sel).forEach((x) => oss.observe(x));
  };
  segui('.eroe .btn-c, .casa-eroe .btn-c, .chi-testa .btn-c, .finale, .piede, .pr-cal', { threshold: 0.02 });
  segui('.pr-esito', { rootMargin: '0px 0px -45% 0px' }); // il totale conta come visto quando occupa la parte alta dello schermo
  D.barraVia = aggiorna;
})();

/* ------------------------------------------------------------------- domande */

$$('[data-domande]').forEach((box) => {
  const form = $('[data-cerca]', box);
  const campo = $('input', form);
  const esiti = $('[data-esiti]', box);
  const ferme = $('[data-ferme]', box);
  const mostra = () => {
    const q = campo.value.trim();
    if (q.length < 3) { esiti.hidden = true; ferme.hidden = false; return; }
    const r = cerca(q, D.domande, 4);
    const link = linkWa(`Ciao Federico! Una domanda sulla casa: ${q}`);
    esiti.innerHTML = r.length
      ? r.map((x) => `<div class="risposta"><h3>${x.d}</h3><p>${x.r}</p></div>`).join('') + `<p style="margin-top:12px">Non è quello che cercavi? <a href="${esc(link)}" target="_blank" rel="noopener">Manda la domanda a me</a>.</p>`
      : `<div class="niente"><p><strong>Questa risposta non l’ho ancora scritta.</strong><br>Mandami la domanda così com’è: ti rispondo io.</p><p class="bolla">${esc(q)}</p><a class="btn btn-v" href="${esc(link)}" target="_blank" rel="noopener">${D.icone.wa} Chiedi a Federico</a></div>`;
    esiti.hidden = false;
    ferme.hidden = true;
  };
  let t;
  campo.addEventListener('input', () => { clearTimeout(t); t = setTimeout(mostra, 140); });
  form.addEventListener('submit', (e) => { e.preventDefault(); mostra(); });
  $$('[data-prova] button', box).forEach((b) => b.addEventListener('click', () => { campo.value = b.textContent; mostra(); campo.focus({ preventScroll: true }); }));
  if (!art) { const q = new URLSearchParams(location.search).get('q'); if (q) { campo.value = q.slice(0, 200); mostra(); } }
});

/* --------------------------------------------------------------------- mappa */

$$('[data-mappa]').forEach((box) => {
  const mappa = $('.mappa', box);
  const nota = $('[data-nota]', box);
  const casa = nota.innerHTML;
  box.addEventListener('click', (e) => {
    const v = e.target.closest('[data-vista]');
    if (v) {
      mappa.classList.toggle('lontano', v.dataset.vista === 'lontano');
      $$('[data-vista]', box).forEach((b) => b.setAttribute('aria-pressed', b === v));
      return;
    }
    const s = e.target.closest('[data-luogo]');
    if (!s) return;
    $$('[data-luogo]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.luogo === s.dataset.luogo));
    if (s.dataset.luogo === 'casa') { nota.innerHTML = casa; return; }
    const l = D.luoghi[+s.dataset.luogo];
    nota.innerHTML = `<h3>${l.nome}</h3><p class="dove">${[l.dove, l.km && `${l.km} da casa`].filter(Boolean).join(', ')}</p><p>${l.testo}</p><p class="giu"><a href="https://maps.google.com/?q=${encodeURIComponent(l.q).replace(/%20/g, '+')}" target="_blank" rel="noopener">Apri in Maps</a>${l.link ? `<a href="${l.link[1]}" target="_blank" rel="noopener">${l.link[0]}</a>` : ''}</p>`;
  });
});

/* ---------------------------------------------------------------- foto grandi */

let visore;
function apriVisore(galleria, nome) {
  const voci = $$(`a[data-galleria="${galleria}"]`);
  const elenco = voci.map((a) => ({ src: a.getAttribute('href'), alt: $('img', a).alt, srcset: $('img', a).getAttribute('srcset') }));
  if (!elenco.length) return;
  let i = Math.max(0, elenco.findIndex((x) => x.src.includes(`/${nome}.webp`)));
  if (!visore) {
    visore = document.createElement('dialog');
    visore.className = 'visore';
    visore.setAttribute('aria-label', 'Foto della casa');
    document.body.append(visore);
  }
  visore.innerHTML = `<div class="visore-in"><div class="visore-testa"><span data-conta></span><button type="button" data-chiudi aria-label="Chiudi">${D.icone.chiudi}</button></div><div class="visore-nastro" tabindex="0">${elenco.map((x) => `<figure><img src="${x.src}" srcset="${x.srcset}" sizes="100vw" alt="${esc(x.alt)}" width="1600" height="1067" loading="lazy"></figure>`).join('')}</div><p class="visore-piede" data-dida aria-live="polite"></p><button type="button" class="visore-fr p" aria-label="Foto precedente">${D.icone.prec}</button><button type="button" class="visore-fr s" aria-label="Foto successiva">${D.icone.succ}</button></div>`;
  const nastro = $('.visore-nastro', visore);
  const segna = () => { $('[data-conta]', visore).textContent = `${i + 1} di ${elenco.length}`; $('[data-dida]', visore).textContent = elenco[i].alt; };
  const vai = (k, liscio = true) => { i = (k + elenco.length) % elenco.length; nastro.scrollTo({ left: i * nastro.clientWidth, behavior: liscio && !calmo ? 'smooth' : 'auto' }); segna(); };
  visore.showModal();
  vai(i, false);
  let t;
  nastro.onscroll = () => { clearTimeout(t); t = setTimeout(() => { const k = Math.round(nastro.scrollLeft / nastro.clientWidth); if (k !== i && elenco[k]) { i = k; segna(); } }, 90); };
  visore.onclick = (e) => {
    if (e.target.closest('[data-chiudi]')) visore.close();
    else if (e.target.closest('.visore-fr.p')) vai(i - 1);
    else if (e.target.closest('.visore-fr.s')) vai(i + 1);
  };
  visore.onkeydown = (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); vai(i + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); vai(i - 1); } };
}
document.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = e.target.closest('a[data-galleria]');
  const b = e.target.closest('[data-apri]');
  if (a) { e.preventDefault(); apriVisore(a.dataset.galleria, a.getAttribute('href').split('/').pop().replace('.webp', '')); }
  else if (b) { e.preventDefault(); apriVisore(b.dataset.apri, b.dataset.foto || ''); }
});

/* --------------------------------------------------------------------- scena */

(() => {
  const s = $('[data-scena]');
  if (!s) return;
  const { ora, azimut } = tramonto(oggi);
  const sole = $('#sole', s);
  const x = 1180 + (azimut - 264) * 4.76; // stessa scala con cui è disegnato l'orizzonte
  sole.setAttribute('transform', `translate(${x.toFixed(1)} 252)`);
  const t = $('#sole-testo', s);
  t.textContent = `oggi tramonta alle ${ora}`;
  if (x > 1300) { t.setAttribute('text-anchor', 'end'); t.setAttribute('x', String(1424 - x)); }
  const centra = () => { if (s.scrollWidth > s.clientWidth + 10) s.scrollLeft = s.scrollWidth * 0.215; };
  D.centraScena = centra;
  centra();
})();

/* ------------------------------------------------------------ menu e tendine */

document.addEventListener('click', (e) => $$('.testata details[open]').forEach((d) => { if (!d.contains(e.target) || e.target.closest('a')) d.open = false; }));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.testata details[open]').forEach((d) => { d.open = false; $('summary', d).focus(); }); });

/* ------------------------------------- pagine dentro un solo file (anteprima) */

if (art) {
  const pagine = $$('[data-pagina]');
  const rotta = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === 'contenuto') { $('#contenuto').focus(); return; }
    const punto = h && document.getElementById(h);
    const pag = (punto && punto.closest('[data-pagina]')) || pagine[0];
    pagine.forEach((p) => { p.hidden = p !== pag; });
    document.title = pag.dataset.titolo;
    $$('[data-nav]').forEach((a) => { if (a.dataset.nav === pag.dataset.pagina) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    istanze.forEach((i) => i.disegna());
    barra();
    if (punto && punto !== pag) punto.scrollIntoView({ behavior: 'auto' });
    else { scrollTo({ top: 0, behavior: 'auto' }); if (D.centraScena) D.centraScena(); }
  };
  addEventListener('hashchange', rotta);
  rotta();
}
