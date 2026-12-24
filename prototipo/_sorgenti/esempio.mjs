/**
 * Prezzi e notti INVENTATI per le cinque case, nella stessa forma di quelli veri.
 * Servono solo all'anteprima in un file, quando non c'è una lettura vera dall'app: la pagina lo dice.
 */
import { parti } from './calcoli.mjs';

const STAGIONE = {
  fronte: { 3: 110, 4: 160, 5: 190, 6: 280, 7: 380, 8: 470, 9: 340, 10: 210, 11: 150 },
  sopra: { 3: 90, 4: 130, 5: 150, 6: 220, 7: 300, 8: 380, 9: 260, 10: 170, 11: 120 },
  sky: { 3: 80, 4: 110, 5: 130, 6: 180, 7: 240, 8: 290, 9: 200, 10: 140, 11: 100 },
  sea: { 3: 70, 4: 100, 5: 120, 6: 160, 7: 220, 8: 260, 9: 180, 10: 120, 11: 90 },
  attico: { 3: 130, 4: 190, 5: 230, 6: 330, 7: 450, 8: 560, 9: 380, 10: 240, 11: 170 },
};

/** Numeri che sembrano a caso ma sono sempre gli stessi */
function dado(seme) {
  let x = seme;
  return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
}

export function esempio(oggi) {
  return Object.fromEntries(Object.entries(STAGIONE).map(([c, mesi], i) => {
    const a = dado(97 + i * 31);
    const notti = Array.from({ length: 365 }, (_, k) => {
      const { m, s } = parti(oggi + k);
      const base = mesi[m];
      return base ? Math.round((base * (s === 4 || s === 5 ? 1.12 : 1) * 0.9) / 1) : null;
    });
    for (let k = 60 + Math.floor(a() * 20); k < 365;) {
      const { m } = parti(oggi + k);
      const lungo = 3 + Math.floor(a() * 8);
      for (let j = k; j < Math.min(k + lungo, 365); j++) if (notti[j]) notti[j] = 0;
      k += lungo + Math.floor(a() * ({ 6: 16, 7: 9, 8: 6, 9: 16 }[m] || 26)) + (a() > 0.6 ? 0 : 3);
    }
    return [c, { primo: oggi, notti }];
  }));
}
