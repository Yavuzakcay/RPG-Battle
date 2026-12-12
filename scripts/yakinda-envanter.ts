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
// Görev TEMIZLIK-DND D (137): katalog güçlerinin alan/şekil ve hedefleme sadeleştirmeleri (tamamlanan ve kalan; ölçüt notun metni).
{
  const kat = (JSON.parse(fs.readFileSync('data/items-katalog.json', 'utf-8')) as { esyalar: Array<{ id: string; katalog?: { ozellikler?: Array<{ ad: string; durum: string; not?: string }> } }> }).esyalar;
  const ALAN = /alan|yarıçap|koni|çizgi|çevre|yalnız düşman|dostlar(ı)? etkilen|merkez|altıgen|siper|duvar|Attack eylemi/i;
  const rows = kat.flatMap((x) => (x.katalog?.ozellikler ?? []).map((o, i) => ({ k: `${x.id}#${i}`, ...o })));
  const done = rows.filter((o) => o.not?.startsWith('TEMIZLIK-DND') && o.durum === 'calisir');
  const still = rows.filter((o) => o.not?.startsWith('TEMIZLIK-DND') && o.durum === 'kismi');
  const left = rows.filter((o) => o.durum === 'kismi' && !o.not?.startsWith('TEMIZLIK-DND') && ALAN.test(o.not ?? ''));
  L.push('## Katalog alan/şekil ve hedefleme sadeleştirmeleri (Görev TEMIZLIK-DND D, kural sürümü 137)', '',
    `137'de tamamlanan: **${done.length}** (\`paket.s137\`, \`scripts/temizlik_esya.py\`); 137'de iyileşip kısmi kalan: ${still.length}; notu alan/şekil/hedefleme farkı söyleyen kalan kısmi: **${left.length}** (taktik kararı az etkiler ya da yeni motor yolu ister; fark kartta yazılı).`, '',
    '| Durum | Güç | Not |', '|---|---|---|');
  for (const o of [...done.map((x) => ['tamam (137)', x] as const), ...still.map((x) => ['137 kısmi', x] as const), ...left.map((x) => ['kalan', x] as const)]) L.push(`| ${o[0]} | ${cell(o[1].ad)} (\`${o[1].k}\`) | ${cell(o[1].not)} |`);
  L.push('');
}
const story = all.filter((k) => k.durum === 'hikaye' || k.durum === 'savas-disi');
L.push(`## Hikâye ve savaş dışı (${story.length})`, '', 'Göstermelik sayılmaz; kartta "Hikâye" ya da "Savaş dışı" yazar.', '', '| Kategori | Kaynak | Özellik | Durum |', '|---|---|---|---|');
for (const k of story) L.push(`| ${KAT[k.kategori] ?? k.kategori} | ${cell(k.kaynak)} | ${cell(k.ad)} | ${LBL[k.durum]} |`);
L.push('');
fs.writeFileSync(out, L.join('\n'));
console.log(`göstermelik ${all.filter((k) => k.durum === 'yok').length}, kısmi ${part.length}, hikâye/savaş dışı ${story.length} → ${out}`);
for (const c of cats) console.log(`  ${c}: ${ORDER.map((d) => `${LBL[d]} ${count(c, d)}`).join(', ')}`);
