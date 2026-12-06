# TAS-EJDERHA-OZELLIK: taş (mücevher) ejderhalarının özellik dökümü

Tarih: 2026-12-06. Taban `origin/birlesik` (kural sürümü 125). Yalnız belge; kod ve veri değişmedi, sim çalıştırılmadı.

- **Kaynak (birleşik hâl):**
  - `data/canavarlar-kadim.json` (üretici `scripts/katalog-f2-kadim.mjs`; yan tablo `dex`: tür, hizalanma, tırmanma, süzülme).
  - Efsanevi eylemler `data/efsanevi.json`.
  - Nefes ekleri, auralar ve binek bağı `data/katalog-gucler.json` (`scripts/katalog-gucler.py`, kural sürümü 109+).
  - Saldırı ekleri kaydın `riders` alanı.
  - Tasarım `harita/belgeler/KATALOG-F2-OZELLIKLER.md` §6.
- **Kazanım:** `TAS-EJDERHA-TABLO.md`'den (hazırlıklı kol, Normal, `k18-fighter` + `k18-wizard`, 100 tohum; hedef %45–65).
  "⚠ eski parti" = 2026-12-04 parti değişikliğinden önceki ölçüm.
- **Motor durumu:** **çalışır** / **kısmi** / **yok** (kısa neden).
- **Alphazar:** ana bölüm `birlesik`'teki kaydı (Thunder Breath) gösterir. Kural 127'deki güncel hâli (`alphazar-hareket-seti` dalı,
  birleşmedi) ayrı alt başlıkta. O dalın kaydına dokunulmadı.

## 0. Bütün hatlarda ortak

- **Tür ve boy:**
  - Dragon. Boy: Yavru Medium, Genç Large, Yetişkin Huge, Kadim Gargantuan.
  - \* Çok altıgen boy yalnız Game Master `multiHex` açıkken (deneysel, varsayılan kapalı; sim kapalı): **kısmi**.
- **Kayıtta olmayanlar:**
  - HP zarı: veride yok (sabit HP; eğriden türetildi).
  - Diller: veride yok.
  - Kazma hızı: yok.
  - Direnç, zayıflık ve durum bağışıklığı: yok. Tek hasar bağışıklığı: hattın elementi.
- **Duyular:** Darkvision 120 ft (**çalışır**). Pasif Algı = 10 + Algı.
- **Kurtarma bonusları:** kayıtta yalnız DEX ve WIS yetkin. Diğerleri yetenek değiştiricisi.
- **Beceriler:** Perception, Stealth.
- **Multiattack:** 1 Bite + 2 Claw (Sigma ve Gamma'da 2 Tail Lash). Bite'ta hattın elementinden ek zar. **Çalışır**: Bite eki `riders`
  "uygulandı".
- **Nefes:**
  - Recharge 5–6, hattın elementinde koni (Yavru 30 / Genç 60 / Yetişkin–Kadim 90 ft), başarıda yarı. **Çalışır** (alan saldırısı,
    yapay zekâ `bestAim`).
  - Ek etkiler hatta göre, aşağıda.
- **Tail (20 ft):** Yetişkin ve Kadim'de ayrı saldırı (Multiattack'e girmez).
- **Legendary Resistance:** Yetişkin 3/Day, Kadim 4/Day (**çalışır**; başarısız save'i başarıya çevirir).
- **Efsanevi eylemler** (Yetişkin, Kadim; hak 3/tur, her eylem 1 hak; **çalışır**):
  - **Tail:** Tail saldırısı. Turda bir yalnız Alfa ve Gamma'da; diğerlerinde aynı turda tekrar edilebilir.
  - **Body Sweep:** Sigma'da adı Wing Buffet. 10 ft yayılım, DEX save, ezici + Prone, turda bir.
  - **Elemental Pulse:** 20 ft yayılım, CON save, element hasarı, başarıda yarı, turda bir.
- **Hiçbirinde yok:** bonus eylem, tepki, in olayı (lair) ve ek hamle. İstisna: kural 127'de Alphazar'ın dalışı (bonus eylem).
- **Yok (bağlı değil):**
  - **Carrier's Imprint:** yumurta kuluçkası ve Taşıyıcı'ya göre DC. DC kayıtta sabit.
- **Kısmi:**
  - **Mount Bond (Genç) ve binek bağı:** `katalog-gucler` `ozel.binekBag` Genç, Yetişkin ve Kadim'de bağlı. Ejderha eğitimli
    (kontrollü) binek olur, binen biniciye hattın elementine direnç. Tasarımdaki ek kazanımlar yok (Sigma d20 yeniden atma, Alfa tepkiyle
    müttefik saldırısı…).
  - **Attribute 20 Lock (Yetişkin, Kadim):** yalnız Sigma ve Delta'da aura olarak bağlı. Alfa, Omega ve Gamma'da yok.

### Hatların imzası

| Hat | Element | Tip | Hizalanma | Hareket imzası | Nefes imzası | Attribute 20 Lock |
|---|---|---|---|---|---|---|
| Alfa | gök gürültüsü | deniz ejderi | Lawful Neutral | uçmaz; yüzme 60–90, Amphibious, Sea Camouflage | itme + Prone (+ konsantrasyon kaybı) | yok (tasarım: Far Realm'e +2d10, dostlara AC +2) |
| Omega | nekrotik | kara ejderi | Chaotic Neutral | en hızlı yürüyüş (40–50), tırmanma 30–40 (**yok**) | iyileşme engeli (+ en yüksek can düşüşü) | yok (tasarım: düşenden 25 geçici can) |
| Delta | psişik | Doğu ejderi | Lawful Neutral | kanatsız uçuş 60–100 + süzülme (**çalışır**) | INT save; −1d4/−1d6 zar (+ Stunned, dirençsiz) | **çalışır**: 60 ft düşman Invisible açığa + 1d8 psişik |
| Sigma | parlak | couatl | Chaotic Neutral | uçuş 60–80; Claw yerine Tail Lash | Blinded | **çalışır**: 60 ft dostlar Blinded/Charmed bağışık |
| Gamma | kuvvet | basilisk | True Neutral | uçmaz, yüzmez; Tail Lash | STR save; çekme (+ hız 0, "uçuşu biter") | yok (tasarım: ışınlanma engeli + kuvvet bağışıklığı) |


## Alfa hattı (gök gürültüsü)

### Alphatiny (`alphlet`): Alfa Yavru

- **CR 7** (yeterlilik +3) · Medium (1 altıgen) Dragon · AC 17 · HP 155 · Hız: yürüme 20, yüzme 60 ft
- STR 23 (+6) · DEX 12 (+1) · CON 19 (+4) · INT 12 (+1) · WIS 12 (+1) · CHA 14 (+2)
- Kurtarma: DEX +4 · WIS +4 (diğerleri değiştirici) · Beceri: Perception +7, Stealth +4 · Duyu: Darkvision 120 ft, pasif Algı 17 · Bağışıklık: gök gürültüsü
- Özellikler: Carrier's Imprint (**yok**); Amphibious (**çalışır**: su solur); Sea Camouflage (**yok**: suda Gizlenme avantajı)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 45, hepsi isabet)
  - Bite: +8, erişim 5 ft, 1d10+6 delici + 1d6 gök gürültüsü
  - Claw: +8, erişim 5 ft, 2d8+6 kesici
- **Thunder Breath** (Recharge 5–6; **çalışır**): 30 ft koni, DC 15 CON, 10d8 gök gürültüsü (ort. 45), başarıda yarı; ek: 10 ft itme, Prone (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 5, kazanım %94.

### Alphanair (`alphyr`): Alfa Genç

- **CR 14** (yeterlilik +5) · Large (3 altıgen*) Dragon · AC 19 · HP 200 · Hız: yürüme 30, yüzme 80 ft
- STR 27 (+8) · DEX 12 (+1) · CON 23 (+6) · INT 14 (+2) · WIS 13 (+1) · CHA 17 (+3)
- Kurtarma: DEX +6 · WIS +6 (diğerleri değiştirici) · Beceri: Perception +11, Stealth +6 · Duyu: Darkvision 120 ft, pasif Algı 21 · Bağışıklık: gök gürültüsü
- Özellikler: Carrier's Imprint (**yok**); Amphibious (**çalışır**: su solur); Sea Camouflage (**yok**: suda Gizlenme avantajı); Mount Bond (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 60, hepsi isabet)
  - Bite: +12, erişim 10 ft, 2d10+8 delici + 2d6 gök gürültüsü
  - Claw: +12, erişim 10 ft, 2d8+8 kesici
- **Thunder Breath** (Recharge 5–6; **çalışır**): 60 ft koni, DC 19 CON, 12d8 gök gürültüsü (ort. 54), başarıda yarı; ek: 15 ft itme, Prone (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 10, kazanım %100.

### Alphanite (`alphadrake`): Alfa Yetişkin

- **CR 21** (yeterlilik +7) · Huge (7 altıgen*) Dragon · AC 21 · HP 378 · Hız: yürüme 30, yüzme 90 ft
- STR 30 (+10) · DEX 14 (+2) · CON 27 (+8) · INT 16 (+3) · WIS 15 (+2) · CHA 21 (+5)
- Kurtarma: DEX +9 · WIS +9 (diğerleri değiştirici) · Beceri: Perception +16, Stealth +9 · Duyu: Darkvision 120 ft, pasif Algı 26 · Bağışıklık: gök gürültüsü
- Özellikler: Carrier's Imprint (**yok**); Amphibious (**çalışır**: su solur); Sea Camouflage (**yok**: suda Gizlenme avantajı); Legendary Resistance (3/Day) (**çalışır**); Attribute 20 Lock (**yok**); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 89,5, hepsi isabet)
  - Bite: +15, erişim 15 ft, 3d10+10 delici + 2d6 gök gürültüsü
  - Claw: +15, erişim 15 ft, 4d8+10 kesici
  - Tail (ayrı saldırı): +15, erişim 20 ft, 3d10+10 ezici
- **Thunder Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 22 CON, 13d10 gök gürültüsü (ort. 71,5), başarıda yarı; ek: 30 ft itme, Prone, konsantrasyon kaybı (ek **çalışır**)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1) turda bir: Tail saldırısı ort. 26,5 · Body Sweep (1, turda bir): 10 ft yayılım, DC 22 DEX, 4d8+10 ezici + Prone (ort. 28) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 22 CON, 3d10 gök gürültüsü, başarıda yarı (ort. 16,5)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 71
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 15, kazanım %81.

### Alphazar (`alphawyrm`): Alfa Kadim

- **CR 28** (yeterlilik +8) · Gargantuan (19 altıgen*) Dragon · AC 24 · HP 640 · Hız: yürüme 30, yüzme 90 ft
- STR 30 (+10) · DEX 10 (+0) · CON 30 (+10) · INT 18 (+4) · WIS 17 (+3) · CHA 23 (+6)
- Kurtarma: DEX +8 · WIS +11 (diğerleri değiştirici) · Beceri: Perception +19, Stealth +8 · Duyu: Darkvision 120 ft, pasif Algı 29 · Bağışıklık: gök gürültüsü
- Özellikler: Carrier's Imprint (**yok**); Amphibious (**çalışır**: su solur); Sea Camouflage (**yok**: suda Gizlenme avantajı); Legendary Resistance (4/Day) (**çalışır**); Attribute 20 Lock (**yok**); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 125,5, hepsi isabet)
  - Bite: +18, erişim 15 ft, 5d10+10 delici + 4d6 gök gürültüsü
  - Claw: +18, erişim 15 ft, 6d8+10 kesici
  - Tail (ayrı saldırı): +18, erişim 20 ft, 5d10+10 ezici
- **Thunder Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 26 CON, 18d10 gök gürültüsü (ort. 99), başarıda yarı; ek: 30 ft itme, Prone, konsantrasyon kaybı (ek **çalışır**)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1) turda bir: Tail saldırısı ort. 37,5 · Body Sweep (1, turda bir): 10 ft yayılım, DC 26 DEX, 6d8+10 ezici + Prone (ort. 37) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 26 CON, 5d10 gök gürültüsü, başarıda yarı (ort. 27,5)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 102
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 20, kazanım %60 ⚠ (124, sisli; 125'te geçersiz).

#### Alphazar, kural 127 (`alphazar-hareket-seti` dalı; birleşmedi)

- **Ice Breath** (Thunder Breath yerine; Recharge 5–6; **çalışır**):
  - 90 ft koni, DC 26 CON, 18d10 soğuk (ort. 99), başarıda yarı.
  - Ek: hız ejderhanın sonraki turunun başına dek yarı.
  - Yapay zekâ ≥ 2 hedefte nefesi önce kullanır.
- **Dal** (bonus eylem, kural 126+; **çalışır**): derin suda yüzeydeyken, eylemini kullandıktan sonra 5 ft dalar.
  - Erişimdeki düşman tepkisiyle Athletics DC 18 yakalarsa dalış iptal olur.
  - 127'de yakın dövüş saldırısı yaptığı tur dalış zorunlu.
- **Su altı (127, genel kural):**
  - Batık Alphazar'a yalnız batık saldırgan yakın dövüş yapabilir.
  - Batık yaratığa gelen her hasar yarı.
- Thunder bağışıklığı, Bite gök gürültüsü eki ve gök gürültüsü Elemental Pulse aynen.
- **Ölçüm (127):** kazanım %20 (18 / 22), seviye 20; 126'da %96 (`DENGE.md` ALPHAZAR-HAREKET-SETI).


## Omega hattı (nekrotik)

### Omegatiny (`omeglet`): Omega Yavru

- **CR 10** (yeterlilik +4) · Medium (1 altıgen) Dragon · AC 18 · HP 178 · Hız: yürüme 40, tırmanma 30 (**yok**: motorda tırmanma hızı yok) ft
- STR 19 (+4) · DEX 12 (+1) · CON 21 (+5) · INT 12 (+1) · WIS 12 (+1) · CHA 16 (+3)
- Kurtarma: DEX +5 · WIS +5 (diğerleri değiştirici) · Beceri: Perception +9, Stealth +5 · Duyu: Darkvision 120 ft, pasif Algı 19 · Bağışıklık: nekrotik
- Özellikler: Carrier's Imprint (**yok**)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 51,5, hepsi isabet)
  - Bite: +10, erişim 5 ft, 1d10+4 delici + 2d6 nekrotik
  - Claw: +10, erişim 5 ft, 3d8+4 kesici
- **Necrotic Breath** (Recharge 5–6; **çalışır**): 30 ft koni, DC 17 CON, 12d8 nekrotik (ort. 54), başarıda yarı; ek: 1 tur iyileşemez (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 7, kazanım %97.

### Omeganair (`omegyr`): Omega Genç

- **CR 16** (yeterlilik +5) · Large (3 altıgen*) Dragon · AC 19 · HP 230 · Hız: yürüme 40, tırmanma 40 (**yok**: motorda tırmanma hızı yok) ft
- STR 23 (+6) · DEX 12 (+1) · CON 25 (+7) · INT 14 (+2) · WIS 13 (+1) · CHA 19 (+4)
- Kurtarma: DEX +6 · WIS +6 (diğerleri değiştirici) · Beceri: Perception +11, Stealth +6 · Duyu: Darkvision 120 ft, pasif Algı 21 · Bağışıklık: nekrotik
- Özellikler: Carrier's Imprint (**yok**); Mount Bond (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 65, hepsi isabet)
  - Bite: +13, erişim 10 ft, 3d10+6 delici + 1d6 nekrotik
  - Claw: +13, erişim 10 ft, 3d8+6 kesici
- **Necrotic Breath** (Recharge 5–6; **çalışır**): 60 ft koni, DC 20 CON, 13d8 nekrotik (ort. 58,5), başarıda yarı; ek: 1 tur iyileşemez (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 12, kazanım %100.

### Omeganite (`omegadrake`): Omega Yetişkin

- **CR 22** (yeterlilik +7) · Huge (7 altıgen*) Dragon · AC 21 · HP 420 · Hız: yürüme 50, tırmanma 40 (**yok**: motorda tırmanma hızı yok) ft
- STR 27 (+8) · DEX 14 (+2) · CON 29 (+9) · INT 16 (+3) · WIS 15 (+2) · CHA 23 (+6)
- Kurtarma: DEX +9 · WIS +9 (diğerleri değiştirici) · Beceri: Perception +16, Stealth +9 · Duyu: Darkvision 120 ft, pasif Algı 26 · Bağışıklık: nekrotik
- Özellikler: Carrier's Imprint (**yok**); Legendary Resistance (3/Day) (**çalışır**); Attribute 20 Lock (**yok**); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 94, hepsi isabet)
  - Bite: +15, erişim 15 ft, 3d10+8 delici + 5d6 nekrotik
  - Claw: +15, erişim 15 ft, 4d8+8 kesici
  - Tail (ayrı saldırı): +15, erişim 20 ft, 3d10+8 ezici
- **Necrotic Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 22 CON, 14d10 nekrotik (ort. 77), başarıda yarı; ek: 1 tur iyileşemez, en yüksek can alınan hasar kadar düşer (ek **çalışır**)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1): Tail saldırısı ort. 24,5 · Body Sweep (1, turda bir): 10 ft yayılım, DC 22 DEX, 4d8+8 ezici + Prone (ort. 26) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 22 CON, 4d10 nekrotik, başarıda yarı (ort. 22)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 72,5; en çok 3 × Tail ort. 73,5
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 15, kazanım %61 ⚠ eski parti.

### Omegazar (`omegawyrm`): Omega Kadim

- **CR 26** (yeterlilik +8) · Gargantuan (19 altıgen*) Dragon · AC 23 · HP 585 · Hız: yürüme 50, tırmanma 40 (**yok**: motorda tırmanma hızı yok) ft
- STR 30 (+10) · DEX 10 (+0) · CON 30 (+10) · INT 18 (+4) · WIS 17 (+3) · CHA 25 (+7)
- Kurtarma: DEX +8 · WIS +11 (diğerleri değiştirici) · Beceri: Perception +19, Stealth +8 · Duyu: Darkvision 120 ft, pasif Algı 29 · Bağışıklık: nekrotik
- Özellikler: Carrier's Imprint (**yok**); Legendary Resistance (4/Day) (**çalışır**); Attribute 20 Lock (**yok**); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 114,5, hepsi isabet)
  - Bite: +18, erişim 15 ft, 4d10+10 delici + 5d6 nekrotik
  - Claw: +18, erişim 15 ft, 5d8+10 kesici
  - Tail (ayrı saldırı): +18, erişim 20 ft, 4d10+10 ezici
- **Necrotic Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 25 CON, 17d10 nekrotik (ort. 93,5), başarıda yarı; ek: 1 tur iyileşemez, en yüksek can alınan hasar kadar düşer (ek **çalışır**)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1): Tail saldırısı ort. 32 · Body Sweep (1, turda bir): 10 ft yayılım, DC 25 DEX, 5d8+10 ezici + Prone (ort. 32,5) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 25 CON, 4d10 nekrotik, başarıda yarı (ort. 22)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 86,5; en çok 3 × Tail ort. 96
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 20, kazanım %59 ⚠ eski parti.


## Delta hattı (psişik)

### Deltatiny (`deltlet`): Delta Yavru

- **CR 10** (yeterlilik +4) · Medium (1 altıgen) Dragon · AC 18 · HP 178 · Hız: yürüme 30, uçma 60 (süzülme) ft
- STR 19 (+4) · DEX 12 (+1) · CON 17 (+3) · INT 16 (+3) · WIS 14 (+2) · CHA 14 (+2)
- Kurtarma: DEX +5 · WIS +6 (diğerleri değiştirici) · Beceri: Perception +10, Stealth +5 · Duyu: Darkvision 120 ft, pasif Algı 20 · Bağışıklık: psişik
- Özellikler: Carrier's Imprint (**yok**); Wingless Flight (**çalışır**: uçuş + süzülme)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 51,5, hepsi isabet)
  - Bite: +10, erişim 5 ft, 1d10+4 delici + 2d6 psişik
  - Claw: +10, erişim 5 ft, 3d8+4 kesici
- **Psychic Breath** (Recharge 5–6; **çalışır**): 30 ft koni, DC 17 INT, 12d8 psişik (ort. 54), başarıda yarı; ek: 1 tur saldırı/save/kontrol −1d4 (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 7, kazanım %99.

### Deltanair (`deltyr`): Delta Genç

- **CR 17** (yeterlilik +6) · Large (3 altıgen*) Dragon · AC 19 · HP 250 · Hız: yürüme 30, uçma 80 (süzülme) ft
- STR 23 (+6) · DEX 12 (+1) · CON 21 (+5) · INT 18 (+4) · WIS 15 (+2) · CHA 17 (+3)
- Kurtarma: DEX +7 · WIS +8 (diğerleri değiştirici) · Beceri: Perception +14, Stealth +7 · Duyu: Darkvision 120 ft, pasif Algı 24 · Bağışıklık: psişik
- Özellikler: Carrier's Imprint (**yok**); Wingless Flight (**çalışır**: uçuş + süzülme); Mount Bond (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 66,5, hepsi isabet)
  - Bite: +14, erişim 10 ft, 2d10+6 delici + 3d6 psişik
  - Claw: +14, erişim 10 ft, 3d8+6 kesici
- **Psychic Breath** (Recharge 5–6; **çalışır**): 60 ft koni, DC 21 INT, 14d8 psişik (ort. 63), başarıda yarı; ek: 1 tur saldırı/save/kontrol −1d6 (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 12, kazanım %98.

### Deltanite (`deltadrake`): Delta Yetişkin

- **CR 20** (yeterlilik +6) · Huge (7 altıgen*) Dragon · AC 20 · HP 335 · Hız: yürüme 30, uçma 100 (süzülme) ft
- STR 27 (+8) · DEX 14 (+2) · CON 25 (+7) · INT 20 (+5) · WIS 17 (+3) · CHA 21 (+5)
- Kurtarma: DEX +8 · WIS +9 (diğerleri değiştirici) · Beceri: Perception +15, Stealth +8 · Duyu: Darkvision 120 ft, pasif Algı 25 · Bağışıklık: psişik
- Özellikler: Carrier's Imprint (**yok**); Wingless Flight (**çalışır**: uçuş + süzülme); Legendary Resistance (3/Day) (**çalışır**); Attribute 20 Lock (**çalışır**: 60 ft düşman tur başı Invisible açığa + 1d8 psişik); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 87, hepsi isabet)
  - Bite: +14, erişim 15 ft, 3d10+8 delici + 3d6 psişik
  - Claw: +14, erişim 15 ft, 4d8+8 kesici
  - Tail (ayrı saldırı): +14, erişim 20 ft, 3d10+8 ezici
- **Psychic Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 21 INT, 12d10 psişik (ort. 66), başarıda yarı; ek: 1 tur Stunned, 1 tur dirençleri yok (ek **çalışır**)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1): Tail saldırısı ort. 24,5 · Body Sweep (1, turda bir): 10 ft yayılım, DC 21 DEX, 4d8+8 ezici + Prone (ort. 26) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 21 CON, 3d10 psişik, başarıda yarı (ort. 16,5)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 67; en çok 3 × Tail ort. 73,5
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 15, kazanım %60 ⚠ eski parti.

### Deltazar (`deltawyrm`): Delta Kadim

- **CR 24** (yeterlilik +7) · Gargantuan (19 altıgen*) Dragon · AC 22 · HP 525 · Hız: yürüme 30, uçma 100 (süzülme) ft
- STR 30 (+10) · DEX 10 (+0) · CON 29 (+9) · INT 22 (+6) · WIS 19 (+4) · CHA 23 (+6)
- Kurtarma: DEX +7 · WIS +11 (diğerleri değiştirici) · Beceri: Perception +18, Stealth +7 · Duyu: Darkvision 120 ft, pasif Algı 28 · Bağışıklık: psişik
- Özellikler: Carrier's Imprint (**yok**); Wingless Flight (**çalışır**: uçuş + süzülme); Legendary Resistance (4/Day) (**çalışır**); Attribute 20 Lock (**çalışır**: 60 ft düşman tur başı Invisible açığa + 1d8 psişik); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Claw (ort. 102, hepsi isabet)
  - Bite: +17, erişim 15 ft, 3d10+10 delici + 3d6 psişik
  - Claw: +17, erişim 15 ft, 5d8+10 kesici
  - Tail (ayrı saldırı): +17, erişim 20 ft, 3d10+10 ezici
- **Psychic Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 24 INT, 16d10 psişik (ort. 88), başarıda yarı; ek: 1 tur Stunned, 1 tur dirençleri yok (ek **çalışır**)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1): Tail saldırısı ort. 26,5 · Body Sweep (1, turda bir): 10 ft yayılım, DC 24 DEX, 5d8+10 ezici + Prone (ort. 32,5) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 24 CON, 4d10 psişik, başarıda yarı (ort. 22)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 81; en çok 3 × Tail ort. 79,5
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 20, kazanım %46 ⚠ eski parti.


## Sigma hattı (parlak)

### Sigmatiny (`sigmlet`): Sigma Yavru

- **CR 9** (yeterlilik +4) · Medium (1 altıgen) Dragon · AC 18 · HP 159 · Hız: yürüme 30, uçma 60 ft
- STR 19 (+4) · DEX 14 (+2) · CON 17 (+3) · INT 12 (+1) · WIS 12 (+1) · CHA 18 (+4)
- Kurtarma: DEX +6 · WIS +5 (diğerleri değiştirici) · Beceri: Perception +9, Stealth +6 · Duyu: Darkvision 120 ft, pasif Algı 19 · Bağışıklık: parlak
- Özellikler: Carrier's Imprint (**yok**)
- **Multiattack** (**çalışır**): 1 Bite + 2 Tail Lash (ort. 50, hepsi isabet)
  - Bite: +9, erişim 5 ft, 3d10+4 delici + 1d6 parlak
  - Tail Lash: +9, erişim 5 ft, 2d8+4 kesici
- **Radiant Breath** (Recharge 5–6; **çalışır**): 30 ft koni, DC 16 CON, 11d8 parlak (ort. 49,5), başarıda yarı; ek: 1 tur Blinded (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 7, kazanım %97.

### Sigmanair (`sigmyr`): Sigma Genç

- **CR 15** (yeterlilik +5) · Large (3 altıgen*) Dragon · AC 19 · HP 210 · Hız: yürüme 40, uçma 80 ft
- STR 23 (+6) · DEX 14 (+2) · CON 21 (+5) · INT 14 (+2) · WIS 13 (+1) · CHA 21 (+5)
- Kurtarma: DEX +7 · WIS +6 (diğerleri değiştirici) · Beceri: Perception +11, Stealth +7 · Duyu: Darkvision 120 ft, pasif Algı 21 · Bağışıklık: parlak
- Özellikler: Carrier's Imprint (**yok**); Mount Bond (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Tail Lash (ort. 63, hepsi isabet)
  - Bite: +12, erişim 10 ft, 2d10+6 delici + 2d6 parlak
  - Tail Lash: +12, erişim 10 ft, 3d8+6 kesici
- **Radiant Breath** (Recharge 5–6; **çalışır**): 60 ft koni, DC 19 CON, 13d8 parlak (ort. 58,5), başarıda yarı; ek: 1 tur Blinded (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 12, kazanım %98.

### Sigmanite (`sigmadrake`): Sigma Yetişkin

- **CR 22** (yeterlilik +7) · Huge (7 altıgen*) Dragon · AC 21 · HP 420 · Hız: yürüme 40, uçma 80 ft
- STR 27 (+8) · DEX 16 (+3) · CON 25 (+7) · INT 16 (+3) · WIS 15 (+2) · CHA 25 (+7)
- Kurtarma: DEX +10 · WIS +9 (diğerleri değiştirici) · Beceri: Perception +16, Stealth +10 · Duyu: Darkvision 120 ft, pasif Algı 26 · Bağışıklık: parlak
- Özellikler: Carrier's Imprint (**yok**); Legendary Resistance (3/Day) (**çalışır**); Attribute 20 Lock (**çalışır**: 60 ft dostlar Blinded/Charmed bağışık); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Tail Lash (ort. 94, hepsi isabet)
  - Bite: +15, erişim 15 ft, 3d10+8 delici + 5d6 parlak
  - Tail Lash: +15, erişim 15 ft, 4d8+8 kesici
  - Tail (ayrı saldırı): +15, erişim 20 ft, 3d10+8 ezici
- **Radiant Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 22 CON, 14d10 parlak (ort. 77), başarıda yarı; ek: 1 tur Blinded (ek **çalışır**)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1): Tail saldırısı ort. 24,5 · Wing Buffet (1, turda bir): 10 ft yayılım, DC 22 DEX, 4d8+8 ezici + Prone (ort. 26) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 22 CON, 4d10 parlak, başarıda yarı (ort. 22)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 72,5; en çok 3 × Tail ort. 73,5
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 15, kazanım %53 ⚠ eski parti.

### Sigmazar (`sigmawyrm`): Sigma Kadim

- **CR 26** (yeterlilik +8) · Gargantuan (19 altıgen*) Dragon · AC 23 · HP 585 · Hız: yürüme 40, uçma 80 ft
- STR 30 (+10) · DEX 12 (+1) · CON 29 (+9) · INT 18 (+4) · WIS 17 (+3) · CHA 27 (+8)
- Kurtarma: DEX +9 · WIS +11 (diğerleri değiştirici) · Beceri: Perception +19, Stealth +9 · Duyu: Darkvision 120 ft, pasif Algı 29 · Bağışıklık: parlak
- Özellikler: Carrier's Imprint (**yok**); Legendary Resistance (4/Day) (**çalışır**); Attribute 20 Lock (**çalışır**: 60 ft dostlar Blinded/Charmed bağışık); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Tail Lash (ort. 114,5, hepsi isabet)
  - Bite: +18, erişim 15 ft, 4d10+10 delici + 5d6 parlak
  - Tail Lash: +18, erişim 15 ft, 5d8+10 kesici
  - Tail (ayrı saldırı): +18, erişim 20 ft, 4d10+10 ezici
- **Radiant Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 25 CON, 17d10 parlak (ort. 93,5), başarıda yarı; ek: 1 tur Blinded (ek **çalışır**)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1): Tail saldırısı ort. 32 · Wing Buffet (1, turda bir): 10 ft yayılım, DC 25 DEX, 5d8+10 ezici + Prone (ort. 32,5) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 25 CON, 4d10 parlak, başarıda yarı (ort. 22)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 86,5; en çok 3 × Tail ort. 96
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 20, kazanım %51 ⚠ eski parti.


## Gamma hattı (kuvvet)

### Gammatiny (`gamlet`): Gamma Yavru

- **CR 11** (yeterlilik +4) · Medium (1 altıgen) Dragon · AC 18 · HP 182 · Hız: yürüme 30 ft
- STR 19 (+4) · DEX 12 (+1) · CON 17 (+3) · INT 14 (+2) · WIS 16 (+3) · CHA 14 (+2)
- Kurtarma: DEX +5 · WIS +7 (diğerleri değiştirici) · Beceri: Perception +11, Stealth +5 · Duyu: Darkvision 120 ft, pasif Algı 21 · Bağışıklık: kuvvet
- Özellikler: Carrier's Imprint (**yok**)
- **Multiattack** (**çalışır**): 1 Bite + 2 Tail Lash (ort. 53,5, hepsi isabet)
  - Bite: +10, erişim 5 ft, 2d10+4 delici + 1d6 kuvvet
  - Tail Lash: +10, erişim 5 ft, 3d8+4 kesici
- **Force Breath** (Recharge 5–6; **çalışır**): 30 ft koni, DC 17 STR, 12d8 kuvvet (ort. 54), başarıda yarı; ek: 10 ft çekme (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 5, kazanım %64 ⚠ eski parti.

### Gammanair (`gammyr`): Gamma Genç

- **CR 19** (yeterlilik +6) · Large (3 altıgen*) Dragon · AC 20 · HP 307 · Hız: yürüme 40 ft
- STR 23 (+6) · DEX 12 (+1) · CON 21 (+5) · INT 16 (+3) · WIS 17 (+3) · CHA 17 (+3)
- Kurtarma: DEX +7 · WIS +9 (diğerleri değiştirici) · Beceri: Perception +15, Stealth +7 · Duyu: Darkvision 120 ft, pasif Algı 25 · Bağışıklık: kuvvet
- Özellikler: Carrier's Imprint (**yok**); Mount Bond (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Tail Lash (ort. 72, hepsi isabet)
  - Bite: +14, erişim 10 ft, 3d10+6 delici + 3d6 kuvvet
  - Tail Lash: +14, erişim 10 ft, 3d8+6 kesici
- **Force Breath** (Recharge 5–6; **çalışır**): 60 ft koni, DC 21 STR, 14d8 kuvvet (ort. 63), başarıda yarı; ek: 15 ft çekme, hız 0 (ejderhanın sonraki turuna dek) (ek **çalışır**)
- Efsanevi eylem ve Legendary Resistance yok.
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 10, kazanım %62 ⚠ eski parti.

### Gammanite (`gammadrake`): Gamma Yetişkin

- **CR 20** (yeterlilik +6) · Huge (7 altıgen*) Dragon · AC 20 · HP 335 · Hız: yürüme 40 ft
- STR 27 (+8) · DEX 14 (+2) · CON 25 (+7) · INT 18 (+4) · WIS 19 (+4) · CHA 21 (+5)
- Kurtarma: DEX +8 · WIS +10 (diğerleri değiştirici) · Beceri: Perception +16, Stealth +8 · Duyu: Darkvision 120 ft, pasif Algı 26 · Bağışıklık: kuvvet
- Özellikler: Carrier's Imprint (**yok**); Legendary Resistance (3/Day) (**çalışır**); Attribute 20 Lock (**yok**); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Tail Lash (ort. 87, hepsi isabet)
  - Bite: +14, erişim 15 ft, 3d10+8 delici + 3d6 kuvvet
  - Tail Lash: +14, erişim 15 ft, 4d8+8 kesici
  - Tail (ayrı saldırı): +14, erişim 20 ft, 3d10+8 ezici
- **Force Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 21 STR, 12d10 kuvvet (ort. 66), başarıda yarı; ek: 30 ft çekme, Prone, hız 0 (ejderhanın sonraki turuna dek) (**kısmi**: "uçuşu biter" Prone ile yaklaşık)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1) turda bir: Tail saldırısı ort. 24,5 · Body Sweep (1, turda bir): 10 ft yayılım, DC 21 DEX, 4d8+8 ezici + Prone (ort. 26) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 21 CON, 3d10 kuvvet, başarıda yarı (ort. 16,5)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 67
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 15, kazanım %62 ⚠ eski parti.

### Gammazar (`gammawyrm`): Gamma Kadim

- **CR 26** (yeterlilik +8) · Gargantuan (19 altıgen*) Dragon · AC 23 · HP 585 · Hız: yürüme 40 ft
- STR 30 (+10) · DEX 10 (+0) · CON 29 (+9) · INT 20 (+5) · WIS 21 (+5) · CHA 23 (+6)
- Kurtarma: DEX +8 · WIS +13 (diğerleri değiştirici) · Beceri: Perception +21, Stealth +8 · Duyu: Darkvision 120 ft, pasif Algı 31 · Bağışıklık: kuvvet
- Özellikler: Carrier's Imprint (**yok**); Legendary Resistance (4/Day) (**çalışır**); Attribute 20 Lock (**yok**); binek bağı (**kısmi**: eğitimli binek + biniciye direnç)
- **Multiattack** (**çalışır**): 1 Bite + 2 Tail Lash (ort. 114,5, hepsi isabet)
  - Bite: +18, erişim 15 ft, 4d10+10 delici + 5d6 kuvvet
  - Tail Lash: +18, erişim 15 ft, 5d8+10 kesici
  - Tail (ayrı saldırı): +18, erişim 20 ft, 4d10+10 ezici
- **Force Breath** (Recharge 5–6; **çalışır**): 90 ft koni, DC 25 STR, 17d10 kuvvet (ort. 93,5), başarıda yarı; ek: 30 ft çekme, Prone, hız 0 (ejderhanın sonraki turuna dek) (**kısmi**: "uçuşu biter" Prone ile yaklaşık)
- **Efsanevi** (3 hak/tur; **çalışır**): Tail (1) turda bir: Tail saldırısı ort. 32 · Body Sweep (1, turda bir): 10 ft yayılım, DC 25 DEX, 5d8+10 ezici + Prone (ort. 32,5) · Elemental Pulse (1, turda bir): 20 ft yayılım, DC 25 CON, 4d10 kuvvet, başarıda yarı (ort. 22)
  - Tur başına efsanevi hasar: üç farklı eylem ort. 86,5
- Bonus eylem, tepki, in olayı: yok.
- **Son ölçüm:** parti seviyesi 20, kazanım %55.

## Kadim evreleri: karşılaştırma

- **Efsanevi hasar:** her eylem ortalama, hepsi isabet ya da save başarısız.
- **Motorda eksik:**
  - **Yok:** Carrier's Imprint, Sea Camouflage, tırmanma hızı, bağlanmamış Attribute 20 Lock.
  - **Kısmi:** binek bağı, "uçuşu biter" yaklaşığı, çok altıgen boy.

| Kadim | AC | HP | Tur hasarı (Multiattack) | Nefes (90 ft koni, Recharge 5–6) | LR | Efsanevi eylem (hak) | Efsanevi hasar/tur | Özel eylem ve özellikler | Eksik (yok + kısmi) | Son ölçüm |
|---|---|---|---|---|---|---|---|---|---|---|
| Alphazar | 24 | 640 | 125,5 | 18d10 gök gürültüsü (ort. 99), DC 26 CON; 30 ft itme, Prone, konsantrasyon kaybı | 4 | 3 (3/tur) | 102 | Body Sweep, Elemental Pulse; Amphibious, Sea Camouflage; 127: Ice Breath + Dal | 5 (3 yok + 2 kısmi) | %60 ⚠ (124, sisli; 125'te geçersiz) |
| Omegazar | 23 | 585 | 114,5 | 17d10 nekrotik (ort. 93,5), DC 25 CON; 1 tur iyileşemez, en yüksek can alınan hasar kadar düşer | 4 | 3 (3/tur) | 86,5 (3 × Tail: 96) | Body Sweep, Elemental Pulse; nefeste en yüksek can düşüşü | 5 (3 yok + 2 kısmi) | %59 ⚠ eski parti |
| Deltazar | 22 | 525 | 102 | 16d10 psişik (ort. 88), DC 24 INT; 1 tur Stunned, 1 tur dirençleri yok | 4 | 3 (3/tur) | 81 | Body Sweep, Elemental Pulse; uçuş + süzülme; INT aurası | 3 (1 yok + 2 kısmi) | %46 ⚠ eski parti |
| Sigmazar | 23 | 585 | 114,5 | 17d10 parlak (ort. 93,5), DC 25 CON; 1 tur Blinded | 4 | 3 (3/tur) | 86,5 (3 × Tail: 96) | Wing Buffet, Elemental Pulse; uçuş; CHA aurası | 3 (1 yok + 2 kısmi) | %51 ⚠ eski parti |
| Gammazar | 23 | 585 | 114,5 | 17d10 kuvvet (ort. 93,5), DC 25 STR; 30 ft çekme, Prone, hız 0 (ejderhanın sonraki turuna dek) | 4 | 3 (3/tur) | 86,5 | Body Sweep, Elemental Pulse; turda bir Tail | 5 (2 yok + 3 kısmi) | %55 |
