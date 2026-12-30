/**
 * Le traduzioni sono complete e non hanno rotto niente: stessi segnaposto fra graffe, stessi pezzi di HTML,
 * solo misure metriche, punteggiatura giusta per la lingua, nessun carattere che al nostro font manca.
 *
 *   node --test "_sorgenti/prove/*.test.mjs"        (oppure solo questo: node --test _sorgenti/prove/traduzioni.test.mjs)
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'elenco-')), 'elenco.json');
execFileSync(process.execPath, [path.join(QUI, '../genera.mjs'), '--elenco', f]);
const elenco = JSON.parse(fs.readFileSync(f, 'utf8'));

const pezzi = (s, r) => (s.match(r) || []).sort().join(' ');
const senzaCodice = (s) => s.replace(/<[^>]+>/g, '');
const VIETATI = { 'il carattere non c’è nel font': /[ẞ‹›←✕\u2009]/, 'virgolette dritte': /["]|(?<=\p{L})'|'(?=\p{L})/u, 'misure americane': /°\s?F\b|\b(feet|foot|miles?|sq ft|Fuß|Quadratfuß|pieds carrés|pies cuadrados)\b|\d\s?(ft|mi|mph)\b/, 'tre puntini': /…|\.\.\./, 'lineetta lunga': /—/ };
// spazio che non va a capo: in francese prima di : ; ? ! » % € e dopo «, in tedesco e spagnolo prima di % e €, in polacco prima di € e mai prima di %
const SPAZI = { fr: /[^\u00a0\u202f][%€]|[^\u00a0\u202f\d?!/][:;?!»](?!\/\/)|«[^\u00a0\u202f]/, de: /[^\u00a0][%€]/, es: /[^\u00a0][%€]/, pl: /[^\u00a0]€| %|\u00a0%/ };

for (const l of ['de', 'fr', 'es', 'pl']) {
  const file = path.join(QUI, '../lingue', `${l}.json`);
  const d = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  test(`${l}: ci sono tutte, e nessuna di troppo`, () => {
    const chiavi = new Set(elenco.map((x) => x.en));
    assert.deepEqual([...chiavi].filter((k) => !d[k]).slice(0, 10), [], 'mancano');
    assert.deepEqual(Object.keys(d).filter((k) => !chiavi.has(k)).slice(0, 10), [], 'non servono più');
  });
  test(`${l}: segnaposto, HTML, misure e punteggiatura`, () => {
    const guai = [];
    for (const { en, it, nota = '' } of elenco) {
      const x = d[en];
      if (!x) continue;
      const no = (perche) => guai.push(`${perche}: ${x}`);
      const posti = pezzi(x, /\{\w+\}/g);
      if (posti !== pezzi(en, /\{\w+\}/g) && posti !== pezzi(it, /\{\w+\}/g)) no('segnaposto diversi');
      if (pezzi(x, /<[^>]+>/g) !== pezzi(en, /<[^>]+>/g)) no('HTML diverso');
      const nudo = senzaCodice(x);
      // «Un momento…»: i puntini in fondo dicono che qualcosa sta succedendo
      // «mile widziane» in polacco vuol dire «benvenuti»: non sono miglia
      const fermo = (en.endsWith('…') ? nudo.replace(/…$/, '') : nudo).replace(l === 'pl' ? /mile widziane/g : /$^/, '');
      for (const [perche, r] of Object.entries(VIETATI)) if (r.test(fermo)) no(perche);
      if (SPAZI[l].test(nudo)) no('manca lo spazio che non va a capo');
      if (/^\s|\s$| {2}/.test(x)) no('spazi in più');
      const max = +(nota.match(/(\d+) characters at most/) || [])[1];
      if (max && x.length > max + 2) no(`troppo lungo (${x.length} su ${max})`);
    }
    assert.deepEqual(guai, []);
  });
}
