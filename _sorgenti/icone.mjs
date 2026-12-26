/**
 * Icone (nella cartella principale e in icone/) e immagini per i link condivisi (WhatsApp, iMessage, social, Google).
 *
 *   node _sorgenti/icone.mjs
 *
 * Serve Playwright con Chromium. Si rilancia solo se cambiano il logo (_sorgenti/logo/logo.py) o le foto di apertura.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { case_ } from './dati.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const QUI = path.dirname(fileURLToPath(import.meta.url));
const RADICE = path.resolve(QUI, '..');
const FUORI = path.join(RADICE, 'icone');
const uri = (f, t) => `data:${t};base64,${fs.readFileSync(path.join(RADICE, f)).toString('base64')}`;
fs.mkdirSync(FUORI, { recursive: true });

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });

// icone: il tondo nella scheda del browser, il quadrato pieno sul telefono (iOS arrotonda da sé)
const icona = async (svg, lato) => {
  await p.setViewportSize({ width: lato, height: lato });
  await p.setContent(`<body style="margin:0"><img src="${uri(`logo/${svg}.svg`, 'image/svg+xml')}" style="display:block;width:${lato}px;height:${lato}px">`);
  return p.screenshot({ omitBackground: true });
};
fs.copyFileSync(path.join(RADICE, 'logo/simbolo-piccolo.svg'), path.join(RADICE, 'favicon.svg'));
fs.writeFileSync(path.join(RADICE, 'apple-touch-icon.png'), await icona('simbolo-quadrato', 180));
fs.writeFileSync(path.join(FUORI, 'icona-512.png'), await icona('simbolo-quadrato', 512));
// favicon.ico: tre misure nello stesso file, per i browser vecchi e per Google
const misure = [16, 32, 48];
const png = [];
for (const lato of misure) png.push(await icona('simbolo-piccolo', lato));
const testa = Buffer.alloc(6 + 16 * misure.length);
testa.writeUInt16LE(1, 2);
testa.writeUInt16LE(misure.length, 4);
misure.forEach((lato, i) => {
  const o = 6 + 16 * i;
  testa.writeUInt8(lato, o);
  testa.writeUInt8(lato, o + 1);
  testa.writeUInt16LE(1, o + 4);
  testa.writeUInt16LE(32, o + 6);
  testa.writeUInt32LE(png[i].length, o + 8);
  testa.writeUInt32LE(testa.length + png.slice(0, i).reduce((s, x) => s + x.length, 0), o + 12);
});
fs.writeFileSync(path.join(RADICE, 'favicon.ico'), Buffer.concat([testa, ...png]));

// immagini di anteprima, 1200 × 630: la foto, e sopra il nome come in apertura di pagina
await p.setViewportSize({ width: 1200, height: 630 });
const carattere = `@font-face{font-family:Fraunces;font-weight:700;src:url(${uri('_sorgenti/caratteri/fraunces-700.woff2', 'font/woff2')})}`;
const scatta = async (nome, foto, dove, grande, piccolo = '') => {
  await p.setContent(`<style>${carattere}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;font:700 1px Fraunces;color:#fff;background:#06324a}
img{display:block;width:1200px;height:630px;object-fit:cover;object-position:${dove}}
i{position:absolute;inset:0;background:linear-gradient(to top,rgb(4 32 48/.86),rgb(4 32 48/.62) 26%,rgb(4 32 48/.18) 52%,rgb(4 32 48/0) 72%)}
div{position:absolute;left:60px;right:60px;bottom:50px;letter-spacing:-.012em}b,span{display:block}b{font-size:108px;line-height:1}span{font-size:38px;line-height:1;margin-bottom:22px;letter-spacing:0}</style>
<img src="${uri(foto, 'image/webp')}"><i></i><div>${piccolo ? `<span>${piccolo}</span>` : ''}<b>${grande}</b></div>`);
  await p.evaluate(() => Promise.all([document.fonts.load('700 20px Fraunces'), ...[...document.images].map((x) => x.decode())]));
  await p.screenshot({ path: path.join(FUORI, `og-${nome}.jpg`), type: 'jpeg', quality: 84 });
};
await scatta('alghero', 'foto/alghero/lido-1600.webp', '50% 60%', 'Alghero Fronte Mare');   // dall'alto: la spiaggia del Lido e la città
for (const c of case_) await scatta(c.og, `foto/${c.cartella}/${c.apertura}-1600.webp`, '50% 50%', c.nome, 'Alghero Fronte Mare');
await b.close();
console.log(fs.readdirSync(FUORI).map((f) => `${f} ${(fs.statSync(path.join(FUORI, f)).size / 1024).toFixed(0)} KB`).join('\n'));
