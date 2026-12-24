/**
 * Icone (nella cartella principale e in icone/) e immagini per i link condivisi (WhatsApp, iMessage, social, Google).
 *
 *   node _sorgenti/icone.mjs
 *
 * Serve Playwright con Chromium. Si rilancia solo se cambiano il logo o le foto di apertura.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { case_ } from './dati.mjs';
import { eroe, firma } from './disegni.mjs';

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

// immagini di anteprima, 1200 × 630
await p.setViewportSize({ width: 1200, height: 630 });
const carattere = `@font-face{font-family:Ysabeau;font-weight:250 600;src:url(${uri('_sorgenti/caratteri/ysabeau.woff2', 'font/woff2')})}`;
const scatta = async (nome, corpo) => {
  await p.setContent(`<style>${carattere}:root{--ink:#13252f}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;font-family:Ysabeau;color:#13252f;background:#fff;position:relative}img,svg{display:block}</style>${corpo}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(FUORI, `og-${nome}.jpg`), type: 'jpeg', quality: 86 });
};

// la prima: il nome sull'orizzonte vero, come in apertura
await scatta('alghero', `<style>.solo-stretto{display:none}.eroe-nome{position:absolute;inset:0;width:100%;height:100%}</style>
<img src="${uri('foto/eroe-pc-2000.webp', 'image/webp')}" style="width:1200px;height:630px;object-fit:cover">${eroe('en')}`);

// una per casa: la foto, e sotto il nome del sito sulla linea dell'orizzonte
const F = firma();
for (const c of case_) {
  await scatta(c.og, `<style>.firma-nome{height:23px;width:${23 * 16.9558}px;overflow:visible}</style>
<img src="${uri(`foto/${c.cartella}/${c.apertura}-1600.webp`, 'image/webp')}" style="width:1200px;height:516px;object-fit:cover">
<i style="position:absolute;left:0;right:0;top:581px;height:1px;background:#13252f"></i>
<span style="position:absolute;left:56px;top:${581.5 - 23 * 0.64}px;background:#fff;padding-inline:3px 1px;margin-left:-3px">${F.nome}</span>
<b style="position:absolute;right:52px;top:548px;background:#fff;padding:0 4px 0 20px;font-size:46px;line-height:62px;font-weight:330">${c.nome}</b>`);
}
await b.close();
console.log(fs.readdirSync(FUORI).map((f) => `${f} ${(fs.statSync(path.join(FUORI, f)).size / 1024).toFixed(0)} KB`).join('\n'));
