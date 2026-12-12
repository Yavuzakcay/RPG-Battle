# HARDAL-BUILD: yoldaş build ölçümü (2026-12-11)

Hardal Demirdöğen: Human / Khadyrga, Soldier; **Cleric (Demirci Manastırı, `demirci-alani`) ana sınıf** + **Barbarian (Kutsal Hiddet
Yolu, `vahset-yolu`) yan sınıf**. Amaç: oyunun kurallarıyla en güçlü 20. seviye build'i. Yeni mekanik eklenmedi; kural sürümü (136)
ve kayıt sürümü (39) aynı.

## Sonuç (önerilen build)

**A: Barbarian 12 / Cleric 8**, orta zırh (Half Plate) + kalkan, **Sacred Yataghan** (katalog, uzun kılıca bağlı).

| | A: Barbarian 12 / Cleric 8 | B: Cleric 17 / Barbarian 3 |
|---|---:|---:|
| Seviye 20: parti kazanma (4 senaryo ort.) | **%87** | %73 |
| Seviye 20: Hardal'ın hasarı / savaş | **148** | 109 |
| Seviye 20: Hardal en az bir kez düştü | **%19** | %44 |
| Seviye 20: Mağara (Lich + Mummy Lord) kazanma | **%76** | %42 |
| Seviye 12 ara durak (A: B7/C5, B: C9/B3; 5. seviye düşman listesi, aşağıdaki uyarı): kazanma | %96 | **%99** |
| Seviye 12: Hardal'ın hasarı / savaş | 99 | **134** |

- **Kazanan A.** Fark seviye 20'de, zor savaşlarda: kazanma +14 puan, hasar +%36, düşme yarıdan az. Seviye 12'de iki build de tavana
  yakın (senaryolarda 12. seviye listesi olmadığından 5. seviye düşmanlarıyla oynandı); B'nin önü (+3 puan) Cleric 9'un alan büyülerinden (Spirit Guardians, Flame Strike) geliyor.
  Bu kazanç 20'ye taşınmıyor: Cleric 17'de Extra Attack yok, yapay zekâ Rage'e girince büyü kapanıyor.
- **Neden A:** iki saldırı (Barbarian 5 Extra Attack) × isabet başına ek zarlar (aşağıda), Mukaddes Nara'nın her tur partiye verdiği
  avantaj, Brutal Strike, AC 22 ve 227 can. B'nin 9. seviye yuvaları ölçümde savaş başına ortalama 0,4 büyüye düşüyor.
- **A'nın isabetteki ek zarları (seviye 20 günlüğünden):** Sacred Yataghan +3 ve ışıltı hasarı, Fiend/Undead'e +2d10 (Kale'de
  Pit Fiend/Balor, Mağara'da Lich/Mummy Lord), Divine Strike (Cleric 7), Köz Darbesi 1d8 ateş (turda bir), Kutsal Gazap 1d6+6
  ışıltı (turda bir), Döküm Ayini +1 ezici (her isabet), Rage +3, Brutal Strike.

## Ayarlar

- Skorlar: STR 17, CON 15, WIS 13, DEX 12, INT 11, CHA 9 (nokta alımı 15/12/14/10/13/8; Soldier +2 STR +1 CON; Khadyrga +1 INT
  +1 CHA). Köken feat'i Savage Attacker (Soldier), Human Versatile Alert. Beceriler: Athletics, Intimidation (Soldier), Insight,
  Religion (Cleric), Perception (Human). Divine Order: Protector.
- ASI sırası: STR 20, DEX 14 (orta zırhta +1 AC), CON 20, WIS. A20 sonu: STR 20, DEX 14, CON 20.
- Zırh: Half Plate Armor + Shield (ağır zırhla Rage başlatılamaz). Silahlar: Longsword (Sacred Yataghan'a bağlı) + Javelin;
  Weapon Mastery Longsword (Sap), Javelin (Slow).
- Cleric büyüleri: cantrip'ler Sacred Flame, Guidance, Resistance, Spare the Dying, Light; hazır büyüler savaş değeri sırasıyla
  (`src/sim/hardalBuilds.ts` `CLERIC_HIGH` + `CLERIC_PRIORITY`), Cleric seviyesinin hazır büyü sayısı kadar.
- 12. seviye ara durağı: A için Barbarian 7 / Cleric 5 (20'deki oran ≈ 0,6; Barbarian ≥ 5 Extra Attack, Cleric ≥ 3 alt sınıf),
  B için Cleric 9 / Barbarian 3.
- Parti: `boss-hedef` partisinde Fighter'ın (bh-bor) yerine Hardal; diğerleri bh-tavi (Cleric), bh-mira (Wizard), bh-sela
  (Rogue). Senaryolar Çöl, Kale, Mağara, Orman; düşmanlar `data/sim-senaryolar.json`. Tohum 1–100, tur sınırı 30.

> **Uyarı:** senaryolarda 12. seviye düşman listesi yok (1, 3, 5, 7, 9, 11, 15, 20 var); `enemiesAt` (`src/sim/balance.ts`) bu
> durumda 11'e değil **5. seviye listesine** düşüyor. Seviye 12 satırları bu yüzden tavanda (%96–100) ve iki build'i ayırmıyor;
> karar seviye 20'ye dayanıyor. 12. seviyeyi 11. seviye listesiyle ölçmek için senaryolara `12` listesi eklemek gerekir.

## Katalog silahı seçimi

Kalkanla kullanılabilen (Two-Handed olmayan), bütün güçleri "çalışır" efsanevi adaylardan iki en güçlüsü, A / seviye 20 /
20 tohum:

| Silah | Çöl | Kale | Mağara | Orman | Toplam hasar / savaş |
|---|---:|---:|---:|---:|---:|
| **Sacred Yataghan** (1d8+3 ışıltı, Fiend/Undead +2d10, Nur Patlaması 6d8) | 114 | 212 | 84 | 161 | **571** |
| Under Flame (1d8+3 nekrotik, yarı candakine +2d10, iyileşme engeli, can çalma) | 120 | 178 | 32 | 160 | 490 |

Under Flame'in nekrotik hasarı Mağara'nın ölümsüzlerine işlemiyor. Tempest Trident, Dawnseal Mace, Bloodrite Trident, Skybolt Spear
ve Duelist's Signet'in tek elli hasarı (1d6/1d8 + 3 + 1d4/1d6) Sacred Yataghan'ın Fiend/Undead ekinin altında kaldığı için koşulmadı.

## Ölçüm (100 tohum)


### Seviye 20

| Build | Senaryo | Parti kazandı | Ort. tur | Hardal hayatta | Hardal düştü (≥1) | Partide ölen | Hardal hasarı / savaş | Hasar / tur | İsabet | Rage / savaş | Rage'li tur | Büyü / savaş | Ölümden dönüş |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A (B12-C8) | Çöl | 100% | 5.3 | 100% | 1% | 0.05 | 116 | 22.6 | 51% | 1.01 | 73% | 0.00 | 0.00 |
| A (B12-C8) | Kale | 94% | 7.1 | 98% | 16% | 0.16 | 211 | 32.2 | 79% | 1.06 | 77% | 0.00 | 0.00 |
| A (B12-C8) | Mağara | 76% | 8.8 | 84% | 42% | 0.65 | 84 | 12.0 | 66% | 1.50 | 68% | 0.15 | 0.00 |
| A (B12-C8) | Orman | 78% | 9.9 | 100% | 18% | 0.07 | 182 | 19.1 | 85% | 1.57 | 71% | 0.00 | 0.00 |
| **A ort.** | 4 senaryo | **87%** | 7.8 | 96% | 19% | 0.23 | **148** | 21.5 | 70% | 1.29 | 72% | 0.04 | 0.00 |
| B (C17-B3) | Çöl | 98% | 7.0 | 96% | 14% | 0.20 | 131 | 20.3 | 45% | 1.04 | 80% | 0.24 | 0.00 |
| B (C17-B3) | Kale | 75% | 8.3 | 98% | 42% | 0.26 | 138 | 19.8 | 72% | 1.05 | 74% | 0.37 | 0.00 |
| B (C17-B3) | Mağara | 42% | 10.6 | 83% | 74% | 0.94 | 52 | 7.8 | 40% | 1.77 | 46% | 0.45 | 0.00 |
| B (C17-B3) | Orman | 76% | 6.6 | 99% | 48% | 0.09 | 117 | 20.7 | 78% | 1.45 | 52% | 0.53 | 0.00 |
| **B ort.** | 4 senaryo | **73%** | 8.1 | 94% | 44% | 0.37 | **109** | 17.1 | 59% | 1.33 | 63% | 0.40 | 0.00 |

### Seviye 12

| Build | Senaryo | Parti kazandı | Ort. tur | Hardal hayatta | Hardal düştü (≥1) | Partide ölen | Hardal hasarı / savaş | Hasar / tur | İsabet | Rage / savaş | Rage'li tur | Büyü / savaş | Ölümden dönüş |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A (B7-C5) | Çöl | 100% | 2.7 | 100% | 0% | 0.00 | 67 | 27.9 | 73% | 0.72 | 14% | 0.00 | 0.00 |
| A (B7-C5) | Kale | 100% | 4.9 | 100% | 1% | 0.00 | 90 | 19.2 | 67% | 0.78 | 36% | 0.00 | 0.00 |
| A (B7-C5) | Mağara | 86% | 8.5 | 99% | 3% | 0.02 | 130 | 16.1 | 89% | 1.24 | 52% | 0.00 | 0.00 |
| A (B7-C5) | Orman | 99% | 3.2 | 100% | 0% | 0.00 | 108 | 35.8 | 84% | 1.03 | 32% | 0.00 | 0.00 |
| **A ort.** | 4 senaryo | **96%** | 4.8 | 100% | 1% | 0.01 | **99** | 24.8 | 78% | 0.94 | 33% | 0.00 | 0.00 |
| B (C9-B3) | Çöl | 100% | 2.4 | 100% | 0% | 0.00 | 163 | 78.4 | 74% | 0.47 | 12% | 0.77 | 0.00 |
| B (C9-B3) | Kale | 100% | 4.6 | 100% | 1% | 0.00 | 102 | 23.5 | 68% | 0.42 | 13% | 0.78 | 0.00 |
| B (C9-B3) | Mağara | 96% | 5.8 | 100% | 1% | 0.00 | 134 | 24.3 | 84% | 0.52 | 29% | 0.62 | 0.00 |
| B (C9-B3) | Orman | 99% | 2.8 | 100% | 0% | 0.00 | 137 | 56.2 | 84% | 0.55 | 21% | 0.64 | 0.00 |
| **B ort.** | 4 senaryo | **99%** | 3.9 | 100% | 0% | 0.00 | **134** | 45.6 | 78% | 0.49 | 19% | 0.70 | 0.00 |

Sütunlar: "Hardal hasarı" Hardal'ın kendi komutlarında düşmanların kaybettiği can + geçici can (tepkiler sayılmaz). "Ölümden dönüş"
Kelle Koltukta Asker (Barbarian 14): iki build'de de yok, 0 beklenir.

## Özellik özeti

### Demirci Manastırı (Cleric; alt sınıf 3. seviyede, 1–2. seviye özellikleri 3'te açılır)

| Cleric sv. | Özellik | Büyü mü | Motor | Rage açıkken | Rage'den önce/sonra kullanım | Durum |
|---|---|---|---|---|---|---|
| 1 | Örs Mührü | Hayır, pasif | AC +1 (savaş başı süren etki) | Çalışır (Rage'de AC 22 ölçüldü) | Gerekmez | Çalışır (metin düzeltildi) |
| 2 | Döküm Ayini | Hayır, pasif | AC +1 ve her silah isabetine +1 ezici | Çalışır (her isabette) | Gerekmez | Çalışır (metin düzeltildi) |
| 6 | Kor Beden | Hayır, pasif | Ateş direnci + AC +1, zırh türünden bağımsız | Çalışır | Gerekmez | Çalışır (metin düzeltildi) |
| 8 | Köz Darbesi | Hayır, isabet eki | Turda bir +1d8 ateş (14'te 2d8) | Çalışır | Gerekmez | Çalışır |
| 17 | Alev Azizi | Hayır, pasif | Ateşe bağışıklık, B/P/S'ye direnç | Çalışır (yalnız B'de) | Gerekmez; Rage'in B/P/S direnciyle örtüşür, birikmez | Çalışır (metin düzeltildi) |

Hiçbir Demirci ilkelinde öfke (`ofke`) koşulu yok (`src/battle/paket/core.ts:151` yalnız o koşulu Rage'e bağlar), büyü
de değiller: Rage'in "büyü yok" kuralı onlara dokunmaz.

Cleric'in diğer parçaları:
- **Büyüler** Rage'de yapılamaz (`src/battle/commands.ts:681`). Rage'e girmek konsantrasyonu bitirir (`src/battle/reduce.ts:1327`).
  Bless, Spirit Guardians, Spiritual Weapon ve Shield of Faith Rage'den önce atılsa da düşer. Konsantrasyonsuz büyüler (Aid,
  Healing Word…) Rage'den önce işe yarar, ama yapay zekâ çoğu savaşta 1. tur Rage'e giriyor: A'da savaş başına 0,0–0,15 büyü.
- **Channel Divinity ve Divine Strike** büyü değil, Rage'de çalışır.

### Kutsal Hiddet Yolu (Barbarian)

| Barb. sv. | Özellik | Motor | Durum ve metin farkı (düzeltilmedi) |
|---|---|---|---|
| 3 | Kutsal Gazap ve Diriliş | Turda ilk silah isabetine 1d6 + ⌊seviye/2⌋ ışıltı; Rage gerekmez | Kısmi: metin "Radiant/Necrotic" diyor, motor yalnız ışıltı; "diriltme büyüleri sıfır masraflı" savaş dışı, motorda yok |
| 6 | Sarsılmaz İnanç | Öfkeliyken başarısız kurtarma tepkiyle başarı | Kısmi: metin "öfke başına 1 kez", motor sınırı tepki hakkı (turda bir), öfke başına sayaç yok (oyuncunun lehine) |
| 10 | Mukaddes Nara | Öfkeliyken bonus eylem, 60 ft içindeki dostlara 1 tur saldırı ve kurtarma avantajı | Kısmi: metin "10 dost" ve "bir sonraki" zar diyor; motor 60 ft içindeki dostlara 1 turluk avantaj verir ve kullanım sınırı yok, her tur yenilenir (ölçümde A Rage'deyken her tur kullanıyor; en "broken" parça) |
| 14 | Kelle Koltukta Asker | Öfkeliyken 0 HP'de 1 HP'de kalır | Kısmi: metin "bayılmazsın, ölüm zarlarıyla savaşırsın"; iki build'de de yok |

## Motor çatışmaları (doğrulandı)

| Konu | Motor | Sonuç |
|---|---|---|
| Rage + ağır zırh | `src/battle/rage.ts:20` ağır zırhla Rage başlatılamaz; `:83` Persistent Rage ağır zırhla biter | Orta zırh (Half Plate) + kalkan; ağır zırh eğitimi (Protector) kullanılmaz |
| Rage'de büyü | `commands.ts:681` reddeder; `reduce.ts:1327` Rage girişi konsantrasyonu bitirir | Cleric büyüleri Rage'den önce; yapay zekâ neredeyse hiç kullanmıyor |
| Çoklu sınıf sınırı | `src/app/limits.ts:26` `MAX_CLASSES` 3; denetim `src/rules/multiclass.ts:98`, `:127` | İki sınıf: sorun yok |
| Seviye tavanı | `src/app/limits.ts:20` `LEVEL_CAP` 20 | 20 |
| Ön koşullar | `data/cok-sinif.json`: Barbarian STR 13, Cleric WIS 13 | WIS tam 13; WIS düşüren seçim yapılamaz |
| İlk sınıf Cleric | Kurtarma yetkinliği ilk sınıftan (SRD s. 25): WIS/CHA | STR/CON kurtarması yetkinliksiz; Barbarian ile başlamak STR/CON verirdi (ölçülmedi) |
| Extra Attack | Barbarian 5; Cleric vermez | B (Barbarian 3) tek saldırı |
| Alev Azizi + Rage | İkisi de B/P/S direnci | B'de Rage'in direnç katkısı boşa |

## Metin–motor düzeltmeleri (kullanıcı kararı: kart motora uyar)

`icerik/ek-cleric.json` `demirci-alani` açıklamaları (TR + EN; EN eskiden TR'nin kopyasıydı):

| Özellik | Eski metin | Yeni metin (motorun yaptığı) |
|---|---|---|
| Örs Mührü | Ağır Zırh yetkinliği; silaha veya zırha +1 | Savaş boyunca AC +1; zırh yetkinliği vermez (ağır zırh Protector'dan) |
| Döküm Ayini | +1 AC **veya** hasar | AC +1 **ve** her silah isabetine +1 ezici |
| Kor Beden | Ağır zırh giydiğinde AC +1 | Ateş direnci ve zırh türünden bağımsız AC +1 |
| Alev Azizi | Büyülü olmayan fiziksel hasara %50 direnç | Ateşe bağışıklık, B/P/S'ye (büyülü olsun olmasın) direnç |

- **Kural sürümü:** değişmedi (136). İlkeller, durum etiketleri ve mekanik aynı; eski kayıt/replay etkilenmez.
- **Kayıt sürümü:** değişmedi (39).
- **Testler:** `src/content/as2.test.ts`, `src/data/gostermelikYok.test.ts`, `src/content/ucusEnvanter.test.ts` yeşil;
  `npm run check:icerik` 12 paket, 0 hata (Demirci 5/5 çalışır).
- **Yan etki:** çevrimiçi odanın içerik özeti `icerik/`'ten hesaplanır; eski derlemeyle yeni derleme aynı odaya katılamaz (beklenen).
- Kutsal Hiddet Yolu'nun farkları (yukarıdaki tablo) bu görevde düzeltilmedi.

## Dosyalar ve yeniden üretme

- Build'ler `src/sim/hardalBuilds.ts` (`BUILDS`, `hardalSheet`), ölçüm `src/sim/hardalRun.ts`.
- Fikstür `tests/fixtures/hardal.json` (A, seviye 20 + YOLDAS-KARAR katılış kâğıdı: 10. seviyede Cleric 8 / Barbarian 2,
  sonrası yalnız Barbarian; eski 12. seviye ara durağı kalktı); test `src/sim/hardal.test.ts` (oluşturucu denetimi, katılış
  denetimi + Kale, 20. seviye, 2 tohum duman).

```powershell
npx vite-node src/sim/hardalRun.ts -- --seviye 20 --build A --senaryo kale --tohum 100
npx vite-node src/sim/hardalRun.ts -- --seviye 20 --build A --senaryo kale --tohum 20 --silah "Under Flame"
npx vite-node src/sim/hardalRun.ts -- --incele --seviye 20 --build B
npx vite-node src/sim/hardalRun.ts -- --fikstur --build A
npx vitest run src/sim/hardal.test.ts
```

İlk görevdeki beş bölünmelik ızgara (Barbarian 17/3, 14/6, 12/8, 9/11, saf 20) kullanıcı kararıyla sonuç çıkmadan durduruldu.
