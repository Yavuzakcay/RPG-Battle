// Görev BIYOM-BINEK: lav canlısının kart satırı (`data/biyom.json` `lav`, `metin`); iki canavar üreticisi okur.
import fs from 'node:fs';
import { P } from './katalog-cikti.mjs';

const B = JSON.parse(fs.readFileSync(P('data/biyom.json'), 'utf8'));
/** Kimlik lav canlısıysa tek özellik satırı ([tür, ad, TR, EN]), değilse boş. */
export function lavOzelligi(id) {
  const l = B.lav[id];
  if (!l) return [];
  const m = B.metin[l.yalniz ? 'yalniz' : l.tur];
  const yaz = (t) => t.replace('{hiz}', String(l.hizFt ?? ''));
  return [['trait', m.ad, yaz(m.tr), yaz(m.en)]];
}
