/**
 * Görev YAKINDA-SIFIR: `npx vite-node scripts/yakinda-envanter.ts [--cikti <yol>]` → harita/belgeler/YAKINDA-ENVANTER.md.
 * Ölçüt tek yerde (`src/data/gostermelik.ts`); kilit testi (`src/data/gostermelikYok.test.ts`) aynı listeyi okur. Elle düzenlenmez.
 */
import fs from 'node:fs';
import { loadClassData, loadMonsters } from '../src/data';
import { loadSimContent } from '../src/sim/simIcerik';
import { gostermelikEnvanter, type GKayit } from '../src/data/gostermelik';

await Promise.all([loadClassData(), loadMonsters()]);
const kaynak = await loadSimContent();
const out = process.argv.includes('--cikti') ? process.argv[process.argv.indexOf('--cikti') + 1] ?? '' : 'harita/belgeler/YAKINDA-ENVANTER.md';
const all = gostermelikEnvanter();

const KAT: Record<string, string> = {
  sinif: 'Sınıf özelliği (SRD)', altsinif: 'Alt sınıf özelliği', feat: 'Feat / Fighting Style / Epic Boon', invocation: 'Invocation',
  ustalik: 'Silah ustalığı', buyu: 'Büyü', esya: 'Eşya (SRD / donanım)', 'katalog-esya': 'Katalog eşyası özelliği', 'canavar-eki': 'Canavar saldırı eki',
  'canavar-tepki': 'Canavar tepkisi', 'canavar-imza': 'Yeni yaratık imza özelliği', soy: 'Tür soyu eki', altsoy: 'Alt soy etkisi',
};
const YONTEM: Record<string, string> = {
  altsinif: 'Motor bağlı (imza.ts / karadul.ts eylem-pasif); oluşturucuya mekanik eşlemesi (tür + durum) yüklemede eklenir. Planlı olanlar: Moral dinlenme bağı.',
  'katalog-esya': 'Paket ilkeli (eşya `paket.s136` katmanı, kural sürümü 136); sığmayanda en yakın çalışan karşılık.',
  esya: 'Eşya paket ilkeli ya da mevcut eşya alanı (onHit, use, effects); kod bağlıysa prospektüs rozeti.',
  'canavar-eki': 'Saldırı eki A2 biçimiyle (`data/canavar-ekleri-a2.json`) ya da katalog gücü (`data/katalog-gucler.json`), sürüm 136.',
  'canavar-imza': 'Yeni yaratık üreticisi (`scripts/lib/yeni-imza.mjs` → `data/canavarlar-yeni.json`): savaş başı kurulum `yeniImza.ts` (`start_battle`, olay `imza_kurulum`), kancalar ve katalog gücü `ozel.yeni`, sürüm 136.',
  'canavar-tepki': 'Canavar yeteneği olarak çalışanlar doğru etiket; çalışmayan tepki mevcut alarm/tepki yoluna.',
  soy: 'Oluşturucu seçimi (cantrip) ya da savaş dışı etiketi.',
  sinif: 'Savaş dışı (hikâye) etiketi.',
};
const ORDER: GKayit['durum'][] = ['yok', 'kismi', 'hikaye', 'savas-disi'];
const LBL: Record<string, string> = { yok: 'göstermelik', kismi: 'kısmi', hikaye: 'hikâye', 'savas-disi': 'savaş dışı' };
const cell = (s: string | number | undefined) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

const cats = [...new Set(all.map((k) => k.kategori))];
const count = (c: string, d: string) => all.filter((k) => k.kategori === c && k.durum === d).length;
const L: string[] = [
  '# Göstermelik özellik envanteri (Görev YAKINDA-SIFIR)',
  '',
  '`npx vite-node scripts/yakinda-envanter.ts` üretir; elle düzenlenmez. Ölçüt `src/data/gostermelik.ts` (kilit testi `src/data/gostermelikYok.test.ts` aynı ölçütü kullanır).',
  `Alt sınıf paketleri: ${kaynak === 'icerik' ? '`icerik/` (12 paket)' : 'fikstür (12 SRD alt sınıfı)'}.`,
  '',
  '**Göstermelik** = kartta/listede görünüp oyunda karşılığı olmayan kayıt: oluşturucunun "yakında" etiketi ve "Yakında oyuna gelecek" listesi,',
  'alt sınıf/katalog durumu `planli`/`calismiyor`, büyüde `unsupported`, Dungeondex rozeti "Yalnız açıklama" ya da "Game Master işler",',
  'savaş günlüğünde "ek etki uygulanmadı". **Kısmi** serbesttir (bir parçası gerçekten çalışır). **Hikâye / savaş dışı** göstermelik sayılmaz',
  '(kartta öyle yazar).',
  '',
  '## Özet',
  '',
  `Toplam kayıt: ${all.length} · göstermelik **${all.filter((k) => k.durum === 'yok').length}** · kısmi ${all.filter((k) => k.durum === 'kismi').length} · hikâye ${all.filter((k) => k.durum === 'hikaye').length} · savaş dışı ${all.filter((k) => k.durum === 'savas-disi').length}`,
  '',
  `| Kategori | ${ORDER.map((d) => LBL[d]).join(' | ')} |`,
  `|---|${ORDER.map(() => '---').join('|')}|`,
  ...cats.map((c) => `| ${KAT[c] ?? c} | ${ORDER.map((d) => count(c, d)).join(' | ')} |`),
  '',
  'Tam çalışan kayıtlar listelenmez (büyü: 339 büyüden `unsupported` 0; feat, Invocation, silah ustalığı: göstermelik 0).',
  '',
];
for (const c of cats) {
  const rows = all.filter((k) => k.kategori === c && k.durum === 'yok');
  if (!rows.length) continue;
  L.push(`## ${KAT[c] ?? c}: göstermelik (${rows.length})`, '', `Uygulama yöntemi: ${YONTEM[c] ?? '—'}`, '', '| Kaynak | Özellik | Seviye | Neden çalışmıyor |', '|---|---|---|---|');
  for (const k of rows) L.push(`| ${cell(k.kaynak)} | ${cell(k.ad)} (\`${cell(k.kimlik)}\`) | ${cell(k.seviye)} | ${cell(k.neden)} |`);
  L.push('');
}
const part = all.filter((k) => k.durum === 'kismi');
if (part.length) {
  L.push(`## Kısmi (${part.length})`, '', 'Bir parçası çalışır; neden sütunu verideki nottur.', '', '| Kategori | Kaynak | Özellik | Neden kısmi |', '|---|---|---|---|');
  for (const k of part) L.push(`| ${KAT[k.kategori] ?? k.kategori} | ${cell(k.kaynak)} | ${cell(k.ad)} (\`${cell(k.kimlik)}\`) | ${cell(k.neden)} |`);
  L.push('');
}
const story = all.filter((k) => k.durum === 'hikaye' || k.durum === 'savas-disi');
L.push(`## Hikâye ve savaş dışı (${story.length})`, '', 'Göstermelik sayılmaz; kartta "Hikâye" ya da "Savaş dışı" yazar.', '', '| Kategori | Kaynak | Özellik | Durum |', '|---|---|---|---|');
for (const k of story) L.push(`| ${KAT[k.kategori] ?? k.kategori} | ${cell(k.kaynak)} | ${cell(k.ad)} | ${LBL[k.durum]} |`);
L.push('');
fs.writeFileSync(out, L.join('\n'));
console.log(`göstermelik ${all.filter((k) => k.durum === 'yok').length}, kısmi ${part.length}, hikâye/savaş dışı ${story.length} → ${out}`);
for (const c of cats) console.log(`  ${c}: ${ORDER.map((d) => `${LBL[d]} ${count(c, d)}`).join(', ')}`);
