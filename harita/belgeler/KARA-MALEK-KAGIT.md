# KARA-MALEK-KAGIT: Malek'in yedi hâli (taslak)

2026-12-22. Kural sürümü ve kayıt sürümü değişmedi. Yapay zekâ koduna, `data/monsters.json`'a, mevcut sim partilerine ve Mora/Tarvok/Hex kâğıtlarına dokunulmadı.
Hepsi taslaktır, son kararı kullanıcı verir.

**Durum:** yedi kâğıt oyunda ve taze partiye göre ayarlı. Kara'nın bitmeyen savaşları düzeldi (Görev KARA-MALEK-2, bölüm 3). Dinlenmesiz zincir için hedef eğriye yaklaşan bir kurulum bulundu, kullanıcı kabul etti; 181'de yeniden ayarlandı: 4. kademe hedefte (%50), 5. ve 6. kademe hedefin 10 ve 8 puan altında, Kara Malek kabul aralığında (dinlenmiş zincir partisine karşı %24; bölüm 4). Zincir 2026-12-25'te Akın'ın Malek Koşusu olarak oyuna bağlandı (bölüm 8).

## 1. Taze partiye karşı sonuç

Parti: `boss-hedef-buyulu` (Mora ölçümünün 4 kişilik 20. seviye partisi, Longsword yerine Longsword +1). Harita Çöl, gündüz; Normal; eşliksiz. Ak 100 savaş (tur sınırı 30) ve Kara 100 savaş (tur sınırı 40) **kural sürümü 176**'da; öteki beş hâl 40'ar savaş, **164**'te.

| Kademe | Hâl | Savaş | Kazanma % | Hedef % | Tur | Bitmeyen | Ölen + 0 HP | Boss canı (can eki) | Faz 2 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Azurit | 40 | 98 | ≈ 90 | 9,3 | 0 | 0,18 | 339 (168) | 20d10 |
| 2 | Kızıl | 40 | 85 | ≈ 90 | 10,3 | 0 | 0,86 | 350 (168) | 20d10 |
| 3 | Yeşim | 40 | 90 | ≈ 90 | 11,3 | 1 | 0,40 | 371 (168) | 20d10 |
| 4 | Altın | 40 | 90 | ≈ 90 | 10,0 | 0 | 0,65 | 353 (168) | 20d10 |
| 5 | Ak | 100 | 88 | ≈ 90 | 11,0 | 0 | 0,74 | 353 (168) | 20d10 |
| 6 | Mor | 40 | 85 | ≈ 90 | 16,9 | 1 | 0,70 | 353 (168) | 20d10 |
| 7 | Kara | 100 | 29 (bilgi) | yok | 16,5 | 1 | 3,10 | 485 (300) | 20d10 |

- 40 savaşta %90'ın belirsizliği yaklaşık ±9 puan; altı hâl ayırt edilebilir düzeyde farklı değil.
- **Kara'nın taze parti hedefi kalktı** (kullanıcı kararı 2026-12-23): hedef, altı hâli geçip bir uzun dinlenen partiye karşı %20 (bölüm 4). Buradaki oran yalnız bilgi.
- Kara'nın can eki sırasıyla: 500 ile 29 savaşta 3 galibiyet; 300 ile %21 (32 bitmeyen); Yakan Söz öne alınınca 300 ile %9 (1 bitmeyen); 100 ile %22 (169). Kural sürümü 176'da 300 ile %29.
- **Toplam can:** yedi hâl 2604 + Faz 2'nin geçici canı ortalama 770 = yaklaşık 3370 (hedef ≈ 3500, aralık 3000–4500).
- **Kademe tablosu** `data/boss-kademe.json`: değerler hâle değil sıraya bağlı.

## 2. Alt sınıf doğrulaması

Tablodaki hiçbir alt sınıf değişmedi. Azurit'in açık bırakılan Fighter 3'ü için Hissi Kablel seçildi (force ek hasarı). Oyundaki adı görev dosyasından farklı olanlar aynı kimliktir: Evokasyon Ustası = Azap Öğretisi (`evoker`), Fırtına Alanı = Fırtına Manastırı (`firtina-alani`), Kılıç Şarkısı Öğretisi = Keskin Ezgi Öğretisi (`kilic-sarkisi-ogretisi`).

Sayılar `check:icerik`: çalışır / kısmi / çalışmıyor (hikâye özelliği ayrıca).

| Hâl | Alt sınıflar | Sayılar | Bozuk yapan |
|---|---|---|---|
| Azurit | Keskin Ezgi 14 · Kargışçı 3 · Hissi Kablel 3 | 4/0/0 · 4/0/0 · 4/0/0 | İsabeti kesen şarkı tepkisi (savaşta 8,2) ile üç tepki: turda ortalama 2,6 tepki kullanır, Shield ve Counterspell aynı turda. |
| Kızıl | Alevbaz 17 · Azap Öğretisi 3 | 4/0/0 · 4/0/0 + 1 hikâye | Bonus eylemle yenilenen geçici can (savaşta 6 kez) büyük ateş slotlarının altında durur; Yakan Söz her savaşta 9,7 kez. |
| Yeşim | Çürüyüş Çemberi 17 · Gulyabani 3 | 4/0/0 · 4/0/0 | Kalıcı böcek ve zehir alanlarının üstüne her yakın vuruşa 4d6 geri tepme ve savaşta 9,5 Hellish Rebuke. |
| Altın | Paratoner 17 · Fırtına Manastırı 3 | 4/0/0 · 5/0/0 | Fırtına Manastırı saldırı zarlı yıldırım hasarını en yükseğe çıkarır: Şimşek Işını'nın her 6d8'i 48. Kurtarmalı hasarda (Chain Lightning) işlemez. |
| Ak | Sığınak Öğretisi 17 · Titan Kanı 3 | 3/0/0 + 1 hikâye · 4/0/0 | Büyüyle yenilenen can kalkanı; Ayaz Soluğu neredeyse her tur 6d8 ve Restrained. |
| Mor | Serap Öğretisi 17 · Islık Koleji 3 | 3/0/0 + 1 hikâye · 3/1/0 | Sahte Ben tepkisi savaşta 17 kez araya girer; 60 ft Fısıltı Seli neredeyse her tur korkutur. |
| Kara | Diriltme Öğretisi 17 · Astrolog 3 | 4/0/0 · 6/0/0 | 6. seviye ve altı büyüye ve büyüsüz silaha bağışık; turda beş ayrı efsanevi güçten seçer, zar bozma hakkı her savaşta 6 kez. |

## 3. Kara Malek'in bitmeyen savaşları (düzeldi)

**Sorun:** ilk ölçümde 100 savaşın 32'si 40 turda bitmedi. Hepsinde partiden tek kişi ayaktaydı; dökümü alınan beş savaşta bu hep Fighter'dı (Bor). Bor ışınlanan Kara'ya kılıçla yetişemiyor, büyüsüz ciriti 0 hasar veriyordu. Kara'nın slotları bitmişti; elinde yalnız dokunma menzilli Chill Touch vardı ve Bor her tur 10 can yeniliyordu.

**Neden:** Kara'nın slotsuz asıl silahı Yakan Söz (120 ft, 8d8+30) bu aşamada hiç kullanılmıyordu. Efsanevi eylem yalnız başka bir yaratığın turu bitince yapılır ve listedeki ilk uygun eylem seçilir. Tek düşman kalınca Kara'nın turda tek hakkı olur; onu listenin başındaki Kayma ya da ışın alıyordu.

**Düzeltme (yalnız veri):** Yakan Söz, Kara'nın efsanevi listesinde ilk sıraya alındı. Başka bir şey eklenmedi: Eldritch Blast yok, Kayma 30 ft, Bor'a +1 cirit yok.

**Sonuç:** 100 savaşta 1 bitmeyen (%1; hedef %5'in altı). Kara güçlendiği için can eki tek turda 300'den 100'e indi (YZ-DUVAR-ZAMAN'da yeniden 300, bölüm 4).

Parti yapay zekâsının 0 hasar verecek saldırıyı seçmesi ve iki altıgen arasında gidip gelmesi ayrı görevde düzeltildi (YZ-BAGISIKLIK, kural sürümü 170; DENGE.md). O görevin kendi ölçümünde boş saldırı ve geri dönüş bitti, bitmeyen savaş azalmadı (eski Kara kurulumuyla, 20 savaşta 4 → 6). Bu belgedeki sayılar 170 öncesidir; 170'in Kara'nın oranını nasıl değiştirdiği burada ölçülmedi.

## 4. Dinlenmesiz zincir (kullanıcı kabul etti)

Altı renkli hâl art arda, arada hiç dinlenme yok; yalnız Kara'dan önce bir uzun dinlenme var. Kurulum kademeye bağlı, `data/boss-kademe.json` `malek-dinlenmesiz`:

| Kademe | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Can eki | 50 | 25 | 10 | 240 | 200 | 1 |
| Hâlin en yüksek büyü seviyesi | 7 | 7 | 6 | 5 | 4 | 3 |
| Faz 2 geçici canı | 1d4 | 1d4 | 1d4 | 1d4 | 1d4 | 1d4 |
| Efsanevi eylem hasar çarpanı | 0,1 | 0,1 | 0,1 | **1** | **0,3** | 0,1 |

**Son ölçüm: 100 zincir, kural sürümü 181** (2026-12-24, Görev MALEK-KADEME-AYAR; tohum 1–100, tur sınırı 30; sınırda kalan savaş kayıp sayılır):

| Savaştan sonra | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Hedef (birikimli %) | 90 | 80 | 70 | 50 | 40 | 30 |
| Ölçülen (birikimli %) | 100 | 100 | 98 | **50** | **30** | **22** |
| Fark (puan) | +10 | +20 | +28 | 0 | −10 ⚠ | −8 ⚠ |
| Önceki kurulum (176) | 100 | 100 | 98 | 89 | 71 | 53 |
| Varan partinin kazanması % | 100 | 100 | 98 | 51 | 60 | 73 |
| Yenilen parti (sayı) | 0 | 0 | 0 | 48 | 20 | 4 |
| 30 turda bitmeyen (sayı) | 0 | 0 | 2 | 0 | 0 | 4 |
| Varışta parti canı % | 100 | 85 | 64 | 54 | 32 | 28 |
| Varışta 5+ slot | 18,0 | 15,4 | 12,2 | 3,5 | 1,9 | 0,3 |

- **1–3. kademe bozulmadı:** ayarlarına dokunulmadı, sonuç aynı (100 / 100 / 98).
- **Ayar turu (tek tur; her değer önceki savaşı geçen partilerle 60 savaş):** can eki etkisiz kaldığı için efsanevi hasar çarpanı ve hâlin en yüksek büyü seviyesi denendi.
  - 4. kademe (Altın), çarpan × en yüksek büyü: 0,5 × 5 → %82, 0,5 × 6 → %70, 1 × 5 → **%53**, 1 × 6 → %55. Büyü seviyesi 5 kaldı, çarpan **1** oldu.
  - 5. kademe (Ak), çarpan: 0,1 → %83, 0,3 → %75. **0,3** seçildi (gereken koşullu oran %80).
  - 6. kademe (Mor), çarpan: 0,1 → %85, 0,3 → %68. Kayıpların çoğu 0,3'te tur sınırı (19 kaybın 13'ü); **0,1** kaldı.
- **5. ve 6. kademe tutmadı ⚠:** 5. kademe denemede %75, zincirde %60 çıktı (50 parti). Fark iki standart hata kadar; denemede havuz küçüktü, sayı büyük olasılıkla iyimserdi. 6. kademenin açığı 5'ten geliyor. İkinci ayar turu yapılmadı (kullanıcı kararı: bir tur). Sıradaki deneme 5. kademe çarpanını 0,1'e geri almak olur; ölçülmedi.

**Önceki ölçüm: 100 zincir, kural sürümü 176** (2026-12-24, tohum 1–100, tur sınırı 30; sınırda kalan savaş kayıp sayılır):

| Savaştan sonra | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Hedef (birikimli %) | 90 | 80 | 70 | 50 | 40 | 30 |
| Ölçülen (birikimli %) | 100 | 100 | 98 | 89 | 71 | **53** |
| Fark (puan) | +10 | +20 | +28 | +39 | +31 | **+23** |
| Varan partinin kazanması % | 100 | 100 | 98 | 91 | 80 | 75 |
| Yenilen parti (sayı) | 0 | 0 | 0 | 9 | 18 | 2 |
| 30 turda bitmeyen (sayı) | 0 | 0 | 2 | 0 | 0 | 16 |
| Varışta parti canı % | 100 | 85 | 64 | 54 | 36 | 29 |
| Varışta 5+ slot | 18,0 | 15,4 | 12,3 | 3,5 | 1,7 | 0,3 |

- **Hedef eğri tutmadı.** 169'da 6. kademe tam %30'daydı. Bitmeyen savaş o ölçümden bu yana 41'den 18'e indi; zincirin kolaylaşması büyük olasılıkla aradaki yapay zekâ düzeltmelerinden (170, 173, 176; hangisinin ne kadar etkilediği ayrı ölçülmedi, tohumlar da farklı).
- **Ayar turu (4–6. kademe can eki, tek tur; önceki savaşı geçen 35–48 partiyle):**
  - 4. kademe (Altın): can eki 1, 60, 120, 180, 240, 360, 480 ile kazanma hep %92–95. Kazananlardaki ölü 0,14'ten 0,49'a çıkıyor, 5+ slot 2,9'dan 2,0'a iniyor. Can eki en çok 500 olabilir. **240** seçildi: oranı değil, sonraki savaşa varan partiyi etkiler.
  - 5. kademe (Ak): 1 → %86, 60 → %81, 120 → %72, 200 → %69, 320 → %64–80, 500 → %63–74. 200'den sonra ayırt edilebilir etki yok; **200** seçildi.
  - 6. kademe (Mor): **1** kaldı. Mor'un partiyi yendiği savaş neredeyse yok, kayıplar tur sınırı. Can eki 200 ile %49, 400 ile %29 çıkıyor ama bütün kayıplar bitmeyen savaş; can eki 1 ile tur sınırı 30 yerine 60 olunca oran %67'den %82'ye çıkıyor. Hedefi bu yolla tutturmak savaşı zorlaştırmaz, yalnız uzatır.
- 4–6. kademenin hedefe inmesi için can eki dışında bir düğme gerekiyordu; 181'de efsanevi çarpanla yapıldı (yukarıda).

**Kurulumlar yan yana** (birikimli %; ilk üçü 24 zincir):

| Kurulum | Kural sürümü | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| A: düğmeler en altta (1 / 1d4 / 0,1) | 164 | 100 | 88 | 33 | 13 | 0 | 0 |
| E: en altta + 8. ve 9. seviye yuvasız | 164 | 100 | 100 | 88 | 58 | 13 | 0 |
| E: dengeli can eki, 8. ve 9. seviye yuvasız | 164 | 96 | 63 | 4 | 0 | 0 | 0 |
| KARA-MALEK-2 kurulumu, 4–6. kademe can eki 1 (100 zincir) | 169 | 99 | 99 | 91 | 81 | 51 | 30 |
| 4–6. kademe can eki 240 / 200 / 1 (100 zincir) | 176 | 100 | 100 | 98 | 89 | 71 | 53 |
| **Yürürlükteki kurulum: çarpan 1 / 0,3 / 0,1 (100 zincir)** | 181 | 100 | 100 | 98 | 50 | 30 | 22 |

**Kara Malek'ten önce bir uzun dinlenme** (kullanıcı kararı 2026-12-23): kurallı; ölü üye ölü kalır, 0 candaki 1 canla kalkar. Hedef: altıyı geçip dinlenen partinin Kara'yı yenme oranı %20 (kabul %15–25).

- **Sonuç (kural sürümü 181, can eki 300, 108 savaş; 100 zincirde altıyı geçen 22 partinin havuzu, tur sınırı 40): %24** (26 galibiyet, 4 bitmeyen, ortalama 16,8 tur). Kabul aralığında (15–25), üst sınıra yakın. Kara'nın ayarı değişmedi; artış varan partiden geliyor: dört kişiyle gelen 64/108'den 89/108'e çıktı, dört kişilik partinin oranı neredeyse aynı (%22 → %24). Havuz 22 parti olduğu için sayı 176'dakinden belirsiz ⚠.
- **Önceki sonuç (kural sürümü 176, can eki 300, 108 savaş; 100 zincirde altıyı geçen 53 partinin havuzu, tur sınırı 40): %17** (18 galibiyet, 2 bitmeyen, ortalama 14,9 tur). Kabul aralığında.
- Ayar turu (24'er savaş): can eki 100 → %29, 150 → %25, 200 → %25, 300 → %17. Yürürlükteki 300 kaldı.
- Bütün zincirlerin yaklaşık %5'i yedi hâli de yener (0,22 × 0,24; 176'da %9).
- Dinlenme ölüyü diriltmediği için sonuç ayakta kalan üye sayısına bağlı (176): dört kişiyle 14/64 (%22), üç kişiyle 4/26 (%15), iki ya da tek kişiyle 0/18.

**Kurulum oyunda (AKIN-BIYOM PR-2):** kademe can eki, `enYuksekBuyu`, Faz 2 canı ve efsanevi çarpan Akın'ın Malek Koşusu'nda savaş kurulurken uygulanır (`src/app/kademe.ts`; ölçüm aracı `src/sim/kademeZincir.ts --zincir malek-dinlenmesiz` aynı işlevleri kullanır). Game Master kurulumunda her hâl yine kâğıdındaki taze parti değerleriyle gelir.

Yaratık türü Humanoid kaldı: kâğıt düşmana Undead verecek alan yok.

## 6. Kullanım sayımı (savaş başına; altı hâl 40, Kara 100 savaş)

**Kara'nın efsanevi eylemleri, son hâl** (kural sürümü 169, 100 savaş; Yakan Söz ilk sırada):

| | Yakan Söz | Işın | Fısıltı Seli | Kayma | Felç Eden Dokunuş |
|---|---|---|---|---|---|
| Savaş başına | 12,6 | 8,8 | 5,0 | 3,3 | 0,3 |
| En az bir kez kullanıldığı savaş | 100 | 100 | 100 | 69 | 14 |

Yakan Söz öne alınınca Kayma ve ışın kullanılmaya devam ediyor; Kayma seyrekleşti (9,9 → 3,3).

Aşağıdaki tabloda altı renkli hâl kural sürümü 164'te; Kara sütunu Yakan Söz düzeltmesinden önceki ilk ölçümdür. Son hâlde Kara'nın Faz 2'ye geçişi 57/100.

| | Azurit | Kızıl | Yeşim | Altın | Ak | Mor | Kara |
|---|---|---|---|---|---|---|---|
| 9. seviye slot | yok (en çok 7) | 1,00 | 1,00 | 0,85 | 1,00 | 0,95 | 1,00 |
| Counterspell | 7,3 | 9,2 | listede yok | 7,9 | 8,3 | 8,1 | 4,6 |
| Shield | 5,6 | 6,7 | 6,8 | 6,9 | 6,6 | 9,2 | 5,2 |
| Turda tepki (ort. / en çok) | 2,6 / 5 | 1,6 / 5 | 1,6 / 5 | 1,7 / 5 | 1,6 / 4 | 2,1 / 5 | 0,8 / 5 |
| Işın | 3,2 | 8,8 | 10,9 | 9,5 | 9,6 | 15,7 | 15,0 |
| Alan (efsanevi) | 2,9 | 7,4 | 8,4 | 7,5 | 8,0 | 16,8 | 5,2 |
| Uzaklaşma / Kayma | – | 0,5 | 0,6 | 1,2 | 0,2 | 0,4 | 9,9 |
| Faz 2'ye geçiş | 40/40 | 37/40 | 36/40 | 40/40 | 40/40 | 38/40 | 43/100 |
| Efsanevi direnç | 3,0 | 2,9 | 3,0 | 2,7 | 2,7 | 3,0 | 2,5 |

- **Çekirdek güçleri:** Yakan Söz Kızıl'da 9,7, Kara'da 12,6; Fısıltı Seli Mor'da 16,8, Kara'da 5,0; Felç Eden Dokunuş Azurit'te 5,4, Kara'da 0,3 (Kara yakına girmiyor).
- **Açılış koruması** (Mirror Image) savaş başı etkisidir, slot harcamaz. 3–5. seviye slotların çoğu Counterspell'e gidiyor.
- **Hiç kullanılmayan büyüler** (164–169 ölçümü): Yeşim Storm of Vengeance, Azurit Haste (o ölçümde Kara Time Stop ve Ak Wall of Force da; aşağıda). Öncelik listesindeler. Haste'te öncelik eki işlemiyor, çünkü ek yalnız düşmana doğrudan etki veren büyüye veriliyor. Storm of Vengeance'ta yapay zekâ 9. seviye slotu her savaşta Insect Plague'e harcıyor. Neden yapay zekâ kodu, dokunulmadı.
- **Duvar ve Time Stop artık kullanılıyor** (YZ-DUVAR-ZAMAN, kural sürümü 176; 100'er taze savaş, büyünün yapıldığı savaş oranı; öncesinde ikisi de 0):

| | Wall of Force | Time Stop | Forcecage |
|---|---|---|---|
| Ak | %72 | %61 | %8 |
| Kara | %59 | %38 | %86 |

- **Kara'ya karşı büyücüler** (son hâl): Cleric ve Wizard savaşta 3,0 adet 7+ slot kullanıyor, bossa giden hasarın %24'ü onlardan (Cleric %15, Wizard %9). Hasarın %66'sı +1 silahlı Rogue'dan (Sela), %9'u Fighter'dan (Bor).

## 7. Öneri

- **Hazır:** Azurit, Kızıl, Yeşim, Altın, Ak, Mor (taze partiye göre).
- **Kara da hazır:** oran hedefte, savaşlar bitiyor. "Zamanı durdurur" tarifi 176'dan beri işliyor.
- **Ak** 176'dan beri partiyi duvarla bölüyor; rolü hâlâ `hasarci`.

## 8. Malek Koşusu (Akın; AKIN-BIYOM PR-2, 2026-12-25)

Altı renkli hâl kendi haritalarında → uzun dinlenme → Vaat Edilen Bahçe'de teklif (kabul = koşu savaşsız biter, kazanılmış sayılmaz; ret = devam) → Çekirdek Taht'ta Kara Malek. Kara'ya yenilen dinlenmenin sonuna döner, teklif yeniden sunulur; isterse 6/7 ile bitirir. İlk altıdan birinde yenilen koşuyu bitirir.

- **Uzun dinlenme (kullanıcı kararı 2026-12-25):** ölenler dirilir, herkes tam canla kalkar. Bölüm 4'teki "ölü ölü kalır, 0 candaki 1 canla kalkar" kuralının yerine geçer.
- **⚠ Ölçülmedi:** bölüm 4'ün sayıları eski dinlenme kuralıyla, çağırmasız ve Çöl haritasındadır. Dört kişiyle Kara'ya gelen partinin eski oranı %24'tü (89/108). Yeni kural, kendi haritaları ve 185'in Kul'ları MALEK-OLCUM'da ölçülecek; ölçüm aracının dinlenmesi de o görevde güncellenecek (`kademeZincir.ts`).

Beklenen deneme sayısı: hedef oranlarla 3,3 zincir + 5 Kara. Ölçülen oranlarla (176) 1,9 zincir + 6 Kara (altıncı kademe %53, dinlenmiş zincir partisi Kara'ya karşı %17).

## 8b. Çağırma ve süzülme (Görev MALEK-CAGIRMA, kural sürümü 185)

- **Altı renkli hâl:** 1. turda 4 Çekirdek Kulu, sonra her 4 turda bir 4 tane daha; sahada en çok 8. Kul: 25 can, AC 14, 30 ft, turda bir vuruş (+8, 1d8 + 4, hâlin türü).
- **Kara Malek:** Kul yok; Faz 2'ye geçince iki farklı renkte iki Yankı (40 can, AC 15, turda bir ışın: +8, 3d8, 120 ft).
- **Yedi hâl süzülür;** Altın kendi turunda en çok 15 ft'e uçar.
- **⚠ Yukarıdaki bütün ölçümler çağırmasız ve yürüyen Malek'ledir (184 ve öncesi).** 185'in dengesi ölçülmedi; ayrı görev: MALEK-OLCUM. Düğmeler hazır: `kulCan`, `kulHasarCarpani`, `efsaneviCarpan`.
- **MALEK-OLCUM'da ayrıca:** Çekirdek Yankısı'nın karar süresi Çekirdek Taht haritasında ölçülecek (Yankı olağan kararla oynar; Lav Gölü'nde ateş edebileceği yer yokken en uzun kararı telefon tahminiyle 5458 ms). 300 ms'yi geçerse Kul'daki gibi sade karar (`basitYz`) düşünülecek.

## 9. Son kurulumlar

### 1. Azurit Malek (`malek-azurit`)

- **Sınıflar:** Wizard 14 (Keskin Ezgi Öğretisi) · Warlock 3 (Kargışçı) · Fighter 3 (Hissi Kablel)
- **Yetenekler:** STR 8, DEX 18, CON 18, INT 20, WIS 8, CHA 14
- **Büyüler (hazır):** Light, Jump, Misty Step, Mirror Image, Blur, Counterspell, Haste, Slow, Greater Invisibility, Stoneskin, Fire Shield, Wall of Force, Hold Monster, Arcane Hand, Disintegrate, Globe of Invulnerability, Arcane Sword, Forcecage, Banishment, True Strike, Hellish Rebuke, Hold Person, Bane; Magic Initiate: Shield
- **Seçimler:** Invocation eldritch-mind, fiendish-vigor, armor-of-shadows; Fighting Style two-weapon-fighting; silah Scimitar + Shortsword
- **Efsanevi eylemler (3 hak):** Felç Eden Dokunuş (save, CON DC 19, 3d6 force, Paralyzed, turda bir); Pençe Hamlesi (strike); Kuvvet Işını (rays, 6d8 force, turda bir); Kuvvet Dalgası (save, STR DC 19, 30 ft cone, 6d8 force, turda bir); Çekirdek Adımı (teleport, 30 ft)
- **Profil:** LR 3, can eki 168, Faz 2 eşik 0.5, geçici can 20d10, efsanevi ek 1, büyüsüz silaha bağışık, CR 21, rol hasarci, öncelik Hold Monster, Disintegrate, Haste
- **Çekirdek:** Üç Tepki (kismi): Her yaratığın turunda en çok bir tepki (pkReactive); turda en çok üç sınırı motorda yok. Felç Eden Dokunuş (kismi): Büyü saldırısı yerine CON kurtarması (efsanevi eylem, turda bir).

### 2. Kızıl Malek (`malek-kizil`)

- **Sınıflar:** Sorcerer 17 (Alevbaz) · Wizard 3 (Azap Öğretisi (Evoker))
- **Yetenekler:** STR 8, DEX 18, CON 19, INT 15, WIS 14, CHA 20
- **Büyüler (hazır):** Fire Bolt, Sorcerous Burst, Burning Hands, Scorching Ray, Misty Step, Mirror Image, Fireball, Counterspell, Wall of Fire, Greater Invisibility, Fire Shield, Hold Monster, Globe of Invulnerability, Delayed Blast Fireball, Fire Storm, Incendiary Cloud, Meteor Swarm, Power Word Kill, Hold Person, Dimension Door, Slow, Light, Magic Missile, Flaming Sphere, Blur, Web, Shatter, Thunderwave; Magic Initiate: Shield
- **Seçimler:** Metamagic empowered, quickened, heightened, seeking, transmuted, distant
- **Efsanevi eylemler (3 hak):** Yakan Söz (save, CON DC 19, 8d8+30 fire, turda bir); Kor Işını (rays, 3d8 fire, turda bir); Çekirdek Adımı (teleport, 30 ft); Köz Soluğu (save, DEX DC 19, 30 ft cone, 3d8 fire, turda bir)
- **Profil:** LR 3, can eki 168, Faz 2 eşik 0.5, geçici can 20d10, efsanevi ek 1, büyüsüz silaha bağışık, CR 21, rol hasarci, öncelik Meteor Swarm, Fire Storm, Incendiary Cloud, Delayed Blast Fireball
- **Çekirdek:** Üç Tepki (kismi): Her yaratığın turunda en çok bir tepki (pkReactive); turda en çok üç sınırı motorda yok. Yakan Söz (kismi): Kâğıtta eylem taşıyıcısı yok: efsanevi eylem (turda bir, 1 hak). Ölenin Zombie olarak kalkması planlı.

### 3. Yeşim Malek (`malek-yesim`)

- **Sınıflar:** Druid 17 (Çürüyüş Çemberi) · Warlock 3 (Gulyabani)
- **Yetenekler:** STR 8, DEX 18, CON 19, INT 14, WIS 20, CHA 15
- **Büyüler (hazır):** Poison Spray, Guidance, Resistance, Hold Person, Conjure Animals, Dispel Magic, Blight, Stoneskin, Giant Insect, Conjure Woodland Beings, Confusion, Contagion, Insect Plague, Conjure Elemental, Heal, Wall of Thorns, Sunburst, Reverse Gravity, Incendiary Cloud, Befuddlement, Storm of Vengeance, True Strike, Misty Step, Mirror Image, Hellish Rebuke, Ray of Enfeeblement; Magic Initiate: Shield
- **Seçimler:** Invocation eldritch-mind, fiendish-vigor, devils-sight
- **Efsanevi eylemler (3 hak):** Asit Işını (rays, 4d8 acid, turda bir); Çekirdek Adımı (teleport, 30 ft); Çürük Soluk (save, CON DC 19, 30 ft cone, 4d8 poison, turda bir)
- **Profil:** LR 3, can eki 168, Faz 2 eşik 0.5, geçici can 20d10, efsanevi ek 1, büyüsüz silaha bağışık, CR 21, rol kontrolcu, öncelik Storm of Vengeance, Incendiary Cloud, Befuddlement, Insect Plague
- **Çekirdek:** Üç Tepki (kismi): Her yaratığın turunda en çok bir tepki (pkReactive); turda en çok üç sınırı motorda yok. Geri Tepen Kabuk (kismi): Yakın dövüşle vurana 4d6, tepki harcamadan (meleeRetaliate); menzilli isabet ve ardından 30 ft ışınlanma planlı.

### 4. Altın Malek (`malek-altin`)

- **Sınıflar:** Sorcerer 17 (Paratoner) · Cleric 3 (Fırtına Manastırı)
- **Yetenekler:** STR 8, DEX 18, CON 19, INT 14, WIS 15, CHA 20
- **Büyüler (hazır):** Shocking Grasp, Sorcerous Burst, Thunderwave, Chromatic Orb, Misty Step, Shatter, Mirror Image, Lightning Bolt, Counterspell, Blink, Slow, Greater Invisibility, Dimension Door, Hold Monster, Banishment, Chain Lightning, Globe of Invulnerability, Reverse Gravity, Prismatic Spray, Power Word Stun, Time Stop, Sacred Flame, Guidance, Resistance, Healing Word, Shield of Faith, Command, Hold Person, Silence, Guiding Bolt; Magic Initiate: Shield
- **Seçimler:** Metamagic quickened, heightened, transmuted, distant, empowered, twinned
- **Efsanevi eylemler (3 hak):** Kayma (teleport, 30 ft, 2d6 lightning, turda bir); Şimşek Işını (rays, 6d8 lightning, turda bir); Gök Gürültüsü (save, CON DC 19, 30 ft cone, 6d8 thunder, turda bir)
- **Profil:** LR 3, can eki 168, Faz 2 eşik 0.5, geçici can 20d10, efsanevi ek 1, büyüsüz silaha bağışık, CR 21, rol hasarci, öncelik Chain Lightning, Chromatic Orb, Lightning Bolt, Prismatic Spray
- **Çekirdek:** Üç Tepki (kismi): Her yaratığın turunda en çok bir tepki (pkReactive); turda en çok üç sınırı motorda yok. Kayma (kismi): Bonus eylem yerine efsanevi eylem (1 hak).

### 5. Ak Malek (`malek-ak`)

- **Sınıflar:** Wizard 17 (Sığınak Öğretisi) · Sorcerer 3 (Titan Kanı)
- **Yetenekler:** STR 8, DEX 18, CON 19, INT 20, WIS 15, CHA 14
- **Büyüler (hazır):** Ray of Frost, Light, Ice Knife, Misty Step, Mirror Image, Blur, Counterspell, Sleet Storm, Dispel Magic, Slow, Ice Storm, Stoneskin, Greater Invisibility, Banishment, Cone of Cold, Wall of Force, Hold Monster, Wall of Ice, Freezing Sphere, Globe of Invulnerability, Forcecage, Prismatic Spray, Maze, Time Stop, Shocking Grasp, Dancing Lights, Chromatic Orb, Magic Missile, Thunderwave, Hold Person, Shatter, Fog Cloud; Magic Initiate: Shield
- **Seçimler:** Metamagic empowered, quickened
- **Efsanevi eylemler (3 hak):** Kırağı Işını (rays, 6d8 cold, turda bir); Çekirdek Adımı (teleport, 30 ft); Ayaz Soluğu (save, CON DC 19, 30 ft cone, 6d8 cold, Restrained, turda bir)
- **Profil:** LR 3, can eki 168, Faz 2 eşik 0.5, geçici can 20d10, efsanevi ek 1, büyüsüz silaha bağışık, CR 21, rol hasarci, öncelik Prismatic Spray, Cone of Cold, Wall of Force, Hold Monster
- **Çekirdek:** Üç Tepki (kismi): Her yaratığın turunda en çok bir tepki (pkReactive); turda en çok üç sınırı motorda yok. Sözü Kesen (planli): Slotsuz Counterspell tepkisi ve 3d8 karşı hasar için taşıyıcı yok; hâl kendi Counterspell'ini slotla ve üç tepkiyle yapar.

### 6. Mor Malek (`malek-mor`)

- **Sınıflar:** Wizard 17 (Serap Öğretisi) · Bard 3 (Islık Koleji)
- **Yetenekler:** STR 8, DEX 18, CON 19, INT 20, WIS 14, CHA 15
- **Büyüler (hazır):** Light, Mind Spike, Phantasmal Force, Misty Step, Mirror Image, Blur, Counterspell, Hypnotic Pattern, Fear, Slow, Phantasmal Killer, Greater Invisibility, Confusion, Hold Monster, Dominate Person, Mass Suggestion, Irresistible Dance, Forcecage, Befuddlement, Dominate Monster, Weird, Power Word Stun, Eyebite, Vicious Mockery, Dancing Lights, Dissonant Whispers, Hideous Laughter, Hold Person, Suggestion, Bane; Magic Initiate: Shield
- **Efsanevi eylemler (3 hak):** Fısıltı Seli (save, WIS DC 19, 60 ft cone, 6d8 psychic, Frightened, turda bir); Zihin Işını (rays, 3d8 psychic, turda bir); Çekirdek Adımı (teleport, 30 ft)
- **Profil:** LR 3, can eki 168, Faz 2 eşik 0.5, geçici can 20d10, efsanevi ek 1, büyüsüz silaha bağışık, CR 21, rol kontrolcu, öncelik Forcecage, Weird, Mass Suggestion, Hypnotic Pattern
- **Çekirdek:** Üç Tepki (kismi): Her yaratığın turunda en çok bir tepki (pkReactive); turda en çok üç sınırı motorda yok. Fısıltı Seli (kismi): Recharge 5–6 yerine efsanevi eylem (turda bir, 1 hak).

### 7. Kara Malek (`malek-kara`)

- **Sınıflar:** Wizard 17 (Diriltme Öğretisi) · Warlock 3 (Astrolog)
- **Yetenekler:** STR 8, DEX 18, CON 19, INT 20, WIS 14, CHA 15
- **Büyüler (hazır):** Chill Touch, Light, Misty Step, Mirror Image, Counterspell, Vampiric Touch, Animate Dead, Slow, Bestow Curse, Blight, Greater Invisibility, Stoneskin, Banishment, Hold Monster, Wall of Force, Circle of Death, Eyebite, Globe of Invulnerability, Finger of Death, Forcecage, Power Word Stun, Time Stop, Power Word Kill, Blindness/Deafness, True Strike, Hellish Rebuke, Hold Person, Bane; Magic Initiate: Shield
- **Seçimler:** Invocation eldritch-mind, fiendish-vigor, armor-of-shadows
- **Efsanevi eylemler (3 hak):** Yakan Söz (save, CON DC 19, 8d8+30 necrotic, turda bir); Kayma (teleport, 30 ft, 2d6 necrotic, turda bir); Felç Eden Dokunuş (save, CON DC 19, 3d6 cold, Paralyzed, turda bir); Kor Karası Işın (rays, 3d8 necrotic, turda bir); Fısıltı Seli (save, WIS DC 19, 60 ft cone, 8d8 necrotic, Frightened, turda bir)
- **Profil:** LR 4, can eki 300, Faz 2 eşik 0.5, geçici can 20d10, efsanevi ek 1, büyüsüz silaha bağışık, 6. seviye ve altı büyüye bağışık, CR 24, rol hasarci, öncelik Time Stop, Forcecage, Power Word Kill, Finger of Death
- **Çekirdek:** Üç Tepki (kismi): Her yaratığın turunda en çok bir tepki (pkReactive); turda en çok üç sınırı motorda yok. Yakan Söz (kismi): Kâğıtta eylem taşıyıcısı yok: efsanevi eylem (turda bir, 1 hak). Ölenin Zombie olarak kalkması planlı. Sözü Kesen (planli): Slotsuz Counterspell tepkisi ve 3d8 karşı hasar için taşıyıcı yok; hâl kendi Counterspell'ini slotla ve üç tepkiyle yapar. Kayma (kismi): Bonus eylem yerine efsanevi eylem (1 hak). Geri Tepen Kabuk (kismi): Yakın dövüşle vurana 4d6, tepki harcamadan (meleeRetaliate); menzilli isabet ve ardından 30 ft ışınlanma planlı. Fısıltı Seli (kismi): Recharge 5–6 yerine efsanevi eylem (turda bir, 1 hak). Felç Eden Dokunuş (kismi): Büyü saldırısı yerine CON kurtarması (efsanevi eylem, turda bir).

