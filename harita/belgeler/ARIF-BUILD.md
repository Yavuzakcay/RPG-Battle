# ARIF-BUILD: Arif Hitabet, en iyi manipülatör

Arif Hitabet: Gnome / Forest Gnome, Bard / Hatip Koleji ve Rogue / Taktisyen. "Manipülatör": düşmana tur kaybettiren, taraf
değiştirten, korkutan/büyüleyen, dostlara avantaj ve moral veren build. Bu görevde yeni mekanik eklenmedi; kural sürümü (136) ve
kayıt sürümü (39) aynı. Ölçüm 2026-12-11.

**Sonuç: A, saf Bard (Hatip Koleji).** 11. seviyede Bard 11, 20. seviyede Bard 20. Birleşik puanı en yüksek (0,80). 20. seviyede
hem kazanmada (%86) hem manipülasyon skorunda (0,44) birinci. Rogue eklenen her bölünme 20. seviyede 7–9. seviye büyüleri
kaybediyor ve manipülasyonu sıfıra iniyor. 11. seviyede en iyi manipülatör C (Bard 6 / Rogue 5, skor 0,85: Hypnotic Pattern
yapay zekânın birinci seçimi oluyor), ama C 20'de büyümüyor (Bard 11 / Rogue 9: %74, 0,01). Fikstür:
`tests/fixtures/arif.json` (`secilen: "A"`, altı adayın 11. ve 20. seviye kâğıtları).

## 1. Özellikler

"YZ" sütunu ölçümde (bölüm 4) Arif'in komut, büyü ve tepki sayımlarından; "Savaş dışı" sütunu Serüven ve yerleşim koduna göre.
**Serüven'de ikna, pazarlık ya da diyalog mekaniği yok:** dükkân sabit fiyat (`src/yerlesim/yerlesim.ts` `satisFiyati`),
beceri sınavları yalnız Survival/Nature (Yeraltı Nehri), Perception/Nature (dünya kontrolleri), Athletics (yüzme); Persuasion,
Deception, Intimidation ve Performance hiçbir Serüven/yerleşim kodunda okunmuyor. Bu yüzden "ikna ve pazarlıkta işe yarar" kısmı
bugün yalnız hikâye değeri taşıyor; Game Master'ın masada istediği kontrollerde Arif'in uzmanlıkları geçerli.

### Hatip Koleji (Bard, ek paket `icerik/ek-bard.json`)

| Sv. | Özellik | Savaşta etkisi (motor) | Durum | Savaş dışı | YZ |
|---:|---|---|---|---|---|
| 3 | Yılan Dilli ve Laf Cambazı | Bonus eylem + 1 Bardic Inspiration: düşmanın sonraki kurtarma zarına −1d6 (1 tur; ilkel `zarEtkisi`). | çalışır (kısmi okuma: "İkna/Kandırmada 9 → 10" yarısının ilkeli yok) | İkna/Kandırma tabanı 10: mekanik karşılığı yok (Serüven bu becerileri okumuyor) | neredeyse hiç (400 savaşta en çok 11 kez; bonus eylemi ve İlham havuzunu Bardic Inspiration'a veriyor) |
| 6 | Boşa Gitmeyen Esin | Dostun attığı İlham zarı başarısız testi kurtaramazsa zar harcanmaz (`ilham.iade: hedefte`). | çalışır | yok | pasif, kendiliğinden |
| 10 | Ağır Tahrik | Bonus eylem + 1 İlham: düşmanın sonraki saldırı zarına −1d6 (1 tur). | çalışır (metin tepki ve "Büyü DC'si" diyor; ilkel bonus eylem ve yalnız saldırı zarı) | yok | **hayır** (hiçbir ölçümde komut yok) |
| 14 | Mutlak Hitabet | Tepki + 1 İlham: 60 ft içindeki dostun başarısız yetenek/kurtarma testi başarı olur (`tepki zarTesti zorlaSonuc`). | çalışır (metin "1 tur boyunca bütün dostlar"; ilkel test başına tek tepki) | yok | evet, kendiliğinden (ikinci şans girişi `paket/sans.ts`; iz: A 20 ve B 20, 5 tohum × 4 senaryoda 37 ve 49 olay) |

### Taktisyen (Rogue, ek paket `icerik/ek-rogue.json`; INT kullanmaz)

| Sv. | Özellik | Savaşta etkisi (motor) | Durum | Savaş dışı | YZ |
|---:|---|---|---|---|---|
| 3 | Uzaktan Taktik | Bonus eylem: 30 ft içindeki dostun sonraki saldırısı avantajlı (1 tur). | çalışır | yok | evet (Rogue ağırlıklılarda en sık bonus eylem; F 20'de 2048) |
| 9 | İç Yüz Gözlemi | — | hikâye (Game Master onayıyla düşmanın INT/WIS/CHA/AC bilgisi) | Game Master | — |
| 13 | Gölge Kalkanı | Tepki: isabet aldığında 5 ft içindeki düşmanı araya sokup hasarı ona aktarır (`yonlendir`). | çalışır | yok | evet (Rogue 13+; D/E/F 20'de 160–213 tepki) |
| 17 | Çelik Zihin | — | hikâye (yalan tespiti büyüleri işlemez) | Game Master | — |

### Bard (SRD 5.2.1)

| Sv. | Özellik | Savaşta etkisi | Durum | Savaş dışı | YZ |
|---:|---|---|---|---|---|
| 1 | Bardic Inspiration | Bonus eylem, 60 ft dosta İlham zarı; başarısız D20 Testine eklenir | çalışır | yok | evet (en sık bonus eylem; Hatip bonus eylemleriyle aynı kaynağı ve aynı bonus eylemi paylaşır) |
| 1 | Spellcasting | Kontrol büyüleri (bölüm 2) | çalışır | büyülerin savaş dışı parçaları GM notlu | evet |
| 2 | Expertise, Jack of All Trades | Beceri, inisiyatife ½ PB | çalışır | Persuasion/Deception uzmanlığı: Serüven'de okunmuyor | pasif |
| 5 | Font of Inspiration | İlham kısa dinlenmede; bitince en düşük slotla | çalışır | dinlenme | pasif |
| 7 | Countercharm | Tepki: dostun Charmed/Frightened save'i avantajla yeniden | çalışır (anahtar `countercharm`) | yok | kendiliğinden (tetiklenirse) |
| 9 | Expertise | +2 uzmanlık | çalışır | aynı | pasif |
| 10 | Magical Secrets | Cleric/Druid/Wizard listeleri (Arif: Forcecage, Divine Word, Foresight…) | çalışır | — | seçime bağlı |
| 18 | Superior Inspiration | İnisiyatifte İlham en az 2 | çalışır | — | pasif |
| 19 | Epic Boon (Boon of Fate) | Improve Fate: 60 ft, dosta +2d4 / düşmanın başarılı testine −2d4, savaş başına 1 | çalışır | — | kendiliğinden (tepki kararı) |
| 20 | Words of Creation | Power Word Heal/Kill her zaman hazır, ikinci hedef | çalışır | — | evet (`eski:soz`) |

### Rogue (SRD 5.2.1)

| Sv. | Özellik | Savaşta etkisi | Durum | Savaş dışı | YZ |
|---:|---|---|---|---|---|
| 1 | Expertise, Sneak Attack, Weapon Mastery | hasar, ustalık | çalışır | — | evet |
| 1 | Thieves' Cant | — | hikâye | GM | — |
| 2 | Cunning Action | Dash/Disengage/Hide bonus | çalışır | — | evet |
| 3 | Steady Aim | bonus: avantaj, hız 0 | çalışır | — | evet |
| 5 | Cunning Strike, Uncanny Dodge | Trip/Poison/Withdraw; tepkiyle yarı hasar | çalışır | — | Trip/Withdraw (basit kural), Uncanny Dodge kendiliğinden |
| 7 | Evasion, Reliable Talent | DEX save hasarı; beceri tabanı 10 | çalışır | Reliable Talent Serüven kontrollerinde yok | pasif |
| 11 | Improved Cunning Strike | iki etki | çalışır | — | YZ tek etki seçiyor |
| 14 | Devious Strikes | Daze, Knock Out (Unconscious), Obscure | çalışır | — | **hayır** (YZ yalnız Trip/Withdraw seçer: `ai.ts` `withCunning`) |
| 15 | Slippery Mind | WIS/CHA save yetkinliği | çalışır | — | pasif |
| 18 | Elusive | kendine avantajlı saldırı yok | çalışır | — | pasif |
| 20 | Stroke of Luck | başarısız D20 Testi 20 | çalışır | — | kendiliğinden |

**Notlar:**
- Hatip'in iki bonus eylemi (Yılan Dilli, Ağır Tahrik) Bardic Inspiration'la aynı kaynağı ve aynı bonus eylemi kullanıyor. Yapay
  zekâ ikisinde de neredeyse her zaman Bardic Inspiration'ı seçiyor. Ağır Tahrik hiç, Yılan Dilli 400 savaşta en çok 11 kez
  kullanıldı. Oyuncu elinde Hatip daha güçlü olabilir; ölçüm yalnız yapay zekâ oyununu gösteriyor.
- Ağır Tahrik'in metni (tepki, saldırı zarı ya da büyü DC'si) ile ilkeli (bonus eylem, yalnız saldırı zarı) farklı. Mutlak
  Hitabet'in metni (1 tur boyunca bütün dostlar) ile ilkeli (test başına tek tepki) farklı. Yılan Dilli'nin "İkna/Kandırmada
  9 → 10" yarısının ilkeli yok, ama oyunda bu becerileri okuyan bir mekanik de yok. Bunlar paketin verisinde; bu görevde
  dokunulmadı.
- Taktisyen INT kullanmıyor (iki çalışan özelliği bonus eylem ve tepki, ikisi hikâye). Bu yüzden statlarda INT 10.
- Devious Strikes'ın Knock Out ve Daze seçenekleri manipülasyon için ideal, ama yapay zekâ Cunning Strike'ta yalnız Trip ve
  Withdraw seçiyor (`ai.ts` `withCunning`). Rogue ağırlıklı bölünmelerin düşük skorunun bir nedeni bu.

## 2. Kâğıtlar

Üretici: `npx vite-node scripts/arif-build.ts` (her kâğıt `characterIssues` ile sorunsuz; negatif kontrol: listede olmayan büyü
reddediliyor). Ortak seçimler:

- **Tür:** Gnome / Forest Gnome. Gnomish Cunning (INT/WIS/CHA kurtarmalarında avantaj) zihin etkilerine karşı iyi; soy büyüleri
  Minor Illusion ve Speak with Animals savaşta etkisiz.
  - **Zayıflık:** Forest Gnome alt soyu ateş hasarına karşı kurtarma zarlarında dezavantajlı (`data/races.json` `etki.efekt.saveDisVs`
    `fire`). 20. seviyenin Kale (Pit Fiend, Balor) ve Mağara (Lich: Fireball) karşılaşmaları ateş ağırlıklı. Mağara 20 bütün
    bölünmelerde en düşük satır (%31–68); Arif'in düşme oranı da orada en yüksek. Ateş direnci veren eşya/büyü (Protection from
    Energy) oyuncu elinde bu açığı kapatır; sim partisinde büyülü eşya yok.
- **Statlar (standart dizi 15/14/13/12/10/8):** Bard ağırlıklı (A, B, C) CHA 15, DEX 14; Rogue ağırlıklı (D, E, F) DEX 15, CHA 14;
  ortak CON 13, WIS 12, INT 10, STR 8. Geçmiş +2 birincile, +1 ikincile. Seviye yuvaları önce birincili 20'ye, sonra ikincili, sonra
  CON'u artırır. 19. seviye yuvası Boon of Fate (+1 CHA; Improve Fate: düşmanın başarılı D20 Testine −2d4, manipülasyon).
- **Geçmiş: Soytarı (Jester).** Veride DEX ve CHA'yı birlikte artıran iki geçmiş var:
  - **Soytarı:** Magic Initiate (Wizard), Performance + Deception.
  - **Tüccar:** Skilled, Persuasion + Insight.

  Tüccar'ın üç ek becerisi ve İkna/Sezgi'si Serüven'de hiçbir mekaniğe girmiyor (bölüm 1). Soytarı'nın Magic Initiate'i savaşta
  çalışıyor:
  - Shield: konsantrasyonu korur; yapay zekâ kendiliğinden kullanıyor, bölünme başına 72–285 tepki.
  - Fire Bolt ve Ray of Frost (CHA ile).

  Criminal (Alert) inisiyatif verirdi ama CHA'yı artıramıyor (DEX/CON/INT); Bard DC'si 1 düşük başlardı. Seçim ölçülmedi, gerekçe
  veriye ve bölüm 1'e dayanıyor.
- **Donanım:** Studded Leather, büyülü eşya yok (yoldaşlarda da yok).
  - Bard önce gelirse Dagger + Shortbow. Rogue'un çoklu sınıfı Martial silah vermiyor (SRD 5.2.1 s. 25), Rapier yok.
  - Rogue önce gelirse Rapier + Shortbow.
- **Büyüler:** manipülasyon öncelik listesi (Hypnotic Pattern, Command, Hold Person, Healing Word, Dominate Person, Hold Monster,
  Dominate Monster, Power Word Stun, Mass Suggestion…), Bard seviyesinin hazırlama sayısı kadar. 10+ Bard'da Magical Secrets
  listesinden Forcecage, Divine Word, Foresight vb.
- **11. seviye dağılımı:** görev yalnız 20. seviyeyi verdiği için oran korunarak yuvarlandı. Alt sınıf eşiği (3) korundu, E'de
  Bard 2 (Hatip yok).

| | 11. seviye | 20. seviye | İlk sınıf | DC (11 / 20) | Can (11 / 20) |
|---|---|---|---|---:|---:|
| A | Bard 11 | Bard 20 | Bard | 17 / 19 | 69 / 123 |
| B | Bard 8 / Rogue 3 | Bard 14 / Rogue 6 | Bard | 17 / 19 | 69 / 123 |
| C | Bard 6 / Rogue 5 | Bard 11 / Rogue 9 | Bard | 17 / 19 | 69 / 123 |
| D | Rogue 8 / Bard 3 | Rogue 14 / Bard 6 | Rogue | 15 / 19 | 69 / 143 |
| E | Rogue 9 / Bard 2 | Rogue 17 / Bard 3 | Rogue | 15 / 19 | 69 / 143 |
| F | Rogue 11 | Rogue 20 | Rogue | – | 69 / 143 |

## 3. Ölçüm yöntemi

- Komut: `npx vite-node src/sim/arifRun.ts -- --bolunme <A–F> --seviye 11|20 --senaryo col|kale|magara|orman --n 100`, tohum 1–100.
  Tablo: `node scripts/arif-tablo.mjs`. Ham sonuç `sim-sonuc/arif/` (git dışı). Kural sürümü 136, tur sınırı 30.
- Süre: 48 iş, tek çekirdek toplamı ≈ 8,4 saat; 4 çekirdekte paralel ≈ 2,5 saat.
- **Parti (4 kişi):** Arif ve `boss-hedef` partisinin üç üyesi, aynı seviyede: bh-bor (Fighter), bh-tavi (Cleric), bh-mira
  (Wizard). Arif, partideki Rogue'un (bh-sela) yerini alıyor. İki taraf da yapay zekâ.
- **Düşmanlar:** `data/sim-senaryolar.json`'ın 11. ve 20. seviye listeleri.
  - 11. seviye: Çöl Adult Blue Dragon + 2 Mummy, Kale Cloud Giant + 2 Stone Giant + 4 Knight, Mağara Behir + Aboleth + Troll + Ettin,
    Orman Treant + Young Green Dragon + 3 Green Hag.
  - 20. seviye: Çöl Ancient Blue Dragon + 3 Mummy, Kale Pit Fiend + Balor, Mağara Lich + Mummy Lord, Orman Ancient Green Dragon + Troll.
- **Düşman tur kaybı:** sırası gelen (`turn_ended.nextActorId`), asıl tarafı düşman olan canlı yaratık Incapacitated ailesi
  (Incapacitated, Stunned, Paralyzed, Unconscious, Petrified), Charmed, Frightened ya da Command etkisi altındaysa bir tur.
  - "Arif" sütunu yalnız kaynağı Arif olanlar (durum sayacının ya da süren etkinin `sourceId`'si); "toplam" yoldaşlarınkini de içerir.
  - Taraf değiştirmiş düşmanın turu ayrı sayılır, skora girmez.
  - Forcecage hapsi, Counterspell, Slow, Dissonant Whispers'ın zorla hareketi ve Daze skora girmez (görevin listesinde yok). A 20'de
    302 Forcecage ve 505 Counterspell bu yüzden skorda görünmüyor.
- **Taraf değiştirme:** asıl tarafı düşman olan yaratığın partiye geçişi (Dominate ya da Charm Person'ın `dominate` kolu, anahtar
  `allegianceSwap`).
- **Manipülasyon skoru:** savaş başına Arif kaynaklı tur kaybı + 3 × Arif kaynaklı taraf değiştirme.
- **Parti hasarı:** PC'lerin HP + geçici HP düşüşü, komut başına; çağrılar hariç.
- **Arif'in hasarı:** Arif'in turundaki komutlarda düşmanların HP + geçici HP düşüşü. Power Word Kill'in öldürdüğü canın tamamı
  dahil; başka turdaki tepki hasarı hariç.
- **Birleşik puan:** her seviyede ½ × (kazanma / en iyi kazanma) + ½ × (skor / en iyi skor), iki seviyenin ortalaması.

## 4. Sonuçlar
### 11. seviye

| Bölünme | Savaş | Kazanma | Çöl | Kale | Mağara | Orman | Tur kaybı (Arif) | Tur kaybı (toplam) | Taraf değiştirme (Arif) | Manipülasyon skoru | Parti hasarı | Arif hasarı | Arif düştü/öldü |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A: Bard 11 | 400 | 92% | 94% | 95% | 96% | 84% | 0.09 | 0.10 | 0.03 (toplam 0.03) | **0.17** | 283 | 65 | 15% / 4% |
| B: Bard 8 / Rogue 3 | 400 | 90% | 94% | 94% | 92% | 80% | 0.13 | 0.14 | 0.02 (toplam 0.02) | **0.19** | 293 | 54 | 20% / 4% |
| C: Bard 6 / Rogue 5 | 400 | 92% | 98% | 93% | 89% | 87% | 0.82 | 0.84 | 0.01 (toplam 0.01) | **0.85** | 272 | 44 | 17% / 5% |
| D: Rogue 8 / Bard 3 | 400 | 94% | 98% | 92% | 96% | 89% | 0.00 | 0.03 | 0.02 (toplam 0.02) | **0.06** | 292 | 65 | 14% / 5% |
| E: Rogue 9 / Bard 2 | 400 | 93% | 96% | 88% | 99% | 89% | 0.00 | 0.01 | 0.01 (toplam 0.01) | **0.04** | 286 | 67 | 14% / 4% |
| F: Rogue 11 | 400 | 87% | 98% | 79% | 93% | 79% | 0.00 | 0.01 | 0.00 (toplam 0.00) | **0.00** | 297 | 74 | 20% / 5% |

### 20. seviye

| Bölünme | Savaş | Kazanma | Çöl | Kale | Mağara | Orman | Tur kaybı (Arif) | Tur kaybı (toplam) | Taraf değiştirme (Arif) | Manipülasyon skoru | Parti hasarı | Arif hasarı | Arif düştü/öldü |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A: Bard 20 (Hatip) | 400 | 86% | 100% | 85% | 68% | 90% | 0.44 | 0.97 | 0.00 (toplam 0.00) | **0.44** | 654 | 115 | 19% / 6% |
| B: Bard 14 / Rogue 6 | 400 | 71% | 100% | 75% | 31% | 77% | 0.00 | 0.70 | 0.00 (toplam 0.00) | **0.00** | 862 | 70 | 37% / 10% |
| C: Bard 11 / Rogue 9 | 400 | 74% | 100% | 72% | 50% | 75% | 0.01 | 0.72 | 0.00 (toplam 0.00) | **0.01** | 820 | 77 | 37% / 12% |
| D: Rogue 14 / Bard 6 | 400 | 78% | 100% | 78% | 53% | 82% | 0.03 | 0.81 | 0.00 (toplam 0.00) | **0.03** | 801 | 81 | 34% / 8% |
| E: Rogue 17 / Bard 3 | 400 | 80% | 99% | 80% | 61% | 79% | 0.00 | 0.85 | 0.00 (toplam 0.00) | **0.00** | 741 | 113 | 32% / 9% |
| F: Rogue 20 | 400 | 82% | 100% | 78% | 67% | 81% | 0.00 | 0.84 | 0.00 (toplam 0.00) | **0.00** | 658 | 125 | 30% / 7% |

### Birleşik puan

| Bölünme | Kazanma 11 | Kazanma 20 | Manipülasyon 11 | Manipülasyon 20 | Birleşik |
|---|---:|---:|---:|---:|---:|
| A: Bard 20 (Hatip) | 92% | 86% | 0.17 | 0.44 | **0.80** |
| C: Bard 11 / Rogue 9 | 92% | 74% | 0.85 | 0.01 | **0.72** |
| D: Rogue 14 / Bard 6 | 94% | 78% | 0.06 | 0.03 | **0.51** |
| B: Bard 14 / Rogue 6 | 90% | 71% | 0.19 | 0.00 | **0.50** |
| E: Rogue 17 / Bard 3 | 93% | 80% | 0.04 | 0.00 | **0.49** |
| F: Rogue 20 | 87% | 82% | 0.00 | 0.00 | **0.47** |

### Yapay zekânın Arif ile kullandıkları (iki seviye, dört senaryo toplamı)

| Bölünme | Seviye | Büyüler (en çok) | Özellikler | Tepkiler |
|---|---:|---|---|---|
| A | 11 | Starry Wisp 671, Fire Bolt 598, Phantasmal Killer 503, Healing Word 167, Hypnotic Pattern 44, Dominate Person 12, Charm Person 6, Dancing Lights 4 | bard:bardic-inspiration 1562, hatip-koleji/yilan-dilli-laf-cambazi 11 | Shield 208, Opportunity Attack 6 |
| A | 20 | Starry Wisp 406, Healing Word 392, Fire Bolt 322, Forcecage 302, Phantasmal Killer 290, Power Word Kill 239, Power Word Stun 198, Dissonant Whispers 91 | bard:bardic-inspiration 1093, hatip-koleji/yilan-dilli-laf-cambazi 1 | Counterspell 505, Shield 72, Opportunity Attack 3 |
| B | 11 | Starry Wisp 676, Fire Bolt 671, Phantasmal Killer 414, Healing Word 194, Hypnotic Pattern 58, Charm Person 14, Hold Person 4, Confusion 1 | bard:bardic-inspiration 1556, taktisyen/uzaktan-taktik 167, hatip-koleji/yilan-dilli-laf-cambazi 4 | Shield 200, Opportunity Attack 4 |
| B | 20 | Starry Wisp 785, Healing Word 549, Phantasmal Killer 451, Fire Bolt 431, Forcecage 221, Dancing Lights 4 | bard:bardic-inspiration 936, taktisyen/uzaktan-taktik 710 | Uncanny Dodge 156, Shield 104, Opportunity Attack 4 |
| C | 11 | Fire Bolt 685, Starry Wisp 623, Hypnotic Pattern 283, Dissonant Whispers 169, Healing Word 161, Charm Person 5, Hold Person 5 | bard:bardic-inspiration 1553, taktisyen/uzaktan-taktik 184, hatip-koleji/yilan-dilli-laf-cambazi 4 | Shield 189, Uncanny Dodge 111, Opportunity Attack 7 |
| C | 20 | Starry Wisp 697, Phantasmal Killer 527, Fire Bolt 385, Healing Word 277, Dancing Lights 1, Hypnotic Pattern 1 | bard:bardic-inspiration 1703, taktisyen/uzaktan-taktik 226, hatip-koleji/yilan-dilli-laf-cambazi 3 | Uncanny Dodge 159, Shield 128, Opportunity Attack 2 |
| D | 11 | Fire Bolt 1177, Healing Word 429, Starry Wisp 166, Charm Person 32, Hold Person 16 | bard:bardic-inspiration 1168, taktisyen/uzaktan-taktik 507 | Shield 285, Uncanny Dodge 186, Opportunity Attack 5 |
| D | 20 | Fire Bolt 782, Dissonant Whispers 549, Healing Word 309, Starry Wisp 73, Hypnotic Pattern 21 | bard:bardic-inspiration 1675, taktisyen/uzaktan-taktik 193, hatip-koleji/yilan-dilli-laf-cambazi 4 | Gölge Kalkanı 187, Uncanny Dodge 141, Shield 133, Opportunity Attack 16 |
| E | 11 | Fire Bolt 1150, Healing Word 289, Dissonant Whispers 138, Starry Wisp 51, Charm Person 22 | bard:bardic-inspiration 1164, taktisyen/uzaktan-taktik 536 | Shield 229, Uncanny Dodge 189, Opportunity Attack 6 |
| E | 20 | Fire Bolt 647, Healing Word 231, Starry Wisp 231 | bard:bardic-inspiration 1783, taktisyen/uzaktan-taktik 260, hatip-koleji/yilan-dilli-laf-cambazi 4 | Gölge Kalkanı 160, Shield 151, Uncanny Dodge 145, Opportunity Attack 4 |
| F | 11 | Fire Bolt 1261, Ray of Frost 3 | taktisyen/uzaktan-taktik 1842 | Uncanny Dodge 258, Shield 154, Opportunity Attack 7 |
| F | 20 | Fire Bolt 731, Ray of Frost 86 | taktisyen/uzaktan-taktik 2048 | Gölge Kalkanı 213, Uncanny Dodge 130, Shield 101, Opportunity Attack 10 |

Toplam süre: 506 dk (tek çekirdek toplamı), 48 iş.

İz çalıştırması (olay metinlerinde etiket sayımı, 5 tohum × 4 senaryo):

| Bölünme | Görülen etiketler |
|---|---|
| A 20 | Improve Fate 49, Mutlak Hitabet 37, Countercharm 16 |
| B 20 | Uzaktan Taktik 86, Mutlak Hitabet 49, Countercharm 20 |
| D 20 | Uzaktan Taktik 20, Gölge Kalkanı 8 |
| C 11 | Uzaktan Taktik 12 |

Ağır Tahrik hiçbirinde yok.

## 5. Seçim ve gerekçe

> **YOLDAS-KARAR (kullanıcı kararı, 2026-12-11):** oyundaki seçim **E** (Rogue 17 Taktisyen / Bard 3 Hatip Koleji), Arif
> partiye 20. seviyede katılır (`tests/fixtures/arif.json` `secilen`, `katilisSeviyesi`). Aşağıdaki gerekçe ölçümün önerisidir (A).

**A: Bard 20 (Hatip Koleji); 11. seviyede Bard 11.**

1. **Birleşik puanda birinci (0,80; ikinci C 0,72).**
2. **20. seviyede tek gerçek manipülatör.** Skor 0,44; diğerleri 0,00–0,03.
   - Power Word Stun (198) ve Phantasmal Killer düşmana tur kaybettiriyor.
   - Forcecage (302) ve Counterspell (505) da kontrol, ama skora girmiyor.
   - Words of Creation'ın Power Word Kill'i (239) ölümcül.
3. **Kazanma.** 20. seviyede kazanmada da birinci (%86); ikinci F %82. 11. seviyede %92, en iyiyle (D %94) arada iki puan var.
4. **Hayatta kalma.** 20. seviyede Arif'in düşme/ölüm oranı en düşük (%19 / %6; diğerleri %30–37). Partinin aldığı hasar en
   düşük (654).
5. **Hatip'in 14. seviyesi.** Mutlak Hitabet yalnız Bard 14+'da var (A ve B). Yapay zekâ onu kendiliğinden kullanıyor.

**C neden seçilmedi:** C (Bard 6 / Rogue 5), 11. seviyede manipülasyonun açık ara en iyisi (0,85; 283 Hypnotic Pattern, Orman 11'de
savaş başına 1,7 kayıp tur). Ama 20. seviyede (Bard 11 / Rogue 9) yapay zekâ Phantasmal Killer'ı yeğliyor ve skor 0,01'e düşüyor.
Kazanma da %74'e iniyor. 11. seviyede kalacak bir oyunda C daha iyi bir manipülatör.

**Rogue ağırlıklı bölünmeler (D, E, F):** Taktisyen'in Uzaktan Taktik'i ve Gölge Kalkanı çalışıyor ve kullanılıyor. Ama ikisi de
düşmanı kontrol etmiyor (dosta avantaj, hasar yönlendirme). Devious Strikes'ı yapay zekâ seçmiyor. 11. seviyede kazanma iyi
(%93–94) ama manipülasyon yok denecek kadar az (yalnız Charm Person'ın taraf değiştirmesi).

**Taraf değiştirme seyrek.** En çok Kale 11'de: A 11, B 8, D 8 kez / 100 savaş, çoğu Charm Person ile. 20. seviye düşmanlarının
(Fiend, Undead, ejderha) bağışıklıkları ve yüksek kurtarmaları yüzünden 20'de hiç yok.

**Duman testi:** `src/sim/arifDuman.test.ts`.
- Seçilen kâğıt (11 ve 20) sorunsuz; alt sınıflar paketten geliyor.
- Dört senaryo × iki seviyede 2 tur çökmesiz, Arif komut veriyor, replay aynı.
