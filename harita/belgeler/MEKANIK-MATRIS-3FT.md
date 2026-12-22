# Mekanik doğrulama matrisi: 3 ft (v2) ızgara

Üretim: `npx vite-node src/sim/mekanikMatris.ts -- --izgara 3 --yaz`. Kural sürümü 169. 5 ft raporu: [`MEKANIK-MATRIS.md`](MEKANIK-MATRIS.md).

## Özet

- Doğru: **6614/6615**; doğru olmayan 1.
- Motor hatası **0** satır (0 kök neden), ölçüm hatası **1** satır, sınıflandırılmamış **0** satır.
- Beş motor hatası (I1–I5) kural sürümü 165'te düzeltildi (MESAFE-GOVDE-3FT); ayrıntı aşağıda.

| Kural sürümü | Doğru | Yanlış |
|---:|---:|---:|
| 162 | 6583 | 32 |
| 163 | 6583 | 32 |
| 164 | 6583 | 32 |
| 165 | 6614 | 1 |
| 166 | 6614 | 1 |
| 169 | 6614 | 1 |

## Sebep kategorisi

| Kategori | Satır | Motor hatası | Ölçüm hatası |
|---|---:|---:|---:|
| menzil | 0 | 0 | 0 |
| alan şekli | 0 | 0 | 0 |
| aşırı yakınlık | 0 | 0 | 0 |
| diğer | 1 | 0 | 1 |

## Kök nedenler

### O1 — Thunderwave: itilen hedef sahnedeki ikinci düşmana çarpıyor (diğer; ölçüm hatası; 1 satır)

- **Neden:** İkinci düşman 5 ft'te itme ekseninin dışında; 3 ft'te 3 altıgenlik gövdeler yolda kesişiyor. Motor ev kuralı `carpmaHasari`'nı (3d6) doğru uyguluyor; beklenen değer çarpmasız yazıldığı için fark çıkıyor. SRD hasarı iki hedefte de doğru.
- **Yer:** `src/sim/matris/buyu.ts` "alan içi hedefler" sahnesi

## Düzeltilen motor hataları

### I1 — Arcane Hand: elin 5 ft'i çapadan ölçülüyor (aşırı yakınlık; kural sürümü 165'te düzeltildi)

- **164 ve altında:** Large el 3 ft ızgarada 7 altıgen. Etki koşulu "hedef elin 5 ft içinde" iki çapa altıgeni arasında ≤ 1 istiyor; gövdeler çakışmadan çapalar en az 2 altıgen uzakta kaldığı için el yapımda hedefin dibine konsa da Clenched Fist hiç vurmuyor (slot harcanıyor, etki yok).
- **Yer:** `src/battle/arcaneHand.ts` `handEffectEvents`: `adjacentFt(distance(t.pos, hand.pos), state)`

### I2 — Conjure Elemental: ruhun alanı kendi gövdesinin içinde kalıyor (aşırı yakınlık; kural sürümü 165'te düzeltildi)

- **164 ve altında:** Yaratığa bağlı alan (`anchorId` + yarıçap) çapa altıgeninden çiziliyor. Large ruhun 5 ft'lik alanı = 1 altıgen = ruhun kendi 7 altıgeni; bitişikteki düşman alanda sayılmıyor, save hiç atılmıyor. Aynı ölçü bütün bağlı alanlarda geçerli (Spirit Guardians, canavar auraları bu matriste Medium taşıyıcıyla doğru çıktı; büyük taşıyıcıda alan kısa kalır).
- **Yer:** `src/battle/zones.ts` `zoneHexes`: `withinRange(at, z.radius)`

### I3 — Tree Stride: "ağacın 5 ft yanı" yalnız çapa altıgeninin komşularında aranıyor (aşırı yakınlık; kural sürümü 165'te düzeltildi)

- **164 ve altında:** Gövdenin öteki altıgenleri ağaca bitişikken çapası değilse büyü reddediliyor. Etkisi sınırlı: çapası ağaca bitişen başka bir varış altıgeni seçilebilir; başlangıçta ise büyücünün yer değiştirmesi gerekir.
- **Yer:** `src/battle/teleport.ts` `byTree`

### I4 — Control Water girdabı: slot başına +5 ft her adımda aşağı yuvarlanıyor (alan şekli; kural sürümü 165'te düzeltildi)

- **164 ve altında:** Yarıçap ⌊10/3⌋ + n × ⌊5/3⌋ = 3 + n altıgen; doğrusu ⌊(10 + 5n)/3⌋. Slot 5: 12 ft (15 olmalı), slot 6: 15 (18), slot 7: 18 (24), slot 8: 21 (24). Slot 4 ve 9 doğru.
- **Yer:** `src/battle/girdap.ts` `whirlpoolSize`

### I5 — Blindsight/Truesight menzili çapadan ölçülüyor (menzil; kural sürümü 165'te düzeltildi)

- **164 ve altında:** 10 ft Blindsight'lı Large/Huge canavar, gövdesinden 9 ft ötedeki görünmez hedefi göremiyor (çapadan 12 ft ve üstü): saldırı dezavantajlı. Yalnız kısa menzilli duyularda ve büyük gövdede ortaya çıkar.
- **Yer:** `src/battle/sight.ts` `senseSees`: `distance(observer.pos, target.pos)`

## Doğru olmayan satırlar

| Grup | Büyü/saldırı | Bağlam | Beklenen | Gerçek |
|---|---|---|---|---|
| O1 | Thunderwave | alan içi hedefler (2 içeride, 1 dışarıda) | etkilenen=T+U; U hasarı=10 | etkilenen=T+U; U hasarı=22 |

## Yöntem

- Satırlar 5 ft matrisiyle birebir aynı (aynı kahin, aynı zar). Yalnız sahne değişir (`src/sim/matris/izgara.ts`): konumlar ft kafesinde yazılıdır, motora giderken altıgen mesafesi ⌊ft / 3⌋ olacak biçimde yerleşir.
- Mesafe gövde kenarından gövde kenarına tutturulur (3 ft'te Medium 3, Large 7, Huge 19, Gargantuan 37 altıgen). Nişan noktası, siper bandı, yüzey ve ağaç da ft konumundan çevrilir; gövdeler çakışmaz.
- Tutturulamayan mesafe varsa satırın notunda "sahne sapması" yazar. Aşağıdaki yanlış satırların hiçbirinde sapma yok.
- **Düzeltme (Görev MESAFE-GOVDE-3FT, kural sürümü 165):** I1–I5 `src/battle/mesafe165.ts` kapısıyla yalnız 5 ft'ten ince ızgarada düzeltildi. 164 ve altı ile 5 ft matrisi (6615/6615) aynı.

## Sınırlar

- Mesafeler 3 ft'in katına aşağı yuvarlanır (5 ft → 1 altıgen = 3 ft, 10 ft → 9 ft): SRD'nin tam sınır değerleri değil, motorun kendi "N ft içinde" tanımı ölçülür.
- Alan kenarları ayrıntılı ölçülmez; yalnız açıkça içeride ve dışarıda konumlar.
- **Matris satırı olmayan, 166'da düzeltilen çapa ölçüleri (Görev MESAFE-GOVDE-2, `src/battle/mesafe166.ts`; testler `src/battle/mesafe166.test.ts`):**
  - Flaming Sphere'in çarpması (`src/battle/summons.ts` `ramStop`, `carpar`): 3 ft'te Large ve üstü hedefe de çarptırılabiliyor; küre hedefin gövdesinin dibinde durur.
  - Etki auraları (`src/battle/body.ts` `auraGap`, Spirit Guardians `inAura`): sahibin gövdesinin kenarından. Aura of Protection, Countercharm ve Pass without Trace'in sabit altıgen yazılmış menzili ft'e çevrildi (10 ft = 3, 30 ft = 10 altıgen).
  - Kalan "5 ft / N ft içinde" denetimleri (dokunma eylemleri, nesneler, Healing Touch, çağrıya komut menzili, efsanevi eylemler, ek paket ve imza özellikleri…), yaratıktan çıkan ışık ve patlama alanları gövdeden.
  - İtme yönü (`forced.ts` `shoveHex`), hücum (`grapple.ts` `chargeHolds`) ve çekmenin durağı (`motion.ts` `forcedMove`): iki gövdenin değdiği yerden. 165'te Shove bitişik konumların çoğunda yön bulamıyor, hücum tutmuyor, çekilen çekenin gövdesine çarpıyordu.
- **Matris satırı olmayan, 169'da düzeltilen son üç yer (Görev MESAFE-GOVDE-3, `src/battle/govde169.ts`; testler `src/battle/govde169.test.ts`):**
  - Hedefin yanına ışınlanma, sıçrama ve kayma: varış hedefin gövdesinin dışında, bitişik ve gelenin bütün gövdesi sığacak biçimde (`src/battle/cagriYeri165.ts` `yanindaYer169`).
  - Yüzey tepkimesi ve yüzeyde durma: yaratığın kapladığı altıgenler, yaratık başına bir kez (`ayak169`). Matriste hedefin bütün gövdesi yüzeye konduğu için satırlar önceden de doğruydu.
  - Yapay zekânın yol ve hedef aramaları: gövdeden (`uzak169`, `yakinCapalar169`); yaklaşma alanı yaklaşanın kendi gövdesini de sayar (166'da Huge yaratık Large düşmanı erişilemez sanıyordu).
- **Matris satırı olmayan, 165'te düzeltilen (kaynak: CANAVAR-EFEKT-TARAMA):** çağrılan yaratığın yeri çağıranın çapasının çevresinde aranıyordu; 3 ft'te Huge gövde orayı kendisi kaplıyordu (`src/battle/cagriYeri165.ts`, testler `src/battle/cagri165.test.ts`).

- **Sahne sapması:** 6793 sahne kurulumunun 347 tanesinde en az bir önemli mesafe tam tutturulamadı (gövdeler sığmadığı için). Bu satırlar doğru çıktı ama ölçtükleri mesafe tabloda yazdığı kadar farklı:

| Sapma | Kurulum |
|---|---:|
| nişan–A 24 ft (istenen 15) | 100 |
| nişan–A 18 ft (istenen 15) | 64 |
| nişan–A 21 ft (istenen 15) | 63 |
| B–T 30 ft (istenen 35) | 33 |
| nişan–T 6 ft (istenen 5) | 25 |
| B–T 27 ft (istenen 30) | 11 |
| K–T 45 ft (istenen 50) | 10 |
| B–T 42 ft (istenen 45) | 6 |
| T–A 27 ft (istenen 30) | 6 |
| U–A 27 ft (istenen 30) | 6 |
| U–A 30 ft (istenen 35) | 6 |
| U–A 42 ft (istenen 45) | 6 |
| Z–T 21 ft (istenen 25) | 6 |
| Z–nişan 21 ft (istenen 20) | 6 |
| Z–nişan 36 ft (istenen 35) | 6 |
| Z–T 15 ft (istenen 20) | 5 |
| U–A 81 ft (istenen 85) | 3 |
| Z–T 72 ft (istenen 75) | 3 |
| A varış–T 21 ft (istenen 25) | 2 |
| B–T 36 ft (istenen 40) | 2 |
| T–A 21 ft (istenen 25) | 2 |
| F–T 36 ft (istenen 40) | 1 |
| K–nişan 51 ft (istenen 50) | 1 |
| U–A 120 ft (istenen 125) | 1 |
| U–A 186 ft (istenen 190) | 1 |
| U–A 36 ft (istenen 40) | 1 |
| U–A 51 ft (istenen 55) | 1 |
| U–A 60 ft (istenen 65) | 1 |
| Z–T 27 ft (istenen 30) | 1 |
| Z–T 42 ft (istenen 45) | 1 |
| Z–T 51 ft (istenen 55) | 1 |
