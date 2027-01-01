// Görev KESIM-VE-EKLEME: katalog canavarı üreticilerinin ortak çıktı yardımcıları (yeni yaratıklar, füzyonlar).
// scripts/katalog-f2-kadim.mjs ile aynı biçim: açıklama anahtarları `<kimlik>/<tür>:<ad-slug>`, efsanevi eylemler kayıt başına tek satır.
// Her yardımcı yalnız kendi kimliklerinin (`ours`) satırlarını silip yeniden yazar; dosyanın geri kalanı aynı kalır.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const P = (p) => path.join(ROOT, p);

export const slug = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/ \(.*$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Özellik anahtarı (kadim üreticisiyle aynı): `f` = [tür, ad, tr, en, sabit anahtar?]. */
export const featKey = (id, f) => `${id}/${f[0]}:${f[4] ?? slug(f[1])}`;
export const mod = (s) => Math.floor((s - 10) / 2);
export const profOf = (cr) => { const n = Number(cr); return n < 5 ? 2 : n < 9 ? 3 : n < 13 ? 4 : n < 17 ? 5 : n < 21 ? 6 : n < 25 ? 7 : n < 29 ? 8 : n < 33 ? 9 : n < 37 ? 10 : 11; };
/** "NdM(+K)" ortalaması (aşağı yuvarlanmış; SRD stat bloğu yazımı). */
export const avg = (dice) => {
  const m = /^(\d+)d(\d+)(?:([+-])(\d+))?$/.exec(String(dice).replace(/\s/g, ''));
  if (!m) throw new Error(`zar: ${dice}`);
  const k = Number(m[4] ?? 0) * (m[3] === '-' ? -1 : 1);
  return Math.floor((Number(m[1]) * (Number(m[2]) + 1)) / 2) + k;
};
/** Kesirli ortalama. */
export const ort = (dice) => {
  const m = /^(\d+)d(\d+)(?:([+-])(\d+))?$/.exec(String(dice).replace(/\s/g, ''));
  if (!m) throw new Error(`zar: ${dice}`);
  return (Number(m[1]) * (Number(m[2]) + 1)) / 2 + Number(m[4] ?? 0) * (m[3] === '-' ? -1 : 1);
};
export const spaced = (d) => d.replace(/([+-])/, ' $1 ');
export const TR_TUR = { acid: 'asit', bludgeoning: 'ezici', cold: 'soğuk', fire: 'ateş', force: 'kuvvet', lightning: 'yıldırım', necrotic: 'nekrotik',
  piercing: 'delici', poison: 'zehir', psychic: 'psişik', radiant: 'ışıltı', slashing: 'kesici', thunder: 'gök gürültüsü' };
export const EN_TUR = (t) => t[0].toUpperCase() + t.slice(1);
/** Zar + değiştirici yazımı: `2d6+3`, `1d4-1`, `2d8`. */
export const zarYaz = (n, die, k) => `${n}d${die}${k > 0 ? `+${k}` : k < 0 ? `-${-k}` : ''}`;
/** Monster saldırısının `damage` metni (SRD biçimi). */
export const damageText = (dice, type) => `${avg(dice)} (${spaced(dice)}) ${EN_TUR(type)} damage.`;

/** Açıklamalar: `ours(id)` kimliklerinin anahtarları silinip `defs` özellikleri sona eklenir (TR ve EN dosyası). */
export function aciklamaYaz(defs, ours) {
  for (const [file, lang] of [['data/aciklamalar-tr-canavar.json', 2], ['data/aciklamalar-en-canavar.json', 3]]) {
    const j = JSON.parse(fs.readFileSync(P(file), 'utf8'));
    const kept = Object.fromEntries(Object.entries(j.canavar).filter(([k]) => !ours(k.split('/')[0])));
    for (const d of defs) for (const f of d.features) kept[featKey(d.id, f)] = f[lang];
    j.canavar = kept;
    fs.writeFileSync(P(file), `${JSON.stringify(j, null, 1)}\n`);
  }
}

/** Efsanevi eylemler: `ours` kimliklerinin satırları ya da blokları silinir, `defs` içindeki `efsanevi` satırları `monsters` sonuna. */
export function efsaneviYaz(defs, ours) {
  let ef = fs.readFileSync(P('data/efsanevi.json'), 'utf8').replace(/\r\n/g, '\n');
  const lines = ef.split('\n');
  const keep = [];
  for (let n = 0; n < lines.length; n++) {
    const m = /^ {2}"([^"]+)": \{(.*)$/.exec(lines[n]);
    if (m && ours(m[1])) {
      if (m[2].trim() === '') { while (n < lines.length && !/^ {2}\},?$/.test(lines[n])) n++; }
      continue;
    }
    keep.push(lines[n]);
  }
  ef = keep.join('\n');
  const yuva = ef.indexOf('\n },\n "yuva"');
  const head = ef.slice(0, yuva).replace(/,\s*$/, '');
  const rows = defs.filter((d) => d.efsanevi).map((d) => `  "${d.id}": ${JSON.stringify(d.efsanevi)}`);
  ef = rows.length ? `${head},\n${rows.join(',\n')}${ef.slice(yuva)}` : `${head}${ef.slice(yuva)}`;
  JSON.parse(ef);
  fs.writeFileSync(P('data/efsanevi.json'), ef);
  return rows.length;
}

/** Belgedeki üretilen bölümü (`<!-- uret:<ad> -->` … `<!-- /uret:<ad> -->`) yeniden yazar; işaret yoksa belgeye dokunmaz. */
export function belgeBolumu(dosya, ad, md) {
  const p = P(dosya);
  if (!fs.existsSync(p)) return false;
  const s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  const a = `<!-- uret:${ad} -->`, b = `<!-- /uret:${ad} -->`;
  const i = s.indexOf(a), j = s.indexOf(b);
  if (i < 0 || j < i) return false;
  fs.writeFileSync(p, `${s.slice(0, i + a.length)}\n${md.trim()}\n${s.slice(j)}`);
  return true;
}
