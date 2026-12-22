# KARA-MALEK-KAGIT: Malek'in yedi hâli (taslak)

2026-12-22. Kural sürümü ve kayıt sürümü değişmedi. Yapay zekâ koduna, `data/monsters.json`'a, mevcut sim partilerine ve Mora/Tarvok/Hex kâğıtlarına dokunulmadı.
Hepsi taslaktır, son kararı kullanıcı verir.

**Durum:** yedi kâğıt oyunda ve taze partiye göre ayarlı. Dinlenmesiz zincirin hedef eğrisi **tutmadı, karar bekliyor** (bölüm 4).

## 1. Taze partiye karşı sonuç

Parti: `boss-hedef-buyulu` (Mora ölçümünün 4 kişilik 20. seviye partisi, Longsword yerine Longsword +1). Harita Çöl, gündüz; Normal; eşliksiz. Altı hâl 40'ar savaş (tur sınırı 60), Kara 100 savaş (tur sınırı 40).

| Kademe | Hâl | Savaş | Kazanma % | Hedef % | Tur | Bitmeyen | Ölen + 0 HP | Boss canı (can eki) | Faz 2 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Azurit | 40 | 98 | ≈ 90 | 9,3 | 0 | 0,18 | 339 (168) | 20d10 |
| 2 | Kızıl | 40 | 85 | ≈ 90 | 10,3 | 0 | 0,86 | 350 (168) | 20d10 |
| 3 | Yeşim | 40 | 90 | ≈ 90 | 11,3 | 1 | 0,40 | 371 (168) | 20d10 |
| 4 | Altın | 40 | 90 | ≈ 90 | 10,0 | 0 | 0,65 | 353 (168) | 20d10 |
| 5 | Ak | 40 | 85 | ≈ 90 | 9,8 | 0 | 0,85 | 353 (168) | 20d10 |
| 6 | Mor | 40 | 85 | ≈ 90 | 16,9 | 1 | 0,70 | 353 (168) | 20d10 |
| 7 | Kara | 100 | **21** | 20 (14–26) | 23,3 | **32** | 3,28 | 485 (300) | 20d10 |

- 40 savaşta %90'ın belirsizliği yaklaşık ±9 puan; altı hâl ayırt edilebilir düzeyde farklı değil.
- **Kara'nın %21'i kesin değil:** 100 savaşın 21'ini parti, 47'sini Kara kazandı, 32'si 40 turda bitmedi ve partiye kayıp sayıldı. Yalnız biten savaşlarda oran %31. Bölüm 3'teki kilit düzelirse Kara yeniden ölçülmeli.
- **Sürüm:** ölçümler kural sürümü 164'te. 166 ile denenen iki Ak savaşı aynı, bir Kara savaşı farklı çıktı (görev sırasında birlesik 166'ya geçti). Kara'nın oranı 166'da ayrıca kontrol edilecek.
- Kara'nın can eki 500'den 300'e indi: 500 ile 29 savaşta 3 galibiyet vardı.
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

## 3. Kara Malek'in bitmeyen savaşları

32 bitmeyen savaşın **32'sinde de** üç kişi düşmüş, tek kişi ayakta kalmış. Dökümü alınan beş savaşta (tohum 1, 2, 3, 7, 11) bu kişi hep Bor (Fighter).

**Bor neden hasar veremiyor?**
- Tek büyülü silahı kılıcı. Kara her turda onun turundan sonra 30 ft ışınlanıyor, sonra yürüyerek uzaklaşıyor; Bor yetişemeyip büyüsüz cirit atıyor. Üç dökümde 224 saldırının tamamı cirit, isabet eden 198'i bağışıklıktan 0 hasar.
- Yapay zekâ bu bağışıklığı görmüyor: 0 hasar verecek ciriti tekrar tekrar seçiyor.
- Diğer iki dökümde Kara kılıç menzilinde duruyor ama Bor hızı bitene kadar iki altıgen arasında gidip geliyor. Çoğu tur hiç vurmuyor, vurduğunda bir kez vuruyor. Simülasyonun turda 12 komut sınırı asıl neden değil: sınır 40 iken aynı 40 savaşın yine 11'i bitmedi (12 iken de 11).

**Kara neden bitiremiyor?**
- Slotları bitiyor. Kalan tek saldırısı Chill Touch, SRD 5.2.1'de dokunma büyüsü. Kendi ışınlanması onu uzaklaştırdığı için bir tur koşup bir tur vuruyor, üstelik çoğu zaman dezavantajla.
- Bor (AC 19) Survivor ile her tur 10 can alıyor. Gelen ve giden hasar dengeleniyor: beş dökümde Bor'un canı 40–100 arasında, Kara'nınki sabit.

**Gerçek oyunda** cirit yerine kılıçla kovalayan bir oyuncu bu savaşı bitirebilir, ama slotsuz Kara karşısında uzun bir kovalamaca olur. İki tarafı da yapay zekâ oynarsa savaş sonsuza gider.

**Öneriler (uygulanmadı):**
1. Kâğıt (kod gerekmez): Kara'ya menzilli bir necrotic cantrip yerine geçecek güç. En basiti Kor Karası Işın'ı güçlendirmek (3d8 → 5d8) ya da Warlock 3'ten Eldritch Blast almak. Savaş kilitlenmek yerine Kara'nın galibiyetiyle biter.
2. Kâğıt: Kayma'yı yalnız Kara yakın dövüşte tehdit altındayken anlamlı kılacak menzil kısıtı (30 ft → 15 ft) kovalamacayı kısaltır.
3. Yapay zekâ kodu (**uygulandı**, YZ-BAGISIKLIK, kural sürümü 170; boş saldırı ve geri dönüş bitti ama bitmeyen savaş azalmadı, DENGE.md): 0 hasar verecek saldırı aday olmasın; aynı turda bırakılan altıgene geri dönülmesin. İkisi de Kara'ya özgü değil, büyüsüz silaha bağışık her düşmanda işler.
4. Ölçüm partisi: Bor'a +1 cirit. Görev dosyası "kendi silahının +1 sürümü" dediği için eklenmedi; kullanıcı kararı.

Önerim 1 ve 3; sonra Kara yeniden ölçülmeli.

## 4. Zincir: karar bekliyor

Hedef (birikimli): 90/80/70/50/40/30. Üç ayar düğmesiyle (can eki, Faz 2 canı, efsanevi çarpan) bu eğriye ulaşılamıyor.
- **1. kademe** taze değerlerle tutuyor: Azurit 46/48.
- **2. kademe** tutmuyor: Kızıl, can eki 30 / Faz 2 6d10 / çarpan 0,7 ile koşullu %35; düğmeler en alttayken (1 / 1d4 / 0,1) %75. Hedef %89.
- **Düğmeler bütün kademelerde en altta**, dinlenmesiz 24 zincir:

| Savaştan sonra | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Hedef (birikimli %) | 90 | 80 | 70 | 50 | 40 | 30 |
| Ölçülen (birikimli %) | 100 | 88 | 33 | 13 | 0 | 0 |
| Varışta parti canı % | 100 | 83 | 61 | 37 | 11 | – |
| Varışta 5+ slot | 18,0 | 14,4 | 8,7 | 0,9 | 0,0 | – |
| Varışta 7+ slot | 8,0 | 4,7 | 2,3 | 0,0 | 0,0 | – |

**Neden:** parti yapay zekâsı kaynaklarını erken harcıyor. İlk savaşta 7+ slotlarının 3,3'ünü kullanıyor, 4. savaşa hiç 7+ slotla varmıyor. Parti tarafında veriden açılabilen bir "sona sakla" ayarı yok (`bossProfili.yz.kaynak` yalnız düşmana işler). Gerçek oyuncu daha idareli oynar, bu yüzden eğri oyuncular için olduğundan karamsardır.

Seçeneklerin karşılaştırma tablosu (dinlenme, tutumlu parti, parça gücü) ayrı ölçülüyor. Şunlar da zincir kararından sonra ölçülecek, çünkü zincirin son hâline bağlı: 100 başlangıçlık zincir, ters sıra, 6 kişilik parti, Legendary eşyalı parti ve büyülü silahsız parti.

## 5. Çekirdek güçleri

| Güç | Durum | Nasıl kuruldu, ne eksik |
|---|---|---|
| Üç Tepki | kısmi | Her yaratığın turunda en çok bir tepki. "Turda en çok üç" sınırı motorda yok; ölçümde en çok 5 görüldü. |
| Yakan Söz | kısmi | Efsanevi eylem (turda bir). Kâğıtta eylem taşıyıcısı yok; ölenin Zombie olarak kalkması planlı. |
| Sözü Kesen | planlı | Slotsuz Counterspell ve karşı hasar için taşıyıcı yok. Ak ve Kara kendi Counterspell'ini slotla yapar. |
| Kayma | kısmi | Bonus eylem yerine efsanevi eylem. |
| Geri Tepen Kabuk | kısmi | Yalnız yakın vuruşta 4d6, tepki harcamaz; menzilli isabet ve ışınlanma planlı. |
| Fısıltı Seli | kısmi | Recharge 5–6 yerine efsanevi eylem (turda bir). |
| Felç Eden Dokunuş | kısmi | Büyü saldırısı yerine CON kurtarması. |

Yaratık türü Humanoid kaldı: kâğıt düşmana Undead verecek alan yok.

## 6. Kullanım sayımı (savaş başına; altı hâl 40, Kara 100 savaş)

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

- **Çekirdek güçleri:** Yakan Söz Kızıl'da 9,7, Kara'da 8,6; Fısıltı Seli Mor'da 16,8, Kara'da 5,2; Felç Eden Dokunuş Azurit'te 5,4, Kara'da 0,4 (100 savaşın 18'inde; Kara yakına girmiyor).
- **Açılış koruması** (Mirror Image) savaş başı etkisidir, slot harcamaz. 3–5. seviye slotların çoğu Counterspell'e gidiyor.
- **Hiç kullanılmayan büyüler:** Kara Time Stop, Yeşim Storm of Vengeance, Azurit Haste, Ak Wall of Force. Dördü de öncelik listesinde. Time Stop, Haste ve Wall of Force'ta öncelik eki işlemiyor, çünkü ek yalnız düşmana doğrudan etki veren büyüye veriliyor. Storm of Vengeance'ta yapay zekâ 9. seviye slotu her savaşta Insect Plague'e harcıyor. Neden yapay zekâ kodu, dokunulmadı.
- **Kara'ya karşı büyücüler:** Cleric ve Wizard 7+ slotla büyü yapabiliyor (ikisi birlikte savaşta 3,1 slot), ama bossa giden hasarın yalnız %16'sı onlardan (Cleric %10, Wizard %6). Hasarın %73'ü +1 silahlı Rogue'dan (Sela), %8'i Fighter'dan (Bor). Yani Kara savaşını büyücüler değil Rogue belirliyor; Sela düşünce savaş kazanılamıyor. Slot bitince çoğunlukla yürüyor, turu geçiyor ya da koşuyorlar; sonra dosta iyileştirme.

## 7. Öneri

- **Hazır:** Azurit, Kızıl, Yeşim, Altın, Ak, Mor (taze partiye göre).
- **Yeniden bakılmalı:** Kara. Gücü hedefte ama savaş üçte bir oranında kilitleniyor (bölüm 3). Time Stop da kullanılmadığı için "zamanı durdurur" tarifi oyunda görünmüyor.
- **Ak** savunmacı tarifinden sapıyor: rolü `hasarci`, partiyi duvarla bölmüyor.

## 8. Not: "Malek Seferi" (bu görevde kurulmadı)

Altı renkli hâl → uzun dinlenme durağı → teklif (anlatım; kabul = savaşsız "Lich Sonu", ret = devam) → Kara Malek. Yenilen son uzun dinlenmeye döner.
Beklenen deneme sayısı: hedef oranlarla 3,3 zincir + 5 Kara. Ölçülen oranlarla Kara 4,8 deneme; zincir için sayı verilemiyor (24 zincirin hiçbiri bitmedi).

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
- **Efsanevi eylemler (3 hak):** Kayma (teleport, 30 ft, 2d6 necrotic, turda bir); Felç Eden Dokunuş (save, CON DC 19, 3d6 cold, Paralyzed, turda bir); Kor Karası Işın (rays, 3d8 necrotic, turda bir); Yakan Söz (save, CON DC 19, 8d8+30 necrotic, turda bir); Fısıltı Seli (save, WIS DC 19, 60 ft cone, 8d8 necrotic, Frightened, turda bir)
- **Profil:** LR 4, can eki 300, Faz 2 eşik 0.5, geçici can 20d10, efsanevi ek 1, büyüsüz silaha bağışık, 6. seviye ve altı büyüye bağışık, CR 24, rol hasarci, öncelik Time Stop, Forcecage, Power Word Kill, Finger of Death
- **Çekirdek:** Üç Tepki (kismi): Her yaratığın turunda en çok bir tepki (pkReactive); turda en çok üç sınırı motorda yok. Yakan Söz (kismi): Kâğıtta eylem taşıyıcısı yok: efsanevi eylem (turda bir, 1 hak). Ölenin Zombie olarak kalkması planlı. Sözü Kesen (planli): Slotsuz Counterspell tepkisi ve 3d8 karşı hasar için taşıyıcı yok; hâl kendi Counterspell'ini slotla ve üç tepkiyle yapar. Kayma (kismi): Bonus eylem yerine efsanevi eylem (1 hak). Geri Tepen Kabuk (kismi): Yakın dövüşle vurana 4d6, tepki harcamadan (meleeRetaliate); menzilli isabet ve ardından 30 ft ışınlanma planlı. Fısıltı Seli (kismi): Recharge 5–6 yerine efsanevi eylem (turda bir, 1 hak). Felç Eden Dokunuş (kismi): Büyü saldırısı yerine CON kurtarması (efsanevi eylem, turda bir).

