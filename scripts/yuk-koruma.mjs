/**
 * Görev HARIS-ESYA (kural sürümü 180): yük harcayan sihirli eşya kaynakları → `data/yuk-koruma.json` (Thief 13 Use Magic Device "Charges").
 *   node scripts/yuk-koruma.mjs [--denetle]
 * Yük sayılan kaynak eşyanın kendi metninden: SRD eşyasında SRD metni "charge(s)" der, katalog eşyasında gücün metni "yük" der.
 * Günde bir güçler (Cape of the Mountebank, 1/UD savaş sanatları), tüketilebilirler ve depo kaynakları yük değildir.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const oku = (p) => { const d = JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')); return Array.isArray(d) ? d : Object.values(d).find((v) => Array.isArray(v) && typeof v[0] === 'object'); };
const CHARGE = /\bcharges?\b/i;
/** Güç adı taşımayan katmanda (s113) eşyanın bütün metnine bakılır; bunların metni "2/UD", "1/UD" der, yük değildir. */
const DEGIL = new Set(['abandoned-phylactery-pendulum:yanki', 'robe-of-the-blindspot:golge', 'robe-of-the-blindspot:perde']);
const YUK = /(?<!\p{L})yük(ü|ün|le|leri|lü|ten)?(?!\p{L})/iu;

export function yukKaynaklari() {
  const srd = new Map(oku('data/srd/magic-items.json').map((x) => [x.id, x.text]));
  const esya = new Set(); const paket = new Set();
  for (const it of [...oku('data/items.json'), ...oku('data/items-srd.json'), ...oku('data/items-katalog.json')]) {
    const [dosya, sid] = (it.srd ?? '').split(':');
    const srdMetni = dosya === 'magic-items' && !it.katalog ? srd.get(sid) ?? '' : '';
    const guc = it.katalog?.ozellikler ?? [];
    const metin = (g) => (g ? `${g.ad} ${g.metin}` : '');
    if (it.katalog?.tur === 'tuketilebilir') continue;
    if (it.spells?.length && (CHARGE.test(srdMetni) || guc.some((g) => YUK.test(metin(g))))) esya.add(it.id);
    // Paket kaynakları: taban ilkeller (gücü belirsiz: eşyanın bütün metni), katman ilkelleri ve özellikler (`o<n>` = katalog gücü n).
    const bak = (ilkeller, m) => { for (const q of ilkeller ?? []) if (q.tur === 'kaynak' && q.yenilenme !== 'depo' && !DEGIL.has(`${it.id}:${q.id}`) && (CHARGE.test(srdMetni) || YUK.test(m))) paket.add(`${it.aile ?? it.id}:${q.id}`); };
    const hepsi = guc.map(metin).join(' ');
    bak(it.paket?.ilkeller, hepsi);
    for (const [k, kat] of Object.entries(it.paket ?? {})) {
      if (!/^s\d+$/.test(k)) continue;
      bak(kat.ilkeller, hepsi);
      for (const o of kat.ozellikler ?? []) { const n = /^o(\d+)/.exec(o.id); bak(o.ilkeller, `${o.ad} ${metin(n ? guc[Number(n[1])] : undefined)}`); }
    }
  }
  return { esya: [...esya].sort(), paket: [...paket].sort() };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const yol = new URL('../data/yuk-koruma.json', import.meta.url);
  const { esya, paket } = yukKaynaklari();
  const cikti = `${JSON.stringify({ _aciklama: 'Üretilir: node scripts/yuk-koruma.mjs. Yük (charge) harcayan sihirli eşya kaynakları: esya = `item:<id>` (yüklü büyü), paket = `pk-esya-<id>-<kaynak>` (`<id>:<kaynak>`). Okuyan src/battle/yukKoruma.ts (Use Magic Device, kural sürümü 180).', esya, paket }, null, 1)}\n`;
  if (process.argv.includes('--denetle')) { if (readFileSync(yol, 'utf8') !== cikti) { console.error('data/yuk-koruma.json güncel değil'); process.exit(1); } } else writeFileSync(yol, cikti);
  console.log(`yük kaynağı: ${esya.length} eşya büyüsü, ${paket.length} eşya gücü`);
}
