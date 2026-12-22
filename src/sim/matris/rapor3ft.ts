/**
 * Mekanik matrisin 3 ft ızgara raporu (Görev MATRIS-SAHNE): doğru olmayan satırların sebep kategorisi ve motor/ölçüm ayrımı.
 * 5 ft raporunun bulgu kataloğu (`rapor.ts` `KATALOG`) burada kullanılmaz: o bulgular düzeltildi, 3 ft'teki nedenler başka.
 */
import { defaultRuleVersion } from '../../battle/create';
import type { Satir } from './ortak';

type Kategori = 'menzil' | 'alan şekli' | 'aşırı yakınlık' | 'diğer' | 'sınıflandırılmamış';
interface Grup { id: string; /** Düzelten kural sürümü (MESAFE-GOVDE-3FT). */ duzeltildi?: number; kategori: Kategori; tur: 'motor' | 'ölçüm'; baslik: string; neden: string; yer: string; eslesir: (r: Satir) => boolean }
const ad = (r: Satir, n: string) => r.ad === n || r.ad.startsWith(`${n}:`);

export const GRUPLAR: Grup[] = [
  { id: 'I1', duzeltildi: 165, kategori: 'aşırı yakınlık', tur: 'motor', baslik: 'Arcane Hand: elin 5 ft\'i çapadan ölçülüyor',
    neden: 'Large el 3 ft ızgarada 7 altıgen. Etki koşulu "hedef elin 5 ft içinde" iki çapa altıgeni arasında ≤ 1 istiyor; gövdeler çakışmadan çapalar en az 2 altıgen uzakta kaldığı için el yapımda hedefin dibine konsa da Clenched Fist hiç vurmuyor (slot harcanıyor, etki yok).',
    yer: '`src/battle/arcaneHand.ts` `handEffectEvents`: `adjacentFt(distance(t.pos, hand.pos), state)`', eslesir: (r) => ad(r, 'Arcane Hand') },
  { id: 'I2', duzeltildi: 165, kategori: 'aşırı yakınlık', tur: 'motor', baslik: 'Conjure Elemental: ruhun alanı kendi gövdesinin içinde kalıyor',
    neden: 'Yaratığa bağlı alan (`anchorId` + yarıçap) çapa altıgeninden çiziliyor. Large ruhun 5 ft\'lik alanı = 1 altıgen = ruhun kendi 7 altıgeni; bitişikteki düşman alanda sayılmıyor, save hiç atılmıyor. Aynı ölçü bütün bağlı alanlarda geçerli (Spirit Guardians, canavar auraları bu matriste Medium taşıyıcıyla doğru çıktı; büyük taşıyıcıda alan kısa kalır).',
    yer: '`src/battle/zones.ts` `zoneHexes`: `withinRange(at, z.radius)`', eslesir: (r) => ad(r, 'Conjure Elemental') },
  { id: 'I3', duzeltildi: 165, kategori: 'aşırı yakınlık', tur: 'motor', baslik: 'Tree Stride: "ağacın 5 ft yanı" yalnız çapa altıgeninin komşularında aranıyor',
    neden: 'Gövdenin öteki altıgenleri ağaca bitişikken çapası değilse büyü reddediliyor. Etkisi sınırlı: çapası ağaca bitişen başka bir varış altıgeni seçilebilir; başlangıçta ise büyücünün yer değiştirmesi gerekir.',
    yer: '`src/battle/teleport.ts` `byTree`', eslesir: (r) => ad(r, 'Tree Stride') },
  { id: 'I4', duzeltildi: 165, kategori: 'alan şekli', tur: 'motor', baslik: 'Control Water girdabı: slot başına +5 ft her adımda aşağı yuvarlanıyor',
    neden: 'Yarıçap ⌊10/3⌋ + n × ⌊5/3⌋ = 3 + n altıgen; doğrusu ⌊(10 + 5n)/3⌋. Slot 5: 12 ft (15 olmalı), slot 6: 15 (18), slot 7: 18 (24), slot 8: 21 (24). Slot 4 ve 9 doğru.',
    yer: '`src/battle/girdap.ts` `whirlpoolSize`', eslesir: (r) => ad(r, 'Control Water') },
  { id: 'I5', duzeltildi: 165, kategori: 'menzil', tur: 'motor', baslik: 'Blindsight/Truesight menzili çapadan ölçülüyor',
    neden: '10 ft Blindsight\'lı Large/Huge canavar, gövdesinden 9 ft ötedeki görünmez hedefi göremiyor (çapadan 12 ft ve üstü): saldırı dezavantajlı. Yalnız kısa menzilli duyularda ve büyük gövdede ortaya çıkar.',
    yer: '`src/battle/sight.ts` `senseSees`: `distance(observer.pos, target.pos)`', eslesir: (r) => r.tur === 'canavar' && r.baglam.startsWith('hedef Invisible') },
  { id: 'O1', kategori: 'diğer', tur: 'ölçüm', baslik: 'Thunderwave: itilen hedef sahnedeki ikinci düşmana çarpıyor',
    neden: 'İkinci düşman 5 ft\'te itme ekseninin dışında; 3 ft\'te 3 altıgenlik gövdeler yolda kesişiyor. Motor ev kuralı `carpmaHasari`\'nı (3d6) doğru uyguluyor; beklenen değer çarpmasız yazıldığı için fark çıkıyor. SRD hasarı iki hedefte de doğru.',
    yer: '`src/sim/matris/buyu.ts` "alan içi hedefler" sahnesi', eslesir: (r) => ad(r, 'Thunderwave') && r.baglam.startsWith('alan içi') },
];

/** Aynı ölçüm sahnesiyle ölçülen sürümler (`--izgara 3 --kural-surumu N`, 2026-12-22). */
const SURUMLER: Array<[number, number, number]> = [[162, 6583, 32], [163, 6583, 32], [164, 6583, 32], [165, 6614, 1], [166, 6614, 1], [169, 6614, 1]];

const YONTEM_3FT = `## Yöntem

- Satırlar 5 ft matrisiyle birebir aynı (aynı kahin, aynı zar). Yalnız sahne değişir (\`src/sim/matris/izgara.ts\`): konumlar ft kafesinde yazılıdır, motora giderken altıgen mesafesi ⌊ft / 3⌋ olacak biçimde yerleşir.
- Mesafe gövde kenarından gövde kenarına tutturulur (3 ft'te Medium 3, Large 7, Huge 19, Gargantuan 37 altıgen). Nişan noktası, siper bandı, yüzey ve ağaç da ft konumundan çevrilir; gövdeler çakışmaz.
- Tutturulamayan mesafe varsa satırın notunda "sahne sapması" yazar. Aşağıdaki yanlış satırların hiçbirinde sapma yok.
- **Düzeltme (Görev MESAFE-GOVDE-3FT, kural sürümü 165):** I1–I5 \`src/battle/mesafe165.ts\` kapısıyla yalnız 5 ft'ten ince ızgarada düzeltildi. 164 ve altı ile 5 ft matrisi (6615/6615) aynı.

## Sınırlar

- Mesafeler 3 ft'in katına aşağı yuvarlanır (5 ft → 1 altıgen = 3 ft, 10 ft → 9 ft): SRD'nin tam sınır değerleri değil, motorun kendi "N ft içinde" tanımı ölçülür.
- Alan kenarları ayrıntılı ölçülmez; yalnız açıkça içeride ve dışarıda konumlar.
- **Matris satırı olmayan, 166'da düzeltilen çapa ölçüleri (Görev MESAFE-GOVDE-2, \`src/battle/mesafe166.ts\`; testler \`src/battle/mesafe166.test.ts\`):**
  - Flaming Sphere'in çarpması (\`src/battle/summons.ts\` \`ramStop\`, \`carpar\`): 3 ft'te Large ve üstü hedefe de çarptırılabiliyor; küre hedefin gövdesinin dibinde durur.
  - Etki auraları (\`src/battle/body.ts\` \`auraGap\`, Spirit Guardians \`inAura\`): sahibin gövdesinin kenarından. Aura of Protection, Countercharm ve Pass without Trace'in sabit altıgen yazılmış menzili ft'e çevrildi (10 ft = 3, 30 ft = 10 altıgen).
  - Kalan "5 ft / N ft içinde" denetimleri (dokunma eylemleri, nesneler, Healing Touch, çağrıya komut menzili, efsanevi eylemler, ek paket ve imza özellikleri…), yaratıktan çıkan ışık ve patlama alanları gövdeden.
  - İtme yönü (\`forced.ts\` \`shoveHex\`), hücum (\`grapple.ts\` \`chargeHolds\`) ve çekmenin durağı (\`motion.ts\` \`forcedMove\`): iki gövdenin değdiği yerden. 165'te Shove bitişik konumların çoğunda yön bulamıyor, hücum tutmuyor, çekilen çekenin gövdesine çarpıyordu.
- **Matris satırı olmayan, 169'da düzeltilen son üç yer (Görev MESAFE-GOVDE-3, \`src/battle/govde169.ts\`; testler \`src/battle/govde169.test.ts\`):**
  - Hedefin yanına ışınlanma, sıçrama ve kayma: varış hedefin gövdesinin dışında, bitişik ve gelenin bütün gövdesi sığacak biçimde (\`src/battle/cagriYeri165.ts\` \`yanindaYer169\`).
  - Yüzey tepkimesi ve yüzeyde durma: yaratığın kapladığı altıgenler, yaratık başına bir kez (\`ayak169\`). Matriste hedefin bütün gövdesi yüzeye konduğu için satırlar önceden de doğruydu.
  - Yapay zekânın yol ve hedef aramaları: gövdeden (\`uzak169\`, \`yakinCapalar169\`); yaklaşma alanı yaklaşanın kendi gövdesini de sayar (166'da Huge yaratık Large düşmanı erişilemez sanıyordu).
- **Matris satırı olmayan, 165'te düzeltilen (kaynak: CANAVAR-EFEKT-TARAMA):** çağrılan yaratığın yeri çağıranın çapasının çevresinde aranıyordu; 3 ft'te Huge gövde orayı kendisi kaplıyordu (\`src/battle/cagriYeri165.ts\`, testler \`src/battle/cagri165.test.ts\`).
`;

export function yaz3ft(rows: Satir[], sayac: { sahne: number; sapmali: number; ornek: Map<string, number> }, fs: { writeFileSync(p: string, d: string): void }): string {
  const kotu = rows.filter((r) => r.sonuc !== 'doğru');
  const grupOf = (r: Satir) => GRUPLAR.find((g) => g.eslesir(r));
  const say = (tur: Grup['tur']) => kotu.filter((r) => grupOf(r)?.tur === tur).length;
  const L = ['# Mekanik doğrulama matrisi: 3 ft (v2) ızgara', '',
    `Üretim: \`npx vite-node src/sim/mekanikMatris.ts -- --izgara 3 --yaz\`. Kural sürümü ${defaultRuleVersion()}. 5 ft raporu: [\`MEKANIK-MATRIS.md\`](MEKANIK-MATRIS.md).`, '',
    '## Özet', '', `- Doğru: **${rows.length - kotu.length}/${rows.length}**; doğru olmayan ${kotu.length}.`,
    `- Motor hatası **${say('motor')}** satır (${GRUPLAR.filter((g) => g.tur === 'motor' && kotu.some((r) => grupOf(r) === g)).length} kök neden), ölçüm hatası **${say('ölçüm')}** satır, sınıflandırılmamış **${kotu.filter((r) => !grupOf(r)).length}** satır.`,
    '- Beş motor hatası (I1–I5) kural sürümü 165\'te düzeltildi (MESAFE-GOVDE-3FT); ayrıntı aşağıda.', '',
    '| Kural sürümü | Doğru | Yanlış |', '|---:|---:|---:|', ...SURUMLER.map(([v, d, y]) => `| ${v} | ${d} | ${y} |`), '',
    '## Sebep kategorisi', '', '| Kategori | Satır | Motor hatası | Ölçüm hatası |', '|---|---:|---:|---:|'];
  for (const k of ['menzil', 'alan şekli', 'aşırı yakınlık', 'diğer', 'sınıflandırılmamış'] as Kategori[]) {
    const rs = kotu.filter((r) => (grupOf(r)?.kategori ?? 'sınıflandırılmamış') === k);
    if (rs.length || k !== 'sınıflandırılmamış') L.push(`| ${k} | ${rs.length} | ${rs.filter((r) => grupOf(r)?.tur === 'motor').length} | ${rs.filter((r) => grupOf(r)?.tur === 'ölçüm').length} |`);
  }
  L.push('', '## Kök nedenler', '');
  for (const g of GRUPLAR) {
    const rs = kotu.filter((r) => grupOf(r) === g);
    if (rs.length) L.push(`### ${g.id} — ${g.baslik} (${g.kategori}; ${g.tur} hatası; ${rs.length} satır)`, '', `- **Neden:** ${g.neden}`, `- **Yer:** ${g.yer}`, '');
  }
  const biten = GRUPLAR.filter((g) => g.duzeltildi && !kotu.some((r) => grupOf(r) === g));
  if (biten.length) {
    L.push('## Düzeltilen motor hataları', '');
    for (const g of biten) L.push(`### ${g.id} — ${g.baslik} (${g.kategori}; kural sürümü ${g.duzeltildi}'te düzeltildi)`, '', `- **164 ve altında:** ${g.neden}`, `- **Yer:** ${g.yer}`, '');
  }
  L.push('## Doğru olmayan satırlar', '', '| Grup | Büyü/saldırı | Bağlam | Beklenen | Gerçek |', '|---|---|---|---|---|');
  const t = (x: string) => x.replace(/\|/g, '/').slice(0, 170);
  for (const r of kotu) L.push(`| ${grupOf(r)?.id ?? '?'} | ${r.ad} | ${r.baglam} | ${t(r.beklenen)} | ${t(r.gercek)} |`);
  L.push('', YONTEM_3FT, `- **Sahne sapması:** ${sayac.sahne} sahne kurulumunun ${sayac.sapmali} tanesinde en az bir önemli mesafe tam tutturulamadı (gövdeler sığmadığı için). Bu satırlar doğru çıktı ama ölçtükleri mesafe tabloda yazdığı kadar farklı:`, '',
    '| Sapma | Kurulum |', '|---|---:|', ...[...sayac.ornek].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([k, n]) => `| ${k} | ${n} |`), '');
  const p = 'harita/belgeler/MEKANIK-MATRIS-3FT.md';
  fs.writeFileSync(p, L.join('\n'));
  return p;
}
