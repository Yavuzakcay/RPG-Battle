// SD12: Alignment başlangıç karesi dağılımı → harita/belgeler/ALIGNMENT-BASLANGIC.md.
// Sınıf × geçmiş × alt sınıf (tablodaki + "alt sınıf yok / katkısız") × ırk-soy kombinasyonları, çarpan başına 9 kareye dağılım ve
// True Neutral oranı. Çalıştırma: npx vite-node scripts/alignment-baslangic.ts
import fs from 'node:fs';
import { classes, races } from '../src/data';
import tablo from '../data/hizalanma-8eksen.json';
import { bucketOf, EKSENLER, startContributions, startValue } from '../src/rules/alignment';

const T = tablo as unknown as { sinif: Record<string, unknown>; gecmis: Record<string, unknown>; altSinif: Record<string, unknown> };
const subclassTable = Object.keys(T.altSinif);
const bgs = Object.keys(T.gecmis);
const raceVariants: Array<{ raceId: string; lineageId?: string }> = [];
for (const r of races) { if (r.lineages && r.lineages.length) for (const l of r.lineages) raceVariants.push({ raceId: r.id, lineageId: l.id }); else raceVariants.push({ raceId: r.id }); }
// Alt sınıf kimliği → sınıf: dış paketler (icerik/) + imza + Karadul kayıtlarından.
const SUB_CLASS: Record<string, string> = {};
const collect = (o: unknown): void => {
  if (Array.isArray(o)) return o.forEach(collect);
  if (!o || typeof o !== 'object') return;
  const r = o as Record<string, unknown>;
  if (typeof r.id === 'string' && typeof r.class === 'string' && r.id in T.altSinif) SUB_CLASS[r.id] = r.class;
  Object.values(r).forEach(collect);
};
for (const f of [...fs.readdirSync('icerik').filter((x) => /^ek-.*\.json$/.test(x)).map((x) => `icerik/${x}`), 'data/imza.json', 'data/karadul.json']) collect(JSON.parse(fs.readFileSync(f, 'utf8')));
const missing = subclassTable.filter((id) => !SUB_CLASS[id]);
if (missing.length) throw new Error(`Sınıfı bulunamayan alt sınıf: ${missing.join(', ')}`);
const names = (b: string, g: string) => `${b}|${g}`;
function run(carpan: number) {
  const count: Record<string, number> = {};
  let n = 0, capped = 0;
  for (const cl of classes) {
    const own = subclassTable.filter((id) => SUB_CLASS[id] === cl.id);
    const subs: Array<string | undefined> = [undefined, ...own];
    for (const bg of bgs) for (const sub of subs) for (const rv of raceVariants) {
      const v = startValue(startContributions({ classId: cl.id, backgroundId: bg, subclassId: sub, raceId: rv.raceId, lineageId: rv.lineageId }, true, carpan));
      if (EKSENLER.some((k) => Math.abs(v.eksenler![k]) >= 100)) capped++;
      const key = names(bucketOf(v.duzen), bucketOf(v.iyilik));
      count[key] = (count[key] ?? 0) + 1; n++;
    }
  }
  return { count, n, capped };
}
const SQ: Array<[string, string, string]> = [['pos', 'pos', 'Lawful Good'], ['neu', 'pos', 'Neutral Good'], ['neg', 'pos', 'Chaotic Good'], ['pos', 'neu', 'Lawful Neutral'], ['neu', 'neu', 'True Neutral'], ['neg', 'neu', 'Chaotic Neutral'], ['pos', 'neg', 'Lawful Evil'], ['neu', 'neg', 'Neutral Evil'], ['neg', 'neg', 'Chaotic Evil']];
const L: string[] = ['# Alignment başlangıç karesi dağılımı (SD12)', '', 'Üretim: `npx vite-node scripts/alignment-baslangic.ts`. Kombinasyon = sınıf × geçmiş × alt sınıf (tablodaki alt sınıflar + alt sınıf yok) × ırk/soy. Eksen başına kırpma ±100, Düzen dört, İyilik sekiz eksenin ortalaması, etiket eşiği 12, histerezis 3; ayarlar `data/hizalanma.json` `katkiCarpani`, `esik`.', ''];
const mults = [0.5, 0.7, 1, 1.8, 3];
L.push('| Çarpan | ' + SQ.map((x) => x[2]).join(' | ') + ' | TN % | En az bir eksen ±100 % |', '|---|' + SQ.map(() => '---:').join('|') + '|---:|---:|');
const out: Record<number, ReturnType<typeof run>> = {};
for (const m of mults) {
  const r = run(m); out[m] = r;
  const pct = (a: string, b: string) => ((100 * (r.count[names(a, b)] ?? 0)) / r.n).toFixed(1);
  L.push(`| ×${m} | ${SQ.map((x) => pct(x[0], x[1])).join(' | ')} | **${pct('neu', 'neu')}** | ${((100 * r.capped) / r.n).toFixed(1)} |`);
}
L.push('', `Kombinasyon sayısı (çarpandan bağımsız): ${out[0.7]?.n}.`, '', '**Seçilen ayar: ×0.7 ve etiket eşiği 12** (kullanıcı kararı 2026-12-22; önce ×3 ve eşik 34). Son sütun: başlangıçta en az bir ekseni ±100 kırpmasına dayanan (o yönde ilerleyemeyen) kombinasyonlar.', '');
fs.writeFileSync('harita/belgeler/ALIGNMENT-BASLANGIC.md', L.join('\n'));
console.log(L.join('\n'));
