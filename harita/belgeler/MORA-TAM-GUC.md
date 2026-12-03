# MORA-TAM-GUC: zihin atlayan bossun bütün güçleri ve kullanımı

Alt sınıflar yerel `icerik/` klasöründen yüklendi.

Kurulum: `npx vite-node src/sim/moraTamGuc.ts -- 100 --seviye 16 --parti boss-hedef --senaryo col --boss mora` (`data/sim-boss.json` `mora` satırı, eşliksiz, Normal; tohum 1–100; iki taraf yapay zekâ). Kural sürümü güncel.

Sonuç: parti kazanımı %33 (33/100), ort. tur 12,1, ölen karakter / savaş 0,26.


## B5 ölçümü (MORA-GUC-BAGLA, 2026-12-03, kural sürümü 119)

Kurulum: `npx vite-node src/sim/moraTamGuc.ts -- 100 --seviye <15|16|17> --parti boss-hedef --senaryo col [--zincir-dc 16] --ozet <dosya>`
(Çöl, eşliksiz Mora, Normal, tohum 1–100, yerel `icerik/`). Zincir DC'si veride 18 kalır; 16 yalnız ölçüm parametresiyle (`--zincir-dc`,
savaş başında bossun `bossProfil.zihinAtlama.dc`'si ezilir). Aşağıdaki güç dökümü 16. seviye, DC 18 savaşlarından.

| Seviye | Zincir DC | Parti kazanımı | Ort. tur | Ölen / savaş | Zincir atlaması / savaş | Başarılı atlama / savaş | LR harcanan / 3 |
|---|---|---|---|---|---|---|---|
| 15 | 18 (veri) | **%25** (25/100) | 11,2 | 0,39 | 21,53 | 11,53 | 2,57 |
| 15 | 16 (yalnız ölçüm) | **%34** (34/100) | 11,3 | 0,31 | 17,53 | 7,27 | 2,68 |
| 16 | 18 (veri) | **%33** (33/100) | 12,1 | 0,26 | 23,06 | 12,09 | 2,57 |
| 16 | 16 (yalnız ölçüm) | **%55** (55/100) | 12,9 | 0,39 | 20,29 | 8,35 | 2,77 |
| 17 | 18 (veri) | **%63** (63/100) | 11,6 | 0,26 | 18,88 | 8,4 | 2,78 |
| 17 | 16 (yalnız ölçüm) | **%74** (74/100) | 10,6 | 0,2 | 15 | 5,36 | 2,8 |

- DC 18 → 16 her seviyede partiye 9–22 puan kazandırır (en çok 16. seviyede: %33 → %55); başarılı atlama savaş başına ≈ 3 azalır.
- Mora'nın hedefi (BOSS-AYAR-2): boss-hedef partisi 16. seviyede ≈ %20 (kabul %15–30). DC 18 ile 16. seviye %33: kabulün 3 puan üstü
  (yerel `icerik/` ile; MORA-CUBBE-VE-DENGE'nin bulut ölçümü %28'di). DC 16 ile %55: hedefin çok üstü. 15. seviye DC 18 %25 aralıkta,
  17. seviye %63. Bu görevde DC değişmedi (18 kalır); karar bekliyor: 16. seviyede kabulün hafif üstü yeterli mi.
- **Doğrulanan iddia (112 imzası ve okunmayan profil alanı):** 112'de okunmayan bir profil alanının içeriğinin bile 112 imzasını değiştirmesi
  davranış farkı değil, imza biçiminden. `bossSignature` (`src/sim/bossEsya113Regresyon.test.ts`) olay günlüğünün JSON'unu özetler;
  kurulum olayları savaşçının kopyasını (kâğıttan kopyalanan `bossProfil` dahil) taşır. Alanın içeriği değişince olay metni değişir,
  imza da değişir; zar akışı, komutlar ve sonuç aynı kalır (davranış imzası, `mc3EskiYeni.ts` `signature` biçimi: can/yaşam/konum, aynı).
  Önbellek ya da sıralama anahtarı bulunmadı. Bu yüzden eski sürüm altınları veri değişince yeniden üretilir; davranış regresyonu için
  sonuç imzası kullanılmalı.

## 1–2. Güçler ve kullanım

Sayım: kullanıldığı savaş sayısı ve savaş başına kullanım (bütün savaşlar üzerinden), komut/olay akışından: bir komutun olay grubu bir güçten en çok bir kullanım sayar (zincir atlaması, efsanevi eylem ve büyü yapımı olay başına). Ad eşleşmesi eşitlikle: düğmenin adı ya da olayın `name`/`label` alanı. Aynı ad iki satırda olabilir (Yüzyıllık Ninni eşya düğmesi ve efsanevi eylem; düğme ile sınıf özelliği). Pasif güçler sayılmaz.

| Tür | Güç | Not | Savaş | Savaş başına |
|---|---|---|---|---|
| sınıf | Innate Sorcery (sorcerer 1) | bonus/ok | 100/100 | 1,46 |
| büyü | Shield (1.) |  | 86/100 | 2,01 |
| büyü | Misty Step (2.) |  | 2/100 | 0,02 |
| büyü | Counterspell (3.) |  | 26/100 | 0,43 |
| büyü | Hypnotic Pattern (3.) |  | 95/100 | 1,30 |
| büyü | Dominate Person (5.) |  | 14/100 | 0,16 |
| büyü | Mass Suggestion (6.) |  | 56/100 | 0,56 |
| büyü | Forcecage (7.) |  | 3/100 | 0,03 |
| büyü | Charm Person (1.) |  | 7/100 | 0,08 |
| büyü | Hex (1.) |  | 73/100 | 1,49 |
| büyü | Hellish Rebuke (1.) |  | 1/100 | 0,01 |
| büyü | Acid Splash (0.) |  | 13/100 | 0,19 |
| eşya | Kör Nokta Cübbesi: Gölge Kayması (2/UD, Tepki) [calisir] |  | 43/100 | 0,66 |
| eşya | Kör Nokta Cübbesi: Zihin Perdesi (1/UD, Bonus Eylem) [calisir] |  | 100/100 | 1,00 |
| eşya | Kara Malek'in Terk Edilmiş Filakteri Sarkacı kancası: Kör Nokta Perdesi (tepki) |  | 96/100 | 3,96 |
| eşya | Kara Malek'in Terk Edilmiş Filakteri Sarkacı kancası: Boş Filakterinin Yankısı (olumdenDon) |  | 11/100 | 0,11 |
| eşya | Kara Malek'in Terk Edilmiş Filakteri Sarkacı kancası: Yüzyıllık Ninni (özellik) |  | 47/100 | 1,21 |
| eşya | Kör Nokta Cübbesi kancası: Gölge Kayması (tepki) |  | 43/100 | 0,66 |
| eşya | Kör Nokta Cübbesi kancası: Zihin Perdesi (gorunmezlik) |  | 100/100 | 1,00 |
| düğme | Innate Sorcery (bonus) |  | 100/100 | 1,46 |
| düğme | Yüzyıllık Ninni (action) |  | 3/100 | 0,03 |
| düğme | Zihin Perdesi (bonus) |  | 100/100 | 1,00 |
| tepki | Shield |  | 86/100 | 2,01 |
| tepki | Counterspell |  | 26/100 | 0,43 |
| tepki | Hellish Rebuke |  | 1/100 | 0,01 |
| zihin | Zihin Bükücü: zincir atlaması (DC 18 WIS) |  | 100/100 | 23,06 |
| zihin | Zihin Bükücü: başarılı atlama (konağa geçiş) |  | 98/100 | 12,09 |
| zihin | Bedene dönüş |  | 99/100 | 6,17 |
| zihin | Açılış hamlesi (bonus eylem) |  | 100/100 | 1,00 |
| zihin | Açılış hamlesi başarılı (hedefin save'i tutmadı; zihin konakta başladı) |  | 30/100 | 0,30 |
| efsanevi | Psişik Mızrak (rays) |  | 100/100 | 7,47 |
| efsanevi | Gölge Kayması (teleport) |  | 11/100 | 0,21 |
| efsanevi | Yüzyıllık Ninni (save) |  | 46/100 | 1,15 |
| faz | Faz 2 (geçici can 30d10) |  | 94/100 | 0,94 |
| LR | Legendary Resistance (3/gün) |  | 95/100 | 2,57 |

### Büyüler slot seviyesine göre

`spell_cast` olayının `slotLevel` alanı; tepki büyüsünde (`spell_cast` üretmez) aynı olay grubundaki `slot_spent` (P: Pact havuzu). — : cantrip ya da slotsuz. Savaş: o slotla en az bir kez yapıldığı savaş sayısı.

| Büyü | Slot | Savaş | Savaş başına |
|---|---|---|---|
| Acid Splash | — | 13/100 | 0,19 |
| Charm Person | 3 | 1/100 | 0,01 |
| Charm Person | 4 | 2/100 | 0,02 |
| Charm Person | 6 | 1/100 | 0,01 |
| Charm Person | 7 | 2/100 | 0,02 |
| Charm Person | 8 | 1/100 | 0,01 |
| Charm Person | 9 | 1/100 | 0,01 |
| Counterspell | 3 | 25/100 | 0,33 |
| Counterspell | 4 | 5/100 | 0,10 |
| Dominate Person | 5 | 14/100 | 0,16 |
| Forcecage | 7 | 3/100 | 0,03 |
| Hellish Rebuke | 8 | 1/100 | 0,01 |
| Hex | 1 | 71/100 | 1,24 |
| Hex | 2 | 18/100 | 0,22 |
| Hex | 3 | 3/100 | 0,03 |
| Hypnotic Pattern | 3 | 95/100 | 1,29 |
| Hypnotic Pattern | 4 | 1/100 | 0,01 |
| Mass Suggestion | 6 | 56/100 | 0,56 |
| Misty Step | 2 | 2/100 | 0,02 |
| Shield | 1 | 85/100 | 1,66 |
| Shield | 2 | 23/100 | 0,32 |
| Shield | 3 | 3/100 | 0,03 |

### Kaynaklar (harcama ve kazanma)

Bossun kaynaklarının her olay grubu öncesi/sonrası farkı: düşüş harcama, artış kazanma (tepki kaynağı, Legendary Resistance zar eki, `feature_used`; eşya kancalarında `pk-…`). Başlangıç: savaş başındaki değer.

| Kaynak | Başlangıç | Kullanılan savaş | Harcama / savaş | Kazanma / savaş |
|---|---|---|---|---|
| `legendaryResistance` | 3 | 95/100 | 2,57 | 0,00 |
| `innateSorcery` | 2 | 100/100 | 1,46 | 0,00 |
| `pk-esya-robe-of-the-blindspot-golge` | 2 | 37/100 | 0,46 | 0,00 |
| `pk-esya-robe-of-the-blindspot-perde` | 1 | 100/100 | 1,00 | 0,00 |
| `pk-esya-abandoned-phylactery-pendulum-korku` | 6 | 97/100 | 4,35 | 0,08 |
| `pk-esya-abandoned-phylactery-pendulum-yanki` | 1 | 11/100 | 0,11 | 0,00 |
| `drow:faerie-fire` | 1 | 0/100 | 0,00 | 0,00 |
| `drow:darkness` | 1 | 0/100 | 0,00 | 0,00 |
| `arcaneRecovery` | 1 | 0/100 | 0,00 | 0,00 |
| `sorceryPoints` | 3 | 21/100 | 0,42 | 0,00 |
| `magicalCunning` | 1 | 0/100 | 0,00 | 0,00 |
| `magic-initiate-wizard` | 1 | 0/100 | 0,00 | 0,00 |

### Pasif (her zaman açık; kullanım sayılmaz)

- sınıf: Spellcasting (wizard 1) (passive/ok)
- sınıf: Ritual Adept (wizard 1) (passive/ok)
- sınıf: Arcane Recovery (wizard 1) (passive/ok)
- sınıf: Scholar (wizard 2) (passive/ok)
- alt sınıf: Bewitching Gaze (wizard 3) (passive/ok)
- sınıf: Memorize Spell (wizard 5) (passive/ok)
- alt sınıf: Instinctive Deflection (wizard 6) (passive/ok)
- alt sınıf: Double Charm (wizard 10) (passive/partial)
- sınıf: Spellcasting (sorcerer 1) (passive/ok)
- sınıf: Font of Magic (sorcerer 2) (passive/ok)
- sınıf: Metamagic (sorcerer 2) (passive/ok)
- sınıf: Eldritch Invocations (warlock 1) (passive/partial)
- sınıf: Pact Magic (warlock 1) (passive/ok)
- sınıf: Magical Cunning (warlock 2) (passive/ok)
- alt sınıf: Death Itself (warlock 3) (passive/ok)
- eşya: Kara Malek'in Terk Edilmiş Filakteri Sarkacı: Büyü odağı [kismi]
- eşya: Kara Malek'in Terk Edilmiş Filakteri Sarkacı: Silah [kismi]
- eşya: Kör Nokta Cübbesi: Cübbe [calisir]
- eşya: Kör Nokta Cübbesi: Zihin Kalkanı [calisir]
- eşya: Kör Nokta Cübbesi: Yüzyıllık Nöbet [calisir]
- eşya: Kör Nokta Cübbesi: Algıdan Silinme [calisir]
- eşya: Kör Nokta Cübbesi kancası: Yüzyıllık Nöbet (koruma)

### Hiç kullanılmayanlar (neden otomatik sınıflandı: veri durumu, güç türü)

- **veride bağlı değil**: Mind Change (wizard 14); Telepathic Intuition (sorcerer 3); Kara Malek'in Terk Edilmiş Filakteri Sarkacı: Kadim İrade Kıran [planli]; Kör Nokta Cübbesi: Set Sinerjisi (Filakteri Sarkacı ile) [planli]
- **yapay zekâ seçmiyor**: Fire Bolt (0.); Ray of Frost (0.); Shocking Grasp (0.); Chill Touch (0.); Magic Missile (1.); Hold Person (2.); Mind Spike (2.); Mirror Image (2.); Fear (3.); Dispel Magic (3.); Phantasmal Killer (4.); Greater Invisibility (4.); Confusion (4.); Hold Monster (5.); Eyebite (6.); Sorcerous Burst (0.); Poison Spray (0.); Chromatic Orb (1.); Color Spray (1.); Suggestion (2.); Phantasmal Force (2.); Blindness/Deafness (2.); Eldritch Blast (0.); True Strike (0.); Bane (1.); Darkness (2.); Dancing Lights (0.); Hideous Laughter (1.); Kara Malek'in Terk Edilmiş Filakteri Sarkacı kancası: Korku Beslemesi (aura); Büyüleyici Nazar (action); Quarterstaff saldırısı; Unarmed Strike saldırısı
- **savaş dışı büyü**: Minor Illusion (0.); Mage Hand (0.); Message (0.)
- **koşul oluşmuyor ya da yapay zekâ seçmiyor**: Kara Malek'in Terk Edilmiş Filakteri Sarkacı: Korku Beslemesi [kismi]; Kara Malek'in Terk Edilmiş Filakteri Sarkacı: Korku Yükleri (6 yük, UD 1d4+2; 30 ft içinde korkmuş düşman ölünce veya kritik başarısız save atınca +1 yük) [kismi]
- **koşul oluşmuyor**: Kara Malek'in Terk Edilmiş Filakteri Sarkacı kancası: Korku Yükü (kaynakYenile)

## 3. Tek savaşın tur tur dökümü (ilk tohum)

```
Savaş: col, tohum 1, boss-hedef 16. seviye; sıra: Sela → Mira → Bor → Tavi → Al-İha Mora
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 13, toplam 20 / DC 18: başarılı
  Açılış · Zihin Bükücü (bonus eylem): Al-İha Mora savaş başında Sela zihnine uzandı, Sela direndi; Al-İha Mora bedeninde kaldı.
  Al-İha Mora: 1. seviye slot harcandı (kalan 3).
  Al-İha Mora: tepki — Shield (Sela).
  Sela → Al-İha Mora: Shortbow. zar 15, toplam 25 (AC 26, 3/4 siper +5 dahil): ıska. Shield: AC +5. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 2).
  — tur 1, sıra: Mira
  Mira → Al-İha Mora: Finger of Death. CON kurtarma zarı 10, toplam 18 / DC 18: başarılı. hasar 1+4+7+3+2+1+4 = 52 → 26 necrotic. ek zar: Legendary Resistance +5
  — tur 1, sıra: Bor
  Bor → Al-İha Mora: Javelin (fırlatma). zar 12 / 16 (dezavantaj), toplam 15 (AC 26, 3/4 siper +5 dahil): ıska. ek zar: Heroic Inspiration −7. etkiler: Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 14, toplam 24 (AC 26, 3/4 siper +5 dahil): ıska. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 11, toplam 21 (AC 26, 3/4 siper +5 dahil): ıska. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 16, toplam 26 (AC 26, 3/4 siper +5 dahil): isabet. hasar 10 → 10 piercing. Savage Attacker: hasar iki kez atıldı (7 / 10), 10 kullanıldı. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 10 / 16 (dezavantaj), toplam 20 (AC 26, 3/4 siper +5 dahil): ıska. etkiler: Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 20, toplam 30 (AC 26, 3/4 siper +5 dahil): KRİTİK. hasar 2+5 = 12 → 12 piercing. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  — tur 1, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 4 / 7 (dezavantaj), toplam 15 (AC 26, 3/4 siper +5 dahil): ıska. ek zar: Heroic Inspiration +1. etkiler: Robe of the Blindspot
  Tavi → Al-İha Mora: Sacred Flame. DEX kurtarma zarı 4 / 15 (dezavantaj), toplam 6 / DC 18: başarısız. hasar 5+2+3 = 10 → 10 radiant. etkiler: Sıcak alevi besler
  — tur 1, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Hypnotic Pattern
  Al-İha Mora: 3. seviye slot harcandı (kalan 2).
  Al-İha Mora Hypnotic Pattern için konsantre oluyor.
  Al-İha Mora: Hypnotic Pattern. Alan: 30 ft küp, merkez sütun 3, satır 4; etkilenen: Sela, Mira, Bor, Tavi.
  Al-İha Mora → Sela: Hypnotic Pattern. WIS kurtarma zarı 1, toplam 20 / DC 21: başarısız. ek zar: Luck +12
  Al-İha Mora → Mira: Hypnotic Pattern. WIS kurtarma zarı 18, toplam 24 / DC 21: başarılı
  Al-İha Mora → Bor: Hypnotic Pattern. WIS kurtarma zarı 5, toplam 37 / DC 21: başarılı. ek zar: Indomitable +31
  Al-İha Mora → Tavi: Hypnotic Pattern. WIS kurtarma zarı 15, toplam 25 / DC 21: başarılı
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 9, toplam 16 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Mira: Zihin Bükücü. WIS kurtarma zarı 7, toplam 13 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Mira zihnine atladı; Mira onun yönetiminde, kendi dostlarına saldırır.
  Mira → Sela: Quarterstaff. zar 14, toplam 18 (AC 17): isabet. hasar 7 → 7 bludgeoning
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 19, toplam 20 / DC 18: başarılı
  Zihin Bükücü: Bor Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 2, sıra: Sela
  Sela → Mira: Rapier. zar 14, toplam 24 (AC 15, yarım siper +2 dahil): isabet. hasar 13 → 13 piercing. Sneak Attack: hasar 6+6+1+1+6+2+6 = 28 → 28 piercing. Cunning Strike: trip (−1d6 Sneak Attack)
  — tur 2, sıra: Mira
  — tur 2, sıra: Bor
  Bor → Mira: Longsword. zar 14 / 19 (avantaj), toplam 29 (AC 15, yarım siper +2 dahil): KRİTİK. hasar 2+8 = 15 → 15 slashing. Savage Attacker: hasar iki kez atıldı (15 / 11), 15 kullanıldı. etkiler: Hedef yerde (5 ft içinden)
  — tur 2, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 3, toplam 13 (AC 16): ıska
  Tavi → Mira: Fire Storm. DEX kurtarma zarı 18 / 6 (dezavantaj), toplam 9 / DC 18: başarısız. hasar 5+4+7+6+6+1+9 = 38 → 38 fire. etkiler: Sıcak alevi besler
  Tavi → Al-İha Mora: Fire Storm. DEX kurtarma zarı 4 / 7 (dezavantaj), toplam 18 / DC 18: başarılı. hasar 5+4+7+6+6+1+9 = 38 (bağışık) → 0 fire. ek zar: Legendary Resistance +12. etkiler: Sıcak alevi besler
  — tur 2, sıra: Al-İha Mora
  Zihin Bükücü: Al-İha Mora Mira zihninden devam ediyor (Attack eylemi ve hareket).
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  » Al-İha Mora komut: use_feature sorcerer:innate-sorcery
  Al-İha Mora: Innate Sorcery (kalan 1).
  Al-İha Mora: Innate Sorcery etkisi (Al-İha Mora).
  Al-İha Mora: bonus eylem (Innate Sorcery).
  » Al-İha Mora komut: cast_spell Chromatic Orb → Bor
  Al-İha Mora: 9. seviye slot harcandı (kalan 0).
  Al-İha Mora → Bor: Chromatic Orb. zar 18, toplam 31 (AC 24, 3/4 siper +5 dahil): isabet. hasar 3+2+6+5+3+1+2+1+3+6+6 = 38 → 38 fire. etkiler: Dark Elf, Innate Sorcery
  Al-İha Mora → Mira: Chromatic Orb. zar 3, toplam 16 (AC 18, 3/4 siper +5 dahil): ıska. etkiler: Hedef yerde (5 ft dışından), Dark Elf, Innate Sorcery
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 11, toplam 18 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 3, sıra: Sela
  Al-İha Mora: 1. seviye slot harcandı (kalan 2).
  Al-İha Mora: tepki — Shield (Sela).
  Sela → Al-İha Mora: Shortbow. zar 11, toplam 21 (AC 26, 3/4 siper +5 dahil): ıska. Shield: AC +5. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 2).
  — tur 3, sıra: Mira
  — tur 3, sıra: Bor
  Bor → Al-İha Mora: Javelin (fırlatma). zar 18 / 1 (dezavantaj), toplam 11 (AC 26, 3/4 siper +5 dahil): doğal 1, ıska. ek zar: Heroic Inspiration +0. etkiler: Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 20, toplam 30 (AC 26, 3/4 siper +5 dahil): KRİTİK. hasar 2+5 = 12 → 12 piercing. Savage Attacker: hasar iki kez atıldı (12 / 12), 12 kullanıldı. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot. konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 6, toplam 12 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 18 / 16 (dezavantaj), toplam 26 (AC 26, 3/4 siper +5 dahil): isabet. hasar 10 → 10 piercing. etkiler: Uzun menzil, Robe of the Blindspot. konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 5, toplam 11 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Al-İha Mora: Faz 2 — Çatlayan Mühür: kâbus perdesi yırtılır
  — tur 3, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 9, toplam 19 (AC 16): isabet. hasar 11 → 11 force. geçici HP 11 hasarı karşıladı (kalan 142). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 7, toplam 13 / DC 10: sürüyor
  — tur 3, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Eldritch Blast → Mira
  Al-İha Mora → Mira: Eldritch Blast. zar 5 / 11 (dezavantaj), toplam 18 (AC 18, 3/4 siper +5 dahil): isabet. hasar 12 → 12 force. etkiler: Dark Elf. konsantrasyon (Delayed Blast Fireball) CON kurtarma zarı 16, toplam 19 / DC 10: sürüyor
  Al-İha Mora → Mira: Eldritch Blast. zar 13 / 13 (dezavantaj), toplam 26 (AC 18, 3/4 siper +5 dahil): isabet. hasar 5 → 5 force. etkiler: Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 18 / 13 (dezavantaj), toplam 26 (AC 18, 3/4 siper +5 dahil): isabet. hasar 8 → 8 force. etkiler: Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 1 / 19 (dezavantaj), toplam 14 (AC 18, 3/4 siper +5 dahil): doğal 1, ıska. etkiler: Dark Elf
  Mira → Al-İha Mora: Delayed Blast Fireball. DEX kurtarma zarı 3 / 4 (dezavantaj), toplam 18 / DC 18: başarılı. hasar 4+4+4+1+1+5+1+5+2+4+2+4+6+1 = 44 → 22 fire. ek zar: Legendary Resistance +13. etkiler: Sıcak alevi besler. Gölge Kayması: 11 → hasar −11. geçici HP 11 hasarı karşıladı (kalan 131). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 14, toplam 20 / DC 10: sürüyor
  Al-İha Mora ışınlandı (Gölge Kayması).
  Al-İha Mora: Gölge Kayması etkisi (Al-İha Mora).
  » Al-İha Mora komut: use_feature pk:esya:robe-of-the-blindspot:bonus
  Al-İha Mora: özellik (kalan 0).
  Al-İha Mora: Zihin Perdesi etkisi (Al-İha Mora).
  Al-İha Mora: bonus eylem (Zihin Perdesi).
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 1, toplam 18 / DC 18: başarılı. ek zar: Luck +10
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 4, sıra: Sela
  Sela → Al-İha Mora: Shortbow. zar 8, toplam 18 (AC 21, 3/4 siper +5 dahil): ıska. etkiler: Hedef görünmez, Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 4, sıra: Mira
  Mira → Al-İha Mora: Scorching Ray. zar 20, toplam 30 (AC 18, yarım siper +2 dahil): KRİTİK. hasar 1+6+1+3 = 16 → 16 fire. etkiler: Sıcak alevi besler, Hedef görünmez, Robe of the Blindspot. geçici HP 16 hasarı karşıladı (kalan 115). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 13, toplam 19 / DC 10: sürüyor
  Mira → Al-İha Mora: Scorching Ray. zar 11, toplam 21 (AC 18, yarım siper +2 dahil): isabet. hasar 3+5 = 8 → 8 fire. etkiler: Sıcak alevi besler, Hedef görünmez, Robe of the Blindspot. geçici HP 8 hasarı karşıladı (kalan 107). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 3, toplam 9 / DC 10: bozuldu
  Mira → Al-İha Mora: Scorching Ray. zar 6, toplam 16 (AC 18, yarım siper +2 dahil): ıska. etkiler: Sıcak alevi besler, Hedef görünmez, Robe of the Blindspot
  — tur 4, sıra: Bor
  Bor → Al-İha Mora: Javelin (fırlatma). zar 20 / 13 (dezavantaj), toplam 23 (AC 21, 3/4 siper +5 dahil): isabet. hasar 9 → 9 piercing. Savage Attacker: hasar iki kez atıldı (9 / 6), 9 kullanıldı. etkiler: Hedef görünmez, Uzun menzil, Robe of the Blindspot. geçici HP 9 hasarı karşıladı (kalan 98)
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 4 / 13 (dezavantaj), toplam 14 (AC 21, 3/4 siper +5 dahil): ıska. ek zar: Heroic Inspiration +0. etkiler: Hedef görünmez, Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 13, toplam 23 (AC 18, yarım siper +2 dahil): isabet. hasar 9 → 9 piercing. etkiler: Hedef görünmez, Uzun menzil, Studied Attacks, Robe of the Blindspot. geçici HP 9 hasarı karşıladı (kalan 89)
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  — tur 4, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 1 / 2 (dezavantaj), toplam 11 (AC 16): doğal 1, ıska. etkiler: Hedef görünmez
  — tur 4, sıra: Al-İha Mora
  Al-İha Mora: Gölge Kayması bitti (süresi doldu ya da yeniden yapıldı).
  » Al-İha Mora komut: cast_spell Hex → Bor
  Al-İha Mora: 1. seviye slot harcandı (kalan 1).
  Al-İha Mora Hex için konsantre oluyor.
  Al-İha Mora: Hex. Bor işaretlendi: her isabette +1d6 necrotic.
  Al-İha Mora: bonus eylem (Hex).
  » Al-İha Mora komut: cast_spell Eldritch Blast → Mira
  Al-İha Mora → Mira: Eldritch Blast. zar 1, toplam 14 (AC 15, yarım siper +2 dahil): doğal 1, ıska. etkiler: Saldıran görünmez, Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 9, toplam 22 (AC 15, yarım siper +2 dahil): isabet. hasar 11 → 11 force. etkiler: Saldıran görünmez, Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 13, toplam 26 (AC 15, yarım siper +2 dahil): isabet. hasar 11 → 11 force. etkiler: Saldıran görünmez, Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 18, toplam 31 (AC 15, yarım siper +2 dahil): isabet. hasar 14 → 14 force. etkiler: Saldıran görünmez, Dark Elf
  Al-İha Mora: Zihin Perdesi etkisi (Al-İha Mora).
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 11, toplam 18 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 5, sıra: Sela
  Al-İha Mora: 1. seviye slot harcandı (kalan 0).
  Al-İha Mora: tepki — Shield (Sela).
  Sela → Al-İha Mora: Shortbow. zar 12, toplam 22 (AC 26, 3/4 siper +5 dahil): ıska. Shield: AC +5. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 5, sıra: Mira
  — tur 5, sıra: Bor
  Bor → Al-İha Mora: Javelin (fırlatma). zar 14 / 8 (dezavantaj), toplam 11 (AC 23, yarım siper +2 dahil): ıska. ek zar: Heroic Inspiration −7. etkiler: Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 12, toplam 22 (AC 23, yarım siper +2 dahil): ıska. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 14, toplam 24 (AC 23, yarım siper +2 dahil): isabet. hasar 11 → 11 piercing. Savage Attacker: hasar iki kez atıldı (11 / 8), 11 kullanıldı. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot. geçici HP 11 hasarı karşıladı (kalan 78). konsantrasyon (Hex) CON kurtarma zarı 16, toplam 22 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  — tur 5, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 2, toplam 12 (AC 16): ıska
  — tur 5, sıra: Al-İha Mora
  » Al-İha Mora komut: move
  Al-İha Mora yürüdü: sütun 13, satır 1 (2 altıgen).
  » Al-İha Mora komut: cast_spell Eldritch Blast → Mira
  Al-İha Mora → Mira: Eldritch Blast. zar 8 / 15 (dezavantaj), toplam 21 (AC 15, yarım siper +2 dahil): isabet. hasar 7 → 7 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 2 / 4 (dezavantaj), toplam 15 (AC 15, yarım siper +2 dahil): isabet. hasar 12 → 12 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 20 / 7 (dezavantaj), toplam 20 (AC 15, yarım siper +2 dahil): isabet. hasar 14 → 14 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 10, toplam 17 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Tavi: Rapier. zar 12, toplam 22 (AC 19, yarım siper +2 dahil): isabet. hasar 9 → 9 piercing. konsantrasyon (Spiritual Weapon) CON kurtarma zarı 5, toplam 10 / DC 10: sürüyor
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 3, toplam 36 / DC 18: başarılı. ek zar: Indomitable +32
  Zihin Bükücü: Bor Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 6, sıra: Sela
  — tur 6, sıra: Mira
  — tur 6, sıra: Bor
  Bor → Sela: Javelin (fırlatma). zar 12, toplam 22 (AC 19, yarım siper +2 dahil): isabet. hasar 9 → 9 piercing. Savage Attacker: hasar iki kez atıldı (9 / 6), 9 kullanıldı
  Bor → Sela: Javelin (fırlatma). zar 4, toplam 30 (AC 19, yarım siper +2 dahil): KRİTİK. hasar 2+1 = 8 → 8 piercing. ek zar: Heroic Inspiration +16
  Bor → Sela: Javelin (fırlatma). zar 10, toplam 20 (AC 19, yarım siper +2 dahil): isabet. hasar 7 → 7 piercing
  — tur 6, sıra: Tavi
  Tavi → Al-İha Mora: Robe of the Blindspot: kaçınma. DEX kurtarma zarı 1, toplam 3 / DC 14: başarısız
  Tavi → Al-İha Mora: Spiritual Weapon. zar 13, toplam 23 (AC 16): isabet. hasar 9 → 9 force. Robe of the Blindspot: . geçici HP 9 hasarı karşıladı (kalan 69). konsantrasyon (Hex) CON kurtarma zarı 13, toplam 19 / DC 10: sürüyor
  — tur 6, sıra: Al-İha Mora
  Zihin Bükücü: Al-İha Mora Sela zihninden devam ediyor (Attack eylemi ve hareket).
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  » Al-İha Mora komut: cast_spell Chromatic Orb → Mira
  Al-İha Mora: 8. seviye slot harcandı (kalan 0).
  Al-İha Mora → Mira: Chromatic Orb. zar 5, toplam 18 (AC 13): isabet. hasar 2+8+4+8+5+6+4+1+7+6 = 51 → 51 fire. etkiler: Hedef yerde (5 ft dışından), Dark Elf, Innate Sorcery
  Al-İha Mora → Tavi: Chromatic Orb. zar 16, toplam 29 (AC 17): isabet. hasar 1+1+7+7+2+3+6+1+2+1 = 31 → 31 fire. etkiler: Dark Elf, Innate Sorcery. konsantrasyon (Spiritual Weapon) CON kurtarma zarı 7, toplam 12 / DC 15: bozuldu
  Al-İha Mora → Sela: Chromatic Orb. zar 19, toplam 32 (AC 17): isabet. hasar 3+4+6+2+6+7+6+4+1+4 = 43 → 43 fire. etkiler: Dark Elf, Innate Sorcery
  Al-İha Mora → Bor: Chromatic Orb. zar 19, toplam 32 (AC 19): isabet. hasar 4+8+8+5+2+6+5+5+8+3 = 54 → 54 fire. Hex: hasar 6 → 6 necrotic. etkiler: Dark Elf, Innate Sorcery
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 1, toplam 16 / DC 18: başarısız. ek zar: Luck +8
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Mira: Shortbow. zar 5 / 1 (dezavantaj), toplam 20 (AC 15, yarım siper +2 dahil): isabet. hasar 10 → 10 piercing. ek zar: Luck +9. etkiler: Hedef yerde (5 ft dışından), Yanında düşman (menzilli saldırı)
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Mira: Zihin Bükücü. WIS kurtarma zarı 7, toplam 13 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Mira zihnine atladı; Mira onun yönetiminde, kendi dostlarına saldırır.
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 17, toplam 18 / DC 18: başarılı
  Zihin Bükücü: Bor Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 7, sıra: Sela
  Sela → Mira: Shortbow. zar 19, toplam 29 (AC 15, yarım siper +2 dahil): isabet. hasar 8 → 8 piercing. Sneak Attack: hasar 2+4+4+3+6+4+4+3 = 30 → 30 piercing. etkiler: Hedef yerde (5 ft dışından), Vex, Steady Aim
  — tur 7, sıra: Mira
  — tur 7, sıra: Bor
  Bor → Mira: Javelin (fırlatma). zar 4, toplam 14 (AC 13): isabet. hasar 9 → 9 piercing. Savage Attacker: hasar iki kez atıldı (9 / 6), 9 kullanıldı. ölmekte, bilinci kapandı
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (Mira düştü).
  Al-İha Mora: 2. seviye slot harcandı (kalan 2).
  Al-İha Mora: tepki — Shield (Bor).
  Bor → Al-İha Mora: Javelin (fırlatma). zar 12, toplam 22 (AC 23, yarım siper +2 dahil): ıska. Shield: AC +5
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 12 / 5 (avantaj), toplam 16 (AC 23, yarım siper +2 dahil): ıska. ek zar: Heroic Inspiration −6. etkiler: Studied Attacks
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 7, sıra: Tavi
  Tavi → Al-İha Mora: Sacred Flame. DEX kurtarma zarı 8 / 12 (dezavantaj), toplam 10 / DC 18: başarısız. hasar 8+4+5 = 17 → 17 radiant. etkiler: Sıcak alevi besler. geçici HP 17 hasarı karşıladı (kalan 52). konsantrasyon (Hex) CON kurtarma zarı 11, toplam 17 / DC 10: sürüyor
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 13, toplam 14 / DC 19: başarısız. hasar 4+4+1 = 9 → 9 psychic
  — tur 7, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Eldritch Blast → Mira
  Al-İha Mora → Mira: Eldritch Blast. zar 14 / 11 (dezavantaj), toplam 24 (AC 13): isabet. hasar 5 → 5 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 13 / 20 (dezavantaj), toplam 26 (AC 13): isabet. hasar 14 → 14 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 10 / 1 (dezavantaj), toplam 14 (AC 13): doğal 1, ıska. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 6 / 19 (dezavantaj), toplam 19 (AC 13): isabet. hasar 5 → 5 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 18, toplam 25 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 8, sıra: Sela
  Sela → Al-İha Mora: Shortbow. zar 8, toplam 18 (AC 21, 3/4 siper +5 dahil): ıska. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 8, sıra: Mira
  — tur 8, sıra: Bor
  Bor: Studied Attacks avantajı kullanıldı.
  Al-İha Mora: 2. seviye slot harcandı (kalan 1).
  Al-İha Mora: tepki — Shield (Bor).
  Bor → Al-İha Mora: Javelin (fırlatma). zar 10, toplam 20 (AC 23, yarım siper +2 dahil): ıska. Shield: AC +5. etkiler: Saldıran Frightened, Studied Attacks, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 7, toplam 23 (AC 23, yarım siper +2 dahil): isabet. hasar 10 → 10 piercing. Savage Attacker: hasar iki kez atıldı (10 / 10), 10 kullanıldı. ek zar: Heroic Inspiration +6. etkiler: Saldıran Frightened, Studied Attacks, Robe of the Blindspot. geçici HP 10 hasarı karşıladı (kalan 42). konsantrasyon (Hex) CON kurtarma zarı 2, toplam 8 / DC 10: bozuldu
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 18 / 11 (dezavantaj), toplam 21 (AC 23, yarım siper +2 dahil): ıska. etkiler: Saldıran Frightened, Robe of the Blindspot
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 8, toplam 9 / DC 19: başarısız. hasar 3+7+5 = 15 → 15 psychic
  — tur 8, sıra: Tavi
  Tavi → Al-İha Mora: Sacred Flame. DEX kurtarma zarı 7 / 14 (dezavantaj), toplam 9 / DC 18: başarısız. hasar 3+5+4 = 12 → 12 radiant. etkiler: Sıcak alevi besler. geçici HP 12 hasarı karşıladı (kalan 30)
  — tur 8, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Hex → Bor
  Al-İha Mora: 2. seviye slot harcandı (kalan 0).
  Al-İha Mora Hex için konsantre oluyor.
  Al-İha Mora: Hex. Bor işaretlendi: her isabette +1d6 necrotic.
  Al-İha Mora: bonus eylem (Hex).
  » Al-İha Mora komut: cast_spell Eldritch Blast → Mira
  Al-İha Mora → Mira: Eldritch Blast. zar 7 / 15 (dezavantaj), toplam 20 (AC 13): isabet. hasar 11 → 11 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 20 / 6 (dezavantaj), toplam 19 (AC 13): isabet. hasar 5 → 5 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 8 / 11 (dezavantaj), toplam 21 (AC 13): isabet. hasar 8 → 8 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf. ölmekte, bilinci kapandı
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 15, toplam 22 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 9, sıra: Sela
  Al-İha Mora: tepki — Kör Nokta Perdesi (Sela).
  Al-İha Mora → Sela: Kör Nokta Perdesi. INT kurtarma zarı 2, toplam 8 / DC 19: başarısız
  Al-İha Mora itildi: sütun 14, satır 1.
  Al-İha Mora itildi: sütun 15, satır 1.
  Al-İha Mora: engele çarptı. hasar 2 → 2 force.
  Sela → Al-İha Mora: Shortbow. zar 19, toplam 29 (AC 21, 3/4 siper +5 dahil): ıska. Kör Nokta Perdesi: . etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 9, sıra: Mira
  — tur 9, sıra: Bor
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 7, toplam 19 (AC 18, yarım siper +2 dahil): isabet. hasar 10 → 10 piercing. Savage Attacker: hasar iki kez atıldı (7 / 10), 10 kullanıldı. ek zar: Heroic Inspiration +2. etkiler: Saldıran Frightened, Uzun menzil, Studied Attacks, Robe of the Blindspot. geçici HP 10 hasarı karşıladı (kalan 18). konsantrasyon (Hex) CON kurtarma zarı 5, toplam 11 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 1 / 14 (dezavantaj), toplam 11 (AC 18, yarım siper +2 dahil): doğal 1, ıska. etkiler: Saldıran Frightened, Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 12, toplam 22 (AC 18, yarım siper +2 dahil): isabet. hasar 11 → 11 piercing. etkiler: Saldıran Frightened, Uzun menzil, Studied Attacks, Robe of the Blindspot. geçici HP 11 hasarı karşıladı (kalan 7). konsantrasyon (Hex) CON kurtarma zarı 17, toplam 23 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 2, toplam 3 / DC 19: başarısız. hasar 4+5+6 = 15 → 15 psychic
  — tur 9, sıra: Tavi
  Tavi → Al-İha Mora: Insect Plague. CON kurtarma zarı 18, toplam 21 / DC 18: başarılı. hasar 9+5+5+3 = 22 → 11 piercing. geçici HP 7 hasarı karşıladı (kalan 0). konsantrasyon (Hex) CON kurtarma zarı 15, toplam 21 / DC 10: sürüyor
  — tur 9, sıra: Al-İha Mora
  » Al-İha Mora komut: move
  Al-İha Mora yürüdü: sütun 13, satır 1 (4 altıgen).
  » Al-İha Mora komut: cast_spell Eldritch Blast → Mira
  Al-İha Mora → Mira: Eldritch Blast. zar 1 / 5 (dezavantaj), toplam 14 (AC 15, yarım siper +2 dahil): doğal 1, ıska. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 17 / 13 (dezavantaj), toplam 26 (AC 15, yarım siper +2 dahil): isabet. hasar 12 → 12 force. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 12 / 1 (dezavantaj), toplam 14 (AC 15, yarım siper +2 dahil): doğal 1, ıska. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 5 / 1 (dezavantaj), toplam 14 (AC 15, yarım siper +2 dahil): doğal 1, ıska. etkiler: Hedef yerde (5 ft dışından), Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 15, toplam 22 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  Tavi → Al-İha Mora: Insect Plague. CON kurtarma zarı 2, toplam 5 / DC 18: başarısız. hasar 9+2+4+1 = 16 → 16 piercing. Gölge Kayması: 8 → hasar −8. konsantrasyon (Hex) CON kurtarma zarı 13, toplam 19 / DC 10: sürüyor
  — tur 10, sıra: Sela
  Al-İha Mora ışınlandı (Gölge Kayması).
  Al-İha Mora: Gölge Kayması etkisi (Al-İha Mora).
  Sela → Al-İha Mora: Shortbow. zar 14, toplam 24 (AC 21, 3/4 siper +5 dahil): isabet. hasar 11 → 11 piercing. etkiler: Robe of the Blindspot, Steady Aim. konsantrasyon (Hex) CON kurtarma zarı 19, toplam 25 / DC 10: sürüyor
  Sela: Vex, Al-İha Mora hedefine bir sonraki saldırısı avantajlı.
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 10, sıra: Mira
  Mira → Al-İha Mora: Chain Lightning. DEX kurtarma zarı 19, toplam 23 (siper +2 dahil) / DC 18: başarılı. hasar 6+5+3+1+7+2+6+8+3+4 = 50 → 25 lightning. konsantrasyon (Hex) CON kurtarma zarı 20, toplam 26 / DC 12: sürüyor
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 2, toplam 3 / DC 19: başarısız. hasar 7+2+7 = 16 → 16 psychic
  — tur 10, sıra: Bor
  Bor → Al-İha Mora: Javelin (fırlatma). zar 4 / 2 (dezavantaj), toplam 14 (AC 18, yarım siper +2 dahil): ıska. ek zar: Heroic Inspiration +2. etkiler: Saldıran Frightened, Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 12, toplam 22 (AC 18, yarım siper +2 dahil): isabet. hasar 11 → 11 piercing. Savage Attacker: hasar iki kez atıldı (6 / 11), 11 kullanıldı. etkiler: Saldıran Frightened, Uzun menzil, Studied Attacks, Robe of the Blindspot. konsantrasyon (Hex) CON kurtarma zarı 7, toplam 13 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 2 / 9 (dezavantaj), toplam 12 (AC 18, yarım siper +2 dahil): ıska. etkiler: Saldıran Frightened, Uzun menzil, Robe of the Blindspot
  — tur 10, sıra: Tavi
  Tavi → Al-İha Mora: Sacred Flame. DEX kurtarma zarı 5 / 18 (dezavantaj), toplam 7 / DC 18: başarısız. hasar 1+1+1 = 3 → 3 radiant. etkiler: Sıcak alevi besler. konsantrasyon (Hex) CON kurtarma zarı 8, toplam 14 / DC 10: sürüyor
  — tur 10, sıra: Al-İha Mora
  Al-İha Mora: Gölge Kayması bitti (süresi doldu ya da yeniden yapıldı).
  » Al-İha Mora komut: cast_spell Eldritch Blast → Mira
  Al-İha Mora → Mira: Eldritch Blast. zar 17 / 14 (dezavantaj), toplam 27 (AC 15, yarım siper +2 dahil): isabet. hasar 7 → 7 force. etkiler: Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 8 / 9 (dezavantaj), toplam 21 (AC 15, yarım siper +2 dahil): isabet. hasar 8 → 8 force. etkiler: Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 15 / 14 (dezavantaj), toplam 27 (AC 15, yarım siper +2 dahil): isabet. hasar 12 → 12 force. etkiler: Dark Elf
  Al-İha Mora → Mira: Eldritch Blast. zar 9 / 9 (dezavantaj), toplam 22 (AC 15, yarım siper +2 dahil): isabet. hasar 13 → 13 force. etkiler: Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 20, toplam 27 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  Tavi → Al-İha Mora: Insect Plague. CON kurtarma zarı 15, toplam 18 / DC 18: başarılı. hasar 10+2+10+1 = 23 → 11 piercing. Boş Filakterinin Yankısı: 0 HP yerine 1 HP ile ayakta, büyü bitti. konsantrasyon (Hex) CON kurtarma zarı 10, toplam 16 / DC 10: sürüyor
  — tur 11, sıra: Sela
  Al-İha Mora: özellik (kalan 2).
  Al-İha Mora: özellik (kalan 0).
  Al-İha Mora: Boş Filakterinin Yankısı — 30 geçici HP.
  Al-İha Mora: Boş Filakterinin Yankısı — 20 ft yayılım; etkilenen: kimse.
  Sela: Vex avantajı kullanıldı.
  Sela → Al-İha Mora: Shortbow. zar 4, toplam 14 (AC 21, 3/4 siper +5 dahil): ıska. etkiler: Vex, Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 11, sıra: Mira
  Al-İha Mora: tepki — Kör Nokta Perdesi (Mira).
  Al-İha Mora → Mira: Kör Nokta Perdesi. INT kurtarma zarı 3, toplam 13 / DC 19: başarısız
  Al-İha Mora: engele çarptı. hasar 3+3+2 = 8 → 8 force.
  Mira: Fire Bolt. Hedefin tepkisiyle boşa gitti, slot harcanmadı.
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 14, toplam 15 / DC 19: başarısız. hasar 1+2+3 = 6 → 6 psychic
  — tur 11, sıra: Bor
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 10, toplam 20 (AC 18, yarım siper +2 dahil): isabet. hasar 11 → 11 piercing. Savage Attacker: hasar iki kez atıldı (8 / 11), 11 kullanıldı. etkiler: Saldıran Frightened, Uzun menzil, Studied Attacks, Robe of the Blindspot. geçici HP 11 hasarı karşıladı (kalan 11). konsantrasyon (Hex) CON kurtarma zarı 16, toplam 22 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 2 / 20 (dezavantaj), toplam 13 (AC 18, yarım siper +2 dahil): ıska. ek zar: Heroic Inspiration +1. etkiler: Saldıran Frightened, Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 11, toplam 21 (AC 18, yarım siper +2 dahil): isabet. hasar 9 → 9 piercing. etkiler: Saldıran Frightened, Uzun menzil, Studied Attacks, Robe of the Blindspot. geçici HP 9 hasarı karşıladı (kalan 2). konsantrasyon (Hex) CON kurtarma zarı 12, toplam 18 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  — tur 11, sıra: Tavi
  Tavi → Al-İha Mora: Sacred Flame. DEX kurtarma zarı 19 / 16 (dezavantaj), toplam 18 / DC 18: başarılı. hasar 6+3+8 = 17 → 0 radiant. etkiler: Sıcak alevi besler
  — tur 11, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Chromatic Orb → Bor
  Al-İha Mora: 7. seviye slot harcandı (kalan 0).
  Al-İha Mora → Bor: Chromatic Orb. zar 16, toplam 29 (AC 21, yarım siper +2 dahil): isabet. hasar 4+3+7+8+8+1+7+4+4 = 46 → 46 fire. Hex: hasar 1 → 1 necrotic. etkiler: Dark Elf, Innate Sorcery. ölmekte, bilinci kapandı
  Al-İha Mora → Tavi: Chromatic Orb. zar 9, toplam 22 (AC 19, yarım siper +2 dahil): isabet. hasar 4+2+5+8+5+1+8+5+6 = 44 → 44 fire. etkiler: Dark Elf, Innate Sorcery. konsantrasyon (Insect Plague) CON kurtarma zarı 1, toplam 6 / DC 22: bozuldu
  Al-İha Mora → Sela: Chromatic Orb. zar 16, toplam 29 (AC 19, yarım siper +2 dahil): isabet. hasar 7+7+8+8+6+1+6+4+8 = 55 → 27 fire. Uncanny Dodge: hasar −28. etkiler: Dark Elf, Innate Sorcery
  Al-İha Mora → Mira: Chromatic Orb. zar 12, toplam 25 (AC 15, yarım siper +2 dahil): isabet. hasar 5+2+6+2+5+3+2+4+1 = 30 → 30 fire. etkiler: Dark Elf, Innate Sorcery
  » Al-İha Mora komut: spell_followup → Tavi
  Al-İha Mora: işaret Tavi üstüne taşındı.
  Al-İha Mora: bonus eylem (Hex).
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 1, toplam 16 / DC 18: başarısız. ek zar: Luck +8
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Mira: Shortbow. zar 2, toplam 12 (AC 15, yarım siper +2 dahil): ıska
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Mira: Zihin Bükücü. WIS kurtarma zarı 13, toplam 19 / DC 18: başarılı
  Zihin Bükücü: Mira Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 12, sıra: Sela
  — tur 12, sıra: Mira
  Mira → Sela: Scorching Ray. zar 6 / 10 (avantaj), toplam 20 (AC 19, yarım siper +2 dahil): isabet. hasar 6+4 = 15 → 15 fire. etkiler: Sıcak alevi besler
  Mira → Sela: Scorching Ray. zar 20 / 8 (avantaj), toplam 30 (AC 19, yarım siper +2 dahil): KRİTİK. hasar 3+4+2+3 = 12 → 12 fire. etkiler: Sıcak alevi besler
  Mira → Sela: Scorching Ray. zar 12 / 9 (avantaj), toplam 22 (AC 19, yarım siper +2 dahil): isabet. hasar 3+1 = 4 → 4 fire. etkiler: Sıcak alevi besler
  Mira → Sela: Scorching Ray. zar 6 / 12 (avantaj), toplam 22 (AC 19, yarım siper +2 dahil): isabet. hasar 1+1 = 2 → 2 fire. etkiler: Sıcak alevi besler
  Mira → Sela: Scorching Ray. zar 5 / 13 (avantaj), toplam 23 (AC 19, yarım siper +2 dahil): isabet. hasar 3+1 = 4 → 4 fire. etkiler: Sıcak alevi besler
  Mira → Sela: Scorching Ray. zar 19 / 1 (avantaj), toplam 29 (AC 19, yarım siper +2 dahil): isabet. hasar 1+6 = 7 → 7 fire. etkiler: Sıcak alevi besler
  — tur 12, sıra: Bor
  — tur 12, sıra: Tavi
  Tavi → Sela: Spiritual Weapon. zar 3, toplam 13 (AC 19, yarım siper +2 dahil): ıska
  Tavi → Sela: Sacred Flame. DEX kurtarma zarı 15 / 12 (dezavantaj), toplam 22 / DC 18: başarılı. hasar 6+2+6 = 14 → 0 radiant. etkiler: Sıcak alevi besler
  — tur 12, sıra: Al-İha Mora
  Zihin Bükücü: Al-İha Mora Sela zihninden devam ediyor (Attack eylemi ve hareket).
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  » Al-İha Mora komut: use_feature sorcerer:innate-sorcery
  Al-İha Mora: Innate Sorcery (kalan 0).
  Al-İha Mora: Innate Sorcery etkisi (Al-İha Mora).
  Al-İha Mora: bonus eylem (Innate Sorcery).
  » Al-İha Mora komut: cast_spell Fire Bolt → Mira
  Al-İha Mora → Mira: Fire Bolt. zar 7, toplam 21 (AC 15, yarım siper +2 dahil): isabet. hasar 10+8+3+3 = 24 → 24 fire. etkiler: Sıcak alevi besler, Dark Elf. ölmekte, bilinci kapandı
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 7, toplam 14 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Tavi: Shortbow. zar 6, toplam 16 (AC 19, yarım siper +2 dahil): ıska
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Tavi: Zihin Bükücü. WIS kurtarma zarı 14, toplam 24 / DC 18: başarılı
  Zihin Bükücü: Tavi Al-İha Mora karşısında direndi, zincir kesildi.
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  — tur 13, sıra: Sela
  Sela → Al-İha Mora: Shortbow. zar 1, toplam 16 (AC 21, 3/4 siper +5 dahil): doğal 1, ıska. ek zar: Luck +5. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 13, sıra: Mira
  — tur 13, sıra: Bor
  — tur 13, sıra: Tavi
  Al-İha Mora: tepki — Kör Nokta Perdesi (Tavi).
  Al-İha Mora → Tavi: Kör Nokta Perdesi. INT kurtarma zarı 14, toplam 13 / DC 19: başarısız
  Al-İha Mora: engele çarptı. hasar 2+3+3 = 8 → 8 force.
  Tavi: Sacred Flame. Hedefin tepkisiyle boşa gitti, slot harcanmadı.
  Savaş bitti: parti kazandı.
Sonuç: parti kazandı, tur 13, Al-İha Mora HP 0/145.
```
