# MORA-TAM-GUC: zihin atlayan bossun bütün güçleri ve kullanımı

Alt sınıflar yerel `icerik/` klasöründen yüklendi.

Kurulum: `npx vite-node src/sim/moraTamGuc.ts -- 100 --seviye 16 --parti boss-hedef --senaryo col --boss mora` (`data/sim-boss.json` `mora` satırı, eşliksiz, Normal; tohum 1–100; iki taraf yapay zekâ). Kural sürümü güncel.

Sonuç: parti kazanımı %30 (30/100), ort. tur 11,7, ölen karakter / savaş 0,31.

## 1–2. Güçler ve kullanım

Sayım: kullanıldığı savaş sayısı ve savaş başına kullanım (bütün savaşlar üzerinden). Pasif güçler (her zaman açık) sayılmaz. Eşya kancası satırları bossun olay metinlerinde güç adının geçtiği sayıdır (aynı adlı efsanevi eylem de sayılır: Yüzyıllık Ninni hem eşya düğmesi hem efsanevi eylem).

| Tür | Güç | Not | Savaş | Savaş başına |
|---|---|---|---|---|
| alt sınıf | Bewitching Gaze (wizard 3) | passive/ok | 2/100 | 0,02 |
| sınıf | Innate Sorcery (sorcerer 1) | bonus/ok | 100/100 | 1,43 |
| büyü | Shield (1.) |  | 80/100 | 1,81 |
| büyü | Misty Step (2.) |  | 1/100 | 0,01 |
| büyü | Counterspell (3.) |  | 27/100 | 0,47 |
| büyü | Hypnotic Pattern (3.) |  | 93/100 | 1,21 |
| büyü | Dominate Person (5.) |  | 30/100 | 0,37 |
| büyü | Mass Suggestion (6.) |  | 57/100 | 0,57 |
| büyü | Forcecage (7.) |  | 4/100 | 0,04 |
| büyü | Charm Person (1.) |  | 12/100 | 0,14 |
| büyü | Hex (1.) |  | 67/100 | 1,25 |
| büyü | Hellish Rebuke (1.) |  | 1/100 | 0,01 |
| büyü | Acid Splash (0.) |  | 11/100 | 0,20 |
| eşya | Kör Nokta Cübbesi: Gölge Kayması (2/UD, Tepki) [calisir] |  | 44/100 | 0,97 |
| eşya | Kör Nokta Cübbesi: Zihin Perdesi (1/UD, Bonus Eylem) [calisir] |  | 100/100 | 1,00 |
| eşya | Kara Malek'in Terk Edilmiş Filakteri Sarkacı kancası: Kör Nokta Perdesi (tepki) |  | 97/100 | 7,88 |
| eşya | Kara Malek'in Terk Edilmiş Filakteri Sarkacı kancası: Boş Filakterinin Yankısı (olumdenDon) |  | 8/100 | 0,08 |
| eşya | Kara Malek'in Terk Edilmiş Filakteri Sarkacı kancası: Yüzyıllık Ninni (özellik) |  | 55/100 | 4,53 |
| eşya | Kör Nokta Cübbesi kancası: Gölge Kayması (tepki) |  | 44/100 | 0,97 |
| eşya | Kör Nokta Cübbesi kancası: Zihin Perdesi (gorunmezlik) |  | 100/100 | 1,00 |
| düğme | Innate Sorcery (bonus) |  | 100/100 | 1,43 |
| düğme | Büyüleyici Nazar (action) |  | 2/100 | 0,02 |
| düğme | Yüzyıllık Ninni (action) |  | 9/100 | 0,11 |
| düğme | Zihin Perdesi (bonus) |  | 100/100 | 1,00 |
| tepki | Shield |  | 80/100 | 1,81 |
| tepki | Counterspell |  | 27/100 | 0,47 |
| tepki | Hellish Rebuke |  | 1/100 | 0,01 |
| zihin | Zihin Bükücü: zincir atlaması (DC 18 WIS) |  | 100/100 | 22,32 |
| zihin | Zihin Bükücü: başarılı atlama (konağa geçiş) |  | 98/100 | 11,62 |
| zihin | Bedene dönüş |  | 99/100 | 5,85 |
| zihin | Açılış hamlesi (bonus eylem) |  | 100/100 | 1,00 |
| zihin | Açılış hamlesi başarılı (hedefin save'i tutmadı; zihin konakta başladı) |  | 30/100 | 0,30 |
| efsanevi | Psişik Mızrak (rays) |  | 100/100 | 7,37 |
| efsanevi | Gölge Kayması (teleport) |  | 14/100 | 0,24 |
| efsanevi | Yüzyıllık Ninni (save) |  | 55/100 | 1,23 |
| faz | Faz 2 (geçici can 30d10) |  | 92/100 | 0,92 |
| LR | Legendary Resistance (3/gün) |  | 95/100 | 2,61 |

### Pasif (her zaman açık; kullanım sayılmaz)

- sınıf: Spellcasting (wizard 1) (passive/ok)
- sınıf: Ritual Adept (wizard 1) (passive/ok)
- sınıf: Arcane Recovery (wizard 1) (passive/ok)
- sınıf: Scholar (wizard 2) (passive/ok)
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

- **veride bağlı değil**: Mind Change (wizard 14); Telepathic Intuition (sorcerer 3); Kara Malek'in Terk Edilmiş Filakteri Sarkacı: Korku Beslemesi [planli]; Kara Malek'in Terk Edilmiş Filakteri Sarkacı: Kadim İrade Kıran [planli]; Kör Nokta Cübbesi: Set Sinerjisi (Filakteri Sarkacı ile) [planli]
- **yapay zekâ seçmiyor**: Fire Bolt (0.); Ray of Frost (0.); Shocking Grasp (0.); Chill Touch (0.); Magic Missile (1.); Hold Person (2.); Mind Spike (2.); Mirror Image (2.); Fear (3.); Dispel Magic (3.); Phantasmal Killer (4.); Greater Invisibility (4.); Confusion (4.); Hold Monster (5.); Eyebite (6.); Sorcerous Burst (0.); Poison Spray (0.); Chromatic Orb (1.); Color Spray (1.); Suggestion (2.); Phantasmal Force (2.); Blindness/Deafness (2.); Eldritch Blast (0.); True Strike (0.); Bane (1.); Darkness (2.); Dancing Lights (0.); Hideous Laughter (1.); Quarterstaff saldırısı; Unarmed Strike saldırısı
- **savaş dışı büyü**: Minor Illusion (0.); Mage Hand (0.); Message (0.)
- **koşul oluşmuyor ya da yapay zekâ seçmiyor**: Kara Malek'in Terk Edilmiş Filakteri Sarkacı: Korku Yükleri (6 yük, UD 1d4+2; 30 ft içinde korkmuş düşman ölünce veya kritik başarısız save atınca +1 yük) [kismi]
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
  » Al-İha Mora komut: cast_spell Chromatic Orb → Mira
  Al-İha Mora: 9. seviye slot harcandı (kalan 0).
  Al-İha Mora → Mira: Chromatic Orb. zar 18, toplam 31 (AC 18, 3/4 siper +5 dahil): isabet. hasar 3+2+6+5+3+1+2+1+3+6+6 = 38 → 38 fire. etkiler: Hedef yerde (5 ft dışından), Dark Elf, Innate Sorcery. ölmekte, bilinci kapandı
  Al-İha Mora → Sela: Chromatic Orb. zar 3, toplam 16 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Dark Elf, Innate Sorcery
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
  Bor → Al-İha Mora: Javelin (fırlatma). zar 1 / 4 (dezavantaj), toplam 11 (AC 26, 3/4 siper +5 dahil): doğal 1, ıska. ek zar: Heroic Inspiration +0. etkiler: Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 7, toplam 17 (AC 26, 3/4 siper +5 dahil): ıska. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 15, toplam 25 (AC 26, 3/4 siper +5 dahil): ıska. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot
  — tur 3, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 18, toplam 28 (AC 16): isabet. hasar 6 → 6 force. konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 6, toplam 12 / DC 10: sürüyor
  — tur 3, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Chromatic Orb → Mira
  Al-İha Mora: 8. seviye slot harcandı (kalan 0).
  Al-İha Mora → Mira: Chromatic Orb. zar 18, toplam 31 (AC 18, 3/4 siper +5 dahil): isabet. hasar 7+7+2+1+2+4+5+3+8+3 = 42 → 42 fire. etkiler: Hedef yerde (5 ft dışından), Dark Elf, Innate Sorcery
  Al-İha Mora → Sela: Chromatic Orb. zar 19, toplam 32 (AC 22, 3/4 siper +5 dahil): isabet. hasar 7+6+6+2+4+3+2+3+8+8 = 49 → 49 fire. etkiler: Dark Elf, Innate Sorcery
  Al-İha Mora → Tavi: Chromatic Orb. zar 4, toplam 17 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Dark Elf, Innate Sorcery
  » Al-İha Mora komut: use_feature pk:esya:robe-of-the-blindspot:bonus
  Al-İha Mora: özellik (kalan 0).
  Al-İha Mora: Zihin Perdesi etkisi (Al-İha Mora).
  Al-İha Mora: bonus eylem (Zihin Perdesi).
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 7, toplam 14 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Mira: Rapier. zar 2 / 1 (avantaj), toplam 12 (AC 15, yarım siper +2 dahil): ıska. etkiler: Hedef yerde (5 ft içinden)
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Mira: Zihin Bükücü. WIS kurtarma zarı 16, toplam 22 / DC 18: başarılı
  Zihin Bükücü: Mira Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 4, sıra: Sela
  — tur 4, sıra: Mira
  Mira → Sela: Finger of Death. CON kurtarma zarı 3, toplam 8 / DC 18: başarısız. hasar 7+3+8+5+4+6+3 = 66 → 66 necrotic
  — tur 4, sıra: Bor
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Robe of the Blindspot: kaçınma. DEX kurtarma zarı 2, toplam 4 / DC 14: başarısız
  Bor → Al-İha Mora: Javelin (fırlatma). zar 5, toplam 21 (AC 21, 3/4 siper +5 dahil): isabet. hasar 10 → 10 piercing. Savage Attacker: hasar iki kez atıldı (10 / 10), 10 kullanıldı. Robe of the Blindspot: . ek zar: Heroic Inspiration +6. etkiler: Hedef görünmez, Uzun menzil, Studied Attacks, Robe of the Blindspot. konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 5, toplam 11 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Al-İha Mora: Faz 2 — Çatlayan Mühür: kâbus perdesi yırtılır
  Bor → Sela: Javelin (fırlatma). zar 11, toplam 21 (AC 19, yarım siper +2 dahil): isabet. hasar 8 → 8 piercing
  Bor → Sela: Javelin (fırlatma). zar 16, toplam 26 (AC 19, yarım siper +2 dahil): isabet. hasar 7 → 7 piercing
  — tur 4, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 2 / 20 (dezavantaj), toplam 12 (AC 16): ıska. etkiler: Hedef görünmez
  — tur 4, sıra: Al-İha Mora
  Zihin Bükücü: Al-İha Mora Sela zihninden devam ediyor (Attack eylemi ve hareket).
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  » Al-İha Mora komut: move
  Al-İha Mora yürüdü: sütun 14, satır 2 (2 altıgen).
  » Al-İha Mora komut: cast_spell Chromatic Orb → Mira
  Al-İha Mora: 7. seviye slot harcandı (kalan 0).
  Al-İha Mora → Mira: Chromatic Orb. zar 20, toplam 33 (AC 13): KRİTİK. hasar 1+7+1+4+5+5+4+6+2+3+8+5+5+1+2+5+2+2 = 68 → 68 fire. etkiler: Saldıran görünmez, Dark Elf, Innate Sorcery. ölmekte, bilinci kapandı
  Al-İha Mora → Bor: Chromatic Orb. zar 13, toplam 26 (AC 19): isabet. hasar 5+1+1+1+4+6+6+7+6 = 37 → 37 fire. etkiler: Saldıran görünmez, Dark Elf, Innate Sorcery
  Al-İha Mora → Sela: Chromatic Orb. zar 14, toplam 27 (AC 17): isabet. hasar 8+1+7+8+1+7+5+5+3 = 45 → 45 fire. etkiler: Saldıran görünmez, Dark Elf, Innate Sorcery. ölmekte, bilinci kapandı
  Al-İha Mora → Tavi: Chromatic Orb. zar 3, toplam 16 (AC 17): ıska. etkiler: Saldıran görünmez, Dark Elf, Innate Sorcery
  Al-İha Mora: Zihin Perdesi etkisi (Al-İha Mora).
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 2, toplam 31 / DC 18: başarılı. ek zar: Indomitable +28
  Zihin Bükücü: Bor Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 5, sıra: Sela
  — tur 5, sıra: Mira
  — tur 5, sıra: Bor
  Al-İha Mora: 1. seviye slot harcandı (kalan 1).
  Al-İha Mora: tepki — Shield (Bor).
  Bor → Al-İha Mora: Javelin (fırlatma). zar 11 / 12 (dezavantaj), toplam 21 (AC 26, 3/4 siper +5 dahil): ıska. Shield: AC +5. etkiler: Uzun menzil, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 10, toplam 26 (AC 23, yarım siper +2 dahil): isabet. hasar 8 → 8 piercing. Savage Attacker: hasar iki kez atıldı (6 / 8), 8 kullanıldı. ek zar: Heroic Inspiration +6. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot. geçici HP 8 hasarı karşıladı (kalan 141). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 15, toplam 21 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 5 / 18 (dezavantaj), toplam 15 (AC 23, yarım siper +2 dahil): ıska. etkiler: Uzun menzil, Robe of the Blindspot
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 5, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 4, toplam 14 (AC 16): ıska
  — tur 5, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Chromatic Orb → Bor
  Al-İha Mora: 6. seviye slot harcandı (kalan 0).
  Al-İha Mora → Bor: Chromatic Orb. zar 15, toplam 28 (AC 21, yarım siper +2 dahil): isabet. hasar 1+7+8+3+8+7+6+4 = 44 → 44 fire. etkiler: Dark Elf, Innate Sorcery
  Al-İha Mora → Tavi: Chromatic Orb. zar 12, toplam 25 (AC 19, yarım siper +2 dahil): isabet. hasar 4+2+2+8+6+1+5+5 = 33 → 33 fire. etkiler: Dark Elf, Innate Sorcery. konsantrasyon (Spiritual Weapon) CON kurtarma zarı 4, toplam 9 / DC 16: bozuldu
  Al-İha Mora → Sela: Chromatic Orb. zar 4, toplam 17 (AC 19, yarım siper +2 dahil): ıska. etkiler: Hedef yerde (5 ft dışından), Dark Elf, Innate Sorcery
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 20, toplam 27 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 6, sıra: Sela
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 6, sıra: Mira
  — tur 6, sıra: Bor
  Bor: Studied Attacks avantajı kullanıldı.
  Al-İha Mora: tepki — Kör Nokta Perdesi (Bor).
  Al-İha Mora → Bor: Kör Nokta Perdesi. INT kurtarma zarı 1, toplam 16 / DC 19: başarısız. ek zar: Heroic Inspiration +15
  Al-İha Mora itildi: sütun 15, satır 3.
  Al-İha Mora: engele çarptı. hasar 6+2 = 8 → 8 force.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 7, toplam 30 (AC 18, yarım siper +2 dahil): ıska. Kör Nokta Perdesi: . ek zar: Heroic Inspiration +13. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 18, toplam 28 (AC 18, yarım siper +2 dahil): KRİTİK. hasar 4+4 = 13 → 13 piercing. Savage Attacker: hasar iki kez atıldı (13 / 12), 13 kullanıldı. etkiler: Uzun menzil, Studied Attacks, Robe of the Blindspot. geçici HP 13 hasarı karşıladı (kalan 120). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 12, toplam 18 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Bor → Al-İha Mora: Javelin (fırlatma). zar 16, toplam 26 (AC 18, yarım siper +2 dahil): isabet. hasar 11 → 11 piercing. geçici HP 11 hasarı karşıladı (kalan 109). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 8, toplam 14 / DC 10: sürüyor
  Bor: Slow, Al-İha Mora hızı 10 ft azaldı.
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 4, toplam 5 / DC 19: başarısız. hasar 7+6+2 = 15 → 15 psychic
  — tur 6, sıra: Tavi
  Tavi → Al-İha Mora: Fire Storm. DEX kurtarma zarı 16 / 13 (dezavantaj), toplam 18 / DC 18: başarılı. hasar 9+4+10+6+7+5+2 = 43 → 21 fire. ek zar: Legendary Resistance +3. etkiler: Sıcak alevi besler. geçici HP 21 hasarı karşıladı (kalan 88). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 16, toplam 22 / DC 10: sürüyor
  — tur 6, sıra: Al-İha Mora
  » Al-İha Mora komut: use_feature pk:esya:abandoned-phylactery-pendulum/ninni:eylem
  Al-İha Mora: özellik (kalan 3).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 1, toplam 2 / DC 19: başarısız. hasar 7+2+3+6 = 18 → 18 psychic
  Al-İha Mora: özellik (kalan 4).
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 5, toplam 12 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Tavi: Rapier. zar 2, toplam 12 (AC 19, yarım siper +2 dahil): ıska
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 7, toplam 4 / DC 18: başarısız. ek zar: Yüzyıllık Ninni −4
  Zihin Bükücü: Al-İha Mora Bor zihnine atladı; Bor onun yönetiminde, kendi dostlarına saldırır.
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Tavi: Zihin Bükücü. WIS kurtarma zarı 7, toplam 17 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Tavi zihnine atladı; Tavi onun yönetiminde, kendi dostlarına saldırır.
  Tavi → Sela: Mace. zar 9, toplam 15 (AC 17): ıska
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 14, toplam 21 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 7, sıra: Sela
  — tur 7, sıra: Bor
  — tur 7, sıra: Tavi
  — tur 7, sıra: Al-İha Mora
  Zihin Bükücü: Al-İha Mora Tavi zihninden devam ediyor (Attack eylemi ve hareket).
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  » Al-İha Mora komut: cast_spell Blindness/Deafness
  Al-İha Mora: 5. seviye slot harcandı (kalan 1).
  Al-İha Mora → Tavi: Blindness/Deafness. CON kurtarma zarı 10, toplam 15 / DC 20: başarısız. durum: Blinded
  Al-İha Mora → Sela: Blindness/Deafness. CON kurtarma zarı 3, toplam 8 / DC 20: başarısız. durum: Blinded
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 9, toplam 16 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Tavi: Rapier. zar 19, toplam 29 (AC 19, yarım siper +2 dahil): isabet. hasar 9 → 9 piercing. etkiler: Saldıran Blinded, Hedef Blinded
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 19, toplam 10 / DC 18: başarısız. ek zar: Yüzyıllık Ninni −4, Heroic Inspiration −6
  Zihin Bükücü: Al-İha Mora Bor zihnine atladı; Bor onun yönetiminde, kendi dostlarına saldırır.
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Tavi: Zihin Bükücü. WIS kurtarma zarı 4, toplam 14 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Tavi zihnine atladı; Tavi onun yönetiminde, kendi dostlarına saldırır.
  Tavi → Sela: Mace. zar 13, toplam 19 (AC 17): isabet. hasar 5 → 5 bludgeoning. etkiler: Saldıran Blinded, Hedef Blinded
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 12, toplam 19 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 8, sıra: Sela
  — tur 8, sıra: Bor
  — tur 8, sıra: Tavi
  — tur 8, sıra: Al-İha Mora
  Zihin Bükücü: Al-İha Mora Tavi zihninden devam ediyor (Attack eylemi ve hareket).
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  » Al-İha Mora komut: cast_spell Chromatic Orb → Sela
  Al-İha Mora: 5. seviye slot harcandı (kalan 0).
  Al-İha Mora → Sela: Chromatic Orb. zar 1, toplam 14 (AC 22, 3/4 siper +5 dahil): doğal 1, ıska. etkiler: Hedef Blinded, Dark Elf, Innate Sorcery
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 11, toplam 18 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 9, sıra: Sela
  Sela → Al-İha Mora: Shortbow. zar 10, toplam 20 (AC 21, 3/4 siper +5 dahil): ıska. etkiler: Saldıran Blinded, Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 9, sıra: Bor
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 11, toplam 9 / DC 19: başarısız. hasar 4+2+5 = 11 → 11 psychic. ek zar: Heroic Inspiration −3
  — tur 9, sıra: Tavi
  Yüzyıllık Ninni → drop: 0 psychic hasar, HP 5.
  Yüzyıllık Ninni → drop: 0 psychic hasar, HP 5.
  — tur 9, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Eldritch Blast → Tavi
  Al-İha Mora → Tavi: Eldritch Blast. zar 12, toplam 25 (AC 22, 3/4 siper +5 dahil): isabet. hasar 5 → 5 force. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 12, toplam 25 (AC 22, 3/4 siper +5 dahil): isabet. hasar 7 → 7 force. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 7, toplam 20 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 6, toplam 19 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 13, toplam 20 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 10, sıra: Sela
  Al-İha Mora: 1. seviye slot harcandı (kalan 0).
  Al-İha Mora: tepki — Shield (Sela).
  Sela → Al-İha Mora: Shortbow. zar 12, toplam 22 (AC 26, 3/4 siper +5 dahil): ıska. Shield: AC +5. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 10, sıra: Bor
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 12, toplam 21 / DC 19: başarılı. hasar 1+2+3 = 6 → 3 psychic. ek zar: Heroic Inspiration +8
  — tur 10, sıra: Tavi
  Yüzyıllık Ninni → drop: 0 psychic hasar, HP 5.
  Yüzyıllık Ninni → drop: 0 psychic hasar, HP 5.
  — tur 10, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Eldritch Blast → Tavi
  Al-İha Mora → Tavi: Eldritch Blast. zar 13, toplam 26 (AC 22, 3/4 siper +5 dahil): isabet. hasar 11 → 11 force. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 7, toplam 20 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 2, toplam 15 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 13, toplam 26 (AC 22, 3/4 siper +5 dahil): isabet. hasar 14 → 14 force. etkiler: Hedef Blinded, Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 16, toplam 23 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 11, sıra: Sela
  Sela → Al-İha Mora: Shortbow. zar 10, toplam 20 (AC 21, 3/4 siper +5 dahil): ıska. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 11, sıra: Bor
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 18, toplam 19 / DC 19: başarılı. hasar 1+3+7 = 11 → 5 psychic
  — tur 11, sıra: Tavi
  Yüzyıllık Ninni → drop: 0 psychic hasar, HP 5.
  Yüzyıllık Ninni → drop: 0 psychic hasar, HP 5.
  Tavi → Al-İha Mora: Insect Plague. CON kurtarma zarı 4, toplam 7 / DC 18: başarısız. hasar 4+8+9+7 = 28 → 28 piercing. Gölge Kayması: 14 → hasar −14. geçici HP 14 hasarı karşıladı (kalan 74). konsantrasyon (Hypnotic Pattern) CON kurtarma zarı 2, toplam 8 / DC 10: bozuldu
  Al-İha Mora ışınlandı (Gölge Kayması).
  Al-İha Mora: Gölge Kayması etkisi (Al-İha Mora).
  — tur 11, sıra: Al-İha Mora
  Al-İha Mora: Gölge Kayması bitti (süresi doldu ya da yeniden yapıldı).
  » Al-İha Mora komut: cast_spell Hex → Bor
  Al-İha Mora: 2. seviye slot harcandı (kalan 2).
  Al-İha Mora Hex için konsantre oluyor.
  Al-İha Mora: Hex. Bor işaretlendi: her isabette +1d6 necrotic.
  Al-İha Mora: bonus eylem (Hex).
  » Al-İha Mora komut: move
  Al-İha Mora yürüdü: sütun 14, satır 7 (1 altıgen).
  » Al-İha Mora komut: cast_spell Eldritch Blast → Tavi
  Al-İha Mora → Tavi: Eldritch Blast. zar 13, toplam 26 (AC 22, 3/4 siper +5 dahil): isabet. hasar 9 → 9 force. etkiler: Hedef Blinded, Dark Elf. konsantrasyon (Insect Plague) CON kurtarma zarı 11, toplam 16 / DC 10: sürüyor
  Al-İha Mora → Tavi: Eldritch Blast. zar 16, toplam 29 (AC 22, 3/4 siper +5 dahil): isabet. hasar 13 → 13 force. etkiler: Hedef Blinded, Dark Elf. konsantrasyon (Insect Plague) CON kurtarma zarı 2, toplam 7 / DC 10: bozuldu
  Al-İha Mora → Tavi: Eldritch Blast. zar 8, toplam 21 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 18, toplam 31 (AC 22, 3/4 siper +5 dahil): isabet. hasar 10 → 10 force. etkiler: Hedef Blinded, Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 17, toplam 24 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 12, sıra: Sela
  Al-İha Mora: 2. seviye slot harcandı (kalan 1).
  Al-İha Mora: tepki — Shield (Sela).
  Sela → Al-İha Mora: Shortbow. zar 12, toplam 22 (AC 26, 3/4 siper +5 dahil): ıska. Shield: AC +5. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 12, sıra: Bor
  — tur 12, sıra: Tavi
  Tavi → Al-İha Mora: Spiritual Weapon. zar 15 / 3 (dezavantaj), toplam 13 (AC 26, 3/4 siper +5 dahil): ıska. etkiler: Saldıran Blinded, Robe of the Blindspot
  — tur 12, sıra: Al-İha Mora
  » Al-İha Mora komut: use_feature sorcerer:innate-sorcery
  Al-İha Mora: Innate Sorcery (kalan 0).
  Al-İha Mora: Innate Sorcery etkisi (Al-İha Mora).
  Al-İha Mora: bonus eylem (Innate Sorcery).
  » Al-İha Mora komut: cast_spell Eldritch Blast → Tavi
  Al-İha Mora → Tavi: Eldritch Blast. zar 7, toplam 20 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 15, toplam 28 (AC 22, 3/4 siper +5 dahil): isabet. hasar 11 → 11 force. etkiler: Hedef Blinded, Dark Elf. konsantrasyon (Spiritual Weapon) CON kurtarma zarı 20, toplam 25 / DC 10: sürüyor
  Al-İha Mora → Tavi: Eldritch Blast. zar 2, toplam 15 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 8, toplam 21 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 14, toplam 21 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 13, sıra: Sela
  Sela → Al-İha Mora: Shortbow. zar 8, toplam 18 (AC 21, 3/4 siper +5 dahil): ıska. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 13, sıra: Bor
  — tur 13, sıra: Tavi
  Al-İha Mora: 2. seviye slot harcandı (kalan 0).
  Al-İha Mora: tepki — Shield (Tavi).
  Tavi → Al-İha Mora: Spiritual Weapon. zar 7 / 6 (dezavantaj), toplam 16 (AC 21): ıska. Shield: AC +5. etkiler: Saldıran Blinded
  — tur 13, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Eldritch Blast → Tavi
  Al-İha Mora → Tavi: Eldritch Blast. zar 14, toplam 27 (AC 22, 3/4 siper +5 dahil): isabet. hasar 10 → 10 force. etkiler: Hedef Blinded, Dark Elf. konsantrasyon (Spiritual Weapon) CON kurtarma zarı 20, toplam 25 / DC 10: sürüyor
  Al-İha Mora → Tavi: Eldritch Blast. zar 12, toplam 25 (AC 22, 3/4 siper +5 dahil): isabet. hasar 11 → 11 force. etkiler: Hedef Blinded, Dark Elf. konsantrasyon (Spiritual Weapon) CON kurtarma zarı 2, toplam 7 / DC 10: bozuldu
  Al-İha Mora → Tavi: Eldritch Blast. zar 6, toplam 19 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Hedef Blinded, Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 16, toplam 29 (AC 22, 3/4 siper +5 dahil): isabet. hasar 13 → 13 force. etkiler: Hedef Blinded, Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 18, toplam 25 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 14, sıra: Sela
  Al-İha Mora: tepki — Kör Nokta Perdesi (Sela).
  Al-İha Mora → Sela: Kör Nokta Perdesi. INT kurtarma zarı 9, toplam 15 / DC 19: başarısız
  Al-İha Mora itildi: sütun 15, satır 7.
  Al-İha Mora: engele çarptı. hasar 3+2 = 5 → 5 force.
  Sela → Al-İha Mora: Shortbow. zar 20, toplam 30 (AC 21, 3/4 siper +5 dahil): ıska. Kör Nokta Perdesi: . etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 14, sıra: Bor
  — tur 14, sıra: Tavi
  — tur 14, sıra: Al-İha Mora
  » Al-İha Mora komut: move
  Al-İha Mora yürüdü: sütun 15, satır 5 (3 altıgen).
  » Al-İha Mora komut: cast_spell Eldritch Blast → Tavi
  Al-İha Mora → Tavi: Eldritch Blast. zar 4 / 8 (dezavantaj), toplam 17 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 1 / 13 (dezavantaj), toplam 14 (AC 22, 3/4 siper +5 dahil): doğal 1, ıska. etkiler: Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 14 / 18 (dezavantaj), toplam 27 (AC 22, 3/4 siper +5 dahil): isabet. hasar 14 → 14 force. etkiler: Dark Elf
  Al-İha Mora → Tavi: Eldritch Blast. zar 2 / 19 (dezavantaj), toplam 15 (AC 22, 3/4 siper +5 dahil): ıska. etkiler: Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 13, toplam 20 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 15, sıra: Sela
  Al-İha Mora: 3. seviye slot harcandı (kalan 1).
  Al-İha Mora: tepki — Shield (Sela).
  Sela → Al-İha Mora: Shortbow. zar 13, toplam 23 (AC 26, 3/4 siper +5 dahil): ıska. Shield: AC +5. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 15, sıra: Bor
  Efsanevi eylem: Al-İha Mora — Yüzyıllık Ninni (kalan 2).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 9, toplam 21 / DC 19: başarılı. hasar 6+8+3 = 17 → 8 psychic. ek zar: Heroic Inspiration +11
  — tur 15, sıra: Tavi
  Yüzyıllık Ninni → drop: 0 psychic hasar, HP 5.
  Yüzyıllık Ninni → drop: 0 psychic hasar, HP 5.
  Tavi → Al-İha Mora: Spiritual Weapon. zar 18 / 3 (dezavantaj), toplam 13 (AC 26, 3/4 siper +5 dahil): ıska. etkiler: Robe of the Blindspot
  Tavi → Al-İha Mora: Sacred Flame. DEX kurtarma zarı 16 / 2 (dezavantaj), toplam 4 / DC 18: başarısız. hasar 5+3+2 = 10 → 10 radiant. etkiler: Sıcak alevi besler. geçici HP 10 hasarı karşıladı (kalan 59). konsantrasyon (Hex) CON kurtarma zarı 2, toplam 8 / DC 10: bozuldu
  — tur 15, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Phantasmal Killer → Tavi
  Al-İha Mora: Sorcery Points (kalan 1).
  Al-İha Mora: 4. seviye slot harcandı (kalan 2).
  Al-İha Mora Phantasmal Killer için konsantre oluyor.
  Al-İha Mora → Tavi: Phantasmal Killer. WIS kurtarma zarı 4 / 9 (dezavantaj), toplam 14 / DC 21: başarısız. hasar 6+2+10+4 = 22 → 22 psychic. konsantrasyon (Spiritual Weapon) CON kurtarma zarı 2, toplam 7 / DC 11: bozuldu
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 9, toplam 16 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Tavi: Shortbow. zar 5, toplam 15 (AC 22, 3/4 siper +5 dahil): ıska
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 7, toplam 8 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Bor zihnine atladı; Bor onun yönetiminde, kendi dostlarına saldırır.
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Tavi: Zihin Bükücü. WIS kurtarma zarı 1, toplam 11 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Tavi zihnine atladı; Tavi onun yönetiminde, kendi dostlarına saldırır.
  Tavi → Sela: Mace. zar 13 / 20 (dezavantaj), toplam 19 (AC 17): isabet. hasar 7 → 7 bludgeoning. etkiler: Phantasmal Killer
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 5, toplam 12 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Tavi: Rapier. zar 16, toplam 26 (AC 19, yarım siper +2 dahil): isabet. hasar 10 → 10 piercing. ölmekte, bilinci kapandı
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 5, toplam 6 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Bor zihnine atladı; Bor onun yönetiminde, kendi dostlarına saldırır.
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 18, toplam 25 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  — tur 16, sıra: Sela
  Sela → Al-İha Mora: Shortbow. zar 2, toplam 12 (AC 21, 3/4 siper +5 dahil): ıska. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 16, sıra: Bor
  Al-İha Mora: droppedItem fırlatıldı. hasar 7 → 7 bludgeoning.
  Al-İha Mora ışınlandı (Gölge Kayması).
  Al-İha Mora: Gölge Kayması etkisi (Al-İha Mora).
  — tur 16, sıra: Tavi
  — tur 16, sıra: Al-İha Mora
  Al-İha Mora: Gölge Kayması bitti (süresi doldu ya da yeniden yapıldı).
  » Al-İha Mora komut: cast_spell Chromatic Orb → Bor
  Al-İha Mora: 4. seviye slot harcandı (kalan 1).
  Al-İha Mora → Bor: Chromatic Orb. zar 6, toplam 19 (AC 24, 3/4 siper +5 dahil): ıska. etkiler: Dark Elf, Innate Sorcery
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 8, toplam 15 / DC 18: başarısız
  Zihin Bükücü: Al-İha Mora Sela zihnine atladı; Sela onun yönetiminde, kendi dostlarına saldırır.
  Sela → Bor: Shortbow. zar 9, toplam 19 (AC 19): isabet. hasar 8 → 8 piercing
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 12, toplam 11 / DC 18: başarısız. ek zar: Heroic Inspiration −2
  Zihin Bükücü: Al-İha Mora Bor zihnine atladı; Bor onun yönetiminde, kendi dostlarına saldırır.
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 15, toplam 22 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  » Al-İha Mora komut: mind_return
  Zihin Bükücü: Al-İha Mora zihni bedenine döndü (konağı bıraktı).
  — tur 17, sıra: Sela
  Al-İha Mora: 3. seviye slot harcandı (kalan 0).
  Al-İha Mora: tepki — Shield (Sela).
  Sela → Al-İha Mora: Shortbow. zar 14, toplam 24 (AC 26, 3/4 siper +5 dahil): ıska. Shield: AC +5. etkiler: Robe of the Blindspot, Steady Aim
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 17, sıra: Bor
  Efsanevi eylem: Al-İha Mora — Gölge Kayması (kalan 2).
  Al-İha Mora ışınlandı (Gölge Kayması).
  — tur 17, sıra: Tavi
  — tur 17, sıra: Al-İha Mora
  » Al-İha Mora komut: use_feature pk:esya:abandoned-phylactery-pendulum/ninni:eylem
  Al-İha Mora: özellik (kalan 1).
  Al-İha Mora: Yüzyıllık Ninni — 30 ft koni; etkilenen: Bor.
  Al-İha Mora → Bor: Yüzyıllık Ninni. WIS kurtarma zarı 5, toplam 21 / DC 19: başarılı. hasar 4+7+6 = 17 → 0 psychic. ek zar: Heroic Inspiration +15
  Al-İha Mora: Boş Filakterinin Yankısı bitti (süresi doldu ya da yeniden yapıldı).
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 15, toplam 22 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 18, sıra: Sela
  Al-İha Mora: tepki — Kör Nokta Perdesi (Sela).
  Al-İha Mora → Sela: Kör Nokta Perdesi. INT kurtarma zarı 20, toplam 26 / DC 19: başarılı
  Sela → Al-İha Mora: Shortbow. zar 19, toplam 29 (AC 21, 3/4 siper +5 dahil): isabet. hasar 7 → 7 piercing. Kör Nokta Perdesi: . etkiler: Robe of the Blindspot, Steady Aim. geçici HP 7 hasarı karşıladı (kalan 49). konsantrasyon (Phantasmal Killer) CON kurtarma zarı 1, toplam 7 / DC 10: bozuldu
  Sela: Vex, Al-İha Mora hedefine bir sonraki saldırısı avantajlı.
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 18, sıra: Bor
  Bor → Al-İha Mora: Longsword. zar 3, toplam 13 (AC 16): ıska. ek zar: Heroic Inspiration +0
  Bor: Studied Attacks avantajı kullanıldı.
  Bor → Al-İha Mora: Longsword. zar 7 / 9 (avantaj), toplam 19 (AC 16): isabet. hasar 10 → 10 slashing. Savage Attacker: hasar iki kez atıldı (8 / 10), 10 kullanıldı. etkiler: Studied Attacks. geçici HP 10 hasarı karşıladı (kalan 39)
  Bor: Sap, Al-İha Mora bir sonraki saldırısında dezavantajlı.
  Bor → Al-İha Mora: Longsword. zar 2, toplam 12 (AC 16): ıska
  Efsanevi eylem: Al-İha Mora — Gölge Kayması (kalan 2).
  Al-İha Mora ışınlandı (Gölge Kayması).
  — tur 18, sıra: Tavi
  — tur 18, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Hex → Bor
  Al-İha Mora: 4. seviye slot harcandı (kalan 0).
  Al-İha Mora Hex için konsantre oluyor.
  Al-İha Mora: Hex. Bor işaretlendi: her isabette +1d6 necrotic.
  Al-İha Mora: bonus eylem (Hex).
  » Al-İha Mora komut: cast_spell Acid Splash
  Al-İha Mora: Acid Splash. Alan: 5 ft küre, merkez sütun 2, satır 2; etkilenen: Sela, Tavi.
  Al-İha Mora → Sela: Acid Splash. DEX kurtarma zarı 10, toplam 20 / DC 19: başarılı. hasar 2+5+5+3 = 15 → 0 acid
  Al-İha Mora → Tavi: Acid Splash. DEX kurtarma zarı otomatik başarısız. hasar 2+5+5+3 = 15 → 15 acid. ölüm kurtarma zarı başarısız, öldü
  Acid Splash → drop: 15 acid hasar, HP 0.
  Acid Splash → drop: 15 acid hasar, HP 0.
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 20, toplam 27 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 19, sıra: Sela
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 19, sıra: Bor
  Efsanevi eylem: Al-İha Mora — Gölge Kayması (kalan 2).
  Al-İha Mora ışınlandı (Gölge Kayması).
  — tur 19, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Eldritch Blast → Sela
  Al-İha Mora → Sela: Eldritch Blast. zar 5 / 11 (dezavantaj), toplam 18 (AC 17): isabet. hasar 10 → 10 force. etkiler: Dark Elf
  Al-İha Mora → Sela: Eldritch Blast. zar 12 / 3 (dezavantaj), toplam 16 (AC 17): ıska. etkiler: Dark Elf
  Al-İha Mora → Sela: Eldritch Blast. zar 8 / 14 (dezavantaj), toplam 21 (AC 17): isabet. hasar 11 → 11 force. etkiler: Dark Elf
  Al-İha Mora → Sela: Eldritch Blast. zar 11 / 15 (dezavantaj), toplam 24 (AC 17): isabet. hasar 14 → 7 force. Uncanny Dodge: hasar −7. etkiler: Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Sela: Zihin Bükücü. WIS kurtarma zarı 16, toplam 23 / DC 18: başarılı
  Zihin Bükücü: Sela Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 20, sıra: Sela
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 20, sıra: Bor
  Bor → Al-İha Mora: itme (5 ft itme). DEX kurtarma zarı zar 10, toplam 12 / DC 18: itildi.
  Al-İha Mora: engele çarptı. hasar 3 → 3 force.
  Bor → Al-İha Mora: itme (5 ft itme). DEX kurtarma zarı zar 19, toplam 21 / DC 18: direndi.
  Bor → Al-İha Mora: itme (5 ft itme). DEX kurtarma zarı zar 19, toplam 21 / DC 18: direndi.
  Efsanevi eylem: Al-İha Mora — Gölge Kayması (kalan 2).
  Al-İha Mora ışınlandı (Gölge Kayması).
  — tur 20, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Eldritch Blast → Bor
  Al-İha Mora → Bor: Eldritch Blast. zar 17 / 10 (dezavantaj), toplam 23 (AC 21, yarım siper +2 dahil): isabet. hasar 8 → 8 force. Hex: hasar 1 → 1 necrotic. etkiler: Dark Elf
  Al-İha Mora → Bor: Eldritch Blast. zar 10 / 5 (dezavantaj), toplam 18 (AC 21, yarım siper +2 dahil): ıska. etkiler: Dark Elf
  Al-İha Mora → Bor: Eldritch Blast. zar 11 / 20 (dezavantaj), toplam 24 (AC 21, yarım siper +2 dahil): isabet. hasar 10 → 10 force. Hex: hasar 1 → 1 necrotic. etkiler: Dark Elf
  Al-İha Mora → Bor: Eldritch Blast. zar 14 / 1 (dezavantaj), toplam 14 (AC 21, yarım siper +2 dahil): doğal 1, ıska. etkiler: Dark Elf
  » Al-İha Mora komut: mind_jump
  Al-İha Mora → Bor: Zihin Bükücü. WIS kurtarma zarı 16, toplam 18 / DC 18: başarılı. ek zar: Heroic Inspiration +1
  Zihin Bükücü: Bor Al-İha Mora karşısında direndi, zincir kesildi.
  — tur 21, sıra: Sela
  — tur 21, sıra: Bor
  Al-İha Mora: droppedItem fırlatıldı. hasar 9 → 9 bludgeoning.
  Efsanevi eylem: Al-İha Mora — Psişik Mızrak (kalan 3).
  — tur 21, sıra: Al-İha Mora
  » Al-İha Mora komut: cast_spell Fire Bolt → Bor
  Al-İha Mora → Bor: Fire Bolt. zar 14, toplam 28 (AC 19): isabet. hasar 5+10+6+7 = 28 → 28 fire. Hex: hasar 2 → 2 necrotic. etkiler: Sıcak alevi besler, Dark Elf. ölmekte, bilinci kapandı
  Savaş bitti: düşmanlar kazandı.
  Savaş bitti: düşmanlar kazandı.
Sonuç: boss kazandı, tur 21, Al-İha Mora HP 71/145.
```
