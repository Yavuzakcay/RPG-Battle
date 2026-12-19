/**
 * DENGE-SIFIR (kilit): ölçüm kuyruğunun (`scripts/sim-kuyruk.mjs`) çıktılarını `data/boss-denge-olcum.json`'a yazar.
 *   npx vite-node src/sim/bossDengeKaydet.ts -- <iş dosyası> <çıktı klasörü> [--tarih YYYY-AA-GG]
 * Ayar ezmeli işlerde (`--liste`, `--senaryo`, `--seviye`, `--destek`, `--binici`; `bossRun.ts` gibi iki zorluğa da uygulanır)
 * imza ezilmiş (etkin) ayardan hesaplanır; yalnız satırın bugünkü ayarıyla aynı imzalı sonuç yazılır (eskisi atlanır, sayısı yazılır).
 * Taş ejderhanın `gem-tam3` katmanı imzada bugünkü hâliyle durduğundan klasörler ölçüm sırasıyla verilmeli (sonraki yazar).
 * `--gem` ezmeli iş yalnız ezme `gem-tam3.json` `s159`'daki (yoksa `s158`, `s142`, `s140`, `s138`) hâliyle aynıysa yazılır. `--destek` Normal'e de uygulandığından o işin Normal sonucu yazılmaz. Değer iki partinin ortalaması (`**NN%**`), tohum parti
 * satırından. `--yalniz <id,…>`: yalnız bu satırlar.
 * V2-OLCUM-IMZA: kayda tur sınırına takılan tohum sayısı (`z`, iki partinin toplamı) ve kural sürümü (`--kural-surumu` yoksa
 * güncel) yazılır; güncel imzayla yazılan ölçümün "bekliyor" kaydı silinir.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import boss from '../../data/sim-boss.json';
import gem3 from '../../data/gem-tam3.json';
import { ayarImzasi, type BossSatir, type OlcumDosyasi, type Zorluk } from './bossDengeKilit';
import { CURRENT_RULES } from '../battle/ruleVersion';

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const [isDosyasi, klasor] = args;
const tarih = args.includes('--tarih') ? args[args.indexOf('--tarih') + 1] : new Date().toISOString().slice(0, 10);
if (!isDosyasi || !klasor) throw new Error('kullanım: bossDengeKaydet.ts <iş dosyası> <çıktı klasörü>');
const yol = 'data/boss-denge-olcum.json';
const f = JSON.parse(readFileSync(yol, 'utf8')) as OlcumDosyasi;
const rows = boss.bosslar as unknown as BossSatir[];
const yalniz = args.includes('--yalniz') ? new Set(args[args.indexOf('--yalniz') + 1]!.split(',')) : null;
const deger = (parca: string[], k: string): string | undefined => {
  const i = parca.indexOf(k);
  return i < 0 ? undefined : parca[i + 1]!.replace(/^'|'$/g, '');
};
/** `bossRun.ts`'in ezmelerini satıra uygular (Kolay alanları da ezilir: ezme iki zorluğa da geçer). */
function etkin(b: BossSatir, parca: string[]): BossSatir {
  const sen = deger(parca, '--senaryo'), sv = deger(parca, '--seviye'), li = deger(parca, '--liste');
  const de = deger(parca, '--destek'), bin = deger(parca, '--binici');
  const liste = li ? JSON.parse(li) as Record<string, number> : undefined;
  return {
    ...b,
    ...(sen ? { senaryo: sen, kolaySenaryo: sen } : {}),
    ...(sv ? { seviye: Number(sv), kolaySeviye: Number(sv) } : {}),
    ...(liste ? { normal: liste, kolay: liste } : {}),
    ...(de ? { kolayDestek: JSON.parse(de) } : {}),
    ...(bin ? (bin === 'yok' ? { binici: undefined } : { binici: bin }) : {}),
  };
}
let n = 0, eski = 0;
for (const l of readFileSync(isDosyasi, 'utf8').split('\n').map((x) => x.trim()).filter((x) => x && !x.startsWith('#'))) {
  const [etiket = '', , rest = ''] = l.split('\t');
  const parca: string[] = rest.match(/'[^']*'|\S+/g) ?? [];
  const id = parca[parca.indexOf('--boss') + 1];
  const satir0 = rows.find((r) => r.id === id);
  if (!satir0 || (yalniz && !yalniz.has(satir0.id))) continue;
  const b = etkin(satir0, parca);
  // `--gem` aday kolları yalnız veriye yazılmış hâliyle aynıysa geçerli.
  const gemEz = deger(parca, '--gem');
  if (gemEz) {
    // GEM-IMZA-DOGRULA: 140+ ayarı `s140`'ta; ezme o kimliğin en üst katmanıyla (`s140`, yoksa `s138`) aynı olmalı.
    const g = gem3 as { s138?: Record<string, unknown>; s140?: Record<string, unknown>; s142?: Record<string, unknown>; s158?: Record<string, unknown>; s159?: Record<string, unknown> };
    const ez = JSON.parse(gemEz) as Record<string, unknown>;
    if (Object.entries(ez).some(([k, v]) => JSON.stringify(v) !== JSON.stringify(g.s159?.[k] ?? g.s158?.[k] ?? g.s142?.[k] ?? g.s140?.[k] ?? g.s138?.[k]))) { eski++; continue; }
  }
  const out = join(klasor, `${etiket}.txt`);
  if (!b || !existsSync(out)) continue;
  const metin = readFileSync(out, 'utf8');
  if (!metin.includes('toplam süre')) continue;
  for (const satir of metin.split('\n').filter((x) => x.includes('ortalama'))) {
    const d: Zorluk = satir.includes('| Kolay |') ? 'kolay' : 'normal';
    if (d === 'normal' && parca.includes('--destek')) continue;
    const yuzde = Number((satir.match(/\*\*(\d+)%\*\*/) ?? [])[1]);
    const partiSatirlari = metin.split('\n').filter((x) => x.includes(d === 'kolay' ? '| Kolay |' : '| Normal |') && /\(\d+\/\d+\)/.test(x));
    const tohum = Math.min(...partiSatirlari.map((x) => Number((x.match(/\(\d+\/(\d+)\)/) ?? [])[1])));
    // V2-OLCUM-IMZA: tur sınırına takılan tohumlar (`bossRun.ts` ` zN`), partiler toplamı.
    const z = partiSatirlari.reduce((t, x) => t + Number((x.match(/\) z(\d+) \|/) ?? [])[1] ?? 0), 0);
    const kuralSurumu = Number(deger(parca, '--kural-surumu') ?? CURRENT_RULES);
    const imza = ayarImzasi(b, d);
    if (imza !== ayarImzasi(satir0, d)) { eski++; continue; }
    f.satirlar[b.id] = { ...f.satirlar[b.id], [d]: { yuzde, tohum, imza, tarih, z, kuralSurumu } };
    if (f.bekliyor) delete f.bekliyor[`${b.id}.${d}`];
    n++;
  }
}
const sirali = Object.fromEntries(rows.filter((r) => f.satirlar[r.id]).map((r) => [r.id, f.satirlar[r.id]]));
writeFileSync(yol, `${JSON.stringify({ ...f, satirlar: sirali }, null, 1)}\n`);
console.log(`${n} ölçüm yazıldı, ${eski} eski ayarlı atlandı → ${yol}`);
